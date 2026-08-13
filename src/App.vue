<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router'
import { watch, onMounted, computed, watchEffect } from 'vue'
import { useTenantStore } from '@/stores/tenant'
import { useStoreContext } from '@/stores/storeContext'
import { useLocaleStore } from '@/stores/locale'
import { apiRequest } from '@/services/api'
import TgBottomNav from '@/components/ui/TgBottomNav.vue'
import TgLanguageSwitcher from '@/components/ui/TgLanguageSwitcher.vue'

const route = useRoute()
const router = useRouter()
const tenantStore = useTenantStore()
const storeContext = useStoreContext()
const localeStore = useLocaleStore()

const NAV_ROUTES = new Set(['mini-home', 'mini-store', 'mini-orders', 'mini-profile'])

const showBottomNav = computed(() => NAV_ROUTES.has(String(route.name)))

watchEffect(() => {
  document.documentElement.style.setProperty(
    '--tg-nav-height',
    showBottomNav.value ? '60px' : '0px'
  )
})

watch(
  () => route.params.storeSlug,
  (slug) => { if (typeof slug === 'string') tenantStore.loadBySlug(slug) },
  { immediate: true }
)

watch(
  () => tenantStore.store,
  (store) => {
    if (!store) {
      storeContext.reset()
      return
    }
    storeContext.setFromStore(store)
    // Resolve the storefront language from the store's enabled languages. If this
    // changes the active locale, the locale watcher below refetches the store.
    localeStore.init(store)
  },
  { immediate: true }
)

// When the user switches language, refetch the store; the views watch
// tenantStore.store and reload their own categories/products/banners in turn.
watch(
  () => localeStore.locale,
  (next, prev) => {
    if (prev === undefined || next === prev) return
    const slug = String(route.params.storeSlug || tenantStore.currentSlug || '')
    if (slug) tenantStore.reload(slug)
  }
)

onMounted(async () => {
  // Admin preview: apply theme changes from parent window without reload
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'tgstore:preview') {
      storeContext.applyPreview(event.data.payload)
    }
  })

  // Load platform settings (currency, etc.)
  try {
    const data = await apiRequest<{ success: boolean; data: Record<string, string> }>({
      url: '/public/settings',
      method: 'get'
    })
    if (data?.data?.currency) {
      storeContext.setCurrency(data.data.currency)
    }
  } catch {
    // keep default currency
  }

  const tg = (window as any).Telegram?.WebApp
  const startParam: string | undefined = tg?.initDataUnsafe?.start_param
  if (!startParam?.startsWith('product_')) return
  const productId = startParam.slice('product_'.length)
  if (!/^\d+$/.test(productId)) return
  await router.isReady()
  const slug = route.params.storeSlug
  if (slug) {
    router.replace({ name: 'mini-product', params: { storeSlug: slug, productId } })
  }
})
</script>

<template>
  <RouterView />
  <TgLanguageSwitcher />
  <TgBottomNav v-if="showBottomNav" />
</template>
