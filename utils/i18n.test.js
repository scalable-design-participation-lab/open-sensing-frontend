import { describe, it, expect, vi, afterEach } from 'vitest'
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { t, lang } from './i18n'
import es from '../locales/es.json'

const useLanguage = (language) =>
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language)

afterEach(() => vi.restoreAllMocks())

describe('i18n', () => {
  it('follows the browser language and falls back to English', () => {
    expect(lang()).toBe('en')
    expect(t('Filters')).toBe('Filters')

    useLanguage('es-MX')
    expect(lang()).toBe('es')
    expect(t('Filters')).toBe('Filtros')
    expect(t('Cargill Hall')).toBe('Cargill Hall') // not in the dictionary

    useLanguage('fr-FR')
    expect(lang()).toBe('en')
  })

  it('lets ?lang= in the URL override the browser language', async () => {
    vi.resetModules() // the override is module state: keep it out of other tests
    const fresh = await import('./i18n')

    history.replaceState({}, '', '/?lang=es')
    expect(fresh.lang()).toBe('es')
    history.replaceState({}, '', '/about') // in-app navigation drops the query
    expect(fresh.lang()).toBe('es')

    useLanguage('es-MX')
    history.replaceState({}, '', '/?lang=en')
    expect(fresh.lang()).toBe('en')
    history.replaceState({}, '', '/?lang=xx') // unsupported: English
    expect(fresh.lang()).toBe('en')
    history.replaceState({}, '', '/')
  })

  it('has a Spanish entry for every literal t() call in the source', () => {
    const files = ['app.vue', 'pages', 'components', 'stores'].flatMap((p) =>
      p.includes('.')
        ? [p]
        : readdirSync(p, { recursive: true })
            .map((f) => join(p, String(f)))
            .filter((f) => /\.(vue|ts|js)$/.test(f) && !f.includes('__test__'))
    )
    const missing = files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/\bt\(\s*(['`])(.+?)\1\s*\)/gs)]
        .map((m) => m[2])
        .filter((key) => !(key in es))
        .map((key) => `${file}: ${key}`)
    )
    expect(missing).toEqual([])
  })
})
