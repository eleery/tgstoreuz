<template>
  <div
    class="tg-product-card "
    :style="cardStyle"
    @click="handleCardClick"
  >
    <!-- Product Image -->
    <div class="tg-product-card__image">
      <img
        v-if="imageUrl"
        :src="imageUrl"
        :alt="product.name"
        class="tg-product-card__img rounded-[5px]"
        loading="lazy"
      >
      <div v-else class="tg-product-card__placeholder" :style="{ color: theme.hint_color }">
        <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>

      <!-- Top-left badges: system + custom top-left image tags -->
      <div class="tg-product-card__badges-tl">
        <div v-if="hasSale" class="tg-product-card__badge tg-product-card__badge--sale" :style="{ backgroundColor: storeColors.primary, color: theme.text_color }">-{{ salePercent }}%</div>
        <div v-if="isLowStock && !isOutOfStock" class="tg-product-card__badge tg-product-card__badge--low-stock" :style="{ backgroundColor: storeColors.secondary }">Заканчивается</div>
        <div
          v-for="tag in topLeftImageTags"
          :key="tag.id"
          class="tg-product-card__img-tag"
          :style="{ backgroundColor: tag.bg_color, color: tag.text_color }"
        >{{ tag.text }}</div>
      </div>

      <!-- Featured Badge -->
      <div v-if="product.is_featured" class="tg-product-card__badge--featured" title="Рекомендуем">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
        </svg>
      </div>

      <!-- Bottom-left: custom image tags -->
      <div v-if="bottomLeftImageTags.length" class="tg-product-card__badges-bl">
        <div
          v-for="tag in bottomLeftImageTags"
          :key="tag.id"
          class="tg-product-card__img-tag"
          :style="{ backgroundColor: tag.bg_color, color: tag.text_color }"
        >{{ tag.text }}</div>
      </div>

      <!-- Out of Stock Overlay -->
      <div v-if="isOutOfStock && !storeContext.isDirectOrder" class="tg-product-card__overlay">
        <span class="tg-product-card__overlay-text">Нет в наличии</span>
      </div>
    </div>

    <!-- Product Info -->
    <div class="tg-product-card__content py-[8px] px-[8px]">
      <h3 class="tg-product-card__title" :style="{ color: theme.text_color }">
        {{ product.name }}
      </h3>

      <!-- Short description -->
      <p v-if="storeContext.showProductDescription && product.short_description" class="tg-product-card__short-desc" :style="{ color: theme.hint_color }">
        {{ product.short_description }}
      </p>

      <!-- Promo tags (icon + text, max 2) -->
      <div v-if="product.promo_tags && product.promo_tags.length" class="tg-product-card__promo-tags">
        <div v-for="tag in product.promo_tags.slice(0, 2)" :key="tag.id" class="tg-product-card__promo-tag">
          <svg
            v-if="tag.icon_type === 'icon' && tag.icon_name"
            viewBox="0 0 24 24"
            fill="none"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="tg-product-card__promo-icon"
            :style="{ stroke: tag.icon_color || tag.text_color, color: tag.icon_color || tag.text_color }"
            v-html="getIconSvg(tag.icon_name)"
          ></svg>
          <img
            v-else-if="tag.icon_type === 'image' && tag.icon_url"
            :src="tag.icon_url"
            class="tg-product-card__promo-img"
          />
          <span :style="{ color: tag.text_color }">{{ tag.text }}</span>
        </div>
      </div>

      <!-- Nutrition (for food) -->
      <div v-if="product.is_food && hasNutrition" class="tg-product-card__nutrition" :style="{ color: theme.subtitle_text_color }">
        <span v-if="product.calories">{{ product.calories }} ккал</span>
        <span v-if="product.proteins">Б: {{ product.proteins }}г</span>
      </div>

      <!-- Variations hint -->
      <div v-if="hasVariations" class="tg-product-card__variations" :style="{ color: theme.hint_color }">
        {{ product.variations?.length }} вариантов
      </div>

      <!-- Footer: Price + Actions -->
      <div class="tg-product-card__footer">
        <div class="tg-product-card__price-block">
          <TgPrice
            :price="currentPrice"
            :old-price="hasSale ? Number(product.price) : null"
            :price-unit="product.price_unit"
            size="sm"
          />
        </div>

        <!-- Quantity controls (if in cart and in stock, cart mode only) -->
        <div  v-if="quantity > 0 && !isOutOfStock && !storeContext.isDirectOrder"
              class="tg-product-card__qty"
              @click.stop
              :style="{ backgroundColor: storeColors.primary }">
          <button
            class="tg-product-card__qty-btn"
            :style="{ backgroundColor: storeColors.primary }"
            @click="handleDecrement"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M5 12h14" />
            </svg>
          </button>
          <span class="tg-product-card__qty-value">
            {{ quantity }}
          </span>
          <button
            class="tg-product-card__qty-btn"
            :style="{ backgroundColor: storeColors.primary }"
            @click="handleIncrement"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>

        <!-- Add to cart button (disabled when out of stock) -->
        <button
          v-else
          class="tg-product-card__add-btn w-100"
          :class="{ 'tg-product-card__add-btn--disabled': isOutOfStock && !storeContext.isDirectOrder }"
          :style="{
            backgroundColor: (isOutOfStock && !storeContext.isDirectOrder) ? theme.hint_color : storeColors.primary,
            color: 'white'
          }"
          :disabled="isOutOfStock && !storeContext.isDirectOrder"
          @click.stop="handleAddToCart"
        >
          <svg v-if="!storeContext.isDirectOrder" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <g clip-path="url(#clip0_12798_270)">
              <path d="M13.2492 2.37825C13.0852 2.18134 12.8797 2.02297 12.6476 1.91439C12.4154 1.80581 12.1621 1.74969 11.9058 1.75H2.4745L2.45 1.54525C2.39986 1.11966 2.19531 0.72726 1.87512 0.442445C1.55493 0.15763 1.14137 0.00019938 0.712833 0L0.583333 0C0.428624 0 0.280251 0.0614582 0.170854 0.170854C0.0614582 0.280251 0 0.428624 0 0.583333C0 0.738043 0.0614582 0.886416 0.170854 0.995812C0.280251 1.10521 0.428624 1.16667 0.583333 1.16667H0.712833C0.855711 1.16669 0.993613 1.21914 1.10038 1.31408C1.20715 1.40903 1.27537 1.53985 1.29208 1.68175L2.09475 8.50675C2.17808 9.21654 2.51911 9.87104 3.05311 10.346C3.58711 10.821 4.27692 11.0833 4.99158 11.0833H11.0833C11.238 11.0833 11.3864 11.0219 11.4958 10.9125C11.6052 10.8031 11.6667 10.6547 11.6667 10.5C11.6667 10.3453 11.6052 10.1969 11.4958 10.0875C11.3864 9.97812 11.238 9.91667 11.0833 9.91667H4.99158C4.63053 9.91565 4.27863 9.80299 3.98413 9.59412C3.68962 9.38525 3.46693 9.0904 3.34658 8.75H10.2999C10.9838 8.75004 11.6459 8.5098 12.1706 8.07125C12.6953 7.63271 13.0492 7.02374 13.1705 6.35075L13.6284 3.81092C13.6741 3.55892 13.6639 3.29996 13.5983 3.05237C13.5328 2.80479 13.4136 2.57464 13.2492 2.37825ZM12.4833 3.60383L12.0248 6.14367C11.952 6.54792 11.7393 6.91366 11.4239 7.17687C11.1086 7.44007 10.7107 7.58396 10.2999 7.58333H3.16108L2.61217 2.91667H11.9058C11.9915 2.91615 12.0763 2.93453 12.1541 2.97048C12.2318 3.00644 12.3008 3.05909 12.3559 3.12469C12.411 3.19029 12.451 3.26723 12.4731 3.35005C12.4951 3.43286 12.4986 3.51951 12.4833 3.60383Z" fill="currentColor"/>
              <path d="M4.08366 14C4.72799 14 5.25033 13.4777 5.25033 12.8333C5.25033 12.189 4.72799 11.6667 4.08366 11.6667C3.43933 11.6667 2.91699 12.189 2.91699 12.8333C2.91699 13.4777 3.43933 14 4.08366 14Z" fill="currentColor"/>
              <path d="M9.91667 14C10.561 14 11.0833 13.4777 11.0833 12.8333C11.0833 12.189 10.561 11.6667 9.91667 11.6667C9.27233 11.6667 8.75 12.189 8.75 12.8333C8.75 13.4777 9.27233 14 9.91667 14Z" fill="currentColor"/>
            </g>
            <defs>
              <clipPath id="clip0_12798_270">
                <rect width="14" height="14" fill="white"/>
              </clipPath>
            </defs>
          </svg>
          {{ storeContext.ctaLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const hexToRgb = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r}, ${g}, ${b}`
}
import type { Product } from '@/stores/store'
import { resolveAssetUrlWithPreset } from '@/utils/assetResolver'
import { useTheme, hapticFeedback, formatPrice } from './useTheme'
import { useStoreContext } from '@/stores/storeContext'
import { getIconSvg } from '@/utils/promoIcons'
import TgPrice from './TgPrice.vue'

interface Props {
  product: Product
  quantity?: number
  lowStockThreshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  quantity: 0,
  lowStockThreshold: 5
})

const emit = defineEmits<{
  click: [product: Product]
  'add-to-cart': [product: Product]
  'update-quantity': [product: Product, quantity: number]
}>()

const { theme, storeColors } = useTheme()
const storeContext = useStoreContext()

const cardStyle = computed(() => {
  const rgb = hexToRgb(theme.value.hint_color || '#999999')
  return {
    backgroundColor: theme.value.secondary_bg_color,
    border: `1px solid ${theme.value.section_separator_color}`,
    borderRadius: '18px',
    boxShadow: `0 8px 24px rgba(${rgb}, 0.08)`,
  }
})

// Computed
const imageUrl = computed(() => {
  const url = props.product.image_urls?.[0] || props.product.images?.[0]
  return url ? resolveAssetUrlWithPreset(url, 'card') : null
})

const hasSale = computed(() => Number(props.product.effective_price) < Number(props.product.price))

const currentPrice = computed(() => Number(props.product.effective_price))

const salePercent = computed(() => {
  if (!hasSale.value) return 0
  return props.product.discount_percentage ??
    Math.round(((props.product.price - currentPrice.value) / props.product.price) * 100)
})

const hasVariations = computed(() => {
  return props.product.variations && props.product.variations.length > 0
})

const isOutOfStock = computed(() => {
  if (hasVariations.value) {
    return !props.product.variations!.some(v => v.is_active !== false && v.stock_quantity > 0)
  }
  return props.product.track_quantity ? props.product.stock_quantity <= 0 : false
})

const isLowStock = computed(() => {
  if (isOutOfStock.value) return false
  if (hasVariations.value) {
    const totalStock = props.product.variations!.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
    return totalStock > 0 && totalStock <= props.lowStockThreshold
  }
  return props.product.track_quantity && props.product.stock_quantity > 0 && props.product.stock_quantity <= props.lowStockThreshold
})

const hasNutrition = computed(() => {
  return props.product.calories || props.product.proteins || props.product.fats || props.product.carbohydrates
})

const topLeftImageTags = computed(() =>
  (props.product.image_tags || []).filter(t => t.position === 'top-left')
)

const bottomLeftImageTags = computed(() =>
  (props.product.image_tags || []).filter(t => t.position === 'bottom-left')
)

// Methods
const handleCardClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (target.closest('button')) return
  emit('click', props.product)
}

const handleAddToCart = () => {
  hapticFeedback('light')
  emit('add-to-cart', props.product)
}

const handleIncrement = () => {
  hapticFeedback('light')
  emit('update-quantity', props.product, props.quantity + 1)
}

const handleDecrement = () => {
  hapticFeedback('light')
  emit('update-quantity', props.product, props.quantity - 1)
}
</script>

<style scoped>
.tg-product-card {
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.tg-product-card:active {
  transform: scale(0.97);
}

/* Image */
.tg-product-card__image {
  aspect-ratio: 1;
  background: #f3f4f6;
  position: relative;
  overflow: hidden;
  height: 155px;
  width: 100%;
}

.tg-product-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tg-product-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Badges: top-left stack */
.tg-product-card__badges-tl {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
}

/* Badges: bottom-left stack */
.tg-product-card__badges-bl {
  position: absolute;
  bottom: 8px;
  left: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
}

.tg-product-card__badge {
  padding: 3px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.tg-product-card__badge--sale {
}

.tg-product-card__badge--low-stock {
  background: #f59e0b;
  color: white;
}

.tg-product-card__badge--featured {
  position: absolute;
  top: 8px;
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

.tg-product-card__img-tag {
  padding: 3px 8px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  display: inline-block;
}

/* Out of Stock Overlay */
.tg-product-card__overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.tg-product-card__overlay-text {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

/* Content */
.tg-product-card__content { 
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-2);
  margin-top: 10px;
  height: 155px;
}

.tg-product-card__title {
  color: #4E4E4E; 
  font-size: 15px; 
  font-weight: 400;
  line-height: 120%; 
  letter-spacing: -0.3px;
  margin: 0 0 2px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 36px;
}

.tg-product-card__short-desc {
  font-size: 11px;
  font-weight: 400;
  line-height: 1.4;
  color: #9C9C9C;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

.tg-product-card__promo-tags {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px 6px;
}

.tg-product-card__promo-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  min-width: 0;
}

.tg-product-card__promo-tag span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tg-product-card__promo-icon {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.tg-product-card__promo-img {
  width: 12px;
  height: 12px;
  object-fit: contain;
  flex-shrink: 0;
}

.tg-product-card__nutrition,
.tg-product-card__variations {
  color: #9C9C9C; 
  font-size: 12px; 
  font-weight: 300;
  line-height: 150%; 
  letter-spacing: -0.24px; 
  display: flex;
  gap: var(--tg-spacing-2);
}

/* Footer */
.tg-product-card__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--tg-spacing-2);
  margin-top: auto;
  flex-wrap: wrap;
}

.tg-product-card__price-block {
  display: flex;
  flex-direction: column;
  gap: 2px; 
  min-width: 0;
  width: 100%;
}

.tg-product-card__price-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
}

.tg-product-card__price-unit {
  font-size: 11px;
  font-weight: 400;
  white-space: nowrap;
}

.tg-product-card__savings {
  font-size: 11px;
  font-weight: 500;
  color: #16a34a;
  white-space: nowrap;
}

/* Add button */
.tg-product-card__add-btn {
  height: 36px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.15s, opacity 0.15s;
  gap: 8px;
  color: white;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  line-height: 150%;
  letter-spacing: -0.28px;
  border-radius: 18px;
}

.tg-product-card__add-btn:active:not(:disabled) {
  transform: scale(0.9);
}

.tg-product-card__add-btn--disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* Quantity controls */
.tg-product-card__qty {
  display: flex;
  align-items: center;
  gap: var(--tg-spacing-2);
  justify-content: space-between;
  width: 100%;
  height: 36px;
  border-radius: 4px;
}

.tg-product-card__qty-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: transform 0.15s;
}

.tg-product-card__qty-btn:active {
  transform: scale(0.9);
}

.tg-product-card__qty-value {
  color: #FFF; 
  font-size: 16px; 
  font-weight: 500;
  line-height: 26px;  
  letter-spacing: -0.32px;
  min-width: 20px;
  text-align: center;
}
</style>
