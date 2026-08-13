<template>
  <div class="tg-product-view" :class="{ 'tg-product-view--has-cart-bar': hasCartBar }" :style="{ backgroundColor: theme.bg_color }">
    <!-- Gallery -->
    <div class="tg-product-view__gallery" :style="galleryStyle">
      <div
        ref="galleryRef"
        class="tg-product-view__gallery-track"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
      >
        <div
          v-for="(image, index) in galleryImages"
          :key="index"
          class="tg-product-view__slide"
          :style="{ transform: `translateX(${(index - currentSlide) * 100}%)` }"
        >
          <img
            :src="resolveImage(image)"
            :alt="`${product.name} - ${index + 1}`"
            class="tg-product-view__image"
            :loading="index === 0 ? 'eager' : 'lazy'"
            decoding="async"
          />
        </div>

        <!-- Placeholder if no images -->
        <div v-if="!galleryImages.length" class="tg-product-view__placeholder">
          <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24" :style="{ color: theme.hint_color }">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      <div class="tg-product-view__badges-box d-flex column">
              <!-- Top-left badges: system + custom top-left image tags -->
        <div class="tg-product-view__badges-tl">
          <span v-if="hasSale" class="tg-product-view__badge tg-product-view__badge--sale" :style="{ backgroundColor: storeColors.primary, color: theme.text_color }">-{{ salePercent }}%</span>
          <span v-if="isLowStock && !isOutOfStock" class="tg-product-view__badge tg-product-view__badge--low-stock" :style="{ backgroundColor: storeColors.secondary }">Заканчивается</span>
          <span
            v-for="tag in topLeftImageTags"
            :key="tag.id"
            class="tg-product-view__img-tag"
            :style="{ backgroundColor: tag.bg_color, color: tag.text_color }"
          >{{ tag.text }}</span>
        </div>

        <!-- Bottom-left: custom image tags -->
        <div v-if="bottomLeftImageTags.length" class="tg-product-view__badges-bl">
          <span
            v-for="tag in bottomLeftImageTags"
            :key="tag.id"
            class="tg-product-view__img-tag"
            :style="{ backgroundColor: tag.bg_color, color: tag.text_color }"
          >{{ tag.text }}</span>
        </div>
      </div>



      <!-- Out of Stock Overlay -->
      <div v-if="isOutOfStock && !storeContext.isDirectOrder" class="tg-product-view__overlay">
        <span class="tg-product-view__overlay-text">Нет в наличии</span>
      </div>

      <!-- Thumbnails -->
      <div v-if="galleryImages.length > 1" class="tg-product-view__thumbs">
        <button
          v-for="(image, index) in galleryImages"
          :key="index"
          class="tg-product-view__thumb"
          :class="{ 'tg-product-view__thumb--active': currentSlide === index }"
          :style="{
            borderColor: currentSlide === index ? storeColors.primary : 'transparent'
          }"
          @click="goToSlide(index)"
        >
          <img :src="resolveThumb(image)" :alt="`Фото ${index + 1}`" loading="lazy" decoding="async" />
        </button>
      </div>
    </div>

    <!-- Content -->
    <div class="tg-product-view__content" :style="contentStyle">
      <!-- Category -->
      <div v-if="categoryName" class="tg-product-view__category text-[14px] tracking-[-0.28px] mb-[5px]" :style="{ color: theme.hint_color }">
        {{ categoryName }}
      </div>

      <!-- Title -->
      <h1 class="tg-product-view__title" :style="{ color: theme.text_color }">
        {{ product.name }}
      </h1>

      <!-- Promo tags (icon + text) -->
      <div v-if="product.promo_tags && product.promo_tags.length" class="tg-product-view__promo-tags">
        <div
          v-for="tag in product.promo_tags"
          :key="tag.id"
          class="tg-product-view__promo-tag"
          :style="{
            backgroundColor: (tag.text_color || '#1f2937') + '14',
            border: '1px solid ' + (tag.text_color || '#1f2937') + '38',
            boxShadow: '0 1px 4px ' + (tag.text_color || '#1f2937') + '1a',
            color: tag.text_color,
          }"
        >
          <svg
            v-if="tag.icon_type === 'icon' && tag.icon_name"
            viewBox="0 0 24 24"
            fill="none"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="tg-product-view__promo-icon"
            :style="{ stroke: tag.icon_color || tag.text_color, color: tag.icon_color || tag.text_color }"
            v-html="getIconSvg(tag.icon_name)"
          ></svg>
          <img
            v-else-if="tag.icon_type === 'image' && tag.icon_url"
            :src="tag.icon_url"
            class="tg-product-view__promo-img"
          />
          <span>{{ tag.text }}</span>
        </div>
      </div>

      <!-- Short Description -->
      <p v-if="product.short_description || product.description" class="tg-product-view__short-desc" :style="{ color: theme.subtitle_text_color }">
        {{ product.short_description || truncatedDescription }}
      </p>

      <button
          v-if="showDescriptionToggle"
          class="tg-product-view__more-link"
          :style="{ color: theme.link_color }"
          @click="scrollToDescription"
        >
          Описание и характеристики
      </button>
      <!-- Nutrition (КБЖУ) for food -->
      <div v-if="product.is_food && hasNutrition" class="tg-product-view__nutrition" :style="nutritionStyle">
        <div class="tg-product-view__nutrition-header" :style="{ color: theme.subtitle_text_color }">
          Пищевая ценность на 100 г. продукта
        </div>
        <div class="tg-product-view__nutrition-grid">
          <div v-if="product.proteins" class="tg-product-view__nutrition-item">
            <span class="tg-product-view__nutrition-value" :style="{ color: theme.text_color }">{{ product.proteins }}</span>
            <span class="tg-product-view__nutrition-label" :style="{ color: theme.hint_color }">белки</span>
          </div>
          <div v-if="product.fats" class="tg-product-view__nutrition-item">
            <span class="tg-product-view__nutrition-value" :style="{ color: theme.text_color }">{{ product.fats }}</span>
            <span class="tg-product-view__nutrition-label" :style="{ color: theme.hint_color }">жиры</span>
          </div>
          <div v-if="product.carbohydrates" class="tg-product-view__nutrition-item">
            <span class="tg-product-view__nutrition-value" :style="{ color: theme.text_color }">{{ product.carbohydrates }}</span>
            <span class="tg-product-view__nutrition-label" :style="{ color: theme.hint_color }">углеводы</span>
          </div>
          <div v-if="product.calories" class="tg-product-view__nutrition-item">
            <span class="tg-product-view__nutrition-value" :style="{ color: theme.text_color }">{{ product.calories }}</span>
            <span class="tg-product-view__nutrition-label" :style="{ color: theme.hint_color }">ккал</span>
          </div>
          <div class="tg-product-view__nutrition-item">
            <span class="tg-product-view__nutrition-value" :style="{ color: theme.text_color }">1680</span>
            <span class="tg-product-view__nutrition-label" :style="{ color: theme.hint_color }">кДж</span>
          </div>
        </div>
      </div>

      <!-- Variations -->
      <div v-if="hasVariations" class="tg-product-view__variations">
        <div
          v-for="(attrName, attrIndex) in variationAttributes"
          :key="attrIndex"
          class="tg-product-view__variation-group "
        >
          <div class="tg-product-view__variation-header">
            <span class="tg-product-view__variation-label" :style="{ color: theme.hint_color }">
              {{ attrName }}:
              <span class="tg-product-view__variation-selected" :style="{ color: theme.text_color }">
                {{ selectedAttributes[attrName] || '' }}
              </span>
            </span>
<!--            <button-->
<!--              @click="openModal"-->
<!--              class="text-[14px] cursor-pointer"-->
<!--              :style="{ color: storeColors.primary }">-->
<!--              Таблица размеров-->
<!--            </button>-->


              <!-- OVERLAY -->
                <div
                  v-if="isOpen"
                  class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                  @click.self="closeModal"
                >
                  <!-- MODAL -->
                  <div class="bg-white rounded-2xl w-full max-w-[500px] p-6 relative">

                    <!-- Крестик -->
                    <button
                      @click="closeModal"
                      class="absolute top-4 right-4 text-gray-400 hover:text-black"
                    >
                      ✕
                    </button>

                    <!-- Заголовок -->
<!--                    <h2 class="text-lg font-semibold mb-2">-->
<!--                      Таблица размеров-->
<!--                    </h2>-->

                    <p class="text-sm text-gray-500 mb-4">
                      Все размеры указаны в сантиметрах.
                    </p>

                    <!-- Таблица -->
                    <div class="overflow-auto max-h-[400px]">
                      <table class="w-full text-sm border rounded-lg overflow-hidden">
                        <thead class="bg-gray-100">
                          <tr>
                            <th class="p-2 text-left">Размер</th>
                            <th class="p-2">RU</th>
                            <th class="p-2">Грудь</th>
                            <th class="p-2">Талия</th>
                            <th class="p-2">Бедра</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="size in sizes" :key="size.name" class="border-t">
                            <td class="p-2 font-medium">{{ size.name }}</td>
                            <td class="p-2 text-center">{{ size.ru }}</td>
                            <td class="p-2 text-center">{{ size.chest }}</td>
                            <td class="p-2 text-center">{{ size.waist }}</td>
                            <td class="p-2 text-center">{{ size.hips }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <!-- Подсказка -->
                    <div class="mt-4 text-sm text-gray-600 bg-gray-100 p-3 rounded-lg">
                      <p class="font-medium mb-2">Как правильно снять мерки:</p>
                      <ul class="list-disc pl-5 space-y-1">
                        <li>Грудь: измеряйте по самым выступающим точкам</li>
                        <li>Талия: измеряйте в самом узком месте</li>
                        <li>Бедра: измеряйте по самым выступающим точкам</li>
                      </ul>
                    </div>

                  </div>
                </div>
          </div>

          <!-- Variations with images (any attribute that has images) -->
          <div v-if="hasImages(attrName)" class="tg-product-view__image-options">
            <button
              v-for="value in getAttributeValues(attrName)"
              :key="value"
              class="tg-product-view__image-option"
              :class="{
                'tg-product-view__image-option--active': selectedAttributes[attrName] === value,
                'tg-product-view__image-option--disabled': isAttributeDisabled(attrName, value)
              }"
              :style="getImageOptionStyle(attrName, value)"
              :disabled="isAttributeDisabled(attrName, value)"
              @click="selectAttribute(attrName, value)"
            >
              <img
                :src="getVariationImage(attrName, value) || ''"
                :alt="value"
                class="tg-product-view__image-option-img"
              />
              <span class="tg-product-view__image-option-label">{{ value }}</span>
            </button>
          </div>

          <!-- Text-only variations -->
          <div v-else class="tg-product-view__size-options">
            <button
              v-for="value in getAttributeValues(attrName)"
              :key="value"
              class="tg-product-view__size-option"
              :class="{
                'tg-product-view__size-option--active': selectedAttributes[attrName] === value,
                'tg-product-view__size-option--disabled': isAttributeDisabled(attrName, value)
              }"
              :style="getSizeOptionStyle(attrName, value)"
              :disabled="isAttributeDisabled(attrName, value)"
              @click="selectAttribute(attrName, value)"
            >
              <p>{{ value }}</p>
              <span v-if="getSizeDescription(attrName, value)">{{ getSizeDescription(attrName, value) }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Description Section -->
      <div v-if="product.description" ref="descriptionRef" class="tg-product-view__section">
        <h3 class="tg-product-view__section-title" :style="{ color: theme.text_color }">
          Описание
        </h3>
        <div
          class="tg-product-view__section-content"
          :style="{ color: theme.subtitle_text_color }"
          v-html="product.description"
        ></div>
      </div>

      <!-- Characteristics Section -->
      <div v-if="product.characteristics" class="tg-product-view__section">
        <h3 class="tg-product-view__section-title" :style="{ color: theme.text_color }">
          Характеристики
        </h3>
        <div
          class="tg-product-view__section-content"
          :style="{ color: theme.subtitle_text_color }"
          v-html="product.characteristics"
        ></div>
      </div>
    </div>

    <!-- Footer -->
    <div class="tg-product-view__footer" :style="{ backgroundColor: theme.bg_color, borderColor: theme.section_separator_color }">
      <div class="tg-product-view__price-block">
        <TgPrice
          :price="currentPrice"
          :old-price="hasSale ? originalPrice : null"
          :price-unit="product.price_unit"
          size="lg"
        />
      </div>

      <button
        v-if="isOutOfStock && !storeContext.isDirectOrder"
        class="tg-product-view__cart-btn tg-product-view__cart-btn--disabled"
        :style="{ backgroundColor: theme.hint_color }"
        disabled
      >
        Нет в наличии
      </button>
      <button
        v-else-if="hasVariations && !selectedVariation"
        class="tg-product-view__cart-btn tg-product-view__cart-btn--disabled"
        :style="{ backgroundColor: theme.hint_color }"
        disabled
      >
        Выберите вариант
      </button>
      <button
        v-else-if="product.is_service"
        class="tg-product-view__cart-btn"
        :style="{ backgroundColor: storeColors.primary }"
        @click="handleServiceOrder"
      >
        {{ product.service_button_label || 'Записаться' }}
      </button>
      <button
        v-else
        class="tg-product-view__cart-btn"
        :style="{ backgroundColor: storeColors.primary }"
        @click="handleAddToCart"
      >
        <svg v-if="!storeContext.isDirectOrder" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        {{ storeContext.ctaLabel }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive, watch } from 'vue'
import type { Product } from '@/stores/store'
import { resolveAssetUrlWithPreset } from '@/utils/assetResolver'
import { useTheme, hapticFeedback } from './useTheme'
import { useStoreContext } from '@/stores/storeContext'
import { getIconSvg } from '@/utils/promoIcons'
import TgPrice from './TgPrice.vue'
 
const isOpen = ref(false)

const openModal = () => {
  isOpen.value = true
}

const closeModal = () => {
  isOpen.value = false
}

const sizes = [
  { name: 'XS', ru: '42-44', chest: '84-88', waist: '64-68', hips: '92-96' },
  { name: 'S', ru: '44-46', chest: '88-92', waist: '68-72', hips: '96-100' },
  { name: 'M', ru: '46-48', chest: '92-96', waist: '72-76', hips: '100-104' },
  { name: 'L', ru: '48-50', chest: '96-100', waist: '76-80', hips: '104-108' },
  { name: 'XL', ru: '50-52', chest: '100-104', waist: '80-84', hips: '108-112' },
  { name: '2XL', ru: '52-54', chest: '104-108', waist: '84-88', hips: '112-116' },
  { name: '3XL', ru: '54-56', chest: '108-112', waist: '88-92', hips: '116-120' },
  { name: '4XL', ru: '56-58', chest: '112-116', waist: '92-96', hips: '120-124' }
]

interface Props {
  product: Product
  categoryName?: string
  lowStockThreshold?: number
  hasCartBar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  categoryName: '',
  lowStockThreshold: 5,
  hasCartBar: false
})

const emit = defineEmits<{
  'add-to-cart': [product: Product, variation?: any]
  'service-order': [product: Product, variation?: any]
}>()

const { theme, storeColors } = useTheme()
const storeContext = useStoreContext()

const hexToRgb = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r}, ${g}, ${b}`
}

const contentStyle = computed(() => ({
  background: theme.value.secondary_bg_color,
}))

const galleryStyle = computed(() => ({
  background: theme.value.secondary_bg_color,
}))

const nutritionStyle = computed(() => ({
  background: theme.value.bg_color,
  borderRadius: '12px',
}))

// Refs
const galleryRef = ref<HTMLElement>()
const descriptionRef = ref<HTMLElement>()
const currentSlide = ref(0)
const selectedAttributes = reactive<Record<string, string>>({})

// Touch handling
const touchStartX = ref(0)
const touchDeltaX = ref(0)
const isSwiping = ref(false)

// Computed
const resolveImage = (url: string) => resolveAssetUrlWithPreset(url, 'gallery')
const resolveThumb = (url: string) => resolveAssetUrlWithPreset(url, 'thumb')

const galleryImages = computed(() => {
  const images: string[] = [...(props.product.image_urls || props.product.images || [])]
  const seen = new Set(images)

  // Add images from attributes_config (with_image type)
  const config = (props.product as any).attributes_config
  if (Array.isArray(config)) {
    for (const attrConfig of config) {
      if (attrConfig.type === 'with_image') {
        for (const valueConfig of (attrConfig.values || [])) {
          if (valueConfig.image && !seen.has(valueConfig.image)) {
            images.push(valueConfig.image)
            seen.add(valueConfig.image)
          }
        }
      }
    }
  }

  // Add images from individual variations
  for (const variation of (props.product.variations || [])) {
    const varImages = (variation as any).image_urls || (variation as any).images || []
    for (const img of varImages) {
      if (!seen.has(img)) {
        images.push(img)
        seen.add(img)
      }
    }
  }

  return images
})

const truncatedDescription = computed(() => {
  if (!props.product.description) return ''
  const text = props.product.description.replace(/<[^>]*>/g, '') // Strip HTML
  return text.length > 100 ? text.slice(0, 100) + '...' : text
})

const showDescriptionToggle = computed(() => {
  if (props.product.short_description) {
    return !!(props.product.description || props.product.characteristics)
  }
  if (!props.product.description) return false
  const text = props.product.description.replace(/<[^>]*>/g, '')
  return text.length > 100 || !!props.product.characteristics
})

const hasNutrition = computed(() => {
  return props.product.proteins || props.product.fats || props.product.carbohydrates || props.product.calories
})

const topLeftImageTags = computed(() =>
  (props.product.image_tags || []).filter(t => t.position === 'top-left')
)

const bottomLeftImageTags = computed(() =>
  (props.product.image_tags || []).filter(t => t.position === 'bottom-left')
)

const hasVariations = computed(() => {
  return props.product.variations && props.product.variations.length > 0
})

// Parse variation attributes
const parseVariationAttributes = (variation: any): Record<string, string> => {
  if (variation.key && typeof variation.key === 'string' && variation.key.includes(':')) {
    const attrs: Record<string, string> = {}
    const parts = variation.key.split('|')
    for (const part of parts) {
      const colonIndex = part.indexOf(':')
      if (colonIndex > 0) {
        attrs[part.substring(0, colonIndex)] = part.substring(colonIndex + 1)
      }
    }
    if (Object.keys(attrs).length > 0) return attrs
  }
  if (variation.attributes && typeof variation.attributes === 'object') {
    return variation.attributes
  }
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

  // Attribute names actually present across variations
  const present = new Set<string>()
  props.product.variations!.forEach(v => {
    Object.keys(parseVariationAttributes(v as any)).forEach(a => present.add(a))
  })

  // Prefer the group order configured in the dashboard (attributes_config)
  const config = (props.product as any).attributes_config
  if (Array.isArray(config)) {
    const ordered = config
      .map((a: any) => a?.name)
      .filter((name: string) => name != null && present.has(name))
    present.forEach(name => { if (!ordered.includes(name)) ordered.push(name) })
    if (ordered.length) return ordered
  }

  // Fallback: order from the first variation's key, else insertion order
  const firstAttrs = parseVariationAttributes(props.product.variations![0] as any)
  const fromKey = Object.keys(firstAttrs)
  return fromKey.length > 0 ? fromKey : Array.from(present)
})

const selectedVariation = computed(() => {
  if (!hasVariations.value) return null
  return props.product.variations!.find(variation => {
    const attrs = parseVariationAttributes(variation as any)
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
  return Number(props.product.effective_price) < Number(props.product.price)
})

const currentPrice = computed(() => {
  if (selectedVariation.value) {
    return selectedVariation.value.sale_price ?? selectedVariation.value.price ?? props.product.price
  }
  return Number(props.product.effective_price)
})

const originalPrice = computed(() => {
  if (selectedVariation.value) {
    return Number(selectedVariation.value.price ?? props.product.price)
  }
  return Number(props.product.price)
})

const salePercent = computed(() => {
  if (!hasSale.value) return 0
  if (!selectedVariation.value) {
    return props.product.discount_percentage ??
      Math.round(((originalPrice.value - currentPrice.value) / originalPrice.value) * 100)
  }
  return Math.round(((originalPrice.value - currentPrice.value) / originalPrice.value) * 100)
})

const isOutOfStock = computed(() => {
  if (selectedVariation.value) {
    const v = selectedVariation.value as any
    const isActive = v.is_active !== false
    const hasStock = typeof v.stock_quantity === 'number' ? v.stock_quantity > 0 : !v.track_quantity
    return !(isActive && hasStock)
  }
  if (hasVariations.value) {
    return !props.product.variations!.some(v => {
      const variation = v as any
      const isActive = variation.is_active !== false
      const hasStock = typeof variation.stock_quantity === 'number' ? variation.stock_quantity > 0 : !variation.track_quantity
      return isActive && hasStock
    })
  }
  return props.product.track_quantity ? props.product.stock_quantity <= 0 : false
})

const isLowStock = computed(() => {
  if (isOutOfStock.value) return false
  if (selectedVariation.value) {
    const v = selectedVariation.value as any
    return v.track_quantity && v.stock_quantity > 0 && v.stock_quantity <= props.lowStockThreshold
  }
  if (hasVariations.value) {
    const totalStock = props.product.variations!.reduce((sum, v) => sum + ((v as any).stock_quantity || 0), 0)
    return totalStock > 0 && totalStock <= props.lowStockThreshold
  }
  return props.product.track_quantity && props.product.stock_quantity > 0 && props.product.stock_quantity <= props.lowStockThreshold
})

// Methods
const getAttributeValues = (attributeName: string) => {
  // Values that actually exist across this product's variations
  const present = new Set<string>()
  props.product.variations?.forEach(v => {
    const attrs = parseVariationAttributes(v as any)
    if (attrs[attributeName]) present.add(attrs[attributeName])
  })

  // Respect the order configured in the dashboard (attributes_config)
  const config = (props.product as any).attributes_config
  if (Array.isArray(config)) {
    const attrConfig = config.find((a: any) => a && a.name === attributeName)
    const configValues = attrConfig?.values
    if (Array.isArray(configValues) && configValues.length) {
      const ordered = configValues
        .map((vc: any) => (typeof vc === 'string' ? vc : vc?.value))
        .filter((val: string) => val != null && present.has(val))
      // Append any present values missing from config (safety net)
      present.forEach(val => { if (!ordered.includes(val)) ordered.push(val) })
      if (ordered.length) return ordered
    }
  }

  return Array.from(present)
}


const getSizeDescription = (attrName: string, value: string): string => {
  const variation = props.product.variations?.find(v => {
    const attrs = parseVariationAttributes(v as any)
    return attrs[attrName] === value
  }) as any
  return variation?.size_description || ''
}

// Get raw storage path from attributes_config (without preset resolution)
const getAttributeConfigImageRaw = (attrName: string, value: string): string | null => {
  const config = (props.product as any).attributes_config
  if (!Array.isArray(config)) return null
  const attrConfig = config.find((a: any) => a.name === attrName)
  if (!attrConfig) return null
  const valueConfig = attrConfig.values?.find((v: any) => v.value === value)
  return valueConfig?.image || null
}

// Get image from attributes_config for "with_image" type attributes
const getAttributeConfigImage = (attrName: string, value: string): string | null => {
  const raw = getAttributeConfigImageRaw(attrName, value)
  return raw ? resolveThumb(raw) : null
}

// Get image URL for any attribute value (variation.image_urls first, then attributes_config)
const getVariationImageRaw = (attrName: string, value: string): string | null => {
  const variation = props.product.variations?.find(v => {
    const attrs = parseVariationAttributes(v as any)
    return attrs[attrName] === value
  }) as any
  if (variation?.image_urls?.length) return variation.image_urls[0]
  if (variation?.images?.length) return variation.images[0]
  return getAttributeConfigImageRaw(attrName, value)
}

// Check if any variation for this attribute has images (variation.image_urls OR attributes_config)
const hasImages = (attrName: string): boolean => {
  const values = getAttributeValues(attrName)
  return values.some(v => {
    const variation = props.product.variations?.find(variation => {
      const attrs = parseVariationAttributes(variation as any)
      return attrs[attrName] === v
    })
    if ((variation as any)?.image_urls?.length || (variation as any)?.images?.length) return true
    return !!getAttributeConfigImage(attrName, v)
  })
}

const getVariationImage = (attrName: string, value: string): string | null => {
  const variation = props.product.variations?.find(v => {
    const attrs = parseVariationAttributes(v as any)
    return attrs[attrName] === value
  }) as any
  if (variation?.image_urls?.length) {
    return resolveThumb(variation.image_urls[0])
  }
  if (variation?.images?.length) {
    return resolveThumb(variation.images[0])
  }
  // Fallback: check attributes_config (with_image type)
  return getAttributeConfigImage(attrName, value)
}

const getImageOptionStyle = (attrName: string, value: string) => {
  const isActive = selectedAttributes[attrName] === value
  const isDisabled = isAttributeDisabled(attrName, value)
  if (isActive) {
    return { borderColor: storeColors.value.primary, opacity: 1 }
  }
  if (isDisabled) {
    return { borderColor: theme.value.section_separator_color, opacity: 0.4 }
  }
  return { borderColor: theme.value.section_separator_color, opacity: 1 }
}

const isVariationAvailable = (variation: any) => {
  const isActive = variation.is_active !== false
  const hasStock = typeof variation.stock_quantity === 'number' ? variation.stock_quantity > 0 : !variation.track_quantity
  return isActive && hasStock
}

const isAttributeDisabled = (attrName: string, value: string) => {
  const availableValues = new Set<string>()
  props.product.variations?.forEach(v => {
    const attrs = parseVariationAttributes(v as any)
    if (!attrs[attrName]) return
    let matchesOther = true
    for (const [other, selected] of Object.entries(selectedAttributes)) {
      if (other !== attrName && selected && attrs[other] !== selected) {
        matchesOther = false
        break
      }
    }
    if (matchesOther && isVariationAvailable(v)) {
      availableValues.add(attrs[attrName])
    }
  })
  return !availableValues.has(value)
}

const getSizeOptionStyle = (attrName: string, value: string) => {
  const isActive = selectedAttributes[attrName] === value
  const isDisabled = isAttributeDisabled(attrName, value)

  if (isActive) {
    return {
      backgroundColor: storeColors.value.primary,
      color: '#FFFFFF',
      borderColor: storeColors.value.primary
    }
  }
  if (isDisabled) {
    return {
      backgroundColor: theme.value.secondary_bg_color,
      color: theme.value.hint_color,
      borderColor: theme.value.section_separator_color,
      opacity: 0.5,
      textDecoration: 'line-through'
    }
  }
  return {
    backgroundColor: theme.value.secondary_bg_color,
    color: theme.value.text_color,
    borderColor: theme.value.section_separator_color
  }
}

const selectAttribute = (attrName: string, value: string) => {
  if (isAttributeDisabled(attrName, value)) return
  hapticFeedback('light')
  selectedAttributes[attrName] = value

  // Revalidate other selections
  variationAttributes.value.forEach(attr => {
    if (attr !== attrName && selectedAttributes[attr]) {
      if (isAttributeDisabled(attr, selectedAttributes[attr])) {
        const available = getAttributeValues(attr).find(v => !isAttributeDisabled(attr, v))
        if (available) {
          selectedAttributes[attr] = available
        } else {
          delete selectedAttributes[attr]
        }
      }
    }
  })

  // Scroll gallery to the image of the selected variation
  const raw = getVariationImageRaw(attrName, value)
  if (raw) {
    const idx = galleryImages.value.indexOf(raw)
    currentSlide.value = idx !== -1 ? idx : 0
  } else {
    currentSlide.value = 0
  }
}

const goToSlide = (index: number) => {
  hapticFeedback('light')
  currentSlide.value = index
}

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
  if (touchDeltaX.value > threshold && currentSlide.value > 0) {
    currentSlide.value--
    hapticFeedback('light')
  } else if (touchDeltaX.value < -threshold && currentSlide.value < galleryImages.value.length - 1) {
    currentSlide.value++
    hapticFeedback('light')
  }
  touchDeltaX.value = 0
}

const scrollToDescription = () => {
  descriptionRef.value?.scrollIntoView({ behavior: 'smooth' })
}

const handleAddToCart = () => {
  hapticFeedback('medium')
  emit('add-to-cart', props.product, selectedVariation.value)
}

const handleServiceOrder = () => {
  hapticFeedback('medium')
  emit('service-order', props.product, selectedVariation.value || undefined)
}

// Auto-select first available variation
watch(() => props.product, () => {
  Object.keys(selectedAttributes).forEach(k => delete selectedAttributes[k])
  currentSlide.value = 0

  if (hasVariations.value) {
    variationAttributes.value.forEach(attr => {
      const available = getAttributeValues(attr).find(v => !isAttributeDisabled(attr, v))
      if (available) {
        selectedAttributes[attr] = available
      } else {
        const first = getAttributeValues(attr)[0]
        if (first) selectedAttributes[attr] = first
      }
    })
  }
}, { immediate: true })
</script>

<style scoped>
.tg-product-view {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: 80px;
}

.tg-product-view--has-cart-bar {
  padding-bottom: 140px; /* 80px footer + 44px mini-cart + 16px gap */
}

/* Gallery */
.tg-product-view__gallery {
  position: relative;
  aspect-ratio: 1;
  background: #f3f4f6;
  overflow: hidden;
}

.tg-product-view__gallery-track {
  width: 100%;
  height: 100%;
  position: relative;
  touch-action: pan-y pinch-zoom;
}

.tg-product-view__slide {
  position: absolute;
  inset: 0;
  transition: transform 0.3s ease-out;
}

.tg-product-view__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tg-product-view__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
 
.tg-product-view__badges-box { 
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: absolute;
  top: 50px;
  left: 12px;
  gap: 6px;
}

/* Badges: top-left stack */
.tg-product-view__badges-tl { 
  display: flex;
  flex-direction: column;
  align-items: flex-start; 
}

/* Badges: bottom-left stack */
.tg-product-view__badges-bl {
  display: flex;
  flex-direction: column;
  align-items: flex-start; 
}

.tg-product-view__badges-tl:empty,
.tg-product-view__badges-bl:empty {
  display: none;
}

.tg-product-view__badge {
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  line-height: 1;
}


.tg-product-view__badge--low-stock {
  background: #f59e0b;
}

.tg-product-view__img-tag {
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  line-height: 1;
}

/* Out of Stock Overlay */
.tg-product-view__overlay {
  white-space: nowrap;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  line-height: 1;
}

.tg-product-view__overlay-text {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

/* Thumbnails */
.tg-product-view__thumbs {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}

.tg-product-view__thumb {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  transition: border-color 0.2s;
}

.tg-product-view__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tg-product-view__thumb--active {
  border-width: 2px;
}

/* Content */
.tg-product-view__content {
  padding: var(--tg-spacing-4);
  display: flex;
  flex-direction: column;
  padding-bottom: 25px;
}

.tg-product-view__title {
  font-size: 24px;
  font-weight: 400;
  line-height: 30px;
  margin-bottom: 12px;
}

.tg-product-view__promo-tags {
  display: flex; 
  gap: 6px;
  margin-bottom: 12px;
}

.tg-product-view__promo-tag {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 8px;
}

.tg-product-view__promo-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.tg-product-view__promo-img {
  width: 16px;
  height: 16px;
  object-fit: contain;
  flex-shrink: 0;
}

.tg-product-view__short-desc {
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  -webkit-line-clamp: 3;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 4px;
}

.tg-product-view__more-link {
  display: inline;
  background: none;
  border: none;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  text-decoration: underline;
  cursor: pointer;
  text-align: left;
  margin-bottom: 28px;
}

/* Nutrition */
.tg-product-view__nutrition {
  padding: 10px 16px;
  margin-bottom: 35px;
}

.tg-product-view__nutrition-header {
  font-size: 12px;
  margin-bottom: var(--tg-spacing-2);
}

.tg-product-view__nutrition-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tg-product-view__nutrition-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start; 
}

.tg-product-view__nutrition-value {
  font-size: 20px;
  font-weight: 700;
  line-height: normal;
  letter-spacing: -0.4px;
}

.tg-product-view__nutrition-label {
  color: #6B6B6B; 
  font-size: 12px; 
  font-weight: 400;
  line-height: 150%;  
}

/* Variations */
.tg-product-view__variations {
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-4);
}

.tg-product-view__variation-group {
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-2);
  margin-bottom: 35px;
}

.tg-product-view__variation-header {
  display: flex;
  gap: var(--tg-spacing-1); 
  justify-content: space-between;
  margin-bottom: 8px;
}

.tg-product-view__variation-label {
  overflow: hidden;
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.tg-product-view__variation-selected {
  font-weight: 600;
}

/* Image options (with_image attribute type) */
.tg-product-view__image-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 2px;
}

.tg-product-view__image-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 72px;
  border: 2px solid;
  border-radius: 8px;
  padding: 4px 4px 6px;
  cursor: pointer;
  transition: border-color 0.2s, opacity 0.2s;
  flex-shrink: 0;
}

.tg-product-view__image-option-img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 4px;
  display: block;
}

.tg-product-view__image-option-label {
  font-size: 11px;
  font-weight: 500;
  color: #1F2937;
  text-align: center;
  word-break: break-word;
  line-height: 1.3;
  width: 100%;
}

.tg-product-view__image-option--active .tg-product-view__image-option-label {
  color: #1F2937;
}

.tg-product-view__image-option--disabled {
  cursor: not-allowed;
  text-decoration: line-through;
}

/* Size options */
.tg-product-view__size-options {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tg-product-view__size-option {
  min-width: 62px;
  min-height: 54px;
  padding: 8px 14px;
  box-sizing: border-box;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 4px;
  border: 2px solid;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.tg-product-view__size-option p {
  font-size: 18px;
  font-weight: 400;
  line-height: 20px;
  margin: 0;
  text-align: center;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.tg-product-view__size-option span {
  font-size: 14px;
  font-weight: 300;
  line-height: 20px;
  text-align: center;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.tg-product-view__size-option:active:not(:disabled) {
  transform: scale(0.95);
}

.tg-product-view__size-option--disabled {
  cursor: not-allowed;
}

/* Sections */
.tg-product-view__section {
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-2);
}

.tg-product-view__section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.tg-product-view__section-content {
  font-size: 14px;
  line-height: 1.6;
}

.tg-product-view__section-content :deep(p) {
  margin: 0 0 1em;
}

.tg-product-view__section-content :deep(ul),
.tg-product-view__section-content :deep(ol) {
  margin: 0 0 1em;
  padding-left: 1.5em;
  line-height: 18px;
  list-style: disc;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tg-product-view__section-content :deep(ul).flex,
.tg-product-view__section-content :deep(ol).flex {
  margin: 0;
  padding-left: 0;
}
 

.tg-product-view__section-content p.mb-0{
  margin-bottom: 0;
}

/* Footer */
.tg-product-view__footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: var(--tg-spacing-3);
  padding: var(--tg-spacing-3) var(--tg-spacing-4);
  border-top: 1px solid;
  z-index: var(--tg-z-sticky);
}

.tg-product-view__price-block {
  flex-shrink: 0;
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.tg-product-view__price-unit {
  font-size: 13px;
  font-weight: 400;
  white-space: nowrap;
}

.tg-product-view__cart-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--tg-spacing-2);
  height: 38px;
  border-radius: var(--tg-radius-lg);
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: transform 0.15s, opacity 0.15s;
  max-width: 210px;
  margin-left: auto;
}

.tg-product-view__cart-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.tg-product-view__cart-btn--disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
