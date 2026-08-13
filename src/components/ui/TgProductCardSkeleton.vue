<template>
  <div class="tg-product-skeleton" :style="{ backgroundColor: theme.section_bg_color }">
    <TgSkeleton variant="rectangular" class="tg-product-skeleton__image" />
    <div class="tg-product-skeleton__content">
      <TgSkeleton width="85%" height="14" />
      <TgSkeleton width="60%" height="14" />
      <div class="tg-product-skeleton__footer">
        <div class="tg-product-skeleton__price">
          <TgSkeleton width="70" height="16" />
          <TgSkeleton width="40" height="12" />
        </div>
        <TgSkeleton variant="circular" width="32" height="32" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from './useTheme'
import TgSkeleton from './TgSkeleton.vue'

const { theme } = useTheme()
</script>

<style scoped>
.tg-product-skeleton {
  background: white;
  border-radius: var(--tg-radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.tg-product-skeleton__image {
  aspect-ratio: 1;
  width: 100%;
}

.tg-product-skeleton__content {
  padding: var(--tg-spacing-3);
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-2);
}

.tg-product-skeleton__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: var(--tg-spacing-2);
}

.tg-product-skeleton__price {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
