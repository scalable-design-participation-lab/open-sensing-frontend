import { es as esDates } from 'date-fns/locale/es'
import es from '../locales/es.json'

// The English source text is the key; anything missing from a dictionary
// (sensor names, place names, untranslated copy) falls through unchanged.
const dictionaries: Record<string, Record<string, string>> = { es }
const dateLocales: Record<string, typeof esDates> = { es: esDates }

/**
 * UI language: the browser's preferred language, which follows the OS language
 * unless the user changed it. The server reads the same preference from the
 * Accept-Language header, so SSR and hydration agree.
 * ponytail: fixed per page load, no switcher. Add a cookie override + reactive
 * state here if users ask to pick a language by hand.
 */
export const lang = (): string => {
  const preferred =
    (import.meta.server
      ? useRequestHeaders()['accept-language']
      : navigator.language) || ''
  const code = preferred.trim().slice(0, 2).toLowerCase()
  return code in dictionaries ? code : 'en'
}

export const t = (text: string): string => dictionaries[lang()]?.[text] ?? text

/** `locale` option for date-fns; undefined means its English default. */
export const dateLocale = () => dateLocales[lang()]
