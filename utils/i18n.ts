import { es as esDates } from 'date-fns/locale/es'
import es from '../locales/es.json'

// The English source text is the key; anything missing from a dictionary
// (sensor names, place names, untranslated copy) falls through unchanged.
const dictionaries: Record<string, Record<string, string>> = { es }
const dateLocales: Record<string, typeof esDates> = { es: esDates }

const savedLang = (cookies = '') => /(?:^|;\s*)lang=(\w+)/.exec(cookies)?.[1]

/**
 * UI language, first match wins: `?lang=es` (or `?lang=en`) in the URL, the
 * choice saved in the `lang` cookie, the browser's preferred language (which
 * follows the OS language unless the user changed it).
 * The server reads the same three from the request, so SSR and hydration agree.
 */
export const lang = (): string => {
  let fromUrl, saved, browser
  if (import.meta.server) {
    const headers = useRequestHeaders()
    fromUrl = useRequestURL().searchParams.get('lang')
    saved = savedLang(headers.cookie)
    browser = headers['accept-language']
  } else {
    fromUrl = new URLSearchParams(location.search).get('lang')
    saved = savedLang(document.cookie)
    browser = navigator.language
  }
  const preferred = fromUrl || saved || browser || ''
  const code = preferred.trim().slice(0, 2).toLowerCase()
  const language = code in dictionaries ? code : 'en'
  // A language chosen in the URL sticks for later visits and in-app navigation.
  if (!import.meta.server && fromUrl && saved !== language)
    document.cookie = `lang=${language}; path=/; max-age=31536000; samesite=lax`
  return language
}

export const t = (text: string): string => dictionaries[lang()]?.[text] ?? text

/**
 * The language switcher: the language it offers, and the page load that applies it.
 * ponytail: a two-language toggle with a full page load (t() is not reactive, so
 * the map and open panels reset). Make it a menu for a third language, and make
 * lang() a ref if the reload bothers users.
 */
export const otherLang = () => (lang() === 'es' ? 'en' : 'es')
export const switchLang = () => location.assign(`?lang=${otherLang()}`)

/** `locale` option for date-fns; undefined means its English default. */
export const dateLocale = () => dateLocales[lang()]
