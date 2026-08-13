<template>
  <div class="product-modal">
    <!-- Backdrop -->
    <div
      class="product-modal__backdrop"
      @click="handleClose"
    ></div>

    <!-- Modal -->
    <div
      class="product-modal__container"
      :style="{ backgroundColor: telegramTheme.bg_color }"
    >
      <!-- Handle -->
      <div class="product-modal__handle-wrapper">
        <div class="product-modal__handle" :style="{ backgroundColor: telegramTheme.section_separator_color }"></div>
      </div>

      <!-- Header -->
      <div class="product-modal__header" :style="{ borderColor: telegramTheme.section_separator_color }">
        <div class="product-modal__header-content">
          <button
            @click="handleClose"
            class="product-modal__back-btn"
            :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
          >
            <svg class="product-modal__back-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div class="product-modal__content">
        <!-- Product Image Gallery with Swipe -->
        <div class="product-modal__image-wrapper">
          <div
            v-if="galleryImages.length > 0"
            class="product-modal__gallery"
            @touchstart="onTouchStart"
            @touchmove="onTouchMove"
            @touchend="onTouchEnd"
          >
            <div
              v-for="(image, index) in galleryImages"
              :key="index"
              class="product-modal__slide"
              :style="{ transform: `translateX(${(index - currentImageIndex) * 100}%)` }"
            >
              <img
                :src="resolveAssetUrlWithFallback(image)"
                :alt="`${product.name} - ${index + 1}`"
                class="product-modal__image"
              />
            </div>
          </div>

          <div
            v-else
            class="product-modal__image-placeholder"
            :style="{ color: telegramTheme.hint_color }"
          >
            <svg class="product-modal__placeholder-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>

          <!-- Badges -->
          <div class="product-modal__badges">
            <!-- Sale Badge -->
            <span v-if="hasSale" class="product-modal__badge product-modal__badge--sale">
              -{{ salePercent }}%
            </span>
            <!-- Pre-order Badge -->
            <span v-if="isPreorder" class="product-modal__badge product-modal__badge--preorder">
              {{ product.preorder_only ? 'Только предзаказ' : 'Предзаказ' }}
            </span>
            <!-- Low Stock Badge -->
            <span v-if="isLowStock && isInStock && !isPreorder" class="product-modal__badge product-modal__badge--low-stock">
              Заканчивается
            </span>
          </div>

          <!-- Thumbnails -->
          <div v-if="galleryImages.length > 1" class="product-modal__thumbs">
            <button
              v-for="(image, index) in galleryImages"
              :key="index"
              class="product-modal__thumb"
              :class="{ 'product-modal__thumb--active': currentImageIndex === index }"
              :style="{
                borderColor: currentImageIndex === index
                  ? (store?.primary_color || telegramTheme.button_color)
                  : 'transparent'
              }"
              @click="goToSlide(index)"
            >
              <img :src="resolveAssetUrlWithFallback(image)" :alt="`Фото ${index + 1}`" />
            </button>
          </div>

          <!-- Out of Stock Overlay -->
          <div v-if="!isInStock" class="product-modal__overlay">
            <span class="product-modal__overlay-text">
              Нет в наличии
            </span>
          </div>
        </div>

        <!-- Product Details -->
        <div class="product-modal__details">
          <!-- Product Name -->
          <div>
            <h1 class="product-modal__title" :style="{ color: telegramTheme.text_color }">
              {{ product.name }}
            </h1>

            <!-- Price -->
            <div class="product-modal__price-wrapper">
              <div v-if="hasSale" class="product-modal__price-group">
                <span class="product-modal__price-old" :style="{ color: telegramTheme.hint_color }">
                  {{ formatPrice(originalPrice) }}
                </span>
                <span class="product-modal__price-sale">
                  {{ formatPrice(currentPrice) }}
                </span>
              </div>
              <div v-else>
                <span class="product-modal__price" :style="{ color: telegramTheme.text_color }">
                  {{ formatPrice(currentPrice) }}
                </span>
              </div>
              <span class="product-modal__currency" :style="{ color: telegramTheme.hint_color }">{{ storeCtx.currency }}</span>
            </div>
          </div>

          <!-- Pre-order Banner -->
          <div v-if="isPreorder" class="product-modal__preorder-banner">
            <div class="product-modal__preorder-icon">📦</div>
            <div class="product-modal__preorder-info">
              <div class="product-modal__preorder-title">
                {{ product.preorder_only ? 'Товар доступен только по предзаказу' : 'Товар в пути — принимаем предзаказы' }}
              </div>
              <div v-if="product.preorder_delivery_date" class="product-modal__preorder-date">
                Ожидается: {{ formatDeliveryDate(product.preorder_delivery_date) }}
              </div>
              <div v-if="product.preorder_message" class="product-modal__preorder-message">
                {{ product.preorder_message }}
              </div>
              <div v-if="product.preorder_spots_left !== null && product.preorder_spots_left <= 10 && product.preorder_spots_left > 0" class="product-modal__preorder-spots">
                Осталось {{ product.preorder_spots_left }} {{ pluralSpots(product.preorder_spots_left) }}
              </div>
            </div>
          </div>

          <!-- KBJU Info for Food -->
          <div v-if="product.is_food && hasNutritionInfo" class="product-modal__nutrition" :style="{ backgroundColor: telegramTheme.section_bg_color }">
            <h3 class="product-modal__nutrition-title" :style="{ color: telegramTheme.text_color }">
              Пищевая ценность (на 100г)
            </h3>
            <div class="product-modal__nutrition-grid">
              <div v-if="product.calories" class="product-modal__nutrition-item">
                <span class="product-modal__nutrition-label" :style="{ color: telegramTheme.subtitle_text_color }">Калории:</span>
                <span class="product-modal__nutrition-value" :style="{ color: telegramTheme.text_color }">{{ product.calories }} ккал</span>
              </div>
              <div v-if="product.proteins" class="product-modal__nutrition-item">
                <span class="product-modal__nutrition-label" :style="{ color: telegramTheme.subtitle_text_color }">Белки:</span>
                <span class="product-modal__nutrition-value" :style="{ color: telegramTheme.text_color }">{{ product.proteins }}г</span>
              </div>
              <div v-if="product.fats" class="product-modal__nutrition-item">
                <span class="product-modal__nutrition-label" :style="{ color: telegramTheme.subtitle_text_color }">Жиры:</span>
                <span class="product-modal__nutrition-value" :style="{ color: telegramTheme.text_color }">{{ product.fats }}г</span>
              </div>
              <div v-if="product.carbohydrates" class="product-modal__nutrition-item">
                <span class="product-modal__nutrition-label" :style="{ color: telegramTheme.subtitle_text_color }">Углеводы:</span>
                <span class="product-modal__nutrition-value" :style="{ color: telegramTheme.text_color }">{{ product.carbohydrates }}г</span>
              </div>
            </div>
          </div>

          <!-- Variations -->
          <div v-if="hasVariations" class="product-modal__variations" :style="{
            backgroundColor: telegramTheme.section_bg_color,
            borderColor: telegramTheme.section_separator_color
          }">
            <h3 class="product-modal__section-title" :style="{ color: telegramTheme.text_color }">
              Выберите вариант
            </h3>

            <div v-for="(attributeName, index) in variationAttributes" :key="index" class="product-modal__attribute">
              <label class="product-modal__attribute-label" :style="{ color: telegramTheme.text_color }">
                {{ attributeName }}
              </label>
              <div class="product-modal__attribute-options">
                <button
                  v-for="value in getAttributeValues(attributeName)"
                  :key="value"
                  @click="selectAttribute(attributeName, value)"
                  class="product-modal__option"
                  :class="{
                    'product-modal__option--active': selectedAttributes[attributeName] === value,
                    'product-modal__option--disabled': isAttributeValueDisabled(attributeName, value),
                    'product-modal__option--out-of-stock': isAttributeValueOutOfStock(attributeName, value)
                  }"
                  :disabled="isAttributeValueDisabled(attributeName, value)"
                  :style="{
                    backgroundColor: selectedAttributes[attributeName] === value
                      ? store?.primary_color || telegramTheme.button_color
                      : isAttributeValueDisabled(attributeName, value)
                        ? telegramTheme.section_separator_color
                        : telegramTheme.secondary_bg_color,
                    color: selectedAttributes[attributeName] === value
                      ? 'white'
                      : isAttributeValueDisabled(attributeName, value)
                        ? telegramTheme.hint_color
                        : telegramTheme.text_color,
                    opacity: isAttributeValueDisabled(attributeName, value) ? 0.5 : 1,
                    textDecoration: isAttributeValueDisabled(attributeName, value) ? 'line-through' : 'none'
                  }"
                >
                  {{ value }}
                </button>
              </div>
            </div>

            <!-- Selected Variation Info -->
            <div v-if="selectedVariation" class="product-modal__selected" :style="{ backgroundColor: telegramTheme.section_bg_color }">
              <div class="product-modal__selected-content">
                <div>
                  <div class="product-modal__selected-label" :style="{ color: telegramTheme.subtitle_text_color }">
                    Выбрано:
                  </div>
                  <div class="product-modal__selected-value" :style="{ color: telegramTheme.text_color }">
                    {{ selectedVariationText }}
                  </div>
                </div>
                <div class="product-modal__selected-price">
                  <div v-if="selectedVariation.sale_price && selectedVariation.price && selectedVariation.sale_price < selectedVariation.price" class="product-modal__selected-price-group">
                    <div class="product-modal__selected-price-old" :style="{ color: telegramTheme.hint_color }">
                      {{ formatPrice(Number(selectedVariation.price || 0)) }} {{ storeCtx.currency }}
                    </div>
                    <div class="product-modal__selected-price-sale">
                      {{ formatPrice(Number(selectedVariation.sale_price || 0)) }} {{ storeCtx.currency }}
                    </div>
                  </div>
                  <div v-else class="product-modal__selected-price-current" :style="{ color: telegramTheme.text_color }">
                    {{ formatPrice(Number(selectedVariation.price || 0)) }} {{ storeCtx.currency }}
                  </div>
                </div>
              </div>

              <!-- Stock info -->
              <div v-if="selectedVariation.track_quantity" class="product-modal__stock" :style="{ color: telegramTheme.subtitle_text_color }">
                В наличии: {{ selectedVariation.stock_quantity }} шт.
              </div>
            </div>
          </div>

          <!-- Description -->
          <div v-if="product.description" class="product-modal__section">
            <h3 class="product-modal__section-title" :style="{ color: telegramTheme.text_color }">
              Описание
            </h3>
            <div
              class="product-modal__description"
              :style="{ color: telegramTheme.subtitle_text_color }"
              v-html="product.description"
            ></div>
          </div>

          <!-- Characteristics -->
          <div v-if="product.characteristics" class="product-modal__section">
            <h3 class="product-modal__section-title" :style="{ color: telegramTheme.text_color }">
              Характеристики
            </h3>
            <div
              class="product-modal__description"
              :style="{ color: telegramTheme.subtitle_text_color }"
              v-html="product.characteristics"
            ></div>
          </div>
        </div>
      </div>

      <!-- Service Footer -->
      <div v-if="product.is_service" class="product-modal__footer" :style="{ borderColor: telegramTheme.section_separator_color }">
        <button
          @click="openServiceModal"
          :disabled="hasVariations && !selectedVariation"
          class="product-modal__add-btn"
          :class="{ 'product-modal__add-btn--disabled': hasVariations && !selectedVariation }"
          :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
        >
          <div v-if="hasVariations && !selectedVariation">
            Выберите вариант
          </div>
          <div v-else>
            {{ product.service_button_label || 'Записаться' }}
          </div>
        </button>
      </div>

      <!-- Regular Footer (in stock OR pre-order available) -->
      <div v-else-if="isInStock || (isPreorder && !isPreorderSoldOut)" class="product-modal__footer" :style="{ borderColor: telegramTheme.section_separator_color }">
        <!-- Quantity Selector -->
        <div class="product-modal__quantity-wrapper">
          <span class="product-modal__quantity-label" :style="{ color: telegramTheme.text_color }">
            Количество
          </span>
          <div class="product-modal__quantity-controls">
            <button
              @click="decreaseQuantity"
              :disabled="quantity <= 1"
              class="product-modal__quantity-btn"
              :class="{ 'product-modal__quantity-btn--disabled': quantity <= 1 }"
              :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
            >
              <svg class="product-modal__quantity-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
              </svg>
            </button>

            <input
              v-model.number="quantity"
              type="number"
              min="1"
              :max="maxQuantity"
              class="product-modal__quantity-input"
              :style="{
                color: telegramTheme.text_color,
                backgroundColor: telegramTheme.section_bg_color,
                borderColor: telegramTheme.section_separator_color
              }"
              @blur="validateQuantity"
              @keydown.enter="($event.target as HTMLInputElement)?.blur()"
            />

            <button
              @click="increaseQuantity"
              :disabled="hasQuantityLimit && quantity >= maxQuantity"
              class="product-modal__quantity-btn"
              :class="{ 'product-modal__quantity-btn--disabled': hasQuantityLimit && quantity >= maxQuantity }"
              :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
            >
              <svg class="product-modal__quantity-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Add to Cart / Pre-order Button -->
        <button
          @click="handleAddToCart"
          :disabled="!canAddToCart"
          class="product-modal__add-btn"
          :class="{ 'product-modal__add-btn--disabled': !canAddToCart, 'product-modal__add-btn--preorder': isPreorder }"
          :style="{ backgroundColor: isPreorder ? '#0ea5e9' : (store?.primary_color || telegramTheme.button_color) }"
        >
          <div v-if="hasVariations && !selectedVariation">
            Выберите вариант
          </div>
          <div v-else class="product-modal__add-btn-content">
            <span>{{ isPreorder ? 'Оформить предзаказ' : 'Добавить в корзину' }}</span>
            <span>{{ formatPrice(totalPrice) }} {{ storeCtx.currency }}</span>
          </div>
        </button>
      </div>

      <!-- Out of Stock / Pre-order sold out Footer -->
      <div v-else class="product-modal__footer" :style="{ borderColor: telegramTheme.section_separator_color }">
        <div class="product-modal__out-of-stock">
          <span class="product-modal__out-of-stock-text" :style="{ color: telegramTheme.destructive_text_color }">
            {{ isPreorder && isPreorderSoldOut ? 'Набор завершён' : 'Нет в наличии' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Service Order Modal -->
    <ServiceOrderModal
      v-if="showServiceModal"
      :product="product"
      :store="store"
      :telegram-theme="telegramTheme"
      :telegram-user="telegramUser"
      :selected-variation="selectedVariation"
      @close="showServiceModal = false"
      @submitted="handleServiceSubmitted"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive, watch, onMounted } from 'vue'
import type { Product, Store } from '@/stores/store'
import { resolveAssetUrl, resolveAssetUrlWithFallback } from '@/utils/assetResolver'
import ServiceOrderModal from './ServiceOrderModal.vue'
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

interface Props {
  product: Product
  store: Store | null
  telegramTheme: TelegramTheme
  telegramUser: TelegramUser | null
}

interface Emits {
  (e: 'close'): void
  (e: 'add-to-cart', product: Product, quantity: number, selectedVariation?: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Reactive data
const quantity = ref(1)
const currentImageIndex = ref(0)
const selectedAttributes = reactive<Record<string, string>>({})
const showServiceModal = ref(false)

// Touch handling for swipe
const touchStartX = ref(0)
const touchDeltaX = ref(0)
const isSwiping = ref(false)
const LOW_STOCK_THRESHOLD = 5

// Computed properties
const isPreorder = computed(() => props.product.is_preorder_active)

const isPreorderSoldOut = computed(() => {
  if (!isPreorder.value) return false
  const spots = props.product.preorder_spots_left
  return spots !== null && spots <= 0
})

const hasVariations = computed(() => {
  return props.product.variations && props.product.variations.length > 0
})

// Parse variation to get attribute pairs from key or name/value fields
const parseVariationAttributes = (variation: any): Record<string, string> => {
  // First try to parse from key field (format: "Цвет:Белый|Размер:M")
  if (variation.key && typeof variation.key === 'string' && variation.key.includes(':')) {
    const attrs: Record<string, string> = {}
    const parts = variation.key.split('|')
    for (const part of parts) {
      const colonIndex = part.indexOf(':')
      if (colonIndex > 0) {
        const attrName = part.substring(0, colonIndex)
        const attrValue = part.substring(colonIndex + 1)
        attrs[attrName] = attrValue
      }
    }
    if (Object.keys(attrs).length > 0) {
      return attrs
    }
  }

  // Try attributes object
  if (variation.attributes && typeof variation.attributes === 'object') {
    return variation.attributes
  }

  // Fallback: parse comma-separated name/value fields
  if (variation.name && variation.value) {
    const names = String(variation.name).split(', ').map((s: string) => s.trim())
    const values = String(variation.value).split(', ').map((s: string) => s.trim())
    const attrs: Record<string, string> = {}
    for (let i = 0; i < names.length; i++) {
      if (names[i] && values[i] !== undefined) {
        attrs[names[i]!] = values[i]!
      }
    }
    return attrs
  }

  return {}
}

const variationAttributes = computed(() => {
  if (!hasVariations.value) return []

  // Get attribute names from first variation to preserve order
  const firstVariation = props.product.variations![0] as any
  const firstAttrs = parseVariationAttributes(firstVariation)
  const orderedAttrs = Object.keys(firstAttrs)

  if (orderedAttrs.length > 0) {
    return orderedAttrs
  }

  // Fallback: collect from all variations
  const attributes = new Set<string>()
  props.product.variations!.forEach(variation => {
    const attrs = parseVariationAttributes(variation as any)
    Object.keys(attrs).forEach(attr => attributes.add(attr))
  })
  return Array.from(attributes)
})

const selectedVariation = computed(() => {
  if (!hasVariations.value) return null

  return props.product.variations!.find(variation => {
    const attrs = parseVariationAttributes(variation as any)

    // Check if all selected attributes match this variation
    return variationAttributes.value.every(attr =>
      selectedAttributes[attr] && attrs[attr] === selectedAttributes[attr]
    )
  }) || null
})

const hasSale = computed(() => {
  if (selectedVariation.value) {
    const sp = selectedVariation.value.sale_price
    const p = selectedVariation.value.price
    return sp != null && p != null && sp < p
  }
  return props.product.is_on_sale
})

const currentPrice = computed(() => {
  if (selectedVariation.value) {
    return (selectedVariation.value.sale_price ?? selectedVariation.value.price ?? props.product.price)
  }
  return Number(props.product.effective_price)
})

const originalPrice = computed(() => {
  if (selectedVariation.value) {
    return (selectedVariation.value.price ?? props.product.price)
  }
  return props.product.price
})

const salePercent = computed(() => {
  if (!hasSale.value) return 0
  if (!selectedVariation.value) {
    return props.product.discount_percentage ??
      Math.round(((originalPrice.value - currentPrice.value) / originalPrice.value) * 100)
  }
  return Math.round(((originalPrice.value - currentPrice.value) / originalPrice.value) * 100)
})

const totalPrice = computed(() => {
  return currentPrice.value * quantity.value
})

const isInStock = computed(() => {
  if (selectedVariation.value) {
    const variation = selectedVariation.value as any
    const isActive = variation.is_active !== false // default to true if not specified
    // If stock_quantity is explicitly 0, it's out of stock regardless of track_quantity
    const hasStock = (typeof variation.stock_quantity === 'number')
      ? variation.stock_quantity > 0
      : !variation.track_quantity
    return isActive && hasStock
  }

  if (hasVariations.value) {
    return props.product.variations!.some(variation => {
      const v = variation as any
      const isActive = v.is_active !== false // default to true if not specified
      // If stock_quantity is explicitly 0, it's out of stock regardless of track_quantity
      const hasStock = (typeof v.stock_quantity === 'number')
        ? v.stock_quantity > 0
        : !v.track_quantity
      return isActive && hasStock
    })
  }

  return !props.product.track_quantity || props.product.stock_quantity > 0
})

const hasQuantityLimit = computed(() => {
  if (selectedVariation.value) {
    const variation = selectedVariation.value as any
    // Backend variations might not have track_quantity, default to false
    return variation.track_quantity === true
  }
  return props.product.track_quantity === true
})

const maxQuantity = computed(() => {
  if (selectedVariation.value) {
    const variation = selectedVariation.value as any
    if (variation.track_quantity === true && typeof variation.stock_quantity === 'number') {
      return variation.stock_quantity
    }
    // If variation exists but doesn't track quantity, return unlimited
    return 999
  }
  if (props.product.track_quantity === true && typeof props.product.stock_quantity === 'number') {
    return props.product.stock_quantity
  }
  return 999
})

const canAddToCart = computed(() => {
  if (isPreorder.value) {
    if (isPreorderSoldOut.value) return false
    if (hasVariations.value && !selectedVariation.value) return false
    return quantity.value > 0
  }
  if (!isInStock.value) return false
  if (hasVariations.value && !selectedVariation.value) return false
  return quantity.value > 0 && quantity.value <= maxQuantity.value
})

const currentImageUrl = computed((): string | null => {
  const imageUrl = galleryImages.value[currentImageIndex.value]
  return imageUrl ? resolveAssetUrlWithFallback(imageUrl) : null
})

// Gallery images (use variation images if selected).
// Prefer absolute S3 URLs (image_urls); fall back to raw keys for safety.
const galleryImages = computed<string[]>(() => {
  const variation: any = selectedVariation.value
  if (variation?.image_urls?.length) return variation.image_urls
  if (variation?.images?.length) return variation.images
  return props.product.image_urls || props.product.images || []
})

// Low stock detection
const isLowStock = computed(() => {
  if (!isInStock.value) return false

  if (selectedVariation.value) {
    const v = selectedVariation.value as any
    return v.track_quantity && v.stock_quantity > 0 && v.stock_quantity <= LOW_STOCK_THRESHOLD
  }

  if (hasVariations.value) {
    const totalStock = props.product.variations!.reduce((sum, v) => sum + ((v as any).stock_quantity || 0), 0)
    return totalStock > 0 && totalStock <= LOW_STOCK_THRESHOLD
  }

  return props.product.track_quantity && props.product.stock_quantity > 0 && props.product.stock_quantity <= LOW_STOCK_THRESHOLD
})

const hasNutritionInfo = computed(() => {
  return props.product.calories || props.product.proteins || props.product.fats || props.product.carbohydrates
})

const selectedVariationText = computed(() => {
  if (!selectedVariation.value) return ''

  const attrs = parseVariationAttributes(selectedVariation.value as any)
  if (Object.keys(attrs).length > 0) {
    return Object.entries(attrs).map(([key, value]) => `${key}: ${value}`).join(', ')
  }

  const variation = selectedVariation.value as any
  return variation.display_name || ''
})

// Get only active variations (is_active = true and in stock)
const activeVariations = computed(() => {
  if (!hasVariations.value) return []

  return props.product.variations!.filter(variation => {
    const v = variation as any
    const isActive = v.is_active !== false // default to true if not specified
    return isActive
  })
})

// Check if a variation is available (active and in stock)
const isVariationAvailable = (variation: any) => {
  const isActive = variation.is_active !== false
  // If stock_quantity is explicitly 0, it's out of stock regardless of track_quantity
  const hasStock = (typeof variation.stock_quantity === 'number')
    ? variation.stock_quantity > 0
    : !variation.track_quantity
  return isActive && hasStock
}

// Get all attribute values (for display)
const getAllAttributeValues = (attributeName: string) => {
  const values = new Set<string>()
  props.product.variations?.forEach(variation => {
    const attrs = parseVariationAttributes(variation as any)
    if (attrs[attributeName]) {
      values.add(attrs[attributeName])
    }
  })
  return Array.from(values)
}

// Get available attribute values based on current selection
const getAvailableAttributeValues = (attributeName: string) => {
  const availableValues = new Set<string>()

  props.product.variations?.forEach(variation => {
    const v = variation as any
    const attrs = parseVariationAttributes(v)

    if (!attrs[attributeName]) return

    // Check if this variation matches all OTHER selected attributes
    let matchesOtherSelections = true
    for (const [otherAttr, selectedValue] of Object.entries(selectedAttributes)) {
      if (otherAttr !== attributeName && selectedValue) {
        if (attrs[otherAttr] !== selectedValue) {
          matchesOtherSelections = false
          break
        }
      }
    }

    // If matches other selections and variation is available, add this value
    if (matchesOtherSelections && isVariationAvailable(v)) {
      availableValues.add(attrs[attributeName])
    }
  })

  return availableValues
}

// Check if a specific attribute value is disabled
const isAttributeValueDisabled = (attributeName: string, value: string) => {
  const availableValues = getAvailableAttributeValues(attributeName)
  return !availableValues.has(value)
}

// Check if a specific attribute value leads to out of stock (but active) variation
const isAttributeValueOutOfStock = (attributeName: string, value: string) => {
  // Find variations that match this attribute value and current other selections
  const matchingVariations = props.product.variations?.filter(variation => {
    const v = variation as any
    const attrs = parseVariationAttributes(v)

    if (attrs[attributeName] !== value) return false

    // Check other selections
    for (const [otherAttr, selectedValue] of Object.entries(selectedAttributes)) {
      if (otherAttr !== attributeName && selectedValue) {
        if (attrs[otherAttr] !== selectedValue) {
          return false
        }
      }
    }
    return true
  }) || []

  // Check if all matching variations are out of stock (but might be active)
  const hasActiveButOutOfStock = matchingVariations.some(v => {
    const variation = v as any
    const isActive = variation.is_active !== false
    // If stock_quantity is explicitly 0, it's out of stock regardless of track_quantity
    const hasStock = (typeof variation.stock_quantity === 'number')
      ? variation.stock_quantity > 0
      : !variation.track_quantity
    return isActive && !hasStock
  })

  const hasAnyAvailable = matchingVariations.some(v => isVariationAvailable(v as any))

  return hasActiveButOutOfStock && !hasAnyAvailable
}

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

const pluralSpots = (n: number) => {
  if (n % 10 === 1 && n % 100 !== 11) return 'место'
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return 'места'
  return 'мест'
}

const getAttributeValues = (attributeName: string) => {
  return getAllAttributeValues(attributeName)
}

const selectAttribute = (attributeName: string, value: string) => {
  // Don't allow selecting disabled values
  if (isAttributeValueDisabled(attributeName, value)) {
    return
  }

  selectedAttributes[attributeName] = value

  // After selecting, check if other selected values are still valid
  // If not, reset them to a valid option
  variationAttributes.value.forEach(attr => {
    if (attr !== attributeName && selectedAttributes[attr]) {
      if (isAttributeValueDisabled(attr, selectedAttributes[attr])) {
        // Find first available value for this attribute
        const availableValues = getAvailableAttributeValues(attr)
        if (availableValues.size > 0) {
          selectedAttributes[attr] = Array.from(availableValues)[0]!
        } else {
          delete selectedAttributes[attr]
        }
      }
    }
  })

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('light')
}

const increaseQuantity = () => {
  if (quantity.value < maxQuantity.value) {
    quantity.value++

    // Haptic feedback
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.impactOccurred?.('light')
  }
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--

    // Haptic feedback
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.impactOccurred?.('light')
  }
}

const validateQuantity = () => {
  // Ensure quantity is a valid number
  if (isNaN(quantity.value) || quantity.value < 1) {
    quantity.value = 1
  }

  // Ensure quantity doesn't exceed max
  if (hasQuantityLimit.value && quantity.value > maxQuantity.value) {
    quantity.value = maxQuantity.value
  }

  // Round to integer
  quantity.value = Math.floor(quantity.value)
}

const openServiceModal = () => {
  showServiceModal.value = true
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('medium')
}

const handleServiceSubmitted = () => {
  showServiceModal.value = false
  handleClose()
}

const handleAddToCart = () => {
  if (!canAddToCart.value) return

  emit('add-to-cart', props.product, quantity.value, selectedVariation.value)

  // Haptic feedback
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('medium')

  // Unlock body scroll
  document.body.style.overflow = ''

  // Close modal after adding to cart
  emit('close')
}

const handleClose = () => {
  // Unlock body scroll when closing
  document.body.style.overflow = ''
  emit('close')
}

// Touch handling for swipe gallery
const onTouchStart = (e: TouchEvent) => {
  if (galleryImages.value.length <= 1) return
  touchStartX.value = e.touches[0]!.clientX
  isSwiping.value = true
}

const onTouchMove = (e: TouchEvent) => {
  if (!isSwiping.value) return
  touchDeltaX.value = e.touches[0]!.clientX - touchStartX.value
}

const onTouchEnd = () => {
  if (!isSwiping.value) return
  isSwiping.value = false

  const threshold = 50
  if (touchDeltaX.value > threshold && currentImageIndex.value > 0) {
    currentImageIndex.value--
    hapticFeedback('light')
  } else if (touchDeltaX.value < -threshold && currentImageIndex.value < galleryImages.value.length - 1) {
    currentImageIndex.value++
    hapticFeedback('light')
  }
  touchDeltaX.value = 0
}

const goToSlide = (index: number) => {
  hapticFeedback('light')
  currentImageIndex.value = index
}

const hapticFeedback = (style: 'light' | 'medium' | 'heavy') => {
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.(style)
}

// Auto-select first available option for each attribute
watch(() => props.product, () => {
  // Reset selections when product changes
  Object.keys(selectedAttributes).forEach(key => delete selectedAttributes[key])

  if (hasVariations.value) {
    // Select attributes in order, picking available options
    variationAttributes.value.forEach(attr => {
      const availableValues = getAvailableAttributeValues(attr)
      if (availableValues.size > 0) {
        selectedAttributes[attr] = Array.from(availableValues)[0]!
      } else {
        // Fallback to first value if nothing available (shouldn't happen normally)
        const allValues = getAttributeValues(attr)
        if (allValues.length > 0) {
          selectedAttributes[attr] = allValues[0] ?? ''
        }
      }
    })
  }
}, { immediate: true })

// Reset quantity when variation changes
watch(selectedVariation, () => {
  quantity.value = 1
})
</script>

<style scoped>
.product-modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
}

.product-modal__backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  transition: opacity 0.3s;
}

.product-modal__container {
  position: relative;
  width: 100%;
  max-height: 90vh;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(0);
  transition: transform 0.3s;
  display: flex;
  flex-direction: column;
}

.product-modal__handle-wrapper {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.product-modal__handle {
  width: 48px;
  height: 4px;
  border-radius: 2px;
}

.product-modal__header {
  padding: 0 16px 8px;
  border-bottom: 1px solid;
}

.product-modal__header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-modal__back-btn {
  padding: 8px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.product-modal__back-btn:hover {
  opacity: 0.8;
}

.product-modal__back-btn:active {
  transform: scale(0.95);
}

.product-modal__back-icon {
  width: 20px;
  height: 20px;
  display: block;
}

.product-modal__content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

.product-modal__image-wrapper {
  aspect-ratio: 1;
  background-color: #f3f4f6;
  position: relative;
  overflow: hidden;
}

.product-modal__gallery {
  width: 100%;
  height: 100%;
  position: relative;
  touch-action: pan-y pinch-zoom;
}

.product-modal__slide {
  position: absolute;
  inset: 0;
  transition: transform 0.3s ease-out;
}

.product-modal__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Badges */
.product-modal__badges {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2;
}

.product-modal__badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.product-modal__badge--sale {
  background: #ef4444;
}

.product-modal__badge--preorder {
  background: #0ea5e9;
}

.product-modal__badge--low-stock {
  background: #f59e0b;
}

.product-modal__preorder-banner {
  display: flex;
  gap: 12px;
  padding: 14px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 12px;
}

.product-modal__preorder-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.product-modal__preorder-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-modal__preorder-title {
  font-size: 14px;
  font-weight: 600;
  color: #0369a1;
}

.product-modal__preorder-date {
  font-size: 13px;
  color: #0369a1;
}

.product-modal__preorder-message {
  font-size: 13px;
  color: #0c4a6e;
  font-style: italic;
}

.product-modal__preorder-spots {
  font-size: 13px;
  font-weight: 600;
  color: #b45309;
}

.product-modal__add-btn--preorder {
  background: #0ea5e9 !important;
}

/* Thumbnails */
.product-modal__thumbs {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  backdrop-filter: blur(8px);
  z-index: 2;
}

.product-modal__thumb {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.15s;
  flex-shrink: 0;
}

.product-modal__thumb:active {
  transform: scale(0.95);
}

.product-modal__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-modal__thumb--active {
  border-width: 2px;
}

.product-modal__image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-modal__placeholder-icon {
  width: 64px;
  height: 64px;
}


.product-modal__overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-modal__overlay-text {
  color: white;
  font-size: 18px;
  font-weight: 500;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 8px 16px;
  border-radius: 24px;
}

.product-modal__details {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-modal__title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0 0 8px;
}

.product-modal__price-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-modal__price-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-modal__price-old {
  font-size: 18px;
  text-decoration: line-through;
}

.product-modal__price-sale {
  font-size: 20px;
  font-weight: 700;
  color: #dc2626;
}

.product-modal__price {
  font-size: 20px;
  font-weight: 700;
}

.product-modal__currency {
  font-size: 14px;
}

.product-modal__nutrition {
  padding: 12px;
  border-radius: 12px;
}

.product-modal__nutrition-title {
  font-size: 14px;
  font-weight: 500;
  margin: 0 0 8px;
}

.product-modal__nutrition-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  font-size: 12px;
}

.product-modal__nutrition-item {
  display: flex;
  justify-content: space-between;
}

.product-modal__nutrition-label,
.product-modal__nutrition-value {
  line-height: 1.4;
}

.product-modal__nutrition-value {
  font-weight: 500;
}

.product-modal__variations {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid;
  border-radius: 12px;
  margin-bottom: 8px;
}

.product-modal__section-title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.product-modal__attribute {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-modal__attribute-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
}

.product-modal__attribute-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-modal__option {
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.product-modal__option--disabled {
  cursor: not-allowed;
  pointer-events: none;
}

.product-modal__option--out-of-stock {
  cursor: not-allowed;
}

.product-modal__selected {
  padding: 12px;
  border-radius: 12px;
}

.product-modal__selected-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-modal__selected-label {
  font-size: 14px;
}

.product-modal__selected-value {
  font-size: 14px;
  font-weight: 500;
}

.product-modal__selected-price {
  text-align: right;
}

.product-modal__selected-price-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-modal__selected-price-old {
  font-size: 12px;
  text-decoration: line-through;
}

.product-modal__selected-price-sale {
  font-size: 14px;
  font-weight: 700;
  color: #dc2626;
}

.product-modal__selected-price-current {
  font-size: 14px;
  font-weight: 700;
}

.product-modal__stock {
  margin-top: 8px;
  font-size: 12px;
}

.product-modal__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-modal__description {
  font-size: 14px;
  line-height: 1.6;
}

.product-modal__description h1,
.product-modal__description h2,
.product-modal__description h3,
.product-modal__description h4,
.product-modal__description h5,
.product-modal__description h6 {
  color: inherit;
  margin-top: 1em;
  margin-bottom: 0.5em;
}

.product-modal__description p {
  margin-bottom: 1em;
}

.product-modal__description ul,
.product-modal__description ol {
  margin: 1em 0;
  padding-left: 1.5em;
}

.product-modal__description li {
  margin-bottom: 0.5em;
}

.product-modal__description strong {
  font-weight: 600;
}

.product-modal__description em {
  font-style: italic;
}

.product-modal__footer {
  border-top: 1px solid;
  padding: 16px;
}

.product-modal__quantity-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.product-modal__quantity-label {
  font-size: 18px;
  font-weight: 500;
}

.product-modal__quantity-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-modal__quantity-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.product-modal__quantity-btn:active:not(.product-modal__quantity-btn--disabled) {
  transform: scale(0.90);
}

.product-modal__quantity-btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.product-modal__quantity-icon {
  width: 20px;
  height: 20px;
}

.product-modal__quantity-input {
  width: 64px;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  border: 1px solid;
  border-radius: 8px;
  padding: 8px 4px;
  outline: none;
  transition: border-color 0.2s;

  /* Remove number input spinner arrows */
  -moz-appearance: textfield;
}

.product-modal__quantity-input::-webkit-outer-spin-button,
.product-modal__quantity-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.product-modal__quantity-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.product-modal__add-btn {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 18px;
  color: white;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.product-modal__add-btn:hover:not(.product-modal__add-btn--disabled) {
  opacity: 0.9;
}

.product-modal__add-btn:active:not(.product-modal__add-btn--disabled) {
  transform: scale(0.98);
}

.product-modal__add-btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.product-modal__add-btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.product-modal__out-of-stock {
  text-align: center;
  padding: 8px 0;
}

.product-modal__out-of-stock-text {
  font-size: 18px;
  font-weight: 500;
}

/* Custom scrollbar */
.product-modal__content::-webkit-scrollbar {
  width: 4px;
}

.product-modal__content::-webkit-scrollbar-track {
  background: transparent;
}

.product-modal__content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.product-modal__content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
