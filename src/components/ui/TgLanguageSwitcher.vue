<template>
  <div v-if="localeStore.available.length > 1" class="tg-lang-switcher">
    <button
      v-for="loc in localeStore.available"
      :key="loc"
      type="button"
      class="tg-lang-btn"
      :class="{ 'tg-lang-btn--active': loc === localeStore.locale }"
      @click="choose(loc)"
    >
      {{ LOCALE_SHORT[loc] }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { LOCALE_SHORT, type Locale } from '@/constants/locales'

const route = useRoute()
const localeStore = useLocaleStore()

const choose = (loc: Locale) => {
  const slug = String(route.params.storeSlug || '')
  localeStore.setLocale(loc, slug || undefined)
}
</script>

<style scoped>
.tg-lang-switcher {
  position: fixed;
  top: calc(8px + var(--tg-safe-area-top, 0px));
  right: 10px;
  z-index: var(--tg-z-fixed, 1000);
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);
  border-radius: 999px;
}
.tg-lang-btn {
  min-width: 30px;
  padding: 4px 8px;
  border: none;
  background: transparent;
  border-radius: 999px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.tg-lang-btn--active {
  background: #fff;
  color: #111;
}
</style>
