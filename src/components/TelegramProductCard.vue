<template>
  <div
    class="product-card"
    :style="{ backgroundColor: telegramTheme.section_bg_color }"
    @click="$emit('view-product', product)"
  >
    <!-- Product Image -->
    <div class="product-card__image">
      <img
        v-if="productImageUrl"
        :src="productImageUrl"
        :alt="product.name"
        class="product-card__img"
        loading="lazy"
      >
      <div
        v-else
        class="product-card__image-placeholder"
        :style="{ color: telegramTheme.hint_color }"
      >
        <svg class="product-card__image-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <!-- Sale Badge -->
      <div v-if="hasSale" class="product-card__badge product-card__badge--sale">
        <span class="product-card__badge-text">
          -{{ salePercent }}%
        </span>
      </div>

      <!-- Featured Badge -->
      <div v-if="product.is_featured" class="product-card__badge product-card__badge--featured" title="Рекомендуем">
        <svg class="product-card__featured-icon" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
        </svg>
      </div>

      <!-- Pre-order Badge -->
      <div v-if="isPreorder && isInStock" class="product-card__badge product-card__badge--preorder">
        <span class="product-card__badge-text product-card__badge-text--preorder">
          {{ product.preorder_only ? 'Предзаказ' : 'Предзаказ' }}
        </span>
      </div>

      <!-- Out of Stock Overlay -->
      <div v-if="!isInStock && !isPreorder" class="product-card__overlay">
        <span class="product-card__overlay-text">
          Нет в наличии
        </span>
      </div>
      <!-- Pre-order limit reached overlay -->
      <div v-else-if="isPreorder && isPreorderSoldOut" class="product-card__overlay">
        <span class="product-card__overlay-text">
          Набор завершён
        </span>
      </div>
    </div>

    <!-- Product Info -->
    <div class="product-card__content">
      <!-- Product Name -->
      <h3
        class="product-card__title"
        :style="{ color: telegramTheme.text_color }"
      >
        {{ product.name }}
      </h3>

      <!-- KBJU Info for Food (compact) -->
      <div v-if="product.is_food && hasNutritionInfo" class="product-card__nutrition" :style="{ color: telegramTheme.subtitle_text_color }">
        <span v-if="product.calories">{{ product.calories }} ккал</span>
        <span v-if="product.proteins" class="product-card__nutrition-item">
          Б: {{ product.proteins }}г
        </span>
      </div>

      <!-- Variations Info -->
      <div v-if="hasVariations">
        <span class="product-card__variations" :style="{ color: telegramTheme.hint_color }">
          {{ product.variations?.length }} вариантов
        </span>
      </div>

      <!-- Pre-order delivery date -->
      <div v-if="isPreorder && product.preorder_delivery_date" class="product-card__preorder-date" :style="{ color: telegramTheme.hint_color }">
        Ожидается {{ formatDeliveryDate(product.preorder_delivery_date) }}
      </div>
      <!-- Pre-order spots left -->
      <div v-if="isPreorder && product.preorder_spots_left !== null && product.preorder_spots_left <= 10" class="product-card__preorder-spots" :style="{ color: '#f59e0b' }">
        Осталось {{ product.preorder_spots_left }} мест
      </div>

      <!-- Price -->
      <div class="product-card__footer">
        <div class="product-card__price-wrapper">
          <div v-if="hasSale" class="product-card__price-group">
            <span class="product-card__price-old" :style="{ color: telegramTheme.hint_color }">
              {{ formatPrice(product.price) }}
            </span>
            <span class="product-card__price-sale">
              {{ formatPrice(currentPrice) }}
            </span>
          </div>
          <div v-else>
            <span class="product-card__price" :style="{ color: telegramTheme.text_color }">
              {{ formatPrice(currentPrice) }}
            </span>
          </div>
          <div class="product-card__currency" :style="{ color: telegramTheme.hint_color }">
            {{ storeCtx.currency }}
          </div>
        </div>

        <!-- Pre-order Button (no variations) -->
        <button
          v-if="isPreorder && !hasVariations && !isPreorderSoldOut"
          @click.stop="handleAddToCart"
          class="product-card__btn product-card__btn--preorder"
          :style="{ backgroundColor: '#0ea5e9' }"
        >
          <svg class="product-card__btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>

        <!-- Pre-order Button (with variations) -->
        <button
          v-else-if="isPreorder && hasVariations && !isPreorderSoldOut"
          @click.stop="$emit('view-product', product)"
          class="product-card__btn product-card__btn--preorder"
          :style="{ backgroundColor: '#0ea5e9' }"
        >
          <svg class="product-card__btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </button>

        <!-- Add to Cart Button -->
        <button
          v-else-if="!isPreorder && !hasVariations && isInStock"
          @click.stop="handleAddToCart"
          class="product-card__btn"
          :style="{ backgroundColor: storeColors.primary }"
        >
          <svg class="product-card__btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>

        <!-- View Options Button (for variations) -->
        <button
          v-else-if="!isPreorder && hasVariations && isInStock"
          @click.stop="$emit('view-product', product)"
          class="product-card__btn"
          :style="{ backgroundColor: storeColors.primary }"
        >
          <svg class="product-card__btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/stores/store'
import { resolveAssetUrl, resolveAssetUrlWithFallback } from '@/utils/assetResolver'
import { useStoreContext } from '@/stores/storeContext'

const storeCtx = useStoreContext()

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

interface Props {
  product: Product
  storeColors: {
    primary: string
    secondary: string
  }
  telegramTheme: TelegramTheme
}

interface Emits {
  (e: 'add-to-cart', product: Product, quantity?: number): void
  (e: 'view-product', product: Product): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Computed properties
const isPreorder = computed(() => props.product.is_preorder_active)

const isPreorderSoldOut = computed(() => {
  if (!isPreorder.value) return false
  const spots = props.product.preorder_spots_left
  return spots !== null && spots <= 0
})

const hasSale = computed(() => props.product.is_on_sale)

const currentPrice = computed(() => Number(props.product.effective_price))

const salePercent = computed(() => {
  if (!hasSale.value) return 0
  return props.product.discount_percentage ??
    Math.round(((props.product.price - currentPrice.value) / props.product.price) * 100)
})

const hasVariations = computed(() => {
  return props.product.variations && props.product.variations.length > 0
})

const isInStock = computed(() => {
  if (hasVariations.value) {
    return props.product.variations!.some(variation => {
      const isActive = variation.is_active !== false
      // If stock_quantity is explicitly 0, it's out of stock regardless of track_quantity
      const hasStock = (typeof variation.stock_quantity === 'number')
        ? variation.stock_quantity > 0
        : !variation.track_quantity
      return isActive && hasStock
    })
  }
  return props.product.track_quantity ? props.product.stock_quantity > 0 : true
})

const hasNutritionInfo = computed(() => {
  return props.product.calories || props.product.proteins || props.product.fats || props.product.carbohydrates
})

const productImageUrl = computed(() => {
  // Prefer absolute S3 URLs (first_image_url / image_urls); raw keys as fallback.
  const p = props.product
  if (p.first_image_url) return p.first_image_url
  if (p.image_urls && p.image_urls.length > 0) return p.image_urls[0]
  if (p.images && p.images.length > 0) return resolveAssetUrlWithFallback(p.images[0])
  return null
})

// Methods
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

const formatDeliveryDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  } catch {
    return dateStr
  }
}

const handleAddToCart = () => {
  if (!isInStock.value) return

  emit('add-to-cart', props.product, 1)

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('light')
}
</script>

<style scoped>
.product-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s;
  cursor: pointer;
}

.product-card:active {
  transform: scale(0.95);
}

@media (hover: hover) {
  .product-card:hover {
    transform: translateY(-2px);
  }
}

/* Product Image */
.product-card__image {
  aspect-ratio: 1;
  background-color: #f3f4f6;
  position: relative;
  overflow: hidden;
}

.product-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-card__image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-card__image-icon {
  width: 48px;
  height: 48px;
}

/* Badges */
.product-card__badge {
  position: absolute;
  top: 8px;
}

.product-card__badge--sale {
  left: 8px;
}

.product-card__badge--featured {
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFC02E 0%, #FF8A00 100%);
  color: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
}

.product-card__badge-text {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 24px;
  font-size: 12px;
  font-weight: 500;
  background-color: #ef4444;
  color: white;
}

.product-card__featured-icon {
  display: block;
}

/* Out of Stock Overlay */
.product-card__overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-card__overlay-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 4px 12px;
  border-radius: 24px;
}

/* Product Content */
.product-card__content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Product Title */
.product-card__title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Nutrition Info */
.product-card__nutrition {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.product-card__nutrition-item {
  display: flex;
  align-items: center;
}

/* Variations */
.product-card__variations {
  font-size: 12px;
}

/* Price Section */
.product-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-card__price-wrapper {
  flex: 1;
}

.product-card__price-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-card__price-old {
  font-size: 12px;
  text-decoration: line-through;
}

.product-card__price-sale {
  font-size: 14px;
  font-weight: 700;
  color: #dc2626;
}

.product-card__price {
  font-size: 14px;
  font-weight: 700;
}

.product-card__currency {
  font-size: 12px;
}

.product-card__badge--preorder {
  left: 8px;
  top: 8px;
}

.product-card__badge-text--preorder {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 24px;
  font-size: 12px;
  font-weight: 500;
  background-color: #0ea5e9;
  color: white;
}

.product-card__preorder-date {
  font-size: 11px;
  font-style: italic;
}

.product-card__preorder-spots {
  font-size: 11px;
  font-weight: 600;
}

/* Add to Cart Button */
.product-card__btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border: none;
  cursor: pointer;
  transition: transform 0.2s;
}

.product-card__btn:active {
  transform: scale(0.90);
}

.product-card__btn-icon {
  width: 16px;
  height: 16px;
}
</style>
