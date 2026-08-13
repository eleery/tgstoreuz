<template>
  <div class="orders-page" :style="{ backgroundColor: theme.bg_color }">

    <!-- Header -->
    <header class="orders-header" :style="{ backgroundColor: theme.secondary_bg_color, borderBottomColor: theme.section_separator_color }">
      <h1 class="orders-header-title" :style="{ color: theme.text_color }">Мои заказы</h1>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="orders-loading">
      <div class="orders-spinner" :style="{ borderTopColor: primaryColor }"></div>
    </div>

    <!-- Not authenticated -->
    <div v-else-if="!isAuthenticated" class="orders-empty">
      <div class="orders-empty-icon">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="4" :stroke="theme.hint_color" stroke-width="1.5"/>
          <path d="M4 20C4 17.7909 7.58172 16 12 16C16.4183 16 20 17.7909 20 20" :stroke="theme.hint_color" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </div>
      <p class="orders-empty-title" :style="{ color: theme.text_color }">Нет доступа</p>
      <p class="orders-empty-desc" :style="{ color: theme.hint_color }">Откройте магазин через Telegram, чтобы видеть историю заказов</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="orders.length === 0 && !error" class="orders-empty">
      <div class="orders-empty-icon">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
          <path d="M4 2h16v20l-4-2-4 2-4-2-4 2V2z" :stroke="theme.hint_color" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="8" y1="8" x2="16" y2="8" :stroke="theme.hint_color" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="8" y1="12" x2="16" y2="12" :stroke="theme.hint_color" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="8" y1="16" x2="12" y2="16" :stroke="theme.hint_color" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </div>
      <p class="orders-empty-title" :style="{ color: theme.text_color }">Нет заказов</p>
      <p class="orders-empty-desc" :style="{ color: theme.hint_color }">Здесь появится история ваших заказов в этом магазине</p>
      <button class="orders-catalog-btn" :style="{ backgroundColor: primaryColor }" @click="goToCatalog">
        Перейти в каталог
      </button>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="orders-empty">
      <p class="orders-empty-title" :style="{ color: theme.text_color }">Не удалось загрузить</p>
      <p class="orders-empty-desc" :style="{ color: theme.hint_color }">{{ error }}</p>
      <button class="orders-catalog-btn" :style="{ backgroundColor: primaryColor }" @click="loadOrders">
        Повторить
      </button>
    </div>

    <!-- Orders List -->
    <div v-else class="orders-list">
      <div
        v-for="order in orders"
        :key="order.id"
        class="order-card"
        :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }"
        @click="openOrder(order)"
      >
        <div class="order-card-header">
          <div class="order-card-number-wrap">
            <span class="order-card-label" :style="{ color: theme.hint_color }">Заказ</span>
            <span class="order-card-number" :style="{ color: primaryColor }">#{{ order.id }}</span>
          </div>
          <div class="order-card-meta">
            <span class="order-status-badge" :style="statusBadgeStyle(order.status)">{{ statusLabel(order.status) }}</span>
            <span class="order-card-date" :style="{ color: theme.hint_color }">{{ formatDate(order.created_at) }}</span>
          </div>
        </div>

        <div class="order-card-divider" :style="{ backgroundColor: theme.section_separator_color }"></div>

        <div class="order-card-items">
          <div
            v-for="(item, idx) in order.items.slice(0, 3)"
            :key="idx"
            class="order-item"
          >
            <span class="order-item-name" :style="{ color: theme.text_color }">
              {{ item.product?.name || item.product_name }}
              <span v-if="item.variation_name" class="order-item-variation" :style="{ color: theme.hint_color }">
                ({{ item.variation_name }})
              </span>
            </span>
            <span class="order-item-qty" :style="{ color: theme.hint_color }">× {{ item.quantity }}</span>
          </div>
          <p v-if="order.items.length > 3" class="order-items-more" :style="{ color: theme.hint_color }">
            +{{ order.items.length - 3 }} ещё...
          </p>
        </div>

        <div class="order-card-footer">
          <div class="order-card-footer-left">
            <span class="order-card-total-label" :style="{ color: theme.hint_color }">Итого</span>
            <span class="order-card-total" :style="{ color: theme.text_color }">{{ formatPrice(order.total_amount) }} {{ currency }}</span>
          </div>
          <button
            class="order-repeat-btn"
            :class="{ 'order-repeat-btn--loading': repeatLoadingIds.has(order.id) }"
            :disabled="repeatLoadingIds.has(order.id)"
            :style="{ borderColor: primaryColor, color: primaryColor }"
            @click.stop="repeatOrder(order)"
          >
            <span v-if="repeatLoadingIds.has(order.id)" class="order-repeat-spinner" :style="{ borderTopColor: primaryColor }"></span>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 .49-3.79"/>
            </svg>
            <span>{{ repeatLoadingIds.has(order.id) ? 'Добавляем...' : 'Заказать снова' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Repeat order toast -->
    <Transition name="toast-slide">
      <div v-if="repeatToastVisible" class="repeat-toast" :class="`repeat-toast--${repeatToastType}`">
        {{ repeatToastMsg }}
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStoreContext } from '@/stores/storeContext'
import { apiRequest } from '@/services/api'
import { telegramAuth } from '@/services/telegramAuth'
import { useTelegramCart } from '@/composables/useTelegramCart'

const route = useRoute()
const router = useRouter()
const storeContext = useStoreContext()
const storeSlug = computed(() => String(route.params.storeSlug || ''))

const theme = computed(() => ({
  bg_color: storeContext.bgColor || '#F6F7F9',
  text_color: storeContext.textColor || '#000000',
  hint_color: storeContext.hintColor || '#999999',
  secondary_bg_color: storeContext.secondaryBgColor || '#F1F1F1',
  section_separator_color: storeContext.separatorColor || '#E1E1E1',
}))

const primaryColor = computed(() => storeContext.theme?.primaryColor || '#3b82f6')
const currency = computed(() => storeContext.currency || 'UZS')

interface OrderItem {
  id: number
  product_id: number
  variation_id: number | null
  quantity: number
  price: number
  variation_name: string | null
  variation_value: string | null
  product: { id: number; name: string } | null
  product_name?: string
}

interface OrderRecord {
  id: number | string
  customer_name: string
  phone: string
  total_amount: number
  status: string
  created_at: string
  items: OrderItem[]
}

const orders = ref<OrderRecord[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const isAuthenticated = ref(false)

// Cart (shared localStorage key with TelegramStoreView)
const cart = useTelegramCart({ slug: storeSlug.value, enableLocalStorage: true, enableServerSync: false })

// Repeat order state
const repeatLoadingIds = ref<Set<number | string>>(new Set())
const repeatToastVisible = ref(false)
const repeatToastMsg = ref('')
const repeatToastType = ref<'info' | 'warn'>('info')
let repeatToastTimer: ReturnType<typeof setTimeout> | null = null

function showRepeatToast(msg: string, type: 'info' | 'warn' = 'info') {
  repeatToastMsg.value = msg
  repeatToastType.value = type
  repeatToastVisible.value = true
  if (repeatToastTimer) clearTimeout(repeatToastTimer)
  repeatToastTimer = setTimeout(() => { repeatToastVisible.value = false }, 3500)
}

async function repeatOrder(order: OrderRecord) {
  if (repeatLoadingIds.value.has(order.id)) return

  repeatLoadingIds.value = new Set(repeatLoadingIds.value).add(order.id)

  const addedNames: string[] = []
  const skippedNames: string[] = []

  await Promise.allSettled(
    order.items.map(async (item) => {
      const productName = item.product?.name || item.product_name || `Товар #${item.product_id}`
      try {
        const res = await apiRequest<{ success: boolean; data: any }>({
          url: `/public/products/${item.product_id}`,
          method: 'get',
        })
        const product = res?.data
        if (!product || !product.is_active) {
          skippedNames.push(productName)
          return
        }
        if (product.is_service) {
          skippedNames.push(productName)
          return
        }
        let variation: any = null
        if (item.variation_id && product.variations?.length) {
          variation = product.variations.find((v: any) => v.id === item.variation_id) ?? null
          if (!variation) {
            skippedNames.push(`${productName} (вариация недоступна)`)
            cart.addItem(product, item.quantity, null)
            addedNames.push(product.name)
            return
          }
        }
        cart.addItem(product, item.quantity, variation)
        addedNames.push(product.name)
      } catch {
        skippedNames.push(productName)
      }
    })
  )

  const newSet = new Set(repeatLoadingIds.value)
  newSet.delete(order.id)
  repeatLoadingIds.value = newSet

  if (addedNames.length === 0) {
    showRepeatToast('Товары из этого заказа недоступны', 'warn')
    return
  }

  if (skippedNames.length > 0) {
    showRepeatToast(`Недоступно: ${skippedNames.join(', ')}`, 'warn')
    setTimeout(() => {
      router.push({ name: 'mini-cart', params: { storeSlug: storeSlug.value } })
    }, 1800)
  } else {
    router.push({ name: 'mini-cart', params: { storeSlug: storeSlug.value } })
  }
}

const loadOrders = async () => {
  let token = localStorage.getItem('telegram_token')
  // The orders page may be opened directly (via bottom nav) before the catalog
  // had a chance to authenticate — try to authenticate here as well.
  if (!token) {
    try { await telegramAuth.initFromTelegramWebApp() } catch { /* ignore */ }
    token = localStorage.getItem('telegram_token')
  }
  if (!token) {
    isAuthenticated.value = false
    loading.value = false
    return
  }

  isAuthenticated.value = true
  loading.value = true
  error.value = null

  try {
    const data = await apiRequest<{ success: boolean; data: OrderRecord[] }>({
      url: '/telegram/orders',
      method: 'get',
      params: { store_slug: storeSlug.value },
    })
    if (data?.success) {
      orders.value = data.data
    }
  } catch (e: any) {
    error.value = e?.message || 'Не удалось загрузить заказы'
  } finally {
    loading.value = false
  }
}

const statusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: 'Новый',
    processing: 'В работе',
    delivered: 'Доставлен',
    cancelled: 'Отменён',
  }
  return labels[status] || status
}

const statusBadgeStyle = (status: string) => {
  const styles: Record<string, { backgroundColor: string; color: string }> = {
    pending: { backgroundColor: '#fef3c7', color: '#d97706' },
    processing: { backgroundColor: '#dbeafe', color: '#2563eb' },
    delivered: { backgroundColor: '#d1fae5', color: '#059669' },
    cancelled: { backgroundColor: '#fee2e2', color: '#dc2626' },
  }
  return styles[status] || { backgroundColor: theme.value.section_separator_color, color: theme.value.hint_color }
}

const formatDate = (iso: string): string => {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return iso
  }
}

const formatPrice = (price: number): string => {
  return Number(price).toLocaleString('ru-RU')
}

const goToCatalog = () => {
  router.push({ name: 'mini-store', params: { storeSlug: storeSlug.value } })
}

const openOrder = (order: OrderRecord) => {
  router.push({ name: 'mini-order', params: { storeSlug: storeSlug.value, orderId: String(order.id) } })
}

onMounted(loadOrders)
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  display: flex;
  flex-direction: column;
}

.orders-header {
  padding: 16px;
  border-bottom: 0.5px solid;
  text-align: center;
}

.orders-header-title {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}

/* Loading */
.orders-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.orders-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Empty state */
.orders-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  text-align: center;
  gap: 8px;
}

.orders-empty-icon {
  opacity: 0.45;
  margin-bottom: 8px;
}

.orders-empty-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.orders-empty-desc {
  font-size: 14px;
  margin: 0 0 20px;
  line-height: 1.5;
  max-width: 260px;
}

.orders-catalog-btn {
  height: 44px;
  padding: 0 28px;
  border-radius: 12px;
  border: none;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: opacity 0.15s;
}

.orders-catalog-btn:active {
  opacity: 0.85;
}

/* Orders list */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
}

.order-card {
  border-radius: 16px;
  border: 1px solid;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.12s ease;
}

.order-card:active {
  transform: scale(0.985);
}

.order-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  gap: 8px;
}

.order-card-number-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.order-card-label {
  font-size: 13px;
}

.order-card-number {
  font-size: 15px;
  font-weight: 700;
}

.order-card-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.order-status-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.order-card-date {
  font-size: 11px;
}

.order-card-divider {
  height: 1px;
  margin: 0 14px;
}

.order-card-items {
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.order-item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.order-item-name {
  font-size: 13px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-item-variation {
  font-size: 12px;
}

.order-item-qty {
  font-size: 12px;
  flex-shrink: 0;
}

.order-items-more {
  font-size: 12px;
  margin: 2px 0 0;
}

.order-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px 12px;
  border-top: 1px solid transparent;
}

.order-card-footer-left {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.order-card-total-label {
  font-size: 13px;
}

.order-card-total {
  font-size: 16px;
  font-weight: 700;
}

/* Repeat order button */
.order-repeat-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1.5px solid;
  background: transparent;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  transition: opacity 0.15s;
  flex-shrink: 0;
}

.order-repeat-btn:active:not(:disabled) {
  opacity: 0.75;
}

.order-repeat-btn--loading {
  opacity: 0.6;
  cursor: not-allowed;
}

.order-repeat-spinner {
  width: 13px;
  height: 13px;
  border: 2px solid rgba(0, 0, 0, 0.15);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

/* Repeat toast */
.repeat-toast {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100vw - 32px);
  padding: 11px 16px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
  z-index: 9999;
  text-align: center;
  white-space: pre-line;
  word-break: break-word;
  box-shadow: 0 4px 20px rgba(0,0,0,0.18);
}

.repeat-toast--info {
  background: #1f2937;
  color: #fff;
}

.repeat-toast--warn {
  background: #92400e;
  color: #fff;
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.toast-slide-enter-from,
.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
}
</style>
