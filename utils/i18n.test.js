import { describe, it, expect, vi, afterEach } from 'vitest'
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { t, lang, otherLang } from './i18n'
import es from '../locales/es.json'

const useLanguage = (language) =>
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language)

afterEach(() => {
  vi.restoreAllMocks()
  document.cookie = 'lang=; path=/; max-age=0'
})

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

  it('lets ?lang= in the URL override the browser language and remembers it', () => {
    history.replaceState({}, '', '/?lang=es')
    expect(lang()).toBe('es')
    expect(otherLang()).toBe('en') // what the switcher offers
    history.replaceState({}, '', '/about') // the query is gone, the cookie is not
    expect(lang()).toBe('es')

    useLanguage('es-MX')
    history.replaceState({}, '', '/?lang=en')
    expect(lang()).toBe('en')
    history.replaceState({}, '', '/')
    expect(lang()).toBe('en') // the saved choice beats the browser language
    history.replaceState({}, '', '/?lang=xx') // unsupported: English
    expect(lang()).toBe('en')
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
