import { defineStore } from 'pinia'
import { ref } from 'vue'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, isSupportedLocale, type Locale } from '@/constants/locales'
import { getActiveLocale, setActiveLocale, telegramLocale, localeSlugKey } from '@/services/locale'
import type { Store } from '@/stores/store'

/**
 * Holds the storefront's chosen language. Initialised from the store's enabled
 * languages (per-slug saved choice -> Telegram UI language -> store default).
 * The chosen value is mirrored into services/locale so the axios interceptor
 * sends ?lang= on every public request.
 */
export const useLocaleStore = defineStore('locale', () => {
  const locale = ref<Locale>(getActiveLocale())
  const available = ref<Locale[]>([...SUPPORTED_LOCALES])
  const ready = ref(false)

  function init(store: Store) {
    const langs = (store.languages?.length
      ? store.languages
      : [store.default_language || DEFAULT_LOCALE]
    ).filter(isSupportedLocale)
    available.value = langs.length ? langs : [DEFAULT_LOCALE]

    const saved = (() => {
      try {
        const v = localStorage.getItem(localeSlugKey(store.slug))
        return isSupportedLocale(v) ? v : null
      } catch {
        return null
      }
    })()
    const tg = telegramLocale()

    let chosen: Locale = isSupportedLocale(store.default_language)
      ? store.default_language
      : DEFAULT_LOCALE
    if (saved && available.value.includes(saved)) chosen = saved
    else if (tg && available.value.includes(tg)) chosen = tg
    else if (!available.value.includes(chosen)) chosen = available.value[0] ?? DEFAULT_LOCALE

    locale.value = chosen
    setActiveLocale(chosen)
    ready.value = true
  }

  function setLocale(next: Locale, slug?: string) {
    if (!available.value.includes(next) || next === locale.value) return
    locale.value = next
    setActiveLocale(next)
    if (slug) {
      try {
        localStorage.setItem(localeSlugKey(slug), next)
      } catch {
        /* ignore */
      }
    }
  }

  return { locale, available, ready, init, setLocale }
})
