import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Store } from '@/stores/store'
import { apiRequest } from '@/services/api'

type StoreCache = Record<string, Store>

export const useTenantStore = defineStore('tenant', () => {
  const cache = ref<StoreCache>({})
  const currentSlug = ref<string | null>(null)
  const store = ref<Store | null>(null)
  const loading = ref(false)
  const notFound = ref(false)
  const error = ref<string | null>(null)

  const hasStore = computed(() => !!store.value)

  const loadBySlug = async (slug: string) => {
    if (!slug) return

    if (cache.value[slug]) {
      currentSlug.value = slug
      store.value = cache.value[slug]
      notFound.value = false
      error.value = null
      loading.value = false
      return
    }

    if (loading.value && currentSlug.value === slug) {
      return
    }

    currentSlug.value = slug
    loading.value = true
    notFound.value = false
    error.value = null

    try {
      const data = await apiRequest<{ success: boolean; data?: Store; message?: string }>({
        url: `/public/stores/${slug}`,
        method: 'get'
      })

      if (!data?.success || !data?.data) {
        throw new Error(data?.message || 'Store not found')
      }

      cache.value = { ...cache.value, [slug]: data.data }
      store.value = data.data
      notFound.value = false
    } catch (err) {
      store.value = null
      notFound.value = true
      error.value = err instanceof Error ? err.message : 'Unknown error'
    } finally {
      loading.value = false
    }
  }

  // Force a fresh fetch (e.g. after a language change) so translated store
  // content is re-resolved by the backend. Drops the cached copy first.
  const reload = async (slug: string) => {
    if (!slug) return
    if (cache.value[slug]) {
      const next = { ...cache.value }
      delete next[slug]
      cache.value = next
    }
    await loadBySlug(slug)
  }

  return {
    cache,
    currentSlug,
    store,
    loading,
    notFound,
    error,
    hasStore,
    loadBySlug,
    reload
  }
})
