import { apiRequest } from './api'

export interface TelegramUser {
  id: number
  telegram_id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
}

export interface TelegramAuthResponse {
  success: boolean
  data: {
    user: TelegramUser
    token: string
  }
  message: string
}

export interface TelegramWebAppData {
  user?: {
    id: number
    is_bot: boolean
    first_name: string
    last_name?: string
    username?: string
    language_code?: string
    allows_write_to_pm?: boolean
  }
  chat_instance?: string
  chat_type?: string
  auth_date: number
  hash: string
}

/**
 * Service for handling Telegram WebApp authentication
 */
export class TelegramAuthService {
  private static instance: TelegramAuthService
  private token: string | null = null
  private user: TelegramUser | null = null

  private constructor() {
    // Load token from localStorage
    this.token = localStorage.getItem('telegram_token')

    // Load user from localStorage
    const storedUser = localStorage.getItem('telegram_user')
    if (storedUser) {
      try {
        this.user = JSON.parse(storedUser)
      } catch (e) {
        console.warn('Failed to parse stored user data')
        localStorage.removeItem('telegram_user')
      }
    }
  }

  public static getInstance(): TelegramAuthService {
    if (!TelegramAuthService.instance) {
      TelegramAuthService.instance = new TelegramAuthService()
    }
    return TelegramAuthService.instance
  }

  /**
   * Authenticate user with Telegram WebApp data
   */
  public async authenticate(initData: string): Promise<TelegramAuthResponse> {
    try {
      // Parse init data to extract hash
      const urlParams = new URLSearchParams(initData)
      const hash = urlParams.get('hash')

      if (!hash) {
        throw new Error('Invalid init data: hash not found')
      }

      const data = await apiRequest<TelegramAuthResponse>({
        url: '/telegram/auth',
        method: 'post',
        data: {
          initData,
          hash
        },
        retry: false,
        skipAuthRedirect: true
      })

      if (data.success) {
        // Store token and user data
        this.token = data.data.token
        this.user = data.data.user

        localStorage.setItem('telegram_token', this.token)
        localStorage.setItem('telegram_user', JSON.stringify(this.user))
      }

      return data
    } catch (error) {
      console.error('Telegram authentication failed:', error)
      throw error
    }
  }

  /**
   * Get current authenticated user
   */
  public async getCurrentUser(): Promise<TelegramUser | null> {
    if (!this.token) {
      return null
    }

    try {
      const data = await apiRequest<{ success: boolean; data: TelegramUser }>({
        url: '/telegram/me',
        method: 'get',
        headers: {
          Authorization: `Bearer ${this.token}`
        },
        skipAuthRedirect: true
      })

      if (data.success) {
        this.user = data.data
        localStorage.setItem('telegram_user', JSON.stringify(this.user))
        return this.user
      }
    } catch (error) {
      console.error('Failed to get current user:', error)
      this.logout()
    }

    return null
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return this.token !== null && this.user !== null
  }

  /**
   * Get current user data
   */
  public getUser(): TelegramUser | null {
    return this.user
  }

  /**
   * Get authentication token
   */
  public getToken(): string | null {
    return this.token
  }

  /**
   * Logout user
   */
  public async logout(): Promise<void> {
    if (this.token) {
      try {
        await apiRequest({
          url: '/telegram/logout',
          method: 'post',
          data: {},
          headers: {
            Authorization: `Bearer ${this.token}`
          },
          retry: false,
          skipAuthRedirect: true
        })
      } catch (error) {
        console.warn('Failed to logout on server:', error)
      }
    }

    // Clear local data
    this.token = null
    this.user = null
    localStorage.removeItem('telegram_token')
    localStorage.removeItem('telegram_user')

  }

  /**
   * Parse Telegram WebApp init data
   */
  public static parseInitData(initData: string): TelegramWebAppData | null {
    try {
      const urlParams = new URLSearchParams(initData)
      const result: any = {}

      urlParams.forEach((value, key) => {
        if (key === 'user') {
          result.user = JSON.parse(value)
        } else if (key === 'auth_date') {
          result.auth_date = parseInt(value)
        } else {
          result[key] = value
        }
      })

      return result as TelegramWebAppData
    } catch (error) {
      console.error('Failed to parse init data:', error)
      return null
    }
  }

  /**
   * Initialize authentication from Telegram WebApp
   */
  public async initFromTelegramWebApp(): Promise<boolean> {
    if (typeof window === 'undefined' || !window.Telegram?.WebApp) {
      console.warn('Telegram WebApp not available')
      return false
    }

    const webApp = window.Telegram.WebApp
    const initData = webApp.initData

    if (!initData) {
      console.warn('No init data available from Telegram WebApp')
      return false
    }

    try {
      const result = await this.authenticate(initData)
      return result.success
    } catch (error) {
      console.error('Failed to initialize from Telegram WebApp:', error)
      return false
    }
  }
}

// Export singleton instance
export const telegramAuth = TelegramAuthService.getInstance()
