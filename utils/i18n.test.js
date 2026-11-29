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
