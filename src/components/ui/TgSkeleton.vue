<template>
  <div
    :class="[
      'tg-skeleton',
      `tg-skeleton--${variant}`,
      { 'tg-skeleton--animate': animate }
    ]"
    :style="skeletonStyle"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from './useTheme'

interface Props {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  width?: string | number
  height?: string | number
  animate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'text',
  animate: true
})

const { theme } = useTheme()

const skeletonStyle = computed(() => {
  const styles: Record<string, string> = {
    backgroundColor: theme.value.secondary_bg_color
  }

  if (props.width) {
    styles.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }

  if (props.height) {
    styles.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  }

  return styles
})
</script>

<style scoped>
.tg-skeleton {
  background-color: #e5e7eb;
}

.tg-skeleton--animate {
  animation: tg-skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

/* Variants */
.tg-skeleton--text {
  height: 16px;
  border-radius: 4px;
  width: 100%;
}

.tg-skeleton--circular {
  border-radius: 50%;
}

.tg-skeleton--rectangular {
  border-radius: 0;
}

.tg-skeleton--rounded {
  border-radius: var(--tg-radius-lg);
}

@keyframes tg-skeleton-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
