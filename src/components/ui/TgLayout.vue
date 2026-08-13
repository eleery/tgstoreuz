<template>
  <div
    class="tg-layout"
    :style="{ backgroundColor: currentTheme.bg_color }"
  >
    <!-- Header -->
    <header
      v-if="$slots.header"
      class="tg-layout__header"
      :style="{ backgroundColor: currentTheme.header_bg_color }"
    >
      <div class="tg-layout__header-content">
        <slot name="header" />
      </div>
    </header>

    <!-- Sticky area (tabs, search, etc) -->
    <div
      v-if="$slots.sticky"
      class="tg-layout__sticky"
      :style="{ backgroundColor: currentTheme.bg_color }"
    >
      <slot name="sticky" />
    </div>

    <!-- Main content -->
    <main class="tg-layout__main">
      <div class="tg-layout__content">
        <slot />
      </div>
    </main>

    <!-- Bottom bar (cart summary, etc) -->
    <footer
      v-if="$slots.footer"
      class="tg-layout__footer"
      :style="{
        backgroundColor: currentTheme.bg_color,
        borderColor: currentTheme.section_separator_color
      }"
    >
      <slot name="footer" />
    </footer>

    <!-- Modals, sheets, overlays -->
    <slot name="overlay" />
  </div>
</template>

<script setup lang="ts">
import { provide, toRef, computed } from 'vue'
import { useTheme, THEME_INJECTION_KEY, STORE_COLORS_INJECTION_KEY } from './useTheme'
import { defaultTelegramTheme, defaultStoreColors, type TelegramTheme, type StoreColors } from './types'

interface Props {
  theme?: TelegramTheme
  storeColors?: StoreColors
}

const props = defineProps<Props>()

// Use internal theme or injected
const { theme: internalTheme, storeColors: internalColors } = useTheme()

// Provide theme to children
const themeRef = props.theme ? toRef(props, 'theme') : internalTheme
const storeColorsRef = props.storeColors ? toRef(props, 'storeColors') : internalColors

// Ensure theme is never undefined for template
const currentTheme = computed(() => themeRef.value ?? defaultTelegramTheme)
const currentStoreColors = computed(() => storeColorsRef.value ?? defaultStoreColors)

provide(THEME_INJECTION_KEY, currentTheme)
provide(STORE_COLORS_INJECTION_KEY, currentStoreColors)
</script>

<style scoped>
.tg-layout {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  display: flex;
  flex-direction: column;
}

/* Header */
.tg-layout__header {
  position: sticky;
  top: 0;
  z-index: var(--tg-z-sticky);
  box-shadow: var(--tg-shadow-md);
}

.tg-layout__header-content {
  padding: var(--tg-spacing-3) var(--tg-page-padding);
  max-width: var(--tg-content-max-width);
  margin: 0 auto;
  width: 100%;
}

/* Sticky area */
.tg-layout__sticky {
  position: sticky;
  top: var(--tg-header-height);
  z-index: calc(var(--tg-z-sticky) - 1);
}

/* Main content */
.tg-layout__main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.tg-layout__content {
  flex: 1;
  padding: var(--tg-page-padding);
  padding-bottom: calc(var(--tg-page-padding) + var(--tg-bottom-bar-height));
  max-width: var(--tg-content-max-width);
  margin: 0 auto;
  width: 100%;
}

/* Footer / Bottom bar */
.tg-layout__footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: var(--tg-z-fixed);
  padding: var(--tg-spacing-3) var(--tg-page-padding);
  padding-bottom: calc(var(--tg-spacing-3) + var(--tg-safe-area-bottom));
  border-top: 1px solid;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

/* When no footer, remove extra padding */
.tg-layout:not(:has(.tg-layout__footer)) .tg-layout__content {
  padding-bottom: var(--tg-page-padding);
}
</style>
