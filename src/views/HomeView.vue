<template>
  <div class="home-page" :style="{ backgroundColor: theme.bg_color, color: theme.text_color }">

    <!-- Loading -->
    <div v-if="loading" class="home-skeleton">
      <div class="skeleton-header"></div>
      <div class="skeleton-banner"></div>
      <div class="skeleton-categories">
        <div v-for="i in 4" :key="i" class="skeleton-cat"></div>
      </div>
    </div>

    <template v-else-if="store">
      <!-- Store Header -->
      <header class="home-header">
        <div v-if="storeContext.heroImageUrl || store.hero_image_url" class="home-hero">
          <img :src="storeContext.heroImageUrl || resolveAssetUrlWithFallback(store.hero_image_url!)" class="home-hero-img" alt="" />
        </div>
        <div class="home-store-card" :style="storeCardStyle">
          <div class="home-store-info">
            <div class="home-store-logo" v-if="storeContext.logoUrl || store.logo_url">
              <img :src="storeContext.logoUrl || resolveAssetUrlWithFallback(store.logo_url!)" :alt="store.name" class="home-logo-img" />
            </div>
            <div v-else class="home-store-logo home-store-logo--text" :style="{ backgroundColor: primaryColor }">
              {{ (storeContext.title || store.name).charAt(0).toUpperCase() }}
            </div>
            <div class="home-store-texts">
              <h1 class="home-store-name" :style="{ color: theme.text_color }">{{ storeContext.title || store.name }}</h1>
              <p v-if="storeContext.shortDescription || store.short_description" class="home-store-desc" :style="{ color: theme.hint_color }">{{ storeContext.shortDescription || store.short_description }}</p>
            </div>
          </div>
        </div>
      </header>

      <!-- Banner Carousel -->
      <section v-if="banners.length > 0" class="home-banners">
        <div
          class="home-banner-track"
          ref="bannerTrackRef"
          @scroll.passive="onBannerScroll"
        >
          <div
            v-for="banner in banners"
            :key="banner.id"
            class="home-banner-slide"
          >
            <div class="home-banner-card" :style="{ backgroundColor: theme.secondary_bg_color }">
              <img
                v-if="banner.image_url"
                :src="banner.image_url"
                class="home-banner-img"
                alt=""
              />
              <div v-if="banner.title || banner.subtitle || banner.button_text" class="home-banner-body">
                <h3 v-if="banner.title" class="home-banner-title" :style="{ color: theme.text_color }">{{ banner.title }}</h3>
                <p v-if="banner.subtitle" class="home-banner-subtitle" :style="{ color: theme.hint_color }">{{ banner.subtitle }}</p>
                <button
                  v-if="banner.button_text"
                  class="home-banner-btn"
                  :style="{ backgroundColor: primaryColor }"
                  @click="handleBannerClick(banner)"
                >
                  {{ banner.button_text }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="banners.length > 1" class="home-banner-dots">
          <span
            v-for="(_, i) in banners"
            :key="i"
            class="home-banner-dot"
            :class="{ 'home-banner-dot--active': i === activeBannerIndex }"
            :style="{ backgroundColor: i === activeBannerIndex ? primaryColor : theme.section_separator_color }"
          ></span>
        </div>
      </section>

      <!-- Categories Slider -->
      <section class="home-section" v-if="categories.length > 0">
        <div class="home-section-header">
          <h2 class="home-section-title" :style="{ color: theme.text_color }">Категории</h2>
          <button class="home-section-link" :style="{ color: primaryColor }" @click="goToCatalog">Все товары →</button>
        </div>
        <div class="home-categories-slider" ref="sliderRef" v-drag-scroll>
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="home-cat-card"
            :style="cardBgStyle(cat)"
            @click="goToCategory(cat.id)"
          >
            <img v-if="cat.image_url" :src="resolveAssetUrlWithFallback(cat.image_url)" class="home-cat-img" :alt="cat.name" />
            <div class="home-cat-overlay"></div>
            <div class="home-cat-body">
              <span class="home-cat-name">{{ cat.name }}</span>
              <span class="home-cat-count" v-if="cat.active_products_count">{{ cat.active_products_count }} товаров</span>
            </div>
          </button>
        </div>
      </section>

      <!-- Featured Products Slider -->
      <section class="home-section" v-if="featuredProducts.length > 0">
        <div class="home-section-header">
          <h2 class="home-section-title" :style="{ color: theme.text_color }">{{ storeContext.featuredSectionTitle || featuredSectionTitle }}</h2>
          <button class="home-section-link" :style="{ color: primaryColor }" @click="goToCatalog">Все →</button>
        </div>
        <div class="home-products-slider" v-drag-scroll>
          <button
            v-for="product in featuredProducts"
            :key="product.id"
            class="home-product-card"
            :style="{ backgroundColor: theme.secondary_bg_color, borderColor: theme.section_separator_color }"
            @click="goToProduct(product.id)"
          >
            <div class="home-product-img-wrap">
              <img
                v-if="product.first_image_url"
                :src="resolveAssetUrlWithFallback(product.first_image_url)"
                class="home-product-img"
                :alt="product.name"
              />
              <div v-else class="home-product-img-placeholder" :style="{ backgroundColor: primaryColor + '20' }">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" :stroke="primaryColor" stroke-width="1.5"/>
                  <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" :stroke="primaryColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </div>
            </div>
            <div class="home-product-info">
              <span class="home-product-name" :style="{ color: theme.text_color }">{{ product.name }}</span>
              <span class="home-product-price" :style="{ color: primaryColor }">{{ formatPrice(product.effective_price) }} {{ currency }}</span>
            </div>
          </button>
        </div>
      </section>

      <!-- About Us Section -->
      <section class="home-section home-about" :style="{ backgroundColor: theme.secondary_bg_color }">
        <div class="home-about-inner">
          <h2 class="home-about-title" :style="{ color: theme.text_color }">О нас</h2>
          <div v-if="storeContext.fullDescription || store.full_description" class="home-about-text" :style="{ color: theme.text_color }" v-html="formattedDescription"></div>
          <div v-else-if="storeContext.shortDescription || store.short_description" class="home-about-text" :style="{ color: theme.hint_color }">{{ storeContext.shortDescription || store.short_description }}</div>
          <div v-else class="home-about-empty" :style="{ color: theme.hint_color }">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M12 8v4l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            <p>Информация о магазине появится здесь</p>
          </div>

          <!-- Contact Buttons -->
          <div v-if="hasContacts" class="home-contacts">
            <a v-if="storeContext.contactPhone || store.contact_phone" :href="telLink(storeContext.contactPhone || store.contact_phone)" class="home-contact-btn" :style="{ backgroundColor: primaryColor + '15', color: primaryColor }">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.86 12a19.79 19.79 0 01-3.07-8.67A2 2 0 012.77 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.9a16 16 0 006.29 6.29l1.26-1.26a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" stroke="currentColor" stroke-width="1.5"/></svg>
              Позвонить
            </a>
            <a v-if="storeContext.contactTelegram || store.contact_telegram" :href="`https://t.me/${(storeContext.contactTelegram || store.contact_telegram)!.replace('@','')}`" target="_blank" class="home-contact-btn" :style="{ backgroundColor: '#2481cc20', color: '#2481cc' }">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.737 13.13l-2.963-.924c-.644-.204-.658-.644.136-.953l11.57-4.462c.537-.194 1.006.131.834.43h-.42z"/></svg>
              Telegram
            </a>
            <a v-if="storeContext.contactInstagram || store.contact_instagram" :href="`https://instagram.com/${(storeContext.contactInstagram || store.contact_instagram)!.replace('@','')}`" target="_blank" class="home-contact-btn" :style="{ backgroundColor: '#e91e6320', color: '#e91e63' }">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
              Instagram
            </a>
          </div>
        </div>
      </section>

    </template>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTenantStore } from '@/stores/tenant'
import { useStoreContext } from '@/stores/storeContext'
import { apiRequest } from '@/services/api'
import { resolveAssetUrlWithFallback } from '@/utils/assetResolver'
import type { Category } from '@/stores/store'

const route = useRoute()
const router = useRouter()
const tenantStore = useTenantStore()
const storeContext = useStoreContext()

interface StoreBanner {
  id: number
  image_url: string | null
  title: string | null
  subtitle: string | null
  button_text: string | null
  button_link_type: 'catalog' | 'product'
  button_product_id: number | null
}

interface FeaturedProduct {
  id: number
  name: string
  effective_price: number
  first_image_url: string | null
}

const categories = ref<Category[]>([])
const banners = ref<StoreBanner[]>([])
const featuredProducts = ref<FeaturedProduct[]>([])
const featuredSectionTitle = ref('Рекомендуем')
const loading = ref(true)
const activeBannerIndex = ref(0)
const bannerTrackRef = ref<HTMLElement | null>(null)

const store = computed(() => tenantStore.store)
const primaryColor = computed(() => storeContext.theme?.primaryColor || '#3b82f6')
const currency = computed(() => storeContext.currency || 'UZS')

const theme = computed(() => ({
  bg_color: storeContext.bgColor || '#F6F7F9',
  text_color: storeContext.textColor || '#000000',
  hint_color: storeContext.hintColor || '#999999',
  secondary_bg_color: storeContext.secondaryBgColor || '#F1F1F1',
  section_separator_color: storeContext.separatorColor || '#E1E1E1',
}))

const hasContacts = computed(() =>
  storeContext.contactPhone || storeContext.contactTelegram || storeContext.contactInstagram ||
  (store.value && (store.value.contact_phone || store.value.contact_telegram || store.value.contact_instagram))
)

// tel: must contain only "+" and digits — formatted numbers (with spaces) don't dial in the Telegram webview
const telLink = (p?: string | null) => `tel:${(p || '').replace(/[^\d+]/g, '')}`

const hexToRgb = (hex: string) => {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

const storeCardStyle = computed(() => {
  const rgb = hexToRgb(theme.value.hint_color || '#999999')
  return {
    margin: '10px',
    borderRadius: '18px',
    background: theme.value.secondary_bg_color,
    border: `1px solid ${theme.value.section_separator_color}`,
    boxShadow: `0 8px 24px rgba(${rgb}, 0.08)`,
    overflow: 'hidden',
  }
})

const formattedDescription = computed(() => {
  const desc = storeContext.fullDescription || store.value?.full_description
  if (!desc) return ''
  return desc.replace(/\n/g, '<br/>')
})

const cardBgStyle = (cat: Category) => {
  if (cat.image_url) return {}
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6']
  const idx = cat.id % colors.length
  return { backgroundColor: colors[idx] }
}

const formatPrice = (price: number) => Number(price).toLocaleString('ru-RU')

const onBannerScroll = () => {
  const el = bannerTrackRef.value
  if (!el) return
  const slideWidth = el.scrollWidth / banners.value.length
  activeBannerIndex.value = Math.round(el.scrollLeft / slideWidth)
}

const handleBannerClick = (banner: StoreBanner) => {
  const slug = route.params.storeSlug
  if (banner.button_link_type === 'product' && banner.button_product_id) {
    router.push({ name: 'mini-product', params: { storeSlug: slug, productId: String(banner.button_product_id) } })
  } else {
    router.push({ name: 'mini-store', params: { storeSlug: slug } })
  }
}

const loadCategories = async (storeId: number) => {
  try {
    const data = await apiRequest<{ success: boolean; data: Category[] }>({
      url: `/public/stores/${storeId}/categories`,
      method: 'get'
    })
    if (data?.success) {
      categories.value = data.data.filter(c => (c.active_products_count ?? 0) > 0 || c.image_url)
    }
  } catch {
    // silently ignore
  }
}

const loadBanners = async (storeId: number) => {
  try {
    const data = await apiRequest<{ success: boolean; data: StoreBanner[] }>({
      url: `/public/stores/${storeId}/banners`,
      method: 'get'
    })
    if (data?.success) {
      banners.value = data.data
    }
  } catch {
    // silently ignore
  }
}

const loadFeaturedProducts = async (storeId: number) => {
  try {
    const data = await apiRequest<{ success: boolean; data: FeaturedProduct[]; meta: { section_title: string; mode: string } }>({
      url: `/public/stores/${storeId}/featured-products`,
      method: 'get'
    })
    if (data?.success) {
      featuredProducts.value = data.data
      if (data.meta?.section_title) {
        featuredSectionTitle.value = data.meta.section_title
      }
    }
  } catch {
    // silently ignore
  }
}

const goToCatalog = () => {
  const slug = route.params.storeSlug
  router.push({ name: 'mini-store', params: { storeSlug: slug } })
}

const goToCategory = (categoryId: number) => {
  const slug = route.params.storeSlug
  router.push({ name: 'mini-store', params: { storeSlug: slug }, query: { category: String(categoryId) } })
}

const goToProduct = (productId: number) => {
  const slug = route.params.storeSlug
  router.push({ name: 'mini-product', params: { storeSlug: slug, productId: String(productId) } })
}

watch(store, async (s) => {
  if (s) {
    loading.value = true
    await Promise.all([
      loadCategories(s.id),
      loadBanners(s.id),
      loadFeaturedProducts(s.id),
    ])
    loading.value = false
  }
}, { immediate: true })
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  display: flex;
  flex-direction: column;
}

/* Header */
.home-header {
  position: relative;
}

.home-hero {
  height: 150px;
  overflow: hidden;
}

.home-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-store-card {
  /* inline storeCardStyle applied */
}

.home-store-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
}

.home-store-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
}

.home-store-logo--text {
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.home-logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-store-texts {
  flex: 1;
  min-width: 0;
}

.home-store-name {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.home-store-desc {
  font-size: 13px;
  font-weight: 300;
  margin: 4px 0 0;
  line-height: 1.4;
}

/* Banner Carousel */
.home-banners {
  padding: 12px 0 4px;
}

.home-banner-track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  gap: 10px;
  padding: 0 16px;
}

.home-banner-track::-webkit-scrollbar {
  display: none;
}

.home-banner-slide {
  flex-shrink: 0;
  width: calc(100% - 32px);
  scroll-snap-align: start;
}

.home-banner-card {
  border-radius: 16px;
  overflow: hidden;
}

.home-banner-img {
  width: 100%;
  height: 170px;
  object-fit: cover;
  display: block;
}

.home-banner-body {
  padding: 12px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.home-banner-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.home-banner-subtitle {
  font-size: 13px;
  margin: 0;
  line-height: 1.4;
}

.home-banner-btn {
  align-self: flex-start;
  margin-top: 8px;
  height: 36px;
  padding: 0 18px;
  border-radius: 10px;
  border: none;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: opacity 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.home-banner-btn:active {
  opacity: 0.8;
}

.home-banner-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 10px 0 4px;
}

.home-banner-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  transition: background-color 0.2s, width 0.2s;
}

.home-banner-dot--active {
  width: 18px;
  border-radius: 3px;
}

/* Sections */
.home-section {
  padding: 16px 0;
}

.home-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 12px;
}

.home-section-title {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}

.home-section-link {
  font-size: 13px;
  font-weight: 500;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

/* Categories Slider */
.home-categories-slider {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 16px 4px;
  scroll-snap-type: x mandatory;
  scroll-padding-left: 16px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.home-categories-slider::-webkit-scrollbar {
  display: none;
}

.home-cat-card {
  flex-shrink: 0;
  width: 130px;
  height: 140px;
  border-radius: 14px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  scroll-snap-align: start;
  border: none;
  display: flex;
  flex-direction: column;
  background: #6366f1;
  transition: transform 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.home-cat-card:active {
  transform: scale(0.97);
}

.home-cat-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-cat-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.65) 100%);
}

.home-cat-body {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.home-cat-name {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  line-height: 1.2;
}

.home-cat-count {
  font-size: 11px;
  color: rgba(255,255,255,0.75);
}

/* Featured Products Slider */
.home-products-slider {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 16px 4px;
  scroll-snap-type: x mandatory;
  scroll-padding-left: 16px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.home-products-slider::-webkit-scrollbar {
  display: none;
}

.home-product-card {
  flex-shrink: 0;
  width: 150px;
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: start;
  border: 1px solid;
  background: white;
  display: flex;
  flex-direction: column;
  text-align: left;
  transition: transform 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.home-product-card:active {
  transform: scale(0.97);
}

.home-product-img-wrap {
  width: 100%;
  height: 130px;
  overflow: hidden;
  background: #f3f4f6;
  flex-shrink: 0;
}

.home-product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-product-img-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-product-info {
  padding: 8px 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.home-product-name {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.home-product-price {
  font-size: 13px;
  font-weight: 700;
  margin-top: auto;
}

/* About */
.home-about {
  margin-top: 8px;
  border-radius: 0;
}

.home-about-inner {
  padding: 20px 16px;
}

.home-about-title {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 12px;
}

.home-about-text {
  font-size: 15px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.home-about-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 0;
  opacity: 0.4;
  text-align: center;
}

.home-about-empty p {
  margin: 0;
  font-size: 14px;
}

/* Contacts */
.home-contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.home-contact-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: opacity 0.15s;
}

.home-contact-btn:active {
  opacity: 0.7;
}

/* Skeleton */
.home-skeleton {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.skeleton-header {
  height: 180px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.skeleton-banner {
  height: 180px;
  border-radius: 16px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.skeleton-categories {
  display: flex;
  gap: 10px;
  overflow: hidden;
}

.skeleton-cat {
  flex-shrink: 0;
  width: 130px;
  height: 140px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
</style>
