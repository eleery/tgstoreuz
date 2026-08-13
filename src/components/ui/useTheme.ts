/**
 * TGStore UI Kit - Theme Composable
 */

import { inject, computed, type ComputedRef } from 'vue'
import { defaultTelegramTheme, defaultStoreColors, type TelegramTheme, type StoreColors } from './types'

export const THEME_INJECTION_KEY = Symbol('tg-theme')
export const STORE_COLORS_INJECTION_KEY = Symbol('store-colors')

interface ThemeContext {
  theme: ComputedRef<TelegramTheme>
  storeColors: ComputedRef<StoreColors>
}

export function useTheme(): ThemeContext {
  const injectedTheme = inject<TelegramTheme | ComputedRef<TelegramTheme>>(THEME_INJECTION_KEY)
  const injectedColors = inject<StoreColors | ComputedRef<StoreColors>>(STORE_COLORS_INJECTION_KEY)

  const theme = computed(() => {
    if (!injectedTheme) return defaultTelegramTheme
    return 'value' in injectedTheme ? injectedTheme.value : injectedTheme
  })

  const storeColors = computed(() => {
    if (!injectedColors) return defaultStoreColors
    return 'value' in injectedColors ? injectedColors.value : injectedColors
  })

  return { theme, storeColors }
}

/**
 * Format price in Uzbek format
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

/**
 * Trigger Telegram haptic feedback
 */
export function hapticFeedback(type: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'light'): void {
  const webApp = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.(type)
}

/**
 * Trigger Telegram notification feedback
 */
export function notificationFeedback(type: 'error' | 'success' | 'warning' = 'success'): void {
  const webApp = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.notificationOccurred?.(type)
}

/**
 * Trigger Telegram selection feedback
 */
export function selectionFeedback(): void {
  const webApp = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.selectionChanged?.()
}
