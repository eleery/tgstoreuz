<template>
  <div class="tg-tabs" :style="{ backgroundColor: theme.bg_color, borderBottomColor: theme.section_separator_color }">
    <div class="tg-tabs__scroll gap-[20px] py-0 px-4 flex" v-drag-scroll>
      <button
        v-for="tab in tabs"
        :key="tab.value ?? 'all'"
        :class="[
          'tg-tabs__item','flex','flex-col','items-start','gap-[2px]',
          { 'tg-tabs__item--active': modelValue === tab.value }
        ]"
        :style="getTabStyle(tab.value)"
        @click="handleSelect(tab.value)"
      >
        <span class="tg-tabs__label">{{ tab.label }}</span>
        <span v-if="tab.count !== undefined" class="tg-tabs__count">
          {{ tab.count }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTheme, hapticFeedback } from './useTheme'

export interface TabItem {
  value: string | number | null
  label: string
  count?: number
}

interface Props {
  tabs: TabItem[]
  modelValue: string | number | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
}>()

const { theme, storeColors } = useTheme()

const getTabStyle = (value: string | number | null) => {
  const isActive = props.modelValue === value

  if (isActive) {
    return {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      '--tab-label-color': theme.value.text_color,
      '--tab-count-color': storeColors.value.primary,
      '--tab-underline-color': storeColors.value.primary,
    }
  }

  return {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    '--tab-label-color': theme.value.hint_color,
    '--tab-count-color': theme.value.hint_color,
    '--tab-underline-color': 'transparent',
  }
}

const handleSelect = (value: string | number | null) => {
  if (value === props.modelValue) return
  hapticFeedback('light')
  emit('update:modelValue', value)
}
</script>

<style scoped>
.tg-tabs {
  padding: var(--tg-spacing-3) 0;
  border-bottom: 1px solid;
}

.tg-tabs__scroll { 
  overflow-x: auto; 
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
}

.tg-tabs__scroll::-webkit-scrollbar {
  display: none;
} 

.tg-tabs__item:active {
  transform: scale(0.95);
}

.tg-tabs__label {
  color: var(--tab-label-color);
  font-size: 20px;
  font-weight: 700;
  line-height: normal;
  letter-spacing: -0.4px;
  white-space: nowrap;
}

.tg-tabs__count {
  color: var(--tab-count-color);
  font-size: 12px;
  font-weight: 400;
  line-height: normal;
}

.tg-tabs__item--active .tg-tabs__label {
  border-bottom: 2px solid var(--tab-underline-color, transparent);
  padding-bottom: 2px;
}
 
</style>
