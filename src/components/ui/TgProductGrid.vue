<template>
  <div class="tg-product-grid">
    <slot />
  </div>
</template>

<style scoped>
.tg-product-grid {
  display: grid;
  grid-template-columns: repeat(var(--tg-grid-columns, 2), 1fr);
  gap: var(--tg-grid-gap, 12px);
}
</style>
