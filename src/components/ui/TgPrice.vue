<template>
  <div :class="['tg-price', `tg-price--${size}`]">
    <template v-if="hasDiscount">
      <span class="tg-price__old" :style="{ color: theme.hint_color }">
        {{ formattedOldPrice }}
      </span>
      <span class="tg-price__current tg-price__current--sale" :style="{ color: storeColors.primary }">
        {{ formattedPrice }}
      </span>
      <span class="tg-price__currency tg-price__currency--sale" :style="{ color: storeColors.primary }">
        {{ displayCurrency }}
      </span>
    </template>
    <template v-else>
      <span class="tg-price__current" :style="{ color: theme.text_color }">
        {{ formattedPrice }}
      </span>
      <span v-if="showCurrency" class="tg-price__currency" :style="{ color: theme.hint_color }">
        {{ displayCurrency }}
      </span>
    </template>
    <span v-if="priceUnit" class="tg-price__unit" :style="{ color: theme.hint_color }">
      /{{ priceUnit }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme, formatPrice } from './useTheme'
import { useStoreContext } from '@/stores/storeContext'

interface Props {
  price: number
  oldPrice?: number | null
  currency?: string
  showCurrency?: boolean
  size?: 'sm' | 'md' | 'lg'
  priceUnit?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  showCurrency: true,
  size: 'md'
})

const { theme, storeColors } = useTheme()
const ctx = useStoreContext()
const displayCurrency = computed(() => props.currency ?? ctx.currency)

const hasDiscount = computed(() => {
  if (props.oldPrice == null) return false
  return Number(props.oldPrice) > Number(props.price)
})

const formattedPrice = computed(() => formatPrice(Number(props.price)))
const formattedOldPrice = computed(() => props.oldPrice != null ? formatPrice(Number(props.oldPrice)) : '')
</script>

<style scoped>
.tg-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: wrap;
}

/* Old (crossed) price */
.tg-price__old {
  text-decoration: line-through;
  font-weight: 400;
  white-space: nowrap;
}

/* Current price */
.tg-price__current {
  font-weight: 600;
  line-height: normal;
  white-space: nowrap;
}

/* Currency */
.tg-price__currency {
  font-weight: 300;
  line-height: normal;
  text-transform: uppercase;
  white-space: nowrap;
}

.tg-price__unit {
  font-weight: 400;
  line-height: normal;
  text-transform: none;
  white-space: nowrap;
}

/* sm */
.tg-price--sm .tg-price__old      { font-size: 11px; }
.tg-price--sm .tg-price__current  { font-size: 14px; }
.tg-price--sm .tg-price__currency { font-size: 11px; }
.tg-price--sm .tg-price__unit     { font-size: 11px; }

/* md */
.tg-price--md .tg-price__old      { font-size: 12px; }
.tg-price--md .tg-price__current  { font-size: 15px; }
.tg-price--md .tg-price__currency { font-size: 15px; }
.tg-price--md .tg-price__unit     { font-size: 13px; }

/* lg */
.tg-price--lg .tg-price__old      { font-size: 14px; }
.tg-price--lg .tg-price__current  { font-size: 24px; }
.tg-price--lg .tg-price__currency { font-size: 14px; }
.tg-price--lg .tg-price__unit     { font-size: 14px; }
</style>
