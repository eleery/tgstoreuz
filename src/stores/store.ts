import type { Locale } from '@/constants/locales'

export type PaymentMethod = 'payme' | 'click' | 'cash'

export interface PaymentMethodOption {
  method: PaymentMethod
  name: string
  online: boolean
}

export interface Store {
  id: number
  user_id: number
  name: string
  slug: string
  logo_path: string | null
  hero_image_path: string | null
  short_description: string
  full_description: string | null
  primary_color: string
  secondary_color: string
  contact_telegram: string | null
  contact_instagram: string | null
  contact_phone: string | null
  booking_url: string | null
  is_active: boolean
  order_mode: 'cart' | 'direct'
  checkout_form_fields: ServiceFormField[] | null
  miniapp_bg_color: string | null
  miniapp_text_color: string | null
  miniapp_secondary_bg_color: string | null
  miniapp_hint_color: string | null
  miniapp_separator_color: string | null
  miniapp_custom_css: string | null
  search_placeholder: string | null
  cta_label: string | null
  languages: Locale[]
  default_language: Locale
  search_enabled: boolean
  show_product_description: boolean
  delivery_enabled: boolean
  delivery_origin_lat: number | null
  delivery_origin_lng: number | null
  delivery_zones: DeliveryZone[] | null
  delivery_min_order: number | null
  delivery_free_from: number | null
  delivery_slots_enabled: boolean
  delivery_schedule: DeliverySchedule | null
  payment_methods?: PaymentMethodOption[]
  default_payment_method?: PaymentMethod | null
  created_at: string
  updated_at: string
  categories?: Category[]
  categories_count?: number
  products_count?: number
  logo_url?: string
  hero_image_url?: string
}

export interface Category {
  id: number
  store_id: number
  name: string
  sort_order: number
  is_active: boolean
  image_path?: string | null
  image_url?: string | null
  created_at: string
  updated_at: string
  products?: Product[]
  products_count?: number
  active_products_count?: number
}

export interface ImageTag {
  id: string
  text: string
  position: 'top-left' | 'bottom-left'
  bg_color: string
  text_color: string
}

export interface PromoTag {
  id: string
  text: string
  text_color: string
  icon_type: 'icon' | 'image'
  icon_name?: string
  icon_url?: string
  icon_color?: string
}

export interface Product {
  id: number
  store_id: number
  category_id: number
  name: string
  description: string | null
  short_description: string | null
  characteristics: string | null
  price: number
  price_unit: string | null
  sale_price: number | null
  discount_type: 'sum' | 'percent' | null
  discount_value: number | null
  discount_due_date: string | null
  images: string[] | null
  is_featured: boolean
  is_food: boolean
  calories: number | null
  kdj: number | null
  proteins: string | null
  fats: string | null
  carbohydrates: string | null
  track_quantity: boolean
  stock_quantity: number
  attributes_config: AttributeConfig[] | null
  is_service: boolean
  service_form_fields: ServiceFormField[] | null
  service_button_label: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Pick<Category, 'id' | 'name'>
  variations?: ProductVariation[]
  first_image_url?: string | null
  image_urls?: string[]
  image_tags: ImageTag[] | null
  promo_tags: PromoTag[] | null
  effective_price: number
  is_on_sale: boolean
  is_discount_active: boolean
  calculated_discount: number
  discount_percentage: number | null
  total_stock: number
  in_stock: boolean
  is_preorder: boolean
  preorder_only: boolean
  preorder_delivery_date: string | null
  preorder_message: string | null
  preorder_limit: number | null
  is_preorder_active: boolean
  preorder_spots_left: number | null
}

export interface DeliveryZone {
  max_km: number
  fee: number
}

export interface DeliverySchedule {
  days: number[]
  from: string
  to: string
  interval_minutes: number
  lead_time_minutes: number
  max_per_slot: number | null
}

export interface Promotion {
  id: number
  name: string
  type: 'coupon' | 'first_order' | 'deadline' | 'bundle'
  discount_type: 'percent' | 'sum'
  discount_value: number
  expires_at: string | null
  bundle_product_ids: number[] | null
}

export interface ServiceFormFieldValidation {
  min?: number
  max?: number
  pattern?: string
}

export interface ServiceFormField {
  id: string
  type: 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'date' | 'time' | 'select'
  label: string
  placeholder: string
  required: boolean
  options?: string[]
  default_value?: string
  validation?: ServiceFormFieldValidation
}

export interface AttributeConfig {
  id: string
  name: string
  type: 'standard' | 'with_image' | 'with_price'
  values: AttributeValueConfig[]
}

export interface AttributeValueConfig {
  value: string
  price?: number
  image?: string
}

export interface ProductVariation {
  id: number
  product_id: number
  name: string
  value: string
  price_adjustment: number
  images: string[] | null
  description: string | null
  stock_quantity: number
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
  display_name: string
  final_price: number
  attributes?: Record<string, string>
  price?: number
  sale_price?: number | null
  track_quantity?: boolean
  first_image_url: string | null
  image_urls: string[]
  in_stock: boolean
  stock_status: string
}

export interface StoreFormData {
  name: string
  short_description: string
  full_description: string
  primary_color: string
  secondary_color: string
  contact_telegram: string
  contact_instagram: string
  contact_phone: string
  booking_url?: string
  logo?: File | null
  hero_image?: File | null
  remove_hero_image?: boolean
  order_mode?: 'cart' | 'direct'
  checkout_form_fields?: ServiceFormField[] | null
}

export interface CategoryFormData {
  name: string
  sort_order?: number
}

export interface ProductFormData {
  name: string
  description: string
  characteristics?: string | null
  category_id: number | null
  price: number
  sale_price?: number | null
  discount_type?: 'sum' | 'percent' | null
  discount_value?: number | null
  discount_due_date?: string | null
  stock_quantity: number
  track_quantity?: boolean
  is_active?: boolean
  is_featured?: boolean
  images: File[]
  is_food?: boolean
  calories?: number | null
  kdj?: number | null
  proteins?: number | null
  fats?: number | null
  carbohydrates?: number | null
  variations: any[]
  attributes_config?: AttributeConfig[] | null
  is_service?: boolean
  service_form_fields?: ServiceFormField[] | null
  service_button_label?: string | null
  sort_order?: number
}

export interface ProductVariationFormData {
  name: string
  value: string
  price_adjustment?: number
  images?: File[]
  description?: string
  stock_quantity: number
  sort_order?: number
}
