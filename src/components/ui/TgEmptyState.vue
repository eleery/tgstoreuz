<template>
  <div class="tg-empty">
    <div class="tg-empty__icon" :style="{ color: theme.hint_color }">
      <slot name="icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </slot>
    </div>

    <h3 class="tg-empty__title" :style="{ color: theme.text_color }">
      {{ title }}
    </h3>

    <p v-if="description" class="tg-empty__description" :style="{ color: theme.subtitle_text_color }">
      {{ description }}
    </p>

    <div v-if="$slots.action" class="tg-empty__action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from './useTheme'

interface Props {
  title: string
  description?: string
}

defineProps<Props>()

const { theme } = useTheme()
</script>

<style scoped>
.tg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--tg-spacing-8) var(--tg-spacing-4);
}

.tg-empty__icon {
  width: 64px;
  height: 64px;
  margin-bottom: var(--tg-spacing-4);
}

.tg-empty__icon > svg {
  width: 100%;
  height: 100%;
}

.tg-empty__title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 var(--tg-spacing-2);
}

.tg-empty__description {
  font-size: 14px;
  margin: 0;
  max-width: 280px;
}

.tg-empty__action {
  margin-top: var(--tg-spacing-4);
}
</style>
