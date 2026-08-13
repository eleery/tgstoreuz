/**
 * TGStore UI Kit
 * Unified components for Telegram Mini App
 */

// Types
export * from './types'
export * from './useTheme'

// Layout
export { default as TgLayout } from './TgLayout.vue'
export { default as TgProductGrid } from './TgProductGrid.vue'

// Basic components
export { default as TgButton } from './TgButton.vue'
export { default as TgInput } from './TgInput.vue'
export { default as TgPrice } from './TgPrice.vue'
export { default as TgTabs } from './TgTabs.vue'

// State components
export { default as TgEmptyState } from './TgEmptyState.vue'
export { default as TgErrorState } from './TgErrorState.vue'
export { default as TgSkeleton } from './TgSkeleton.vue'

// Product components
export { default as TgProductCard } from './TgProductCard.vue'
export { default as TgProductCardSkeleton } from './TgProductCardSkeleton.vue'
export { default as TgProductView } from './TgProductView.vue'

// Re-export TabItem type for convenience
export type { TabItem } from './TgTabs.vue'
