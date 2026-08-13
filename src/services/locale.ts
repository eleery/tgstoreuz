// Leaf module holding the storefront's active locale, shared between the axios
// interceptor (which appends ?lang= to public requests) and the Pinia locale
// store. Kept dependency-free (no Pinia / Vue) to avoid import cycles with api.ts.

import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from '@/constants/locales'

const GLOBAL_KEY = 'tgstore:locale'

function readGlobal(): Locale | null {
  try {
    const v = localStorage.getItem(GLOBAL_KEY)
    return isSupportedLocale(v) ? v : null
  } catch {
    return null
  }
}

/** Base language tag from the Telegram user (e.g. "ru-RU" -> "ru"), if supported. */
export function telegramLocale(): Locale | null {
  const code = (window as any)?.Telegram?.WebApp?.initDataUnsafe?.user?.language_code
  const base = typeof code === 'string' ? (code.split('-')[0] ?? '').toLowerCase() : ''
  return isSupportedLocale(base) ? base : null
}

// Best guess before the store (and its enabled languages) is known: last used
// globally, else the Telegram UI language, else the system default.
let active: Locale = readGlobal() ?? telegramLocale() ?? DEFAULT_LOCALE

export const getActiveLocale = (): Locale => active

export function setActiveLocale(locale: Locale): void {
  active = locale
  try {
    localStorage.setItem(GLOBAL_KEY, locale)
  } catch {
    /* ignore quota / private mode */
  }
}

export const localeSlugKey = (slug: string): string => `tgstore:locale:${slug}`
