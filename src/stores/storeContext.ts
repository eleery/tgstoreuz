import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Store } from '@/stores/store'

export interface StoreTheme {
  primaryColor: string
  secondaryColor: string
}

export const useStoreContext = defineStore('store-context', () => {
  const storeId = ref<number | null>(null)
  const storeSlug = ref<string | null>(null)
  const title = ref<string | null>(null)
  const shortDescription = ref<string | null>(null)
  const fullDescription = ref<string | null>(null)
  const featuredSectionTitle = ref<string | null>(null)
  const currency = ref<string>('UZS')
  const theme = ref<StoreTheme | null>(null)
  const botUsername = ref<string | null>(null)
  const orderMode = ref<'cart' | 'direct'>('cart')
  const bgColor = ref<string | null>(null)
  const textColor = ref<string | null>(null)
  const secondaryBgColor = ref<string | null>(null)
  const hintColor = ref<string | null>(null)
  const separatorColor = ref<string | null>(null)
  const customCss = ref<string | null>(null)
  const ctaLabelOverride = ref<string | null>(null)
  const searchPlaceholder = ref<string | null>(null)
  const searchEnabled = ref<boolean>(true)
  const showProductDescription = ref<boolean>(true)
  const contactTelegram = ref<string | null>(null)
  const contactInstagram = ref<string | null>(null)
  const contactPhone = ref<string | null>(null)
  const bookingUrl = ref<string | null>(null)
  const logoUrl = ref<string | null>(null)
  const heroImageUrl = ref<string | null>(null)

  // Stores the last applyPreview payload so it can be re-applied after setFromStore
  // (needed when navigating between routes causes TelegramStoreView to remount and re-call setFromStore)
  const _pendingPreview = ref<Record<string, any> | null>(null)

  const isReady = computed(() => !!storeId.value && !!storeSlug.value)
  const isDirectOrder = computed(() => orderMode.value === 'direct')
  const ctaLabel = computed(() =>
    ctaLabelOverride.value || (isDirectOrder.value ? 'Заказать' : 'В корзину')
  )

  const setCurrency = (value: string) => {
    currency.value = value
  }

  const setFromStore = (store: Store) => {
    storeId.value = store.id
    storeSlug.value = store.slug
    title.value = store.name
    shortDescription.value = store.short_description || null
    fullDescription.value = (store as any).full_description || null
    theme.value = {
      primaryColor: store.primary_color,
      secondaryColor: store.secondary_color
    }
    orderMode.value = store.order_mode ?? 'cart'
    bgColor.value = store.miniapp_bg_color || null
    textColor.value = store.miniapp_text_color || null
    secondaryBgColor.value = store.miniapp_secondary_bg_color || null
    hintColor.value = store.miniapp_hint_color || null
    separatorColor.value = store.miniapp_separator_color || null
    customCss.value = store.miniapp_custom_css || null
    ctaLabelOverride.value = store.cta_label || null
    featuredSectionTitle.value = (store as any).featured_section_title || null
    searchPlaceholder.value = (store as any).search_placeholder || null
    searchEnabled.value = (store as any).search_enabled ?? true
    showProductDescription.value = (store as any).show_product_description ?? true
    contactTelegram.value = store.contact_telegram || null
    contactInstagram.value = (store as any).contact_instagram || null
    contactPhone.value = (store as any).contact_phone || null
    bookingUrl.value = (store as any).booking_url || null
    logoUrl.value = store.logo_url || null
    heroImageUrl.value = store.hero_image_url || null

    const anyStore = store as Store & { bot_username?: string }
    botUsername.value = anyStore.bot_username || null

    // Re-apply any pending preview overrides so navigating between routes doesn't reset them
    if (_pendingPreview.value) {
      _applyPreviewData(_pendingPreview.value)
    }
  }

  type PreviewPayload = {
    primary_color?: string | null
    secondary_color?: string | null
    miniapp_bg_color?: string | null
    miniapp_text_color?: string | null
    miniapp_secondary_bg_color?: string | null
    miniapp_hint_color?: string | null
    miniapp_separator_color?: string | null
    cta_label?: string | null
    order_mode?: string | null
    name?: string | null
    short_description?: string | null
    full_description?: string | null
    featured_section_title?: string | null
    search_placeholder?: string | null
    search_enabled?: boolean | null
    show_product_description?: boolean | null
    contact_telegram?: string | null
    contact_instagram?: string | null
    contact_phone?: string | null
    booking_url?: string | null
    logo_url?: string | null
    hero_image_url?: string | null
  }

  const _applyPreviewData = (data: PreviewPayload) => {
    if (data.primary_color != null || data.secondary_color != null) {
      theme.value = {
        primaryColor: data.primary_color ?? theme.value?.primaryColor ?? '',
        secondaryColor: data.secondary_color ?? theme.value?.secondaryColor ?? '',
      }
    }
    if (data.miniapp_bg_color !== undefined) bgColor.value = data.miniapp_bg_color || null
    if (data.miniapp_text_color !== undefined) textColor.value = data.miniapp_text_color || null
    if (data.miniapp_secondary_bg_color !== undefined) secondaryBgColor.value = data.miniapp_secondary_bg_color || null
    if (data.miniapp_hint_color !== undefined) hintColor.value = data.miniapp_hint_color || null
    if (data.miniapp_separator_color !== undefined) separatorColor.value = data.miniapp_separator_color || null
    if (data.cta_label !== undefined) ctaLabelOverride.value = data.cta_label || null
    if (data.order_mode != null) orderMode.value = data.order_mode as 'cart' | 'direct'
    if (data.name != null) title.value = data.name
    if (data.short_description !== undefined) shortDescription.value = data.short_description || null
    if (data.full_description !== undefined) fullDescription.value = data.full_description || null
    if (data.featured_section_title !== undefined) featuredSectionTitle.value = data.featured_section_title || null
    if (data.search_placeholder !== undefined) searchPlaceholder.value = data.search_placeholder || null
    if (data.search_enabled !== undefined && data.search_enabled !== null) searchEnabled.value = data.search_enabled
    if (data.show_product_description !== undefined && data.show_product_description !== null) showProductDescription.value = data.show_product_description
    if (data.contact_telegram !== undefined) contactTelegram.value = data.contact_telegram || null
    if (data.contact_instagram !== undefined) contactInstagram.value = data.contact_instagram || null
    if (data.contact_phone !== undefined) contactPhone.value = data.contact_phone || null
    if (data.booking_url !== undefined) bookingUrl.value = data.booking_url || null
    if (data.logo_url !== undefined) logoUrl.value = data.logo_url || null
    if (data.hero_image_url !== undefined) heroImageUrl.value = data.hero_image_url || null
  }

  const applyPreview = (data: PreviewPayload) => {
    _pendingPreview.value = { ...(_pendingPreview.value ?? {}), ...data }
    _applyPreviewData(data)
  }

  const reset = () => {
    storeId.value = null
    storeSlug.value = null
    title.value = null
    shortDescription.value = null
    fullDescription.value = null
    featuredSectionTitle.value = null
    theme.value = null
    botUsername.value = null
    orderMode.value = 'cart'
    bgColor.value = null
    textColor.value = null
    secondaryBgColor.value = null
    hintColor.value = null
    separatorColor.value = null
    customCss.value = null
    ctaLabelOverride.value = null
    searchPlaceholder.value = null
    searchEnabled.value = true
    showProductDescription.value = true
    contactTelegram.value = null
    contactInstagram.value = null
    contactPhone.value = null
    bookingUrl.value = null
    logoUrl.value = null
    heroImageUrl.value = null
    _pendingPreview.value = null
  }

  return {
    storeId,
    storeSlug,
    title,
    shortDescription,
    fullDescription,
    featuredSectionTitle,
    currency,
    setCurrency,
    theme,
    botUsername,
    orderMode,
    bgColor,
    textColor,
    secondaryBgColor,
    hintColor,
    separatorColor,
    customCss,
    ctaLabel,
    isDirectOrder,
    isReady,
    setFromStore,
    applyPreview,
    reset,
    searchPlaceholder,
    searchEnabled,
    showProductDescription,
    contactTelegram,
    contactInstagram,
    contactPhone,
    bookingUrl,
    logoUrl,
    heroImageUrl,
  }
})
