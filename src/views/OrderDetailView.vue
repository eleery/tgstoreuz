<template>
  <div class="od-page" :style="{ backgroundColor: theme.bg_color }">

    <!-- Header -->
    <header class="od-header" :style="{ backgroundColor: theme.secondary_bg_color, borderBottomColor: theme.section_separator_color }">
      <button class="od-back" :style="{ color: theme.text_color }" @click="goBack" aria-label="Назад">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <h1 class="od-header-title" :style="{ color: theme.text_color }">
        {{ order ? `Заказ #${order.id}` : 'Заказ' }}
      </h1>
      <span class="od-header-spacer" />
    </header>

    <!-- Loading -->
    <div v-if="loading" class="od-loading">
      <div class="od-spinner" :style="{ borderTopColor: primaryColor }"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error || !order" class="od-empty">
      <p class="od-empty-title" :style="{ color: theme.text_color }">Не удалось загрузить заказ</p>
      <p class="od-empty-desc" :style="{ color: theme.hint_color }">{{ error || 'Заказ не найден' }}</p>
      <button class="od-btn" :style="{ backgroundColor: primaryColor }" @click="loadOrder">Повторить</button>
    </div>

    <!-- Content -->
    <div v-else class="od-content">

      <!-- Status + date -->
      <section class="od-section" :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }">
        <div class="od-status-row">
          <span class="od-status-badge" :style="statusBadgeStyle(order.status)">{{ statusLabel(order.status) }}</span>
          <span class="od-date" :style="{ color: theme.hint_color }">{{ formatDate(order.created_at) }}</span>
        </div>
      </section>

      <!-- Items -->
      <section class="od-section" :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }">
        <h2 class="od-section-title" :style="{ color: theme.hint_color }">ТОВАРЫ</h2>
        <div class="od-items">
          <div v-for="(item, idx) in order.items" :key="idx" class="od-item">
            <div class="od-item-main">
              <span class="od-item-name" :style="{ color: theme.text_color }">
                {{ item.product?.name || item.product_name || `Товар #${item.product_id}` }}
              </span>
              <span v-if="item.variation_name || item.variation_value" class="od-item-variation" :style="{ color: theme.hint_color }">
                {{ [item.variation_name, item.variation_value].filter(Boolean).join(': ') }}
              </span>
              <span class="od-item-qty-price" :style="{ color: theme.hint_color }">
                {{ formatPrice(item.price) }} {{ currency }} × {{ item.quantity }}
              </span>
            </div>
            <span class="od-item-total" :style="{ color: theme.text_color }">
              {{ formatPrice(item.price * item.quantity) }} {{ currency }}
            </span>
          </div>
        </div>
      </section>

      <!-- Delivery / contacts -->
      <section
        v-if="hasDeliveryInfo"
        class="od-section"
        :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }"
      >
        <h2 class="od-section-title" :style="{ color: theme.hint_color }">ДОСТАВКА</h2>
        <div class="od-rows">
          <div v-if="order.customer_name" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Получатель</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ order.customer_name }}</span>
          </div>
          <div v-if="order.phone" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Телефон</span>
            <a class="od-row-value od-row-link" :style="{ color: primaryColor }" :href="`tel:${order.phone}`">{{ order.phone }}</a>
          </div>
          <div v-if="fullAddress" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Адрес</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ fullAddress }}</span>
          </div>
          <div v-if="order.delivery_slot" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Время</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ order.delivery_slot }}</span>
          </div>
          <div v-if="order.comment" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Комментарий</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ order.comment }}</span>
          </div>
        </div>
      </section>

      <!-- Custom checkout fields -->
      <section
        v-if="customFields.length"
        class="od-section"
        :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }"
      >
        <h2 class="od-section-title" :style="{ color: theme.hint_color }">АНКЕТА</h2>
        <div class="od-rows">
          <div v-for="(field, idx) in customFields" :key="idx" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">{{ field.label }}</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ field.value }}</span>
          </div>
        </div>
      </section>

      <!-- Totals -->
      <section class="od-section" :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }">
        <div class="od-rows">
          <div v-if="order.subtotal_price" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Сумма товаров</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ formatPrice(order.subtotal_price) }} {{ currency }}</span>
          </div>
          <div v-if="Number(order.discount_amount) > 0" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">
              Скидка<template v-if="order.promo_code"> ({{ order.promo_code }})</template>
            </span>
            <span class="od-row-value" style="color:#059669">−{{ formatPrice(order.discount_amount) }} {{ currency }}</span>
          </div>
          <div v-if="Number(order.delivery_fee) > 0" class="od-row">
            <span class="od-row-label" :style="{ color: theme.hint_color }">Доставка</span>
            <span class="od-row-value" :style="{ color: theme.text_color }">{{ formatPrice(order.delivery_fee) }} {{ currency }}</span>
          </div>
          <div class="od-row od-row--total">
            <span class="od-row-label" :style="{ color: theme.text_color }">Итого</span>
            <span class="od-row-value od-total" :style="{ color: theme.text_color }">{{ formatPrice(order.total_amount) }} {{ currency }}</span>
          </div>
        </div>
      </section>

      <!-- Repeat -->
      <div class="od-actions">
        <button
          class="od-repeat-btn"
          :disabled="repeating"
          :style="{ backgroundColor: primaryColor }"
          @click="repeatOrder"
        >
          <span v-if="repeating" class="od-repeat-spinner"></span>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 .49-3.79" />
          </svg>
          <span>{{ repeating ? 'Добавляем…' : 'Заказать снова' }}</span>
        </button>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="od-toast">
      <div v-if="toastVisible" class="od-toast" :class="`od-toast--${toastType}`">{{ toastMsg }}</div>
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
const orderId = computed(() => String(route.params.orderId || ''))

const theme = computed(() => ({
  bg_color: storeContext.bgColor || '#F6F7F9',
  text_color: storeContext.textColor || '#000000',
  hint_color: storeContext.hintColor || '#999999',
  secondary_bg_color: storeContext.secondaryBgColor || '#FFFFFF',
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
  address: string | null
  house_number: string | null
  apartment_number: string | null
  entrance_number: string | null
  floor_number: string | null
  comment: string | null
  checkout_form_data: Record<string, any> | null
  total_amount: number
  subtotal_price: number | null
  discount_amount: number | null
  promo_code: string | null
  delivery_fee: number | null
  delivery_slot: string | null
  status: string
  created_at: string
  items: OrderItem[]
}

const order = ref<OrderRecord | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const repeating = ref(false)

const cart = useTelegramCart({ slug: storeSlug.value, enableLocalStorage: true, enableServerSync: false })

const fullAddress = computed(() => {
  if (!order.value) return ''
  const parts = [
    order.value.address,
    order.value.house_number ? `д. ${order.value.house_number}` : '',
    order.value.apartment_number ? `кв. ${order.value.apartment_number}` : '',
    order.value.entrance_number ? `подъезд ${order.value.entrance_number}` : '',
    order.value.floor_number ? `этаж ${order.value.floor_number}` : '',
  ].filter(Boolean)
  return parts.join(', ')
})

const hasDeliveryInfo = computed(() => {
  const o = order.value
  if (!o) return false
  return !!(o.customer_name || o.phone || fullAddress.value || o.delivery_slot || o.comment)
})

const customFields = computed<{ label: string; value: string }[]>(() => {
  const data = order.value?.checkout_form_data
  if (!data || typeof data !== 'object') return []
  return Object.entries(data)
    .filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
    .map(([k, v]) => ({ label: k, value: String(v) }))
})

const loadOrder = async () => {
  let token = localStorage.getItem('telegram_token')
  if (!token) {
    try { await telegramAuth.initFromTelegramWebApp() } catch { /* ignore */ }
    token = localStorage.getItem('telegram_token')
  }
  if (!token) {
    error.value = 'Откройте магазин через Telegram'
    loading.value = false
    return
  }

  loading.value = true
  error.value = null
  try {
    const data = await apiRequest<{ success: boolean; data: OrderRecord }>({
      url: `/telegram/orders/${orderId.value}`,
      method: 'get',
    })
    if (data?.success) {
      order.value = data.data
    } else {
      error.value = 'Заказ не найден'
    }
  } catch (e: any) {
    error.value = e?.message || 'Не удалось загрузить заказ'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'mini-orders', params: { storeSlug: storeSlug.value } })
}

const toastVisible = ref(false)
const toastMsg = ref('')
const toastType = ref<'info' | 'warn'>('info')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string, type: 'info' | 'warn' = 'info') {
  toastMsg.value = msg
  toastType.value = type
  toastVisible.value = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastVisible.value = false }, 3500)
}

const repeatOrder = async () => {
  if (!order.value || repeating.value) return
  repeating.value = true

  const addedNames: string[] = []
  const skippedNames: string[] = []

  await Promise.allSettled(
    order.value.items.map(async (item) => {
      const productName = item.product?.name || item.product_name || `Товар #${item.product_id}`
      try {
        const res = await apiRequest<{ success: boolean; data: any }>({
          url: `/public/products/${item.product_id}`,
          method: 'get',
        })
        const product = res?.data
        if (!product || !product.is_active || product.is_service) {
          skippedNames.push(productName)
          return
        }
        let variation: any = null
        if (item.variation_id && product.variations?.length) {
          variation = product.variations.find((v: any) => v.id === item.variation_id) ?? null
          if (!variation) {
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

  repeating.value = false

  if (addedNames.length === 0) {
    showToast('Товары из этого заказа недоступны', 'warn')
    return
  }

  if (skippedNames.length > 0) {
    showToast(`Недоступно: ${skippedNames.join(', ')}`, 'warn')
    setTimeout(() => router.push({ name: 'mini-cart', params: { storeSlug: storeSlug.value } }), 1800)
  } else {
    router.push({ name: 'mini-cart', params: { storeSlug: storeSlug.value } })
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
    return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return iso
  }
}

const formatPrice = (price: number | null | undefined): string => Number(price || 0).toLocaleString('ru-RU')

onMounted(loadOrder)
</script>

<style scoped>
.od-page {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  display: flex;
  flex-direction: column;
}

.od-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 12px;
  border-bottom: 0.5px solid;
  position: sticky;
  top: 0;
  z-index: 10;
}

.od-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: none;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
}

.od-header-title {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}

.od-header-spacer {
  width: 34px;
  flex-shrink: 0;
}

/* Loading / error */
.od-loading,
.od-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  gap: 8px;
  text-align: center;
}

.od-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: od-spin 0.8s linear infinite;
}

@keyframes od-spin {
  to { transform: rotate(360deg); }
}

.od-empty-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.od-empty-desc {
  font-size: 14px;
  margin: 0 0 16px;
}

.od-btn {
  height: 44px;
  padding: 0 28px;
  border-radius: 12px;
  border: none;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

/* Content */
.od-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
}

.od-section {
  border-radius: 16px;
  border: 1px solid;
  padding: 14px;
}

.od-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  margin: 0 0 10px;
}

.od-status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.od-status-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.od-date {
  font-size: 13px;
}

/* Items */
.od-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.od-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.od-item-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.od-item-name {
  font-size: 14px;
  font-weight: 500;
}

.od-item-variation {
  font-size: 12px;
}

.od-item-qty-price {
  font-size: 12px;
}

.od-item-total {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

/* Rows */
.od-rows {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.od-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.od-row-label {
  font-size: 13px;
  flex-shrink: 0;
}

.od-row-value {
  font-size: 13px;
  text-align: right;
  word-break: break-word;
}

.od-row-link {
  text-decoration: none;
}

.od-row--total {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
}

.od-row--total .od-row-label {
  font-size: 15px;
  font-weight: 600;
}

.od-total {
  font-size: 17px;
  font-weight: 700;
}

/* Actions */
.od-actions {
  padding: 4px 0 8px;
}

.od-repeat-btn {
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: opacity 0.15s;
}

.od-repeat-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.od-repeat-btn:active:not(:disabled) {
  opacity: 0.85;
}

.od-repeat-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: od-spin 0.7s linear infinite;
}

/* Toast */
.od-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100vw - 32px);
  padding: 11px 16px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
  z-index: 9999;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.18);
}

.od-toast--info { background: #1f2937; color: #fff; }
.od-toast--warn { background: #92400e; color: #fff; }

.od-toast-enter-active,
.od-toast-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.od-toast-enter-from,
.od-toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
}
</style>
