import { ref, computed, watch } from 'vue'
import type { Product } from '@/stores/store'

// Cart item interface
export interface CartItem {
  product: Product
  quantity: number
  selectedVariation?: any
  addedAt?: number
}

// Composable options
export interface UseTelegramCartOptions {
  slug: string
  enableLocalStorage?: boolean
  enableServerSync?: boolean
  syncDebounceMs?: number
}

/**
 * Telegram Store Cart Composable
 * Manages cart state with localStorage persistence and optional server sync
 *
 * @param options - Configuration options
 * @returns Cart state and methods
 */
export function useTelegramCart(options: UseTelegramCartOptions) {
  const {
    slug,
    enableLocalStorage = true,
    enableServerSync = false,
    syncDebounceMs = 500
  } = options

  // Storage key (namespaced by slug for multi-store support)
  const STORAGE_KEY = `cart:${slug}`
  const LEGACY_STORAGE_KEY = `telegram_cart_v1:${slug}`

  // Reactive state
  const cartItems = ref<CartItem[]>([])
  const isSyncing = ref(false)
  const lastSyncedAt = ref<number | null>(null)
  let syncTimeout: ReturnType<typeof setTimeout> | null = null

  // Computed values
  const itemsCount = computed(() => {
    return cartItems.value.reduce((total, item) => total + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return cartItems.value.reduce((total, item) => {
      const price = getItemPrice(item)
      return total + (price * item.quantity)
    }, 0)
  })

  const totalSavings = computed(() => {
    return cartItems.value.reduce((savings, item) => {
      const originalPrice = getOriginalPrice(item)
      const currentPrice = getItemPrice(item)
      const discount = (originalPrice - currentPrice) * item.quantity
      return savings + (discount > 0 ? discount : 0)
    }, 0)
  })

  const total = computed(() => {
    return subtotal.value
  })

  const isEmpty = computed(() => cartItems.value.length === 0)

  // Helper functions
  function getItemPrice(item: CartItem): number {
    if (item.selectedVariation) {
      return item.selectedVariation.sale_price || item.selectedVariation.price
    }
    return item.product.sale_price || item.product.price
  }

  function getOriginalPrice(item: CartItem): number {
    if (item.selectedVariation) {
      return item.selectedVariation.price
    }
    return item.product.price
  }

  function findCartItemIndex(productId: number, variation?: any): number {
    return cartItems.value.findIndex(item =>
      item.product.id === productId &&
      JSON.stringify(item.selectedVariation) === JSON.stringify(variation)
    )
  }

  // localStorage methods
  function saveToLocalStorage() {
    if (!enableLocalStorage) return

    try {
      const data = {
        items: cartItems.value,
        lastUpdated: Date.now()
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      window.dispatchEvent(new CustomEvent('tgstore:cart-update', { detail: { slug } }))
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error)
    }
  }

  function loadFromLocalStorage() {
    if (!enableLocalStorage) return

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        const legacyStored = localStorage.getItem(LEGACY_STORAGE_KEY)
        if (legacyStored) {
          localStorage.setItem(STORAGE_KEY, legacyStored)
          localStorage.removeItem(LEGACY_STORAGE_KEY)
        }
      }

      const finalStored = localStorage.getItem(STORAGE_KEY)
      if (finalStored) {
        const data = JSON.parse(finalStored)
        cartItems.value = data.items || []

        // Clean up old items (older than 7 days)
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000)
        cartItems.value = cartItems.value.filter(item =>
          !item.addedAt || item.addedAt > sevenDaysAgo
        )
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error)
      cartItems.value = []
    }
  }

  function clearLocalStorage() {
    if (!enableLocalStorage) return

    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear cart from localStorage:', error)
    }
  }

  // Server sync methods (placeholder for future implementation)
  async function syncToServer() {
    if (!enableServerSync) return

    // Cancel pending sync
    if (syncTimeout) {
      clearTimeout(syncTimeout)
    }

    // Debounce sync
    syncTimeout = setTimeout(async () => {
      isSyncing.value = true

      try {
        // TODO: Implement actual server sync when backend API is ready
        // await apiService.syncCart(slug, cartItems.value)

        lastSyncedAt.value = Date.now()
        console.log('Cart synced to server (placeholder)')
      } catch (error) {
        console.error('Failed to sync cart to server:', error)
        // Gracefully degrade - keep local cart
      } finally {
        isSyncing.value = false
      }
    }, syncDebounceMs)
  }

  async function loadFromServer() {
    if (!enableServerSync) return

    try {
      // TODO: Implement actual server load when backend API is ready
      // const serverCart = await apiService.getCart(slug)
      // mergeWithLocalCart(serverCart)

      console.log('Cart loaded from server (placeholder)')
    } catch (error) {
      console.error('Failed to load cart from server:', error)
      // Gracefully degrade - use local cart
    }
  }

  function mergeWithLocalCart(serverItems: CartItem[]) {
    // Merge strategy: prefer higher quantity, preserve items not in other source
    const merged = new Map<string, CartItem>()

    // Add local items
    cartItems.value.forEach(item => {
      const key = `${item.product.id}-${JSON.stringify(item.selectedVariation)}`
      merged.set(key, item)
    })

    // Merge server items
    serverItems.forEach(serverItem => {
      const key = `${serverItem.product.id}-${JSON.stringify(serverItem.selectedVariation)}`
      const existing = merged.get(key)

      if (existing) {
        // Prefer higher quantity
        existing.quantity = Math.max(existing.quantity, serverItem.quantity)
      } else {
        merged.set(key, serverItem)
      }
    })

    cartItems.value = Array.from(merged.values())
  }

  // Cart operations
  function addItem(product: Product, quantity: number = 1, variation?: any) {
    const existingIndex = findCartItemIndex(product.id, variation)

    if (existingIndex !== -1) {
      // Update existing item
      cartItems.value[existingIndex]!.quantity += quantity
    } else {
      // Add new item
      cartItems.value.push({
        product,
        quantity,
        selectedVariation: variation,
        addedAt: Date.now()
      })
    }

    saveToLocalStorage()
    syncToServer()

    // Haptic feedback
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.impactOccurred?.('light')
  }

  function updateQuantity(index: number, quantity: number) {
    if (quantity <= 0) {
      removeItem(index)
      return
    }

    if (cartItems.value[index]) {
      cartItems.value[index].quantity = quantity
      saveToLocalStorage()
      syncToServer()

      // Haptic feedback
      const webApp: any = (window as any).Telegram?.WebApp
      webApp?.HapticFeedback?.impactOccurred?.('light')
    }
  }

  function removeItem(index: number) {
    if (cartItems.value[index]) {
      cartItems.value.splice(index, 1)
      saveToLocalStorage()
      syncToServer()

      // Haptic feedback
      const webApp: any = (window as any).Telegram?.WebApp
      webApp?.HapticFeedback?.impactOccurred?.('medium')
    }
  }

  function clearCart() {
    cartItems.value = []
    clearLocalStorage()
    syncToServer()

    // Haptic feedback
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.impactOccurred?.('heavy')
  }

  // Initialize cart
  function initialize() {
    loadFromLocalStorage()

    if (enableServerSync) {
      loadFromServer()
    }
  }

  // Watch for changes and auto-save
  watch(
    () => cartItems.value,
    () => {
      // Auto-save is handled in individual operations
      // This watcher is for future extensions
    },
    { deep: true }
  )

  return {
    // State
    cartItems,
    isSyncing,
    lastSyncedAt,

    // Computed
    itemsCount,
    subtotal,
    totalSavings,
    total,
    isEmpty,

    // Methods
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    initialize,
    getItemPrice,
    getOriginalPrice,

    // Storage
    saveToLocalStorage,
    loadFromLocalStorage,
    syncToServer,
    loadFromServer
  }
}
