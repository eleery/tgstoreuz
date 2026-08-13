// Mirror of backend config/locales.php and frontend/src/constants/locales.ts.
// Keep these in sync across backend, admin panel, and miniapp.

export const SUPPORTED_LOCALES = ['ru', 'uz', 'en'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'ru'

export const LOCALE_LABELS: Record<Locale, string> = {
  ru: 'Русский',
  uz: "O'zbekcha",
  en: 'English',
}

// Short uppercase code shown on the switcher (RU | UZ | EN).
export const LOCALE_SHORT: Record<Locale, string> = {
  ru: 'RU',
  uz: 'UZ',
  en: 'EN',
}

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value)
}
