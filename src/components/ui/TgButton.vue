<template>
  <button
    :class="[
      'tg-button',
      `tg-button--${variant}`,
      `tg-button--${size}`,
      { 'tg-button--block': block },
      { 'tg-button--loading': loading },
      { 'tg-button--icon-only': iconOnly }
    ]"
    :style="buttonStyle"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <span v-if="loading" class="tg-button__spinner"></span>
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme, hapticFeedback } from './useTheme'

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  disabled?: boolean
  loading?: boolean
  iconOnly?: boolean
  haptic?: boolean | 'light' | 'medium' | 'heavy'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  block: false,
  disabled: false,
  loading: false,
  iconOnly: false,
  haptic: 'light'
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const { theme, storeColors } = useTheme()

const buttonStyle = computed(() => {
  const styles: Record<string, string> = {}

  switch (props.variant) {
    case 'primary':
      styles.backgroundColor = storeColors.value.primary
      styles.color = '#FFFFFF'
      break
    case 'secondary':
      styles.backgroundColor = theme.value.secondary_bg_color
      styles.color = theme.value.text_color
      break
    case 'outline':
      styles.backgroundColor = 'transparent'
      styles.color = storeColors.value.primary
      styles.borderColor = storeColors.value.primary
      break
    case 'ghost':
      styles.backgroundColor = 'transparent'
      styles.color = theme.value.text_color
      break
    case 'danger':
      styles.backgroundColor = theme.value.destructive_text_color
      styles.color = '#FFFFFF'
      break
  }

  return styles
})

const handleClick = (event: MouseEvent) => {
  if (props.disabled || props.loading) return

  if (props.haptic) {
    const type = props.haptic === true ? 'light' : props.haptic
    hapticFeedback(type)
  }

  emit('click', event)
}
</script>

<style scoped>
.tg-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--tg-spacing-2);
  font-weight: 600;
  border-radius: var(--tg-radius-lg);
  border: 1px solid transparent;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}

.tg-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tg-button:not(:disabled):active {
  transform: scale(0.97);
}

/* Sizes */
.tg-button--sm {
  height: 32px;
  padding: 0 var(--tg-spacing-3);
  font-size: 13px;
}

.tg-button--md {
  height: 44px;
  padding: 0 var(--tg-spacing-4);
  font-size: 15px;
}

.tg-button--lg {
  height: 52px;
  padding: 0 var(--tg-spacing-5);
  font-size: 16px;
}

/* Icon only */
.tg-button--icon-only.tg-button--sm {
  width: 32px;
  padding: 0;
}

.tg-button--icon-only.tg-button--md {
  width: 44px;
  padding: 0;
}

.tg-button--icon-only.tg-button--lg {
  width: 52px;
  padding: 0;
}

/* Block */
.tg-button--block {
  width: 100%;
}

/* Outline variant border */
.tg-button--outline {
  border-width: 1.5px;
}

/* Loading state */
.tg-button--loading {
  pointer-events: none;
}

.tg-button__spinner {
  width: 18px;
  height: 18px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: tg-spin 0.8s linear infinite;
}

@keyframes tg-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
