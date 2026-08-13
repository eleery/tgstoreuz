/**
 * TGStore UI Kit - Shared Types
 */

// Telegram WebApp global type
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initData: string
        initDataUnsafe: any
        version: string
        platform: string
        colorScheme: string
        themeParams: TelegramTheme
        isExpanded: boolean
        viewportHeight: number
        viewportStableHeight: number
        isClosingConfirmationEnabled: boolean
        headerColor: string
        backgroundColor: string
        BackButton: {
          isVisible: boolean
          show(): void
          hide(): void
          onClick(callback: () => void): void
          offClick(callback: () => void): void
        }
        MainButton: {
          text: string
          color: string
          textColor: string
          isVisible: boolean
          isActive: boolean
          isProgressVisible: boolean
          show(): void
          hide(): void
          enable(): void
          disable(): void
          showProgress(leaveActive?: boolean): void
          hideProgress(): void
          onClick(callback: () => void): void
          offClick(callback: () => void): void
          setText(text: string): void
          setParams(params: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean }): void
        }
        HapticFeedback: {
          impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void
          notificationOccurred(type: 'error' | 'success' | 'warning'): void
          selectionChanged(): void
        }
        expand(): void
        close(): void
        ready(): void
        sendData(data: string): void
        openLink(url: string): void
        openTelegramLink(url: string): void
        onEvent(eventType: string, callback: () => void): void
        offEvent(eventType: string, callback: () => void): void
      }
    }
  }
}

export interface TelegramTheme {
  bg_color: string
  text_color: string
  hint_color: string
  link_color: string
  button_color: string
  button_text_color: string
  secondary_bg_color: string
  header_bg_color: string
  accent_text_color: string
  section_bg_color: string
  section_header_text_color: string
  subtitle_text_color: string
  destructive_text_color: string
  section_separator_color: string
  search_input_bg: string
}

export interface StoreColors {
  primary: string
  secondary: string
}

export const defaultTelegramTheme: TelegramTheme = {
  bg_color: '#FFFFFF',
  text_color: '#000000',
  hint_color: '#999999',
  link_color: '#007AFF',
  button_color: '#007AFF',
  button_text_color: '#FFFFFF',
  secondary_bg_color: '#F1F1F1',
  header_bg_color: '#FFFFFF',
  accent_text_color: '#007AFF',
  section_bg_color: '#FFFFFF',
  section_header_text_color: '#000000',
  subtitle_text_color: '#999999',
  destructive_text_color: '#FF3B30',
  section_separator_color: '#E1E1E1',
  search_input_bg: '#FFFFFF'
}

export const defaultStoreColors: StoreColors = {
  primary: '#007AFF',
  secondary: '#5856D6'
}
