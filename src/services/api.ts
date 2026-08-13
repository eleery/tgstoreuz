import axios, { type AxiosInstance, type AxiosError, type AxiosRequestConfig } from 'axios'
import { getActiveLocale } from '@/services/locale'

// Centralized base URLs - use environment variable or fallback to local dev
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://backend.test'
export const API_BASE_URL = `${BASE_URL}/api`

export type ApiErrorType =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'rate_limit'
  | 'server'
  | 'client'
  | 'unknown'

export interface ApiError {
  status?: number
  type: ApiErrorType
  message: string
  retryable: boolean
  details?: any
}

export type ApiRequestConfig = AxiosRequestConfig & {
  __retryCount?: number
  retry?: boolean
  maxRetries?: number
  retryDelayMs?: number
  skipAuthRedirect?: boolean
}

const RETRYABLE_STATUS = new Set([500, 502, 503, 504])

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const isTimeoutError = (error: AxiosError) =>
  error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')

const isNetworkError = (error: AxiosError) =>
  !error.response && !!error.request

const isIdempotentMethod = (method?: string) => {
  const value = (method || 'get').toLowerCase()
  return ['get', 'head', 'options'].includes(value)
}

export const mapApiError = (error: AxiosError): ApiError => {
  if (isTimeoutError(error)) {
    return {
      type: 'timeout',
      message: 'Сервер не отвечает. Попробуйте еще раз.',
      retryable: true
    }
  }

  if (isNetworkError(error)) {
    return {
      type: 'network',
      message: 'Проблема с подключением. Проверьте интернет.',
      retryable: true
    }
  }

  const status = error.response?.status
  const serverMessage = (error.response?.data as any)?.message

  if (status === 401) {
    return {
      status,
      type: 'unauthorized',
      message: serverMessage || 'Требуется авторизация.',
      retryable: false
    }
  }

  if (status === 403) {
    return {
      status,
      type: 'forbidden',
      message: serverMessage || 'Доступ запрещен.',
      retryable: false
    }
  }

  if (status === 404) {
    return {
      status,
      type: 'not_found',
      message: serverMessage || 'Ресурс не найден.',
      retryable: false
    }
  }

  if (status === 422) {
    return {
      status,
      type: 'validation',
      message: serverMessage || 'Проверьте введенные данные.',
      retryable: false,
      details: (error.response?.data as any)?.errors
    }
  }

  if (status === 429) {
    return {
      status,
      type: 'rate_limit',
      message: serverMessage || 'Слишком много запросов. Попробуйте позже.',
      retryable: true
    }
  }

  if (status && status >= 500) {
    return {
      status,
      type: 'server',
      message: serverMessage || 'Ошибка сервера. Попробуйте позже.',
      retryable: true
    }
  }

  if (status && status >= 400) {
    return {
      status,
      type: 'client',
      message: serverMessage || 'Не удалось выполнить запрос.',
      retryable: false
    }
  }

  return {
    type: 'unknown',
    message: serverMessage || error.message || 'Неизвестная ошибка.',
    retryable: false
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('telegram_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // Storefront requests carry the chosen language so the backend collapses
  // translatable content (and filters banners) to that locale.
  if ((config.url || '').includes('/public/')) {
    config.params = { ...(config.params || {}), lang: getActiveLocale() }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as ApiRequestConfig | undefined
    if (config) {
      const status = error.response?.status
      const retryableStatus = status ? RETRYABLE_STATUS.has(status) : false
      const retryable =
        isTimeoutError(error) ||
        isNetworkError(error) ||
        retryableStatus
      const allowRetry = config.retry ?? isIdempotentMethod(config.method)
      const maxRetries = config.maxRetries ?? 2

      if (retryable && allowRetry && (config.__retryCount ?? 0) < maxRetries) {
        config.__retryCount = (config.__retryCount ?? 0) + 1
        const baseDelay = config.retryDelayMs ?? 400
        const backoff = baseDelay * (2 ** (config.__retryCount - 1))
        const jitter = Math.floor(Math.random() * 100)
        await sleep(backoff + jitter)
        return apiClient(config)
      }
    }

    const mapped = mapApiError(error)
    ;(error as any).api = mapped
    error.message = mapped.message

    if (mapped.status === 401 && !config?.skipAuthRedirect) {
      const isAuthEndpoint = (config?.url || '').includes('/auth/')
      if (!isAuthEndpoint) {
        localStorage.removeItem('auth_token')
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }
    }

    return Promise.reject(error)
  }
)

export const apiRequest = async <T = any>(config: ApiRequestConfig): Promise<T> => {
  const response = await apiClient.request<T>(config)
  return response.data
}

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = apiClient
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password })
    return response.data
  }

  async register(userData: {
    name: string
    email: string
    phone: string
    password: string
    password_confirmation: string
  }) {
    const response = await this.api.post('/auth/register', userData)
    return response.data
  }

  async forgotPassword(email: string) {
    const response = await this.api.post('/auth/forgot-password', { email })
    return response.data
  }

  async resetPassword(data: {
    email: string
    password: string
    password_confirmation: string
    token: string
  }) {
    const response = await this.api.post('/auth/reset-password', data)
    return response.data
  }

  async me() {
    const response = await this.api.get('/auth/me')
    return response.data
  }

  async logout() {
    const response = await this.api.post('/auth/logout')
    return response.data
  }

  async resendVerification() {
    const response = await this.api.post('/auth/resend-verification')
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsSummary(params: Record<string, any>) {
    const response = await this.api.get('/analytics/summary', { params })
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsSales(params: Record<string, any>) {
    const response = await this.api.get('/analytics/sales', { params })
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsCategories(params: Record<string, any>) {
    const response = await this.api.get('/analytics/categories', { params })
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsProducts(params: Record<string, any>) {
    const response = await this.api.get('/analytics/products', { params })
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsCustomers(params: Record<string, any>) {
    const response = await this.api.get('/analytics/customers', { params })
    return response.data
  }

  // [ADD ANALYTICS]
  async getAnalyticsHeatmap(params: Record<string, any>) {
    const response = await this.api.get('/analytics/heatmap', { params })
    return response.data
  }

  // Store Bot Management
  async checkBotReplacement(storeId: number) {
    const response = await this.api.post(`/stores/${storeId}/bot/check`)
    return response.data
  }

  async connectBot(storeId: number, botToken: string, confirmed: boolean = false) {
    const response = await this.api.post(`/stores/${storeId}/bot`, {
      bot_token: botToken,
      confirmed
    })
    return response.data
  }

  async getBotInfo(storeId: number) {
    const response = await this.api.get(`/stores/${storeId}/bot`)
    return response.data
  }

  async disconnectBot(storeId: number) {
    const response = await this.api.delete(`/stores/${storeId}/bot`)
    return response.data
  }

  async getMiniAppLink(storeId: number) {
    const response = await this.api.get(`/stores/${storeId}/bot/miniapp-link`)
    return response.data
  }

  async getSetupGuide(storeId: number) {
    const response = await this.api.get(`/stores/${storeId}/bot/setup-guide`)
    return response.data
  }

  async autoConfigureMiniApp(storeId: number, miniAppUrl: string) {
    const response = await this.api.post(`/stores/${storeId}/bot/auto-configure`, {
      mini_app_url: miniAppUrl
    })
    return response.data
  }

  // Telegram Notifications (Connect Token & Chats)
  async generateConnectToken(storeId: number) {
    const response = await this.api.post(`/stores/${storeId}/telegram/connect-token`)
    return response.data
  }

  async getConnectedChats(storeId: number) {
    const response = await this.api.get(`/stores/${storeId}/telegram/chats`)
    return response.data
  }

  async disconnectChat(storeId: number, chatId: number) {
    const response = await this.api.delete(`/stores/${storeId}/telegram/chats/${chatId}`)
    return response.data
  }

  async getNotificationBotInfo() {
    const response = await this.api.get('/telegram/notification-bot')
    return response.data
  }

  // Store Bot Channels
  async getChannels(storeId: number) {
    const response = await this.api.get(`/stores/${storeId}/bot/channels`)
    return response.data
  }

  async getChannel(storeId: number, channelId: number) {
    const response = await this.api.get(`/stores/${storeId}/bot/channels/${channelId}`)
    return response.data
  }

  async checkChannelAccess(storeId: number, channelId: number, testPin: boolean = false) {
    const response = await this.api.post(`/stores/${storeId}/bot/channels/${channelId}/check-access`, {
      test_pin: testPin,
      delete_after: true
    })
    return response.data
  }

  // Channel Posts
  async getChannelPosts(storeId: number, params: Record<string, any> = {}) {
    const response = await this.api.get(`/stores/${storeId}/channel-posts`, { params })
    return response.data
  }

  async createChannelPost(storeId: number, data: { channel_id: number; text: string; button_text?: string }) {
    const response = await this.api.post(`/stores/${storeId}/channel-posts`, data)
    return response.data
  }

  async getChannelPost(storeId: number, postId: number) {
    const response = await this.api.get(`/stores/${storeId}/channel-posts/${postId}`)
    return response.data
  }

  async retryChannelPost(storeId: number, postId: number) {
    const response = await this.api.post(`/stores/${storeId}/channel-posts/${postId}/retry`)
    return response.data
  }

  async pinChannelPost(storeId: number, postId: number) {
    const response = await this.api.post(`/stores/${storeId}/channel-posts/${postId}/pin`)
    return response.data
  }

  async unpinChannelPost(storeId: number, postId: number) {
    const response = await this.api.post(`/stores/${storeId}/channel-posts/${postId}/unpin`)
    return response.data
  }
}

export default new ApiService()
