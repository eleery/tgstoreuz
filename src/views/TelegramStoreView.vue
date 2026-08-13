<template>
  <div
    class="store-page"
    :class="{
      'store-page--product': isProductRoute,
      'store-page--subpage': isProductRoute || isCartRoute || isCheckoutRoute,
      'store-page--has-cart': cartBarVisible
    }"
    :style="{ backgroundColor: telegramTheme.bg_color }"
  >
    <!-- Initial Loading -->
    <div v-if="initialLoading" class="store-page__initial-loading">
      <div class="store-page__spinner"></div>
    </div>

    <!-- Error State -->
    <TgErrorState
      v-else-if="error"
      :message="error"
      retryable
      @retry="loadStoreData"
    />

    <!-- Main Content -->
    <template v-else-if="store">
      <button
        v-if="isProductRoute"
        class="store-inline-back"
        :style="{
          backgroundColor: telegramTheme.secondary_bg_color,
          color: telegramTheme.text_color,
          borderColor: telegramTheme.section_separator_color
        }"
        @click="handleInlineBackNavigation"
      >
        <svg class="store-inline-back__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Назад
      </button>

      <template v-if="isProductRoute && selectedProduct">
        <TgProductView
          :product="selectedProduct"
          :category-name="selectedProductCategoryName"
          :has-cart-bar="cartItemsCount > 0 && store.order_mode !== 'direct'"
          @add-to-cart="handleProductViewAddToCart"
          @service-order="handleProductServiceOrder"
        />
      </template>
      <div v-else-if="isProductRoute" class="store-page__initial-loading">
        <div class="store-page__spinner"></div>
      </div>
      <template v-else-if="isCartRoute">
        <TelegramCartSheet
          :items="cartItems"
          :store="store"
          :telegram-theme="telegramTheme"
          :telegram-user="telegramUser"
          :applied-promo="resolvedAppliedPromo"
          :promo-discount="resolvedPromoDiscount"
          :bundle-suggestion="bundleSuggestion"
          :first-order-promo="firstOrderPromo"
          as-page
          @close="closeCart"
          @update-quantity="updateCartQuantity"
          @remove-item="removeFromCart"
          @checkout="handleCheckout"
        />
      </template>
      <template v-else-if="isCheckoutRoute">
        <TelegramCheckoutModal
          :is-open="true"
          :store="store"
          :telegram-user="telegramUser"
          :telegram-theme="telegramTheme"
          :items-count="checkoutItemsCount"
          :total="checkoutTotal - resolvedPromoDiscount"
          :price-unit="checkoutPriceUnit"
          :checkout-form-fields="store.checkout_form_fields"
          :cart-items="cartItems"
          :has-coupons="hasCoupons"
          :applied-promo="resolvedAppliedPromo"
          :promo-discount="resolvedPromoDiscount"
          :store-id="store.id"
          :telegram-user-id="telegramUser?.id ?? null"
          :cart-subtotal="cartTotal"
          :delivery-enabled="store.delivery_enabled"
          :delivery-zones="store.delivery_zones"
          :delivery-origin-lat="store.delivery_origin_lat"
          :delivery-origin-lng="store.delivery_origin_lng"
          :delivery-free-from="store.delivery_free_from"
          :delivery-slots-enabled="store.delivery_slots_enabled"
          :delivery-schedule="store.delivery_schedule"
          :payment-methods="store.payment_methods"
          :default-payment-method="store.default_payment_method"
          as-page
          @close="closeCheckout"
          @submit="handleCheckoutSubmit"
        />
      </template>

      <template v-else>
        <!-- Header -->
        <header class="store-header" :style="{ backgroundColor: telegramTheme.header_bg_color }">
          <div v-if="storeContext.heroImageUrl || store.hero_image_url" class="relative h-[120px] store__header-bg">
            <img
              :src="storeContext.heroImageUrl || resolveAssetUrlWithFallback(store.hero_image_url!)"
              alt=""
              class="absolute inset-0 w-100 h-[100%] object-cover pointer-events-none select-none z-0"
            />
          </div>
          <div :style="storeCardStyle">
          <div class="store-header__content">
            <!-- Logo + Name -->
            <div class="store-header__info">
              <div
                v-if="storeContext.logoUrl || store.logo_url"
                class="store-header__logo"
              >
                <img
                  :src="storeContext.logoUrl || resolveAssetUrlWithFallback(store.logo_url!)"
                  :alt="store.name"
                  class="store-header__logo-img"
                >
              </div>
              <div
                v-else
                class="store-header__logo store-header__logo--text"
                :style="{ backgroundColor: storeContext.theme?.primaryColor || store.primary_color }"
              >
                {{ (storeContext.title || store.name).charAt(0).toUpperCase() }}
              </div>

              <div class="store-header__text">
                <h1 class="store-header__title" :style="{ color: telegramTheme.text_color }">
                  {{ storeContext.title || store.name }}
                </h1>
                <p v-if="storeContext.shortDescription || store.short_description" class="store-header__subtitle" :style="{ color: telegramTheme.hint_color }">
                  {{ storeContext.shortDescription || store.short_description }}
                </p>
              </div>
            </div>

            <!-- Cart Button -->
            <!-- <button
              class="store-header__cart-btn "
              :style="{ backgroundColor: store.primary_color }"
              @click="toggleCart"
            >
              <svg width="20" height="20" viewBox="0 0 576 512" fill="white">
                <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
              </svg>
              <span v-if="cartItemsCount > 0" class="store-header__cart-badge">
                {{ cartItemsCount }}
              </span>
            </button> -->
          </div>
          <div v-if="storeContext.bookingUrl || store.booking_url || storeContext.contactPhone || store.contact_phone" class="flex items-center gap-[10px] store-header__btns py-3 px-4">
            <a
              v-if="storeContext.bookingUrl || store.booking_url"
              :href="storeContext.bookingUrl || store.booking_url || undefined"
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center justify-center gap-[10px] text-[16px] weight-400 h-[40px]"
              :class="(storeContext.contactPhone || store.contact_phone) ? 'w-[calc(50%-5px)]' : 'w-full'"
              :style="contactBtnStyle"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <g clip-path="url(#clip0_12795_414)">
                  <path d="M11.0833 1.16667H10.5V0.583333C10.5 0.261333 10.2392 0 9.91667 0C9.59408 0 9.33333 0.261333 9.33333 0.583333V1.16667H4.66667V0.583333C4.66667 0.261333 4.40533 0 4.08333 0C3.76133 0 3.5 0.261333 3.5 0.583333V1.16667H2.91667C1.30842 1.16667 0 2.47508 0 4.08333V11.0833C0 12.6916 1.30842 14 2.91667 14H7C7.322 14 7.58333 13.7387 7.58333 13.4167C7.58333 13.0947 7.322 12.8333 7 12.8333H2.91667C1.95183 12.8333 1.16667 12.0482 1.16667 11.0833V5.83333H12.8333V9.33333C12.8333 9.65533 13.0941 9.91667 13.4167 9.91667C13.7392 9.91667 14 9.65533 14 9.33333V4.08333C14 2.47508 12.6916 1.16667 11.0833 1.16667ZM1.16667 4.66667V4.08333C1.16667 3.1185 1.95183 2.33333 2.91667 2.33333H11.0833C12.0482 2.33333 12.8333 3.1185 12.8333 4.08333V4.66667H1.16667ZM13.8046 12.2331C14.0647 12.4932 14.0647 12.9156 13.8046 13.1757L13.5001 13.5258C13.1787 13.8477 12.7552 14 12.3334 14C10.1669 14 7 10.9999 7 8.66658C7 8.24483 7.15225 7.82133 7.47425 7.49992L7.82425 7.19542C8.08442 6.93525 8.50675 6.93525 8.76692 7.19542L9.47158 7.95492C9.73175 8.21508 9.73175 8.63742 9.47158 8.89758L8.87367 9.50192C9.39925 10.8109 10.2906 11.6661 11.4987 12.1269L12.103 11.529C12.3632 11.2688 12.7855 11.2688 13.0457 11.529L13.8052 12.2337L13.8046 12.2331Z" fill="currentColor"/>
                </g>
                <defs>
                  <clipPath id="clip0_12795_414">
                    <rect width="14" height="14" fill="white"/>
                  </clipPath>
                </defs>
              </svg>
              Забронировать
            </a>
            <a
              v-if="storeContext.contactPhone || store.contact_phone"
              :href="telLink(storeContext.contactPhone || store.contact_phone)"
              class="flex items-center justify-center gap-[10px] text-[16px] weight-400 h-[40px]"
              :class="(storeContext.bookingUrl || store.booking_url) ? 'w-[calc(50%-5px)]' : 'w-full'"
              :style="contactBtnStyle"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <g clip-path="url(#clip0_12795_418)">
                  <path d="M7.583 0.583349C7.583 0.42864 7.64446 0.280267 7.75385 0.17087C7.86325 0.0614742 8.01162 1.60372e-05 8.16633 1.60372e-05C9.71291 0.00171447 11.1957 0.616841 12.2892 1.71044C13.3828 2.80403 13.998 4.28678 13.9997 5.83335C13.9997 5.98806 13.9382 6.13643 13.8288 6.24583C13.7194 6.35523 13.571 6.41668 13.4163 6.41668C13.2616 6.41668 13.1132 6.35523 13.0039 6.24583C12.8945 6.13643 12.833 5.98806 12.833 5.83335C12.8316 4.5961 12.3395 3.40992 11.4646 2.53505C10.5898 1.66018 9.40358 1.16807 8.16633 1.16668C8.01162 1.16668 7.86325 1.10522 7.75385 0.995828C7.64446 0.886432 7.583 0.738059 7.583 0.583349ZM8.16633 3.50002C8.78517 3.50002 9.37866 3.74585 9.81625 4.18343C10.2538 4.62102 10.4997 5.21451 10.4997 5.83335C10.4997 5.98806 10.5611 6.13643 10.6705 6.24583C10.7799 6.35523 10.9283 6.41668 11.083 6.41668C11.2377 6.41668 11.3861 6.35523 11.4955 6.24583C11.6049 6.13643 11.6663 5.98806 11.6663 5.83335C11.6654 4.90538 11.2964 4.01568 10.6402 3.3595C9.98401 2.70332 9.09431 2.33428 8.16633 2.33335C8.01162 2.33335 7.86325 2.39481 7.75385 2.5042C7.64446 2.6136 7.583 2.76197 7.583 2.91668C7.583 3.07139 7.64446 3.21977 7.75385 3.32916C7.86325 3.43856 8.01162 3.50002 8.16633 3.50002ZM13.4706 9.76443C13.8086 10.1034 13.9985 10.5626 13.9985 11.0413C13.9985 11.5201 13.8086 11.9793 13.4706 12.3183L12.9397 12.9302C8.16225 17.5041 -3.46358 5.88118 1.03975 1.08852L1.71058 0.505183C2.04995 0.176578 2.50504 -0.00520533 2.97741 -0.000838638C3.44978 0.00352806 3.90143 0.193693 4.23467 0.528516C4.25275 0.546599 5.33367 1.95068 5.33367 1.95068C5.6544 2.28763 5.83294 2.73522 5.83218 3.20042C5.83142 3.66561 5.65142 4.11262 5.32958 4.44852L4.65408 5.29785C5.02791 6.20616 5.57754 7.03166 6.27138 7.72691C6.96522 8.42215 7.78961 8.97344 8.69717 9.3491L9.55175 8.66952C9.88769 8.34793 10.3346 8.16814 10.7997 8.16749C11.2647 8.16683 11.7122 8.34538 12.049 8.66602C12.049 8.66602 13.4525 9.74635 13.4706 9.76443ZM12.6679 10.6126C12.6679 10.6126 11.272 9.53868 11.2539 9.5206C11.1337 9.40144 10.9714 9.33459 10.8021 9.33459C10.6329 9.33459 10.4705 9.40144 10.3503 9.5206C10.3346 9.53693 9.158 10.4743 9.158 10.4743C9.07871 10.5375 8.98435 10.5788 8.88421 10.5944C8.78407 10.6099 8.68161 10.5991 8.58692 10.563C7.41118 10.1253 6.34326 9.43995 5.45549 8.55348C4.56771 7.66701 3.88082 6.6001 3.44133 5.42502C3.40237 5.32903 3.38966 5.2244 3.40453 5.12188C3.41939 5.01936 3.46129 4.92265 3.52592 4.84168C3.52592 4.84168 4.46333 3.66452 4.47908 3.64935C4.59824 3.52917 4.6651 3.36679 4.6651 3.19756C4.6651 3.02832 4.59824 2.86594 4.47908 2.74577C4.461 2.72827 3.38708 1.33118 3.38708 1.33118C3.26511 1.22181 3.10592 1.16324 2.94214 1.16747C2.77837 1.1717 2.62242 1.23841 2.50625 1.35393L1.83542 1.93727C-1.45575 5.8946 8.619 15.4105 12.0869 12.1333L12.6183 11.5209C12.7429 11.4055 12.8177 11.2463 12.8269 11.0768C12.8362 10.9073 12.7791 10.7408 12.6679 10.6126Z" fill="currentColor"/>
                </g>
                <defs>
                  <clipPath id="clip0_12795_418">
                    <rect width="14" height="14" fill="white"/>
                  </clipPath>
                </defs>
              </svg>
              Позвонить
            </a>
          </div>
          </div>
        </header>


        <!-- Deadline offer banner -->
        <DeadlineBanner
          v-if="deadlinePromo"
          :promo="deadlinePromo"
          :primary-color="store.primary_color || undefined"
          :currency="storeContext.currency || undefined"
        />

        <!-- Categories -->
        <TgTabs
          v-model="selectedCategory"
          :tabs="categoryTabs"
        />
        
        <!-- Search Bar -->
        <div v-if="storeContext.searchEnabled" class="store-search flex items-center gap-[8px]" :style="{ backgroundColor: telegramTheme.bg_color }">
          <div class="store-search__wrapper w-[calc(100%-44px)]"> 

            <svg class="store-search__icon absolute right-[12px] top-[10px]" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" :style="{ color: telegramTheme.hint_color }">
              <path d="M7.66634 14C11.1641 14 13.9997 11.1645 13.9997 7.66668C13.9997 4.16887 11.1641 1.33334 7.66634 1.33334C4.16854 1.33334 1.33301 4.16887 1.33301 7.66668C1.33301 11.1645 4.16854 14 7.66634 14Z" stroke="#596780" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14.6663 14.6667L13.333 13.3333" stroke="#596780" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              class="store-search__input py-[10px] px-[12px] w-100 h-[36px] text-[14px] text-[#696B6E] font-300"
              :style="{
                backgroundColor: telegramTheme.search_input_bg,
                color: telegramTheme.text_color
              }"
              :placeholder="storeContext.searchPlaceholder || store.search_placeholder || 'Поиск товаров'"
            >
            <!-- Clear button -->
            <button
              v-if="searchQuery"
              class="store-search__clear"
              :style="{ color: telegramTheme.hint_color }"
              @click="clearSearch"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <button
            class="flex items-center justify-center w-[36px] h-[36px]"
            :style="{ background: telegramTheme.secondary_bg_color }"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none">
              <g clip-path="url(#clip0_12795_448)">
                <path :fill="telegramTheme.hint_color" d="M5.64663 8.8535L4.00013 10.5V0.5C4.00013 0.2235 3.77663 0 3.50013 0C3.22363 0 3.00013 0.2235 3.00013 0.5V10.5L1.35363 8.8535C1.15813 8.658 0.842125 8.658 0.646625 8.8535C0.451125 9.049 0.451125 9.365 0.646625 9.5605L2.79313 11.707C2.98813 11.902 3.24413 11.9995 3.50013 11.9995C3.75613 11.9995 4.01213 11.902 4.20713 11.707L6.35363 9.5605C6.54913 9.365 6.54913 9.049 6.35363 8.8535C6.15813 8.658 5.84213 8.658 5.64663 8.8535ZM11.3536 3.1465C11.5491 2.951 11.5491 2.635 11.3536 2.4395L9.20713 0.293C9.01213 0.098 8.75613 0 8.50013 0C8.24413 0 7.98813 0.0975 7.79313 0.2925L5.64663 2.439C5.45113 2.6345 5.45113 2.9505 5.64663 3.146C5.84213 3.3415 6.15813 3.3415 6.35363 3.146L8.00013 1.4995V11.5C8.00013 11.7765 8.22363 12 8.50013 12C8.77663 12 9.00013 11.7765 9.00013 11.5V1.5L10.6466 3.1465C10.8421 3.342 11.1581 3.342 11.3536 3.1465Z"/>
              </g>
              <defs>
                <clipPath id="clip0_12795_448">
                  <rect width="12" height="12" fill="white"/>
                </clipPath>
              </defs>
            </svg>
          </button>
        </div>

        <!-- Products -->
        <div class="store-products">
          <!-- Loading Skeleton -->
          <TgProductGrid v-if="productsLoading">
            <TgProductCardSkeleton v-for="i in 6" :key="`skeleton-${i}`" />
          </TgProductGrid>

          <!-- Products Grid -->
          <TgProductGrid v-else-if="filteredProducts.length > 0">
            <TgProductCard
              v-for="product in visibleProducts"
              :key="product.id"
              :product="product"
              :quantity="getProductQuantity(product.id)"
              @click="viewProduct"
              @add-to-cart="handleAddToCart"
              @update-quantity="handleUpdateQuantity"
            />
          </TgProductGrid>
          <div v-if="hasMoreProductsToRender" ref="productsSentinel" class="store-products__sentinel" />

          <!-- Empty State -->
<!--          <TgEmptyState-->
<!--            v-else-->
<!--            :title="isSearchActive ? 'Ничего не найдено' : 'Нет товаров'"-->
<!--            :description="isSearchActive ? 'Попробуйте изменить поисковый запрос' : 'В этой категории пока нет товаров'"-->
<!--          >-->
<!--            <template v-if="isSearchActive" #icon>-->
<!--              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">-->
<!--                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />-->
<!--              </svg>-->
<!--            </template>-->
<!--            <template v-if="isSearchActive" #action>-->
<!--              <TgButton variant="outline" size="sm" @click="clearSearch">-->
<!--                Сбросить поиск-->
<!--              </TgButton>-->
<!--            </template>-->
<!--          </TgEmptyState>-->
        </div>

        <!-- Bottom Cart Bar -->
        <Transition name="slide-up">
          <div
            v-if="cartItemsCount > 0 && !showCart && store.order_mode !== 'direct'"
            class="store-bottom-bar"
            :style="{
              backgroundColor: telegramTheme.bg_color,
              borderColor: telegramTheme.section_separator_color
            }"
          >
            <button
              class="store-bottom-bar__btn"
              :style="{ backgroundColor: store.primary_color }"
              @click="toggleCart"
            >
              <div class="store-bottom-bar__left">
                <svg class="store-bottom-bar__icon" width="20" height="20" viewBox="0 0 576 512" fill="currentColor">
                  <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
                </svg>
                <span class="store-bottom-bar__text">
                  Корзина
                  <span class="store-bottom-bar__dot">•</span>
                  {{ cartItemsCount }} {{ pluralize(cartItemsCount, 'товар', 'товара', 'товаров') }}
                </span>
              </div>
              <span class="store-bottom-bar__total">{{ formatPrice(cartTotal) }} {{ storeContext.currency }}</span>
            </button>
          </div>
        </Transition>
      </template>

      <!-- Product Route Mini Cart -->
      <Transition name="slide-up">
        <div
          v-if="isProductRoute && cartItemsCount > 0 && !showCart && !showCheckout && store.order_mode !== 'direct'"
          class="store-product-mini-cart"
        >
          <button
            class="store-product-mini-cart__btn"
            :style="{ backgroundColor: store.primary_color }"
            @click="openCart"
          >
            <span class="store-product-mini-cart__text">
              Корзина • {{ cartItemsCount }}
            </span>
            <span class="store-product-mini-cart__total">{{ formatPrice(cartTotal) }} {{ storeContext.currency }}</span>
          </button>
        </div>
      </Transition>

      <!-- Add To Cart Toast -->
      <Transition name="fade">
        <div
          v-if="showAddToCartToast"
          class="store-toast"
          :style="{ backgroundColor: telegramTheme.text_color, color: telegramTheme.bg_color }"
        >
          Добавлено
        </div>
      </Transition>

      <!-- Variation Picker Modal -->
      <TelegramProductModal
        v-if="variationPickerProduct"
        :product="variationPickerProduct"
        :store="store"
        :telegram-theme="telegramTheme"
        :telegram-user="telegramUser"
        @add-to-cart="handleVariationPickerAddToCart"
        @close="handleVariationPickerClose"
      />

      <!-- Service Order Modal -->
      <ServiceOrderModal
        v-if="showServiceModal && serviceModalProduct"
        :product="serviceModalProduct"
        :store="store"
        :telegram-theme="telegramTheme"
        :telegram-user="telegramUser"
        :selected-variation="serviceModalVariation"
        @close="handleServiceModalClose"
        @submitted="handleServiceSubmitted"
      />
    </template>
  </div>

</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, watchEffect, shallowRef, provide, nextTick, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// UI Kit
import {
  TgTabs,
  TgButton,
  TgProductCard,
  TgProductView,
  TgProductCardSkeleton,
  TgProductGrid,
  TgEmptyState,
  TgErrorState,
  THEME_INJECTION_KEY,
  STORE_COLORS_INJECTION_KEY,
  formatPrice,
  type TelegramTheme,
  type TabItem
} from '@/components/ui'

// Existing components (lazy-loaded for mini app performance)
const TelegramCartSheet = defineAsyncComponent(() => import('@/components/TelegramCartSheet.vue'))
const TelegramCheckoutModal = defineAsyncComponent(() => import('@/components/TelegramCheckoutModal.vue'))
const ServiceOrderModal = defineAsyncComponent(() => import('@/components/ServiceOrderModal.vue'))
const TelegramProductModal = defineAsyncComponent(() => import('@/components/TelegramProductModal.vue'))

// Services & stores
import { telegramAuth, type TelegramUser } from '@/services/telegramAuth'
import { apiRequest } from '@/services/api'
import { useTelegramCart } from '@/composables/useTelegramCart'
import { useDebouncedRef } from '@/composables/useDebounce'
import { resolveAssetUrlWithFallback } from '@/utils/assetResolver'
import type { Store, Product, Category } from '@/stores/store'
import type { CheckoutData } from '@/components/TelegramCheckoutModal.vue'
import DeadlineBanner from '@/components/DeadlineBanner.vue'
import { useTenantStore } from '@/stores/tenant'
import { useStoreContext } from '@/stores/storeContext'

// Props
interface Props {
  slug: string
  productId?: string | null
}

const props = defineProps<Props>()
const route = useRoute()
const router = useRouter()
const tenantStore = useTenantStore()
const storeContext = useStoreContext()

// State
const store = ref<Store | null>(null)
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const initialLoading = ref(true)

// Promo state
const activePromos = ref<any[]>([])
const hasCoupons = ref(false)
const autoAppliedPromo = ref<any | null>(null)
const autoPromoDiscount = ref(0)

// tel: must contain only "+" and digits — formatted numbers (with spaces) don't dial in the Telegram webview
const telLink = (p?: string | null) => `tel:${(p || '').replace(/[^\d+]/g, '')}`

const deadlinePromo = computed(() => activePromos.value.find(p => p.type === 'deadline') ?? null)
const firstOrderPromo = computed(() => activePromos.value.find(p => p.type === 'first_order') ?? null)
const bundlePromos = computed(() => activePromos.value.filter(p => p.type === 'bundle'))

// Bundle: detect if any bundle promo is fully in cart → auto apply
const applicableBundleResult = computed(() => {
  const cartProductIds = cartItems.value.map(i => i.product.id)
  for (const bp of bundlePromos.value) {
    const required: number[] = bp.bundle_product_ids ?? []
    if (required.length === 0) continue
    const allIn = required.every(id => cartProductIds.includes(id))
    if (allIn) {
      const sub = cartTotal.value
      const disc = bp.discount_type === 'percent'
        ? Math.round(sub * bp.discount_value / 100)
        : Math.min(bp.discount_value, sub)
      return { promo: bp, discount: disc }
    }
  }
  return null
})

// Bundle suggestion: some but not all products present
const bundleSuggestion = computed(() => {
  if (applicableBundleResult.value) return null // already applied
  if (cartItems.value.length === 0) return null
  const cartProductIds = cartItems.value.map(i => i.product.id)
  for (const bp of bundlePromos.value) {
    const required: number[] = bp.bundle_product_ids ?? []
    if (required.length === 0) continue
    const inCart = required.filter(id => cartProductIds.includes(id))
    if (inCart.length > 0 && inCart.length < required.length) {
      const missing = required.filter(id => !cartProductIds.includes(id))
      const missingNames = missing.map(id => {
        const p = products.value.find(p => p.id === id)
        return p?.name ?? `#${id}`
      })
      const discText = bp.discount_type === 'percent' ? `${bp.discount_value}%` : `${Number(bp.discount_value).toLocaleString('ru-RU')}`
      return { promoName: bp.name, discountText: discText, missingProductNames: missingNames }
    }
  }
  return null
})

// Final applied promo: bundle (auto) takes priority for display; first_order also auto
const resolvedAppliedPromo = computed(() => {
  if (applicableBundleResult.value) return applicableBundleResult.value.promo
  if (firstOrderPromo.value) return firstOrderPromo.value
  return null
})

const resolvedPromoDiscount = computed(() => {
  if (applicableBundleResult.value) return applicableBundleResult.value.discount
  if (firstOrderPromo.value) {
    const sub = cartTotal.value
    return firstOrderPromo.value.discount_type === 'percent'
      ? Math.round(sub * firstOrderPromo.value.discount_value / 100)
      : Math.min(firstOrderPromo.value.discount_value, sub)
  }
  return 0
})
const productsLoading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const debouncedSearchQuery = useDebouncedRef(searchQuery, 300)
const selectedCategory = ref<number | null>(null)
const showCart = ref(false)
const showCheckout = ref(false)
const selectedProduct = ref<Product | null>(null)
const directOrderItem = ref<{ product: Product; variation: any | null } | null>(null)
const showServiceModal = ref(false)
const serviceModalProduct = ref<Product | null>(null)
const serviceModalVariation = ref<any | null>(null)
const variationPickerProduct = ref<Product | null>(null)
const pendingProductId = ref<string | null>(null)
const telegramUser = ref<TelegramUser | null>(null)
const showAddToCartToast = ref(false)
let addToCartToastTimeout: ReturnType<typeof setTimeout> | null = null
const savedStoreScrollY = ref(0)
const savedStoreCategory = ref<number | null>(null)
const shouldRestoreStoreState = ref(false)

// ── Abandoned browse tracking ──────────────────────────────────────
const viewedProductIds = new Set<number>()
const AB_COOLDOWN_MS = 30 * 60 * 1000

const trackProductView = (id: number) => {
  viewedProductIds.add(id)
}

const sendAbandonedBrowseTrigger = async () => {
  if (viewedProductIds.size < 2) return
  if (cartItemsCount.value > 0) return
  const tgUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user
  if (!tgUser?.id || !store.value?.id) return

  const key = `tgstore_ab:${props.slug}`
  const lastSent = parseInt(localStorage.getItem(key) || '0', 10)
  if (Date.now() - lastSent < AB_COOLDOWN_MS) return

  localStorage.setItem(key, String(Date.now()))
  try {
    await apiRequest({
      url: `/public/stores/${store.value.id}/abandoned-browse`,
      method: 'post',
      data: { telegram_user_id: tgUser.id },
    })
  } catch { /* silently ignore */ }
}

// ── Abandoned cart tracking ────────────────────────────────────────
const AC_COOLDOWN_MS = 60 * 60 * 1000

const sendAbandonedCartTrigger = async () => {
  if (cartItemsCount.value === 0) return
  const tgUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user
  if (!tgUser?.id || !store.value?.id) return

  const key = `tgstore_ac:${props.slug}`
  const lastSent = parseInt(localStorage.getItem(key) || '0', 10)
  if (Date.now() - lastSent < AC_COOLDOWN_MS) return

  localStorage.setItem(key, String(Date.now()))

  const items = cartItems.value.map((item) => {
    const unitPrice = cart.value.getItemPrice(item)
    const variation = item.selectedVariation
    const name = variation
      ? `${item.product.name} (${variation.value || variation.name || ''})`
      : item.product.name
    return {
      name,
      quantity: item.quantity,
      price: unitPrice * item.quantity,
    }
  })

  try {
    await apiRequest({
      url: `/public/stores/${store.value.id}/abandoned-cart`,
      method: 'post',
      data: {
        telegram_user_id: tgUser.id,
        items,
        total: cartTotal.value,
      },
    })
  } catch { /* silently ignore */ }
}

const PRODUCTS_INITIAL_BATCH = 40
const PRODUCTS_BATCH_STEP = 24
const PRODUCTS_LARGE_THRESHOLD = 120
const productsRenderCount = ref(PRODUCTS_INITIAL_BATCH)
const productsSentinel = ref<HTMLElement | null>(null)
let productsObserver: IntersectionObserver | null = null

const hexToRgb = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r}, ${g}, ${b}`
}

const storeCardStyle = computed(() => {
  const rgb = hexToRgb(telegramTheme.value.hint_color || '#999999')
  return {
    margin: '10px',
    borderRadius: '18px',
    background: telegramTheme.value.secondary_bg_color,
    border: `1px solid ${telegramTheme.value.section_separator_color}`,
    boxShadow: `0 8px 24px rgba(${rgb}, 0.08)`,
    overflow: 'hidden',
  }
})

const contactBtnStyle = computed(() => {
  const rgb = hexToRgb(telegramTheme.value.hint_color || '#999999')
  return {
    color: telegramTheme.value.text_color,
    background: telegramTheme.value.secondary_bg_color,
    border: `1px solid ${telegramTheme.value.section_separator_color}`,
    boxShadow: `0 8px 24px rgba(${rgb}, 0.08)`,
  }
})

// Theme
const telegramTheme = ref<TelegramTheme>({
  bg_color: '#F6F7F9',
  text_color: '#000000',
  hint_color: '#999999',
  link_color: '#007AFF',
  button_color: '#007AFF',
  button_text_color: '#FFFFFF',
  search_input_bg: '#FFFFFF',
  secondary_bg_color: '#F1F1F1',
  header_bg_color: '#F6F7F9',
  accent_text_color: '#007AFF',
  section_bg_color: '#F6F7F9', 
  section_header_text_color: '#000000',
  subtitle_text_color: '#999999',
  destructive_text_color: '#FF3B30',
  section_separator_color: '#E1E1E1'
})

// Provide theme to UI Kit components
const storeColors = computed(() => ({
  primary: storeContext.theme?.primaryColor || store.value?.primary_color || '#007AFF',
  secondary: storeContext.theme?.secondaryColor || store.value?.secondary_color || '#5856D6'
}))

provide(THEME_INJECTION_KEY, telegramTheme)
provide(STORE_COLORS_INJECTION_KEY, storeColors)

// Cart
const cart = shallowRef(useTelegramCart({
  slug: props.slug,
  enableLocalStorage: true,
  enableServerSync: false
}))

const cartItems = computed(() => cart.value.cartItems.value)
const cartItemsCount = computed(() => cart.value.itemsCount.value)
const cartTotal = computed(() => cart.value.total.value)

const checkoutItemsCount = computed(() => {
  if (directOrderItem.value) return 1
  return cartItemsCount.value
})
const checkoutTotal = computed(() => {
  if (directOrderItem.value) {
    const { product, variation } = directOrderItem.value
    return variation
      ? Number(variation.sale_price ?? variation.price ?? product.effective_price ?? product.sale_price ?? product.price ?? 0)
      : Number(product.effective_price ?? product.sale_price ?? product.price ?? 0)
  }
  return cartTotal.value
})

const checkoutPriceUnit = computed(() => {
  return directOrderItem.value?.product.price_unit ?? null
})

// Category tabs for TgTabs
const categoryTabs = computed<TabItem[]>(() => {
  const allTab: TabItem = {
    value: null,
    label: 'Все',
    count: products.value.filter(p => p.is_active).length
  }

  const catTabs: TabItem[] = categories.value
    .filter(cat => (cat.active_products_count || 0) > 0)
    .map(cat => ({
      value: cat.id,
      label: cat.name,
      count: cat.active_products_count || 0
    }))

  return [allTab, ...catTabs]
})

// Filtered products (uses debounced search query)
const filteredProducts = computed(() => {
  let filtered = products.value.filter(product => product.is_active)

  if (selectedCategory.value) {
    filtered = filtered.filter(product => product.category_id === selectedCategory.value)
  }

  if (debouncedSearchQuery.value) {
    const query = debouncedSearchQuery.value.toLowerCase()
    filtered = filtered.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query)
    )
  }

  filtered.sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1
    if (!a.is_featured && b.is_featured) return 1
    return a.sort_order - b.sort_order
  })

  return filtered
})
const isLargeCatalog = computed(() => filteredProducts.value.length > PRODUCTS_LARGE_THRESHOLD)

const visibleProducts = computed(() => {
  if (!isLargeCatalog.value) return filteredProducts.value
  return filteredProducts.value.slice(0, productsRenderCount.value)
})

const hasMoreProductsToRender = computed(() => {
  return isLargeCatalog.value && visibleProducts.value.length < filteredProducts.value.length
})
const isProductRoute = computed(() => route.name === 'mini-product')
const isCartRoute = computed(() => route.name === 'mini-cart')
const isCheckoutRoute = computed(() => route.name === 'mini-checkout')
const showInlineBackNav = computed(() => isProductRoute.value || isCartRoute.value || isCheckoutRoute.value)
const cartBarVisible = computed(() =>
  cartItemsCount.value > 0 &&
  !showCart.value &&
  store.value?.order_mode !== 'direct' &&
  !isProductRoute.value && !isCartRoute.value && !isCheckoutRoute.value
)

const selectedProductCategoryName = computed(() => {
  if (!selectedProduct.value) return ''
  return categories.value.find(category => category.id === selectedProduct.value?.category_id)?.name || ''
})

// Check if search is active (for empty state)
const isSearchActive = computed(() => debouncedSearchQuery.value.length > 0)

// Clear search
const clearSearch = () => {
  searchQuery.value = ''
}

// Pluralize helper for Russian
const pluralize = (count: number, one: string, few: string, many: string): string => {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod100 >= 11 && mod100 <= 19) {
    return many
  }
  if (mod10 === 1) {
    return one
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return few
  }
  return many
}

// Get product quantity in cart (for +/- on card)
const getProductQuantity = (productId: number): number => {
  const item = cartItems.value.find(i => i.product.id === productId && !i.selectedVariation)
  return item?.quantity || 0
}

// Methods
const initTelegramWebApp = async () => {
  const webapp = window.Telegram?.WebApp
  if (!webapp) return

  webapp.ready()
  webapp.expand()

  // Viewport
  document.documentElement.style.setProperty('--tg-viewport-height', webapp.viewportHeight + 'px')
  document.documentElement.style.setProperty('--tg-viewport-stable-height', webapp.viewportStableHeight + 'px')

  // Auth
  try {
    const authResult = await telegramAuth.initFromTelegramWebApp()
    if (authResult) {
      telegramUser.value = telegramAuth.getUser()
    } else if (webapp.initDataUnsafe?.user) {
      telegramUser.value = webapp.initDataUnsafe.user
    }
  } catch (e) {
    if (webapp.initDataUnsafe?.user) {
      telegramUser.value = webapp.initDataUnsafe.user
    }
  }

  // BackButton
  if (webapp.BackButton) {
    webapp.BackButton.onClick(handleBackButtonClick)
    updateBackButton()
  }
}

const loadStoreData = async () => {
  if (!tenantStore.store || tenantStore.store.slug !== props.slug) return

  productsLoading.value = true
  error.value = null

  try {
    store.value = tenantStore.store

    const [categoriesData, productsData, promosData] = await Promise.all([
      apiRequest<{ success: boolean; data?: Category[] }>({
        url: `/public/stores/${store.value!.id}/categories`,
        method: 'get'
      }),
      apiRequest<{ success: boolean; data?: Product[] }>({
        url: `/public/stores/${store.value!.id}/products`,
        method: 'get'
      }),
      apiRequest<{ success: boolean; data?: any[]; has_coupons?: boolean }>({
        url: `/public/stores/${store.value!.id}/promotions`,
        method: 'get'
      }).catch(() => ({ success: false, data: [], has_coupons: false })),
    ])

    if (categoriesData.success && categoriesData.data) {
      categories.value = categoriesData.data.filter((cat: Category) => cat.is_active)

      // Preselect category when navigated from the home page (?category=ID).
      // Only honor categories that have products (i.e. appear as a tab).
      const catParam = route.query.category
      if (catParam) {
        const catId = Number(catParam)
        if (!Number.isNaN(catId) && categories.value.some(cat => cat.id === catId && (cat.active_products_count || 0) > 0)) {
          selectedCategory.value = catId
        }
      }
    }

    if (productsData.success && productsData.data) {
      products.value = productsData.data
    }

    if (promosData.success && promosData.data) {
      activePromos.value = promosData.data
    }
    hasCoupons.value = !!promosData.has_coupons


  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  } finally {
    initialLoading.value = false
    productsLoading.value = false
  }
}

const applyStoreCustomization = (s: Store) => {
  if (s.miniapp_bg_color) {
    telegramTheme.value.bg_color = s.miniapp_bg_color
    telegramTheme.value.header_bg_color = s.miniapp_bg_color
    telegramTheme.value.section_bg_color = s.miniapp_bg_color
  }
  if (s.miniapp_text_color) {
    telegramTheme.value.text_color = s.miniapp_text_color
    telegramTheme.value.section_header_text_color = s.miniapp_text_color
  }
  if (s.miniapp_secondary_bg_color) {
    telegramTheme.value.secondary_bg_color = s.miniapp_secondary_bg_color
    telegramTheme.value.search_input_bg = s.miniapp_secondary_bg_color
  }
  if (s.miniapp_hint_color) {
    telegramTheme.value.hint_color = s.miniapp_hint_color
    telegramTheme.value.subtitle_text_color = s.miniapp_hint_color
  }
  if (s.miniapp_separator_color) {
    telegramTheme.value.section_separator_color = s.miniapp_separator_color
  }
}

// Keep telegramTheme in sync when admin preview sends postMessage updates
watch([
  () => storeContext.bgColor,
  () => storeContext.textColor,
  () => storeContext.secondaryBgColor,
  () => storeContext.hintColor,
  () => storeContext.separatorColor,
], () => {
  if (storeContext.bgColor) {
    telegramTheme.value.bg_color = storeContext.bgColor
    telegramTheme.value.header_bg_color = storeContext.bgColor
    telegramTheme.value.section_bg_color = storeContext.bgColor
  }
  if (storeContext.textColor) {
    telegramTheme.value.text_color = storeContext.textColor
    telegramTheme.value.section_header_text_color = storeContext.textColor
  }
  if (storeContext.secondaryBgColor) {
    telegramTheme.value.secondary_bg_color = storeContext.secondaryBgColor
    telegramTheme.value.search_input_bg = storeContext.secondaryBgColor
  }
  if (storeContext.hintColor) {
    telegramTheme.value.hint_color = storeContext.hintColor
    telegramTheme.value.subtitle_text_color = storeContext.hintColor
  }
  if (storeContext.separatorColor) {
    telegramTheme.value.section_separator_color = storeContext.separatorColor
  }
})

const handleAddToCart = (product: Product) => {
  // Products with variations must go through the picker so the chosen option
  // is captured and sent with the order (otherwise variation_id is null).
  if (product.variations && product.variations.length > 0) {
    variationPickerProduct.value = product
    return
  }
  if (store.value?.order_mode === 'direct') {
    directOrderItem.value = { product, variation: null }
    navigateToCheckout()
    return
  }
  cart.value.addItem(product, 1)
  showAddedToast()
}

const handleVariationPickerAddToCart = (product: Product, quantity: number, variation?: any) => {
  variationPickerProduct.value = null
  if (store.value?.order_mode === 'direct') {
    directOrderItem.value = { product, variation: variation || null }
    navigateToCheckout()
    return
  }
  cart.value.addItem(product, quantity, variation || null)
  showAddedToast()
}

const handleVariationPickerClose = () => {
  variationPickerProduct.value = null
}

const handleUpdateQuantity = (product: Product, quantity: number) => {
  const index = cartItems.value.findIndex(i => i.product.id === product.id && !i.selectedVariation)
  if (index !== -1) {
    if (quantity <= 0) {
      cart.value.removeItem(index)
    } else {
      cart.value.updateQuantity(index, quantity)
    }
  }
}

const addToCart = (product: Product, quantity: number = 1, variation?: any) => {
  cart.value.addItem(product, quantity, variation)
}

const handleProductViewAddToCart = (product: Product, variation?: any) => {
  if (store.value?.order_mode === 'direct') {
    directOrderItem.value = { product, variation: variation || null }
    navigateToCheckout()
    return
  }
  addToCart(product, 1, variation)
  showAddedToast()
}

const handleProductServiceOrder = (product: Product, variation?: any) => {
  if (store.value?.order_mode === 'direct') {
    directOrderItem.value = { product, variation: variation || null }
    navigateToCheckout()
    return
  }
  serviceModalProduct.value = product
  serviceModalVariation.value = variation || null
  showServiceModal.value = true
}

const handleServiceModalClose = () => {
  showServiceModal.value = false
  serviceModalProduct.value = null
  serviceModalVariation.value = null
}

const handleServiceSubmitted = () => {
  showServiceModal.value = false
  serviceModalProduct.value = null
  serviceModalVariation.value = null
}

const showAddedToast = () => {
  showAddToCartToast.value = true
  if (addToCartToastTimeout) {
    clearTimeout(addToCartToastTimeout)
  }
  addToCartToastTimeout = setTimeout(() => {
    showAddToCartToast.value = false
  }, 1400)
}

const updateCartQuantity = (index: number, quantity: number) => {
  cart.value.updateQuantity(index, quantity)
}

const removeFromCart = (index: number) => {
  cart.value.removeItem(index)
}

const viewProduct = (product: Product) => {
  trackProductView(product.id)
  if (route.name === 'mini-store') {
    savedStoreScrollY.value = window.scrollY || window.pageYOffset || 0
    savedStoreCategory.value = selectedCategory.value
    shouldRestoreStoreState.value = true
  }
  navigateToProduct(product.id)
}

const toggleCart = () => {
  if (showCart.value) {
    closeCart()
  } else {
    openCart()
  }
}

const openCart = () => {
  showCart.value = true
  document.body.style.overflow = 'hidden'
  navigateToCart()
}

const closeCart = () => {
  showCart.value = false
  document.body.style.overflow = ''
  navigateToStoreHome(true)
}

const closeProduct = () => {
  selectedProduct.value = null
  if (route.name === 'mini-product') {
    navigateToStoreHome(true)
  }
}

const closeCheckout = () => {
  showCheckout.value = false
  directOrderItem.value = null
  navigateToStoreHome(true)
}

const handleCheckout = () => {
  showCart.value = false
  showCheckout.value = true
  navigateToCheckout()
}

const handleCheckoutSubmit = async (
  checkoutData: CheckoutData,
  controls: {
    onSuccess: (orderId: number | string) => void
    onError: (message: string) => void
    onFinally: () => void
  }
) => {
  if (!store.value) {
    controls.onError('Магазин не найден. Обновите страницу.')
    controls.onFinally()
    return
  }

  try {
    let orderItems: any[]
    let orderTotal: number

    if (directOrderItem.value) {
      const { product, variation } = directOrderItem.value
      const price = variation
        ? Number(variation.sale_price ?? variation.price ?? product.effective_price)
        : Number(product.effective_price)
      orderItems = [{ product_id: product.id, product_name: product.name, quantity: 1, price, variation, variation_id: variation?.id || null }]
      orderTotal = price
    } else {
      orderItems = cartItems.value.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: cart.value.getItemPrice(item),
        variation: item.selectedVariation,
        variation_id: item.selectedVariation?.id || null
      }))
      orderTotal = cartTotal.value
    }

    // Map custom checkout form fields (form-builder) to a structured label->value
    // object so they are stored as their own data on the order (not crammed into address).
    let checkoutFormData: Record<string, string> | null = null
    if (checkoutData.customFormData && Object.keys(checkoutData.customFormData).length > 0 && store.value.checkout_form_fields) {
      const entries: Record<string, string> = {}
      for (const f of store.value.checkout_form_fields) {
        const value = checkoutData.customFormData[f.id]
        if (value !== undefined && value !== '') {
          entries[f.label] = value
        }
      }
      if (Object.keys(entries).length > 0) checkoutFormData = entries
    }

    const response = await apiRequest<{
      success: boolean
      data?: { id: number | string; invoice_url?: string | null }
      invoice_url?: string | null
      message?: string
    }>({
      url: `/public/stores/${store.value.id}/orders`,
      method: 'post',
      data: {
        customer_name: checkoutData.name,
        phone: checkoutData.phone,
        comment: checkoutData.comment || null,
        payment_method: checkoutData.payment_method ?? null,
        promo_code: checkoutData.promoCode || null,
        promo_id: checkoutData.promoId ?? null,
        latitude: checkoutData.latitude ?? null,
        longitude: checkoutData.longitude ?? null,
        address: checkoutData.address || null,
        checkout_form_data: checkoutFormData,
        house_number: checkoutData.house_number || null,
        apartment_number: checkoutData.apartment_number || null,
        entrance_number: checkoutData.entrance_number || null,
        doorphone_code: checkoutData.doorphone_code || null,
        delivery_slot: checkoutData.delivery_slot ?? null,
        items: orderItems.map(item => ({
          product_id: item.product_id,
          variation_id: item.variation_id,
          quantity: item.quantity
        }))
      },
      retry: false
    })

    if (!response?.success || !response?.data?.id) {
      controls.onError(response?.message || 'Не удалось оформить заказ. Попробуйте еще раз.')
      return
    }

    const orderId = response.data.id
    const invoiceUrl = response.invoice_url ?? response.data.invoice_url ?? null
    const webapp = window.Telegram?.WebApp

    // Side effects once the order is considered placed (paid or cash).
    const finalizeOrderPlaced = () => {
      controls.onSuccess(orderId)

      const isRealTelegramWebApp = webapp && (webapp.initData || webapp.initDataUnsafe?.user)
      if (webapp && isRealTelegramWebApp) {
        const orderData = {
          order_id: orderId,
          user_id: telegramUser.value?.id || null,
          username: telegramUser.value?.username || null,
          store_id: store.value!.id,
          customer: {
            name: checkoutData.name,
            phone: checkoutData.phone,
            address: checkoutData.address ?? null,
            comment: checkoutData.comment,
            form_data: checkoutFormData
          },
          items: orderItems.map(item => ({
            product_id: item.product_id,
            product_name: item.product_name,
            quantity: item.quantity,
            price: item.price,
            variation: item.variation
          })),
          total: orderTotal,
          timestamp: Date.now()
        }
        try {
          webapp.sendData(JSON.stringify(orderData))
        } catch (e) {
          console.error('Failed to send order payload to Telegram WebApp:', e)
        }
      }

      if (!directOrderItem.value) {
        cart.value.clearCart()
      }
    }

    // Online payment: open Telegram's native invoice and wait for the result.
    if (invoiceUrl && typeof webapp?.openInvoice === 'function') {
      webapp.openInvoice(invoiceUrl, (status: string) => {
        if (status === 'paid') {
          finalizeOrderPlaced()
        } else if (status === 'failed') {
          controls.onError('Оплата не прошла. Заказ не оплачен — попробуйте ещё раз.')
        } else {
          // cancelled / pending — order exists but is not yet paid
          controls.onError('Оплата не завершена. Если средства списались, заказ подтвердится автоматически.')
        }
      })
    } else {
      finalizeOrderPlaced()
    }
  } catch (error: any) {
    controls.onError(error?.message || 'Не удалось оформить заказ. Попробуйте еще раз.')
  } finally {
    controls.onFinally()
  }
}

// Navigation
const isSameRoute = (name: string, params: Record<string, any>) => {
  const current = router.currentRoute.value
  if (current.name !== name) return false
  return Object.keys(params).every(key => String(current.params[key] ?? '') === String(params[key] ?? ''))
}

const navigateToStoreHome = (replace = false) => {
  const target = { name: 'mini-store', params: { storeSlug: props.slug } }
  if (isSameRoute('mini-store', target.params)) return
  replace ? router.replace(target) : router.push(target)
}

const navigateToCart = (replace = false) => {
  const target = { name: 'mini-cart', params: { storeSlug: props.slug } }
  if (isSameRoute('mini-cart', target.params)) return
  replace ? router.replace(target) : router.push(target)
}

const navigateToCheckout = (replace = false) => {
  const target = { name: 'mini-checkout', params: { storeSlug: props.slug } }
  if (isSameRoute('mini-checkout', target.params)) return
  replace ? router.replace(target) : router.push(target)
}

const navigateToProduct = (productId: number | string, replace = false) => {
  const target = { name: 'mini-product', params: { storeSlug: props.slug, productId: String(productId) } }
  if (isSameRoute('mini-product', target.params)) return
  replace ? router.replace(target) : router.push(target)
}

const handleBackButtonClick = () => {
  if (route.name === 'mini-checkout') {
    navigateToCart(true)
    return
  }
  navigateToStoreHome(true)
}

const handleInlineBackNavigation = () => {
  const webApp: any = (window as any).Telegram?.WebApp
  webApp?.HapticFeedback?.impactOccurred?.('light')
  handleBackButtonClick()
}

const updateBackButton = () => {
  const webapp = window.Telegram?.WebApp
  if (!webapp?.BackButton) return

  const shouldShow = ['mini-product', 'mini-cart', 'mini-checkout'].includes(String(route.name))
  shouldShow ? webapp.BackButton.show() : webapp.BackButton.hide()
}

const openProductById = async (productId: string) => {
  if (!store.value) return

  const existing = products.value.find(p => String(p.id) === String(productId))
  if (existing) {
    selectedProduct.value = existing
    return
  }

  try {
    const data = await apiRequest<{ success: boolean; data?: Product }>({
      url: `/public/products/${productId}`,
      method: 'get'
    })
    if (data?.success && data.data) {
      selectedProduct.value = data.data
    }
  } catch (e) {
    console.error('Failed to load product:', e)
  }
}

const syncRouteState = () => {
  if (route.name === 'mini-cart') {
    showCheckout.value = false
    showCart.value = true
    document.body.style.overflow = 'hidden'
  } else if (route.name === 'mini-checkout') {
    showCart.value = false
    showCheckout.value = true
    document.body.style.overflow = ''
  } else {
    showCart.value = false
    showCheckout.value = false
    document.body.style.overflow = ''
  }
}

const resetStoreState = () => {
  store.value = null
  products.value = []
  categories.value = []
  selectedCategory.value = null
  selectedProduct.value = null
  searchQuery.value = ''
  showCart.value = false
  showCheckout.value = false
  error.value = null
  pendingProductId.value = null
}

// Lifecycle
onMounted(async () => {
  await initTelegramWebApp()
  cart.value.initialize()
  if (props.slug) {
    loadStoreData()
  }
  setupProductsObserver()
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  if (addToCartToastTimeout) {
    clearTimeout(addToCartToastTimeout)
    addToCartToastTimeout = null
  }
  if (productsObserver) {
    productsObserver.disconnect()
    productsObserver = null
  }
  document.getElementById('store-custom-css')?.remove()
})

const onVisibilityChange = () => {
  if (document.visibilityState === 'hidden') {
    sendAbandonedBrowseTrigger()
    sendAbandonedCartTrigger()
  }
}

watch(
  () => storeContext.customCss,
  (css) => {
    const id = 'store-custom-css'
    let el = document.getElementById(id) as HTMLStyleElement | null
    if (css) {
      if (!el) {
        el = document.createElement('style')
        el.id = id
        document.head.appendChild(el)
      }
      el.textContent = css
    } else {
      el?.remove()
    }
  },
  { immediate: true }
)

// Watchers
watch(() => props.slug, (newSlug, oldSlug) => {
  if (newSlug && newSlug !== oldSlug) {
    resetStoreState()
    cart.value = useTelegramCart({ slug: newSlug, enableLocalStorage: true, enableServerSync: false })
    cart.value.initialize()
    loadStoreData()
  }
})

watch(() => tenantStore.store, (newStore) => {
  if (newStore && newStore.slug === props.slug) {
    store.value = newStore
    storeContext.setFromStore(newStore)
    applyStoreCustomization(newStore)
    loadStoreData()
  }
}, { immediate: true })

const trackedStoreIds = new Set<number>()
watchEffect(() => {
  const storeId = store.value?.id
  if (!storeId || trackedStoreIds.has(storeId)) return
  trackedStoreIds.add(storeId)

  let sessionId = sessionStorage.getItem(`visit_sid_${storeId}`)
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    sessionStorage.setItem(`visit_sid_${storeId}`, sessionId)
  }

  const tgUser = telegramUser.value ?? window.Telegram?.WebApp?.initDataUnsafe?.user
  apiRequest({
    url: `/public/stores/${storeId}/visit`,
    method: 'post',
    data: {
      session_id: sessionId,
      telegram_id: tgUser?.id ?? null,
      first_name: tgUser?.first_name ?? null,
      last_name: tgUser?.last_name ?? null,
      username: tgUser?.username ?? null,
    }
  }).catch(() => {})
})

watch(() => route.name, () => {
  syncRouteState()
  updateBackButton()
}, { immediate: true })

watch([isCheckoutRoute, () => initialLoading.value], ([isCheckout, loading]) => {
  if (isCheckout && !loading && store.value && checkoutItemsCount.value === 0) {
    navigateToStoreHome(true)
  }
})

watch(() => route.name, async (newRouteName, oldRouteName) => {
  if (newRouteName === 'mini-store' && oldRouteName === 'mini-product' && shouldRestoreStoreState.value) {
    selectedCategory.value = savedStoreCategory.value
    await nextTick()
    window.scrollTo({ top: savedStoreScrollY.value, behavior: 'auto' })
    shouldRestoreStoreState.value = false
  } else if (['mini-product', 'mini-cart', 'mini-checkout'].includes(String(newRouteName))) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  } else if (newRouteName === 'mini-store' && !shouldRestoreStoreState.value) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
})

watch(filteredProducts, () => {
  productsRenderCount.value = PRODUCTS_INITIAL_BATCH
}, { immediate: true })

watch(hasMoreProductsToRender, async (hasMore) => {
  if (hasMore) {
    await nextTick()
    setupProductsObserver()
  } else if (productsObserver) {
    productsObserver.disconnect()
  }
})

const setupProductsObserver = () => {
  if (!productsSentinel.value) return
  if (productsObserver) {
    productsObserver.disconnect()
  }
  productsObserver = new IntersectionObserver((entries) => {
    const first = entries[0]
    if (first?.isIntersecting && hasMoreProductsToRender.value) {
      productsRenderCount.value = Math.min(
        productsRenderCount.value + PRODUCTS_BATCH_STEP,
        filteredProducts.value.length
      )
    }
  }, {
    root: null,
    rootMargin: '300px 0px',
    threshold: 0
  })
  productsObserver.observe(productsSentinel.value)
}

watch(() => route.params.productId, (productId) => {
  if (productId) {
    pendingProductId.value = String(productId)
    if (store.value) {
      openProductById(String(productId))
    }
  } else {
    pendingProductId.value = null
    if (selectedProduct.value) {
      closeProduct()
    }
  }
}, { immediate: true })

watch(() => store.value, () => {
  if (pendingProductId.value) {
    openProductById(pendingProductId.value)
  }
})
</script>

<style scoped>

.store-header__btns button,
.store-header__btns a {
  border-radius: 4px;
  text-decoration: none;
}

.store-page {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
}

.store-page--has-cart {
  padding-bottom: calc(80px + var(--tg-safe-area-bottom));
}

.store-page--product {
  padding-bottom: 0;
}

.store-page--subpage {
  padding-bottom: 0;
}

.store-inline-back {
  position: fixed;
  top: calc(var(--tg-safe-area-top) + var(--tg-spacing-3));
  left: var(--tg-spacing-3);
  z-index: var(--tg-z-tooltip);
  height: 28px;
  padding: 0 12px 0 7px;
  border-radius: var(--tg-radius-full);
  border: 1px solid;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
  backdrop-filter: blur(8px);
}

.store-inline-back:active {
  transform: scale(0.97);
}

.store-inline-back__icon {
  width: 16px;
  height: 16px;
}

.store-product-mini-cart {
  position: fixed;
  left: var(--tg-spacing-4);
  right: var(--tg-spacing-4);
  bottom: calc(84px + var(--tg-safe-area-bottom));
  z-index: var(--tg-z-fixed);
}

.store-product-mini-cart__btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: var(--tg-radius-lg);
  padding: 0 var(--tg-spacing-4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  -webkit-tap-highlight-color: transparent;
}

.store-product-mini-cart__btn:active {
  transform: scale(0.98);
}

.store-product-mini-cart__text,
.store-product-mini-cart__total {
  white-space: nowrap;
}

.store-toast {
  position: fixed;
  left: 50%;
  bottom: calc(148px + var(--tg-safe-area-bottom));
  transform: translateX(-50%);
  border-radius: var(--tg-radius-full);
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 600;
  box-shadow: var(--tg-shadow-lg);
  z-index: var(--tg-z-tooltip);
  pointer-events: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}

/* Initial Loading */
.store-page__initial-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.store-page__spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Header */
.store-header {
  top: 0;
  z-index: var(--tg-z-sticky);
  padding-bottom: 5px;
}

.store-header__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--tg-spacing-2) var(--tg-spacing-4);
  gap: var(--tg-spacing-2);
}

.store-header__info {
  display: flex;
  align-items: flex-start;
  gap: var(--tg-spacing-3);
  flex: 1;
  min-width: 0;
}

.store-header__logo {
  width: 44px;
  height: 44px;
  border-radius: var(--tg-radius-lg);
  overflow: hidden;
  flex-shrink: 0;
}

.store-header__logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.store-header__logo--text {
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.store-header__text {
  flex: 1;
  min-width: 0;
}

.store-header__title {
  color: #1F2937;  
  font-size: 24px; 
  font-weight: 700;
  line-height: 20px;
}

.store-header__subtitle { 
  margin: 5px 0 0;
  color: #777; 
  font-size: 14px; 
  font-weight: 300;
  line-height: 16px;
}

.store-header__cart-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.store-header__cart-btn:active {
  transform: scale(0.92);
}

.store-header__cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
}

/* Search */
.store-search {
  padding: var(--tg-spacing-3) var(--tg-spacing-4);
}

.store-search__wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.store-search__input::placeholder {
  color: #696B6E;
}

.store-search__clear {
  position: absolute;
  right: 8px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.15s;
  -webkit-tap-highlight-color: transparent;
  background: #FFF;
}

.store-search__clear:active {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Products */
.store-products {
  padding: var(--tg-spacing-4);
  padding-bottom: 25px;
}

.store-products__sentinel {
  width: 100%;
  height: 1px;
}

/* Bottom Bar */
.store-bottom-bar {
  position: fixed;
  bottom: var(--tg-nav-height, 0px);
  left: 0;
  right: 0;
  z-index: var(--tg-z-fixed);
  padding: var(--tg-spacing-3) var(--tg-spacing-4);
  padding-bottom: calc(var(--tg-spacing-3) + var(--tg-safe-area-bottom));
  border-top: 1px solid;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
}

.store-bottom-bar__btn {
  width: 100%;
  height: 52px;
  border-radius: var(--tg-radius-lg);
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--tg-spacing-4);
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s, opacity 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.store-bottom-bar__btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}

.store-bottom-bar__left {
  display: flex;
  align-items: center;
  gap: var(--tg-spacing-2);
}

.store-bottom-bar__icon {
  opacity: 0.9;
}

.store-bottom-bar__text {
  display: flex;
  align-items: center;
  gap: 6px;
}

.store-bottom-bar__dot {
  opacity: 0.6;
}

.store-bottom-bar__total {
  font-weight: 700;
}

/* Slide up animation */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.store__header-bg {
  border-radius: 0 0 18px 18px;
}
</style>
