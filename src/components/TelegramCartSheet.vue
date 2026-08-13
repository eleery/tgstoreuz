<template>
  <div class="cart-sheet" :class="{ 'cart-sheet--page': asPage }">
    <!-- Backdrop -->
    <div
      v-if="!asPage"
      class="cart-sheet__backdrop"
      @click="handleClose"
    ></div>

    <!-- Cart Sheet -->
    <div
      class="cart-sheet__container"
      :style="{ backgroundColor: telegramTheme.bg_color }"
    >
      <!-- Handle -->
      <div class="cart-sheet__handle-wrapper">
        <div class="cart-sheet__handle" :style="{ backgroundColor: telegramTheme.section_separator_color }"></div>
      </div>

      <!-- Header -->
      <div class="cart-sheet__header" :style="{ borderColor: telegramTheme.section_separator_color }">
        <div class="cart-sheet__header-content">
          <div>
            <h2 class="cart-sheet__title" :style="{ color: telegramTheme.text_color }">
              Корзина
            </h2>
            <p v-if="telegramUser" class="cart-sheet__subtitle" :style="{ color: telegramTheme.subtitle_text_color }">
              {{ telegramUser.first_name }}, проверьте ваш заказ
            </p>
          </div>
          <button
            @click="handleClose"
            class="cart-sheet__close-btn"
            :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
          >
            <svg class="cart-sheet__close-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Cart Items -->
      <div class="cart-sheet__items">
        <div v-if="items.length > 0" class="cart-sheet__items-list">
          <div
            v-for="(item, index) in items"
            :key="`${item.product.id}-${JSON.stringify(item.selectedVariation)}`"
            class="cart-sheet__item"
            :style="{ backgroundColor: telegramTheme.section_bg_color }"
          >
            <!-- Product Image -->
            <div class="cart-sheet__item-image">
              <img
                v-if="getItemImageUrl(item)"
                :src="getItemImageUrl(item)!"
                :alt="item.product.name"
                class="cart-sheet__item-img"
              >
              <div
                v-else
                class="cart-sheet__item-image-placeholder"
                :style="{ color: telegramTheme.hint_color }"
              >
                <svg class="cart-sheet__item-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>

            <!-- Product Info -->
            <div class="cart-sheet__item-content">
              <div class="cart-sheet__item-name-row">
                <h4 class="cart-sheet__item-title" :style="{ color: telegramTheme.text_color }">
                  {{ item.product.name }}
                </h4>
                <span v-if="item.product.is_preorder_active" class="cart-sheet__item-preorder-badge">
                  Предзаказ
                </span>
              </div>

              <!-- Variations -->
              <div v-if="item.selectedVariation" class="cart-sheet__item-variations">
                <div class="cart-sheet__item-variations-list">
                  <span
                    v-for="(value, key) in item.selectedVariation.attributes"
                    :key="key"
                    class="cart-sheet__item-variation"
                    :style="{
                      backgroundColor: telegramTheme.secondary_bg_color,
                      color: telegramTheme.subtitle_text_color
                    }"
                  >
                    {{ key }}: {{ value }}
                  </span>
                </div>
              </div>

              <!-- Price -->
              <div class="cart-sheet__item-footer">
                <span class="cart-sheet__item-price" :style="{ color: telegramTheme.text_color }">
                  {{ formatPrice(getItemPrice(item)) }} {{ storeCtx.currency }}
                </span>

                <!-- Quantity Controls -->
                <div class="cart-sheet__item-controls">
                  <button
                    @click="updateQuantity(index, item.quantity - 1)"
                    :disabled="item.quantity <= 1"
                    class="cart-sheet__control-btn"
                    :class="{ 'cart-sheet__control-btn--disabled': item.quantity <= 1 }"
                    :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
                  >
                    <svg class="cart-sheet__control-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
                    </svg>
                  </button>

                  <span class="cart-sheet__quantity" :style="{ color: telegramTheme.text_color }">
                    {{ item.quantity }}
                  </span>

                  <button
                    @click="updateQuantity(index, item.quantity + 1)"
                    class="cart-sheet__control-btn"
                    :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
                  >
                    <svg class="cart-sheet__control-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Remove Button -->
            <button
              @click="removeItem(index)"
              class="cart-sheet__remove-btn"
              :style="{ color: telegramTheme.destructive_text_color }"
            >
              <svg class="cart-sheet__remove-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="cart-sheet__empty">
          <div class="cart-sheet__empty-icon" :style="{ color: telegramTheme.hint_color }">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l1.68 7.32a2 2 0 001.95 1.68h9.74a2 2 0 001.95-1.68L23 13M9 19v.01M20 19v.01" />
            </svg>
          </div>
          <h3 class="cart-sheet__empty-title" :style="{ color: telegramTheme.text_color }">
            Корзина пуста
          </h3>
          <p class="cart-sheet__empty-text" :style="{ color: telegramTheme.subtitle_text_color }">
            Добавьте товары в корзину, чтобы оформить заказ
          </p>
          <button
            class="cart-sheet__empty-action"
            :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
            @click="handleClose"
          >
            В магазин
          </button>
        </div>
      </div>

      <!-- Footer -->
      <div v-if="items.length > 0" class="cart-sheet__footer" :style="{ borderColor: telegramTheme.section_separator_color }">
        <!-- Totals -->
        <div class="cart-sheet__totals">
          <div class="cart-sheet__total-row">
            <span class="cart-sheet__total-label" :style="{ color: telegramTheme.subtitle_text_color }">
              Subtotal ({{ totalItemsCount }})
            </span>
            <span class="cart-sheet__total-value" :style="{ color: telegramTheme.text_color }">
              {{ formatPrice(subtotalBeforeDiscount) }} {{ storeCtx.currency }}
            </span>
          </div>

          <div v-if="discount > 0" class="cart-sheet__total-row">
            <span class="cart-sheet__total-label" :style="{ color: telegramTheme.subtitle_text_color }">Скидка на товары</span>
            <span class="cart-sheet__total-value cart-sheet__total-value--accent" :style="{ color: telegramTheme.accent_text_color }">
              -{{ formatPrice(discount) }} {{ storeCtx.currency }}
            </span>
          </div>

          <!-- Promo discount row -->
          <div v-if="appliedPromo && promoDiscount && promoDiscount > 0" class="cart-sheet__total-row cart-sheet__promo-row">
            <span class="cart-sheet__total-label cart-sheet__promo-label">
              🏷️ {{ appliedPromo.name }}
            </span>
            <span class="cart-sheet__total-value cart-sheet__promo-value">
              -{{ formatPrice(promoDiscount) }} {{ storeCtx.currency }}
            </span>
          </div>

          <!-- Delivery fee row -->
          <div v-if="store?.delivery_enabled && deliveryFee && deliveryFee > 0" class="cart-sheet__total-row">
            <span class="cart-sheet__total-label" :style="{ color: telegramTheme.subtitle_text_color }">Доставка</span>
            <span class="cart-sheet__total-value" :style="{ color: telegramTheme.text_color }">
              {{ formatPrice(deliveryFee) }} {{ storeCtx.currency }}
            </span>
          </div>
          <div v-else-if="store?.delivery_enabled && deliveryFee === 0" class="cart-sheet__total-row">
            <span class="cart-sheet__total-label" :style="{ color: telegramTheme.subtitle_text_color }">Доставка</span>
            <span class="cart-sheet__total-value" style="color:#15803d;font-weight:600">Бесплатно</span>
          </div>

          <!-- First order promo row (not yet applied, auto) -->
          <div v-else-if="firstOrderPromo && !appliedPromo" class="cart-sheet__promo-hint">
            🎉 Скидка на первый заказ будет применена автоматически
          </div>

          <div class="cart-sheet__total-row cart-sheet__total-row--main" :style="{ borderColor: telegramTheme.section_separator_color }">
            <span class="cart-sheet__total-label cart-sheet__total-label--main" :style="{ color: telegramTheme.text_color }">Итого</span>
            <span class="cart-sheet__total-value cart-sheet__total-value--main" :style="{ color: telegramTheme.text_color }">{{ formatPrice(total) }} {{ storeCtx.currency }}</span>
          </div>
        </div>

        <!-- Bundle suggestion -->
        <div v-if="bundleSuggestion" class="cart-sheet__bundle-hint">
          📦 Добавьте <strong>{{ bundleSuggestion.missingProductNames.join(', ') }}</strong> и получите скидку <strong>{{ bundleSuggestion.discountText }}</strong> на набор «{{ bundleSuggestion.promoName }}»
        </div>

        <!-- Mixed cart warning -->
        <div v-if="hasMixedCart" class="cart-sheet__preorder-warning">
          ⚠️ В корзине есть товары по предзаказу. Срок доставки может отличаться.
        </div>

        <!-- Checkout Button -->
        <button
          @click="handleCheckout"
          class="cart-sheet__checkout-btn"
          :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
        >
          Оформить заказ
        </button>

        <!-- Store Info -->
        <div v-if="store" class="cart-sheet__store-info">
          <p class="cart-sheet__store-text" :style="{ color: telegramTheme.subtitle_text_color }">
            Заказ будет отправлен в <span class="cart-sheet__store-name">{{ store.name }}</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Store, Product } from '@/stores/store'
import { resolveAssetUrlWithPreset } from '@/utils/assetResolver'
import { useStoreContext } from '@/stores/storeContext'

const storeCtx = useStoreContext()

interface TelegramUser {
  id: number
  is_bot?: boolean
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
}

interface TelegramTheme {
  bg_color: string
  text_color: string
  hint_color: string
  link_color: string
  button_color: string
  button_text_color: string
  secondary_bg_color: string
  header_bg_color: string
  accent_text_color: string
  section_bg_color: string
  section_header_text_color: string
  subtitle_text_color: string
  destructive_text_color: string
  section_separator_color: string
}

interface CartItem {
  product: Product
  quantity: number
  selectedVariation?: any
}

interface PromoApplied {
  id: number
  name: string
  discount_type: 'percent' | 'sum'
  discount_value: number
}

interface BundleSuggestion {
  promoName: string
  discountText: string
  missingProductNames: string[]
}

interface Props {
  items: CartItem[]
  store: Store | null
  telegramTheme: TelegramTheme
  telegramUser: TelegramUser | null
  asPage?: boolean
  appliedPromo?: PromoApplied | null
  promoDiscount?: number
  bundleSuggestion?: BundleSuggestion | null
  firstOrderPromo?: PromoApplied | null
  deliveryFee?: number
}

interface Emits {
  (e: 'close'): void
  (e: 'update-quantity', index: number, quantity: number): void
  (e: 'remove-item', index: number): void
  (e: 'checkout'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Computed properties
const hasMixedCart = computed(() => {
  const hasPreorder = props.items.some(i => i.product.is_preorder_active)
  const hasRegular = props.items.some(i => !i.product.is_preorder_active)
  return hasPreorder && hasRegular
})

const totalItemsCount = computed(() => {
  return props.items.reduce((total, item) => total + item.quantity, 0)
})

const subtotalBeforeDiscount = computed(() => {
  return props.items.reduce((total, item) => {
    const originalPrice = getOriginalPrice(item)
    return total + (originalPrice * item.quantity)
  }, 0)
})

const discount = computed(() => {
  return totalSavings.value
})

const deliveryCost = computed(() => 0)

const subtotal = computed(() => {
  return props.items.reduce((total, item) => {
    const price = getItemPrice(item)
    return total + (price * item.quantity)
  }, 0)
})

const totalSavings = computed(() => {
  return props.items.reduce((savings, item) => {
    const originalPrice = getOriginalPrice(item)
    const currentPrice = getItemPrice(item)
    const discount = (originalPrice - currentPrice) * item.quantity
    return savings + (discount > 0 ? discount : 0)
  }, 0)
})

const total = computed(() => {
  const promoOff = props.promoDiscount ?? 0
  const delivery = (props.deliveryFee && props.deliveryFee > 0) ? props.deliveryFee : 0
  return Math.max(0, subtotal.value + delivery - promoOff)
})

// Methods
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

const getItemImageUrl = (item: CartItem): string | null => {
  const product = item.product
  // Prefer absolute S3 URLs exposed by the API (image_urls / first_image_url);
  // fall back to resolving raw storage keys for older cart entries.
  if (product.image_urls && product.image_urls.length > 0) {
    return product.image_urls[0] ?? null
  }
  if (product.first_image_url) {
    return product.first_image_url
  }
  if (product.images && product.images.length > 0) {
    return resolveAssetUrlWithPreset(product.images[0], 'thumb')
  }
  return null
}

const getItemPrice = (item: CartItem) => {
  if (item.selectedVariation) {
    return item.selectedVariation.sale_price || item.selectedVariation.price
  }
  return item.product.sale_price || item.product.price
}

const getOriginalPrice = (item: CartItem) => {
  if (item.selectedVariation) {
    return item.selectedVariation.price
  }
  return item.product.price
}

const updateQuantity = (index: number, quantity: number) => {
  emit('update-quantity', index, quantity)

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('light')
}

const removeItem = (index: number) => {
  emit('remove-item', index)

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('medium')
}

const handleCheckout = () => {
  emit('checkout')

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('heavy')
}

const handleClose = () => {
  // Unlock body scroll when closing
  document.body.style.overflow = ''
  emit('close')
}
</script>

<style scoped>
.cart-sheet {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
}

.cart-sheet--page {
  position: relative;
  inset: auto;
  z-index: auto;
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: var(--tg-viewport-height, 100vh);
  overflow: hidden;
}

.cart-sheet__backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  transition: opacity 0.3s;
}

.cart-sheet__container {
  position: relative;
  width: 100%;
  max-height: 80vh;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(0);
  transition: transform 0.3s;
  display: flex;
  flex-direction: column;
}

.cart-sheet--page .cart-sheet__container {
  max-height: none;
  height: 100%;
  min-height: 0;
  flex: 1 1 auto;
  border-radius: 0;
  box-shadow: none;
}

.cart-sheet__handle-wrapper {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.cart-sheet__handle {
  width: 48px;
  height: 4px;
  border-radius: 2px;
}

.cart-sheet__header {
  padding: 0 16px 16px;
  border-bottom: 1px solid;
}

.cart-sheet__header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cart-sheet__title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  line-height: 1.4;
}

.cart-sheet__subtitle {
  font-size: 14px;
  margin: 4px 0 0;
  line-height: 1.4;
}

.cart-sheet__close-btn {
  padding: 8px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.cart-sheet__close-btn:hover {
  opacity: 0.8;
}

.cart-sheet__close-btn:active {
  transform: scale(0.95);
}

.cart-sheet__close-icon {
  width: 20px;
  height: 20px;
  display: block;
}

.cart-sheet__items {
  flex: 1;
  overflow-y: auto;
  max-height: 384px;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

.cart-sheet--page .cart-sheet__items {
  max-height: none;
  min-height: 0;
  flex: 1 1 auto;
}

.cart-sheet__items-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cart-sheet__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
}

.cart-sheet__item-image {
  width: 48px;
  height: 48px;
  background-color: #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.cart-sheet__item-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cart-sheet__item-image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-sheet__item-icon {
  width: 24px;
  height: 24px;
}

.cart-sheet__item-content {
  flex: 1;
  min-width: 0;
}

.cart-sheet__item-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cart-sheet__item-variations {
  margin-top: 4px;
}

.cart-sheet__item-variations-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.cart-sheet__item-variation {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.cart-sheet__item-footer {
  margin-top: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cart-sheet__item-price {
  font-size: 14px;
  font-weight: 600;
}

.cart-sheet__item-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cart-sheet__control-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.cart-sheet__control-btn:active:not(.cart-sheet__control-btn--disabled) {
  transform: scale(0.90);
}

.cart-sheet__control-btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cart-sheet__control-icon {
  width: 16px;
  height: 16px;
}

.cart-sheet__quantity {
  width: 32px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
}

.cart-sheet__remove-btn {
  padding: 8px;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: transform 0.2s;
  margin-top: auto;
  margin-bottom: 2px;
}

.cart-sheet__remove-btn:active {
  transform: scale(0.90);
}

.cart-sheet__remove-icon {
  width: 16px;
  height: 16px;
}

.cart-sheet__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 16px;
}

.cart-sheet__empty-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}

.cart-sheet__empty-title {
  font-size: 18px;
  font-weight: 500;
  margin: 0 0 8px;
}

.cart-sheet__empty-text {
  font-size: 14px;
  text-align: center;
  margin: 0;
}

.cart-sheet__empty-action {
  margin-top: 16px;
  min-width: 160px;
  height: 40px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s, opacity 0.15s;
}

.cart-sheet__empty-action:active {
  transform: scale(0.98);
}

.cart-sheet__footer {
  border-top: 1px solid;
  padding: 16px;
}

.cart-sheet--page .cart-sheet__footer {
  padding-bottom: calc(16px + var(--tg-nav-height, 0px) + var(--tg-safe-area-bottom));
}

.cart-sheet__totals {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.cart-sheet__total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}

.cart-sheet__total-row--main {
  border-top: 1px solid;
  padding-top: 8px;
}

.cart-sheet__total-label {
  line-height: 1.4;
}

.cart-sheet__total-label--main {
  font-size: 16px;
  font-weight: 700;
}

.cart-sheet__total-value {
  font-weight: 500;
  line-height: 1.4;
}

.cart-sheet__total-value--accent {
  font-weight: 500;
}

.cart-sheet__total-value--main {
  font-size: 16px;
  font-weight: 700;
}

.cart-sheet__item-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.cart-sheet__item-preorder-badge {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  background-color: #0ea5e9;
  color: white;
  white-space: nowrap;
  flex-shrink: 0;
}

.cart-sheet__promo-row {
  background: #f0fdf4;
  border-radius: 8px;
  padding: 6px 8px;
  margin: 2px 0;
}

.cart-sheet__promo-label {
  font-size: 13px !important;
  color: #15803d !important;
  font-weight: 500;
}

.cart-sheet__promo-value {
  color: #15803d !important;
  font-weight: 600;
}

.cart-sheet__promo-hint {
  font-size: 12px;
  color: #15803d;
  padding: 6px 8px;
  background: #f0fdf4;
  border-radius: 8px;
  margin-bottom: 6px;
}

.cart-sheet__bundle-hint {
  font-size: 12px;
  padding: 10px 12px;
  background: #ede9fe;
  color: #5b21b6;
  border-radius: 10px;
  margin-bottom: 8px;
  line-height: 1.5;
}

.cart-sheet__preorder-warning {
  padding: 10px 12px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 10px;
  font-size: 13px;
  color: #92400e;
  margin-bottom: 10px;
}

.cart-sheet__checkout-btn {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  font-weight: 500;
  font-size: 16px;
  color: white;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.cart-sheet__checkout-btn:hover {
  opacity: 0.9;
}

.cart-sheet__checkout-btn:active {
  transform: scale(0.98);
}

.cart-sheet__store-info {
  margin-top: 12px;
  text-align: center;
}

.cart-sheet__store-text {
  font-size: 12px;
  margin: 0;
}

.cart-sheet__store-name {
  font-weight: 500;
}

/* Custom scrollbar */
.cart-sheet__items::-webkit-scrollbar {
  width: 4px;
}

.cart-sheet__items::-webkit-scrollbar-track {
  background: transparent;
}

.cart-sheet__items::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.cart-sheet__items::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
