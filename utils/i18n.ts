import { es as esDates } from 'date-fns/locale/es'
import es from '../locales/es.json'

// The English source text is the key; anything missing from a dictionary
// (sensor names, place names, untranslated copy) falls through unchanged.
const dictionaries: Record<string, Record<string, string>> = { es }
const dateLocales: Record<string, typeof esDates> = { es: esDates }

// Client only: on the server module state is shared between requests.
let urlOverride = ''

/**
 * UI language: `?lang=es` (or `?lang=en`) in the URL, otherwise the browser's
 * preferred language, which follows the OS language unless the user changed it.
 * The server reads the same two things from the request URL and the
 * Accept-Language header, so SSR and hydration agree.
 * ponytail: the URL override lasts until the next full page load and there is
 * no switcher. Store it in a cookie + reactive state here if users ask to pick
 * a language by hand.
 */
export const lang = (): string => {
  let preferred
  if (import.meta.server) {
    preferred =
      useRequestURL().searchParams.get('lang') ||
      useRequestHeaders()['accept-language']
  } else {
    // In-app navigation drops the query string, so remember the override.
    urlOverride =
      new URLSearchParams(location.search).get('lang') || urlOverride
    preferred = urlOverride || navigator.language
  }
  const code = (preferred || '').trim().slice(0, 2).toLowerCase()
  return code in dictionaries ? code : 'en'
}

export const t = (text: string): string => dictionaries[lang()]?.[text] ?? text

/** `locale` option for date-fns; undefined means its English default. */
export const dateLocale = () => dateLocales[lang()]
