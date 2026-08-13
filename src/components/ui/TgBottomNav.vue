<template>
  <nav class="tg-bottom-nav" :style="navStyle">
    <RouterLink
      :to="{ name: 'mini-home', params: { storeSlug } }"
      class="tg-nav-item"
      :class="{ active: isActive('mini-home') }"
    >
      <span class="tg-nav-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z" :stroke="isActive('mini-home') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" :fill="isActive('mini-home') ? activeColor + '20' : 'none'"/>
        </svg>
      </span>
      <span class="tg-nav-label" :style="{ color: isActive('mini-home') ? activeColor : textColor }">Главная</span>
    </RouterLink>

    <RouterLink
      :to="{ name: 'mini-store', params: { storeSlug } }"
      class="tg-nav-item"
      :class="{ active: isActive('mini-store') }"
    >
      <span class="tg-nav-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="7" height="7" rx="1.5" :stroke="isActive('mini-store') ? activeColor : inactiveColor" stroke-width="1.75" :fill="isActive('mini-store') ? activeColor + '20' : 'none'"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5" :stroke="isActive('mini-store') ? activeColor : inactiveColor" stroke-width="1.75" :fill="isActive('mini-store') ? activeColor + '20' : 'none'"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5" :stroke="isActive('mini-store') ? activeColor : inactiveColor" stroke-width="1.75" :fill="isActive('mini-store') ? activeColor + '20' : 'none'"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5" :stroke="isActive('mini-store') ? activeColor : inactiveColor" stroke-width="1.75" :fill="isActive('mini-store') ? activeColor + '20' : 'none'"/>
        </svg>
      </span>
      <span class="tg-nav-label" :style="{ color: isActive('mini-store') ? activeColor : textColor }">Каталог</span>
    </RouterLink>

    <RouterLink
      :to="{ name: 'mini-orders', params: { storeSlug } }"
      class="tg-nav-item"
      :class="{ active: isActive('mini-orders') }"
    >
      <span class="tg-nav-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 2h16v20l-4-2-4 2-4-2-4 2V2z" :stroke="isActive('mini-orders') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" :fill="isActive('mini-orders') ? activeColor + '20' : 'none'"/>
          <line x1="8" y1="8" x2="16" y2="8" :stroke="isActive('mini-orders') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round"/>
          <line x1="8" y1="12" x2="16" y2="12" :stroke="isActive('mini-orders') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round"/>
          <line x1="8" y1="16" x2="12" y2="16" :stroke="isActive('mini-orders') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="tg-nav-label" :style="{ color: isActive('mini-orders') ? activeColor : textColor }">Заказы</span>
    </RouterLink>

    <RouterLink
      :to="{ name: 'mini-profile', params: { storeSlug } }"
      class="tg-nav-item"
      :class="{ active: isActive('mini-profile') }"
    >
      <span class="tg-nav-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="8" r="4" :stroke="isActive('mini-profile') ? activeColor : inactiveColor" stroke-width="1.75" :fill="isActive('mini-profile') ? activeColor + '20' : 'none'"/>
          <path d="M4 20C4 17.7909 7.58172 16 12 16C16.4183 16 20 17.7909 20 20" :stroke="isActive('mini-profile') ? activeColor : inactiveColor" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="tg-nav-label" :style="{ color: isActive('mini-profile') ? activeColor : textColor }">Профиль</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStoreContext } from '@/stores/storeContext'

const route = useRoute()
const storeContext = useStoreContext()

const theme = computed(() => ({
  secondary_bg_color: storeContext.secondaryBgColor || '#ffffff',
  section_separator_color: storeContext.separatorColor || '#e5e7eb',
  hint_color: storeContext.hintColor || '#9ca3af',
}))

const storeSlug = computed(() => String(route.params.storeSlug || ''))

const activeColor = computed(() => storeContext.theme?.primaryColor || '#3b82f6')
const inactiveColor = computed(() => theme.value.hint_color)
const textColor = computed(() => storeContext.textColor || '#000000')

const isActive = (routeName: string) => route.name === routeName

const navStyle = computed(() => ({
  backgroundColor: theme.value.secondary_bg_color,
  borderTopColor: theme.value.section_separator_color,
}))
</script>

<style scoped>
.tg-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: var(--tg-z-fixed);
  /* content-box so 60px is the button area; the safe-area inset is added
     below it and still painted with the nav background (Tailwind preflight
     otherwise makes border-box shrink the button area on devices with a
     home indicator, pushing the buttons outside the bar). */
  box-sizing: content-box;
  height: 60px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  display: flex;
  align-items: stretch;
  border-top: 1px solid;
  box-shadow: 0 -1px 0 rgba(0, 0, 0, 0.06);
}

.tg-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-decoration: none;
  color: inherit;
  padding: 6px 4px;
  transition: opacity 0.15s ease;
  -webkit-tap-highlight-color: transparent;
  position: relative;
}

.tg-nav-item:active {
  opacity: 0.7;
}

.tg-nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}


.tg-nav-label {
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  color: inherit;
}

.tg-nav-item.active .tg-nav-label {
  font-weight: 600;
}
</style>
