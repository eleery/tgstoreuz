<template>
  <div v-if="isOpen" class="checkout-modal" :class="{ 'checkout-modal--page': asPage }">
    <!-- Backdrop -->
    <div v-if="!asPage" class="checkout-modal__backdrop" @click="handleBackdropClick"></div>

    <!-- Modal -->
    <div class="checkout-modal__container" :style="{ backgroundColor: telegramTheme.bg_color }" @click="dismissKeyboard">
      <!-- Handle (only in modal mode) -->
      <div v-if="!asPage" class="checkout-modal__handle-wrapper">
        <div class="checkout-modal__handle" :style="{ backgroundColor: telegramTheme.section_separator_color }"></div>
      </div>

      <!-- Header -->
      <div class="checkout-modal__header" :style="{ borderColor: telegramTheme.section_separator_color }">
        <div class="checkout-modal__header-content">
          <div>
            <h2 class="checkout-modal__title" :style="{ color: telegramTheme.text_color }">
              Оформление заказа
            </h2>
            <p v-if="telegramUser" class="checkout-modal__subtitle" :style="{ color: telegramTheme.subtitle_text_color }">
              {{ telegramUser.first_name }}, укажите данные для доставки
            </p>
          </div>
          <button
            @click="handleClose"
            :disabled="isSubmitting"
            class="checkout-modal__close-btn"
            :style="{ backgroundColor: telegramTheme.secondary_bg_color }"
          >
            <svg class="checkout-modal__close-icon" :style="{ color: telegramTheme.text_color }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div v-if="successOrderId" class="checkout-modal__content checkout-modal__content--success">
        <div class="checkout-modal__success-icon" :style="{ color: store?.primary_color || telegramTheme.button_color }">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 class="checkout-modal__success-title" :style="{ color: telegramTheme.text_color }">
          Заказ оформлен
        </h3>
        <p class="checkout-modal__success-text" :style="{ color: telegramTheme.subtitle_text_color }">
          Номер заказа: #{{ successOrderId }}
        </p>
      </div>
      <div v-else class="checkout-modal__content">
        <!-- Pre-order Notice -->
        <div v-if="hasPreorderItems" class="checkout-modal__preorder-notice">
          <span class="checkout-modal__preorder-notice-icon">ℹ️</span>
          <span>В заказе есть товары по предзаказу. Продавец свяжется с вами, когда они поступят.</span>
        </div>

        <!-- Delivery section (only if store.delivery_enabled) -->
        <div v-if="deliveryEnabled" class="checkout-modal__section checkout-modal__delivery-section">
          <h3 class="checkout-modal__section-title" :style="{ color: telegramTheme.text_color }">
            🚚 Адрес доставки
          </h3>

          <!-- GPS button -->
          <div v-if="gpsLat === null" class="checkout-modal__gps-block">
            <button
              class="checkout-modal__gps-btn"
              :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
              :disabled="gpsLoading || isSubmitting"
              @click="requestGps"
            >
              <span v-if="gpsLoading" class="checkout-modal__gps-spinner"></span>
              <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
                <path d="M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/>
              </svg>
              {{ gpsLoading ? 'Определяем...' : 'Определить моё местоположение' }}
            </button>
            <p v-if="gpsError" class="checkout-modal__delivery-error">{{ gpsError }}</p>
            <p v-else class="checkout-modal__gps-hint" :style="{ color: telegramTheme.hint_color }">
              Для расчёта стоимости доставки необходима геолокация
            </p>
          </div>

          <!-- GPS acquired -->
          <div v-else class="checkout-modal__gps-acquired">
            <span class="checkout-modal__gps-ok">
              📍 Местоположение определено
              <span v-if="distanceKm !== null"> · {{ distanceKm }} км от магазина</span>
            </span>
            <button class="checkout-modal__gps-reset" @click="gpsLat = null; gpsLng = null; deliveryFee = 0; distanceKm = null">Изменить</button>
          </div>

          <!-- Out of zone -->
          <div v-if="outOfZone" class="checkout-modal__zone-error">
            К сожалению, мы не доставляем по вашему адресу. Измените адрес или выберите самовывоз.
          </div>

          <!-- Delivery cost hint -->
          <div v-else-if="gpsLat !== null" class="checkout-modal__delivery-fee-hint" :style="{ color: telegramTheme.text_color }">
            Стоимость доставки: <strong>{{ deliveryFee === 0 ? 'Бесплатно' : deliveryFee.toLocaleString('ru-RU') }}</strong>
          </div>

          <!-- Address fields (shown after GPS) -->
          <template v-if="gpsLat !== null && !outOfZone">
            <div class="checkout-modal__field">
              <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">Улица, дом</label>
              <input v-model="deliveryAddress.address" type="text" class="checkout-modal__input" placeholder="ул. Амира Темура, 1"
                :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: telegramTheme.section_separator_color }" :disabled="isSubmitting" />
            </div>
            <div class="checkout-modal__address-row">
              <div class="checkout-modal__field">
                <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">Квартира/офис</label>
                <input v-model="deliveryAddress.apartment_number" type="text" class="checkout-modal__input" placeholder="42"
                  :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: telegramTheme.section_separator_color }" :disabled="isSubmitting" />
              </div>
              <div class="checkout-modal__field">
                <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">Подъезд</label>
                <input v-model="deliveryAddress.entrance_number" type="text" class="checkout-modal__input" placeholder="3"
                  :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: telegramTheme.section_separator_color }" :disabled="isSubmitting" />
              </div>
              <div class="checkout-modal__field">
                <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">Домофон</label>
                <input v-model="deliveryAddress.doorphone_code" type="text" class="checkout-modal__input" placeholder="1234"
                  :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: telegramTheme.section_separator_color }" :disabled="isSubmitting" />
              </div>
            </div>
          </template>

          <!-- Time slots -->
          <template v-if="gpsLat !== null && !outOfZone && deliverySlotsEnabled">
            <div class="checkout-modal__slots-section">
              <h4 class="checkout-modal__slots-title" :style="{ color: telegramTheme.text_color }">Время доставки</h4>

              <!-- Date tabs -->
              <div class="checkout-modal__date-tabs">
                <button
                  v-for="d in slotDates"
                  :key="d.key"
                  class="checkout-modal__date-tab"
                  :class="{ 'checkout-modal__date-tab--active': selectedDate === d.key }"
                  :style="selectedDate === d.key ? { backgroundColor: store?.primary_color || telegramTheme.button_color, color: '#fff' } : { backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color }"
                  @click="selectedDate = d.key"
                >
                  {{ d.label }}
                </button>
              </div>

              <!-- Slot grid -->
              <div v-if="slotsLoading" class="checkout-modal__slots-loading" :style="{ color: telegramTheme.hint_color }">
                Загружаем...
              </div>
              <div v-else-if="availableSlots.length === 0" class="checkout-modal__slots-empty" :style="{ color: telegramTheme.hint_color }">
                Нет доступных слотов на выбранный день
              </div>
              <div v-else class="checkout-modal__slots-grid">
                <button
                  v-for="slot in availableSlots"
                  :key="slot.key"
                  class="checkout-modal__slot-btn"
                  :class="{
                    'checkout-modal__slot-btn--active': selectedSlot === slot.key,
                    'checkout-modal__slot-btn--disabled': !slot.available
                  }"
                  :disabled="!slot.available"
                  :style="selectedSlot === slot.key
                    ? { backgroundColor: store?.primary_color || telegramTheme.button_color, color: '#fff', borderColor: 'transparent' }
                    : { backgroundColor: telegramTheme.section_bg_color, color: slot.available ? telegramTheme.text_color : telegramTheme.hint_color, borderColor: telegramTheme.section_separator_color }"
                  @click="selectedSlot = slot.key"
                >
                  {{ slot.label }}
                </button>
              </div>
              <p v-if="deliverySlotsEnabled && !selectedSlot" class="checkout-modal__slot-required" :style="{ color: telegramTheme.hint_color }">
                Выберите время доставки
              </p>
            </div>
          </template>
        </div>

        <!-- Coupon code field (shown when store has active coupons) -->
        <div v-if="hasCoupons" class="checkout-modal__promo-section">
          <div v-if="appliedPromoDisplay" class="checkout-modal__promo-applied">
            <span>🏷️ {{ appliedPromoDisplay.name }} применён</span>
            <button class="checkout-modal__promo-remove" @click="clearCoupon">✕</button>
          </div>
          <div v-else class="checkout-modal__promo-input-row">
            <input
              v-model="promoCodeInput"
              type="text"
              class="checkout-modal__input checkout-modal__promo-input"
              placeholder="Промокод"
              :style="{
                backgroundColor: telegramTheme.section_bg_color,
                color: telegramTheme.text_color,
                borderColor: promoError ? '#f87171' : telegramTheme.section_separator_color
              }"
              :disabled="isSubmitting"
              @keydown.enter="validateCoupon"
              style="text-transform:uppercase"
            />
            <button
              class="checkout-modal__promo-apply"
              :disabled="!promoCodeInput.trim() || promoValidating || isSubmitting"
              :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
              @click="validateCoupon"
            >
              <span v-if="promoValidating" class="checkout-modal__promo-spinner"></span>
              <span v-else>Применить</span>
            </button>
          </div>
          <p v-if="promoError" class="checkout-modal__error">{{ promoError }}</p>
        </div>

        <!-- Contact Information -->
        <div class="checkout-modal__section">
          <h3 class="checkout-modal__section-title" :style="{ color: telegramTheme.text_color }">
            Контактные данные
          </h3>

          <!-- Name -->
          <div class="checkout-modal__field">
            <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">
              Имя <span class="checkout-modal__required">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              class="checkout-modal__input"
              :class="{ 'checkout-modal__input--error': errors.name }"
              :style="{
                backgroundColor: telegramTheme.section_bg_color,
                color: telegramTheme.text_color,
                borderColor: errors.name ? '#f87171' : telegramTheme.section_separator_color
              }"
              :disabled="isSubmitting"
              placeholder="Введите ваше имя"
            >
            <p v-if="errors.name" class="checkout-modal__error">{{ errors.name }}</p>
          </div>

          <!-- Phone -->
          <div class="checkout-modal__field">
            <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">
              Телефон <span class="checkout-modal__required">*</span>
            </label>
            <input
              :value="formData.phone"
              @input="onPhoneInput"
              @focus="onPhoneFocus"
              @blur="onPhoneBlur"
              type="tel"
              inputmode="tel"
              required
              maxlength="17"
              class="checkout-modal__input"
              :class="{ 'checkout-modal__input--error': errors.phone }"
              :style="{
                backgroundColor: telegramTheme.section_bg_color,
                color: telegramTheme.text_color,
                borderColor: errors.phone ? '#f87171' : telegramTheme.section_separator_color
              }"
              :disabled="isSubmitting"
              placeholder="+998 XX XXX XX XX"
            >
            <p v-if="errors.phone" class="checkout-modal__error">{{ errors.phone }}</p>
          </div>
        </div>

        <!-- Custom Checkout Fields (direct order mode) -->
        <div v-if="hasCustomFields && checkoutFormFields" class="checkout-modal__section">
          <div
            v-for="field in checkoutFormFields"
            v-show="!fieldConditions.hiddenIds.has(field.id)"
            :key="field.id"
            class="checkout-modal__field"
          >
            <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">
              {{ field.label }}<span v-if="field.required" class="checkout-modal__required"> *</span>
            </label>

            <textarea
              v-if="field.type === 'textarea'"
              v-model="customFormData[field.id]"
              class="checkout-modal__textarea"
              :class="{ 'checkout-modal__input--error': customFieldErrors[field.id] }"
              :placeholder="field.placeholder || field.label"
              :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: customFieldErrors[field.id] ? '#f87171' : telegramTheme.section_separator_color }"
              :disabled="isSubmitting || fieldConditions.disabledIds.has(field.id)"
              rows="2"
            />

            <select
              v-else-if="field.type === 'select'"
              v-model="customFormData[field.id]"
              class="checkout-modal__input"
              :class="{ 'checkout-modal__input--error': customFieldErrors[field.id] }"
              :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: customFieldErrors[field.id] ? '#f87171' : telegramTheme.section_separator_color }"
              :disabled="isSubmitting || fieldConditions.disabledIds.has(field.id)"
            >
              <option value="" disabled>Выберите вариант</option>
              <option v-for="opt in (field.options || [])" :key="opt" :value="opt">{{ opt }}</option>
            </select>

            <input
              v-else
              v-model="customFormData[field.id]"
              :type="htmlInputType(field.type)"
              class="checkout-modal__input"
              :class="{ 'checkout-modal__input--error': customFieldErrors[field.id] }"
              :placeholder="field.placeholder || field.label"
              :style="{ backgroundColor: telegramTheme.section_bg_color, color: telegramTheme.text_color, borderColor: customFieldErrors[field.id] ? '#f87171' : telegramTheme.section_separator_color }"
              :disabled="isSubmitting || fieldConditions.disabledIds.has(field.id)"
            />

            <p v-if="customFieldErrors[field.id]" class="checkout-modal__error">{{ customFieldErrors[field.id] }}</p>
          </div>
        </div>

        <!-- Comments -->
        <div class="checkout-modal__field">
          <label class="checkout-modal__label" :style="{ color: telegramTheme.subtitle_text_color }">
            Комментарий
          </label>
          <textarea
            v-model="formData.comment"
            rows="2"
            class="checkout-modal__textarea"
            :style="{
              backgroundColor: telegramTheme.section_bg_color,
              color: telegramTheme.text_color,
              borderColor: telegramTheme.section_separator_color
            }"
            :disabled="isSubmitting"
            placeholder="Пожелания по заказу (необязательно)"
          ></textarea>
        </div>

        <!-- Payment Method -->
        <div v-if="showPaymentBlock" class="checkout-modal__section">
          <h3 class="checkout-modal__section-title" :style="{ color: telegramTheme.text_color }">
            Способ оплаты
          </h3>
          <div class="checkout-modal__pay-group" :style="{ borderColor: telegramTheme.section_separator_color }">
            <div
              v-for="m in paymentOptions"
              :key="m.method"
              class="checkout-modal__pay-row"
              :class="{ 'checkout-modal__pay-row--active': selectedPaymentMethod === m.method }"
              :style="{ borderColor: telegramTheme.section_separator_color }"
              @click="selectedPaymentMethod = m.method"
            >
              <div class="checkout-modal__pay-logo">
                <img :src="paymentLogos[m.method]" :alt="m.name" class="checkout-modal__pay-logo-img" />
              </div>
              <div class="checkout-modal__pay-info">
                <div class="checkout-modal__pay-name" :style="{ color: telegramTheme.text_color }">{{ m.name }}</div>
                <div class="checkout-modal__pay-desc" :style="{ color: telegramTheme.hint_color }">
                  {{ m.online ? 'Картой онлайн в Telegram' : 'При получении заказа' }}
                </div>
              </div>
              <span
                class="checkout-modal__pay-radio"
                :style="selectedPaymentMethod === m.method ? { borderColor: store?.primary_color || telegramTheme.button_color } : { borderColor: telegramTheme.section_separator_color }"
              >
                <span
                  v-if="selectedPaymentMethod === m.method"
                  class="checkout-modal__pay-radio-dot"
                  :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
                ></span>
              </span>
            </div>
          </div>
          <p class="checkout-modal__pay-note" :style="{ color: telegramTheme.hint_color }">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
              <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>{{ selectedIsOnline ? `Оплата защищена Telegram · через ${selectedMethodName}` : 'Оплата наличными при получении' }}</span>
          </p>
        </div>

        <!-- Order Summary -->
        <div class="checkout-modal__summary" :style="{ borderColor: telegramTheme.section_separator_color }">
          <h3 class="checkout-modal__section-title" :style="{ color: telegramTheme.text_color }">
            Ваш заказ
          </h3>

          <div class="checkout-modal__summary-content">
            <div class="checkout-modal__summary-row">
              <span :style="{ color: telegramTheme.subtitle_text_color }">
                Товары ({{ itemsCount }})
              </span>
              <span :style="{ color: telegramTheme.text_color }">
                {{ formatPrice(total) }} {{ storeCtx.currency }}<template v-if="priceUnit">/{{ priceUnit }}</template>
              </span>
            </div>
            <div v-if="localPromoDiscount > 0" class="checkout-modal__summary-row">
              <span :style="{ color: telegramTheme.subtitle_text_color }">
                Скидка по промокоду
              </span>
              <span style="color: #16a34a">
                −{{ formatPrice(localPromoDiscount) }} {{ storeCtx.currency }}
              </span>
            </div>
            <div class="checkout-modal__summary-total">
              <span :style="{ color: telegramTheme.text_color }">Итого</span>
              <span :style="{ color: telegramTheme.text_color }">{{ formatPrice(grandTotal) }} {{ storeCtx.currency }}<template v-if="priceUnit">/{{ priceUnit }}</template></span>
            </div>
          </div>
        </div>

        <div v-if="submitError" class="checkout-modal__submit-error">
          {{ submitError }}
        </div>
      </div>

      <!-- Footer -->
      <div class="checkout-modal__footer" :style="{ borderColor: telegramTheme.section_separator_color, backgroundColor: telegramTheme.bg_color }">
        <button
          @click="successOrderId ? handleSuccessClose() : handleSubmit()"
          :disabled="isSubmitting || (!successOrderId && !deliveryReady)"
          class="checkout-modal__submit-btn"
          :class="{ 'checkout-modal__submit-btn--disabled': isSubmitting || (!successOrderId && !deliveryReady) }"
          :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
        >
          <span v-if="isSubmitting" class="checkout-modal__submit-content">
            <svg class="checkout-modal__spinner" fill="none" viewBox="0 0 24 24">
              <circle class="checkout-modal__spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="checkout-modal__spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Отправка...
          </span>
          <span v-else>{{ submitLabel }}</span>
        </button>

        <p v-if="!successOrderId" class="checkout-modal__footer-text" :style="{ color: telegramTheme.subtitle_text_color }">
          После подтверждения заказ будет отправлен в {{ store?.name }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import type { Store, ServiceFormField, PaymentMethodOption, PaymentMethod } from '@/stores/store'
import { useStoreContext } from '@/stores/storeContext'
import { apiRequest } from '@/services/api'
import { computeServiceFieldConditions } from '@/utils/serviceFormConditions'
import paymeLogo from '@/assets/payme.png'
import clickLogo from '@/assets/click.png'
import cashLogo from '@/assets/cash_on_delivery.png'

const storeCtx = useStoreContext()

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  phone_number?: string
}

interface TelegramTheme {
  bg_color: string
  text_color: string
  hint_color: string
  subtitle_text_color: string
  section_bg_color: string
  section_separator_color: string
  secondary_bg_color: string
  button_color: string
}

interface CartItem {
  product: { id: number; is_preorder_active?: boolean }
  quantity: number
  selectedVariation?: any
}

interface AppliedPromo {
  id: number
  name: string
  discount_type: 'percent' | 'sum'
  discount_value: number
}

interface DeliveryZone { max_km: number; fee: number }
interface DeliverySchedule { days: number[]; from: string; to: string; interval_minutes: number; lead_time_minutes: number; max_per_slot: number | null }
interface DeliverySlot { key: string; label: string; available: boolean }

interface Props {
  isOpen: boolean
  store: Store | null
  telegramUser: TelegramUser | null
  telegramTheme: TelegramTheme
  itemsCount: number
  total: number
  priceUnit?: string | null
  asPage?: boolean
  checkoutFormFields?: ServiceFormField[] | null
  cartItems?: CartItem[]
  hasCoupons?: boolean
  appliedPromo?: AppliedPromo | null
  promoDiscount?: number
  storeId?: number
  telegramUserId?: number | null
  cartSubtotal?: number
  // Delivery
  deliveryEnabled?: boolean
  deliveryZones?: DeliveryZone[] | null
  deliveryOriginLat?: number | null
  deliveryOriginLng?: number | null
  deliveryFreeFrom?: number | null
  deliverySlotsEnabled?: boolean
  deliverySchedule?: DeliverySchedule | null
  // Payment
  paymentMethods?: PaymentMethodOption[]
  defaultPaymentMethod?: PaymentMethod | null
}

interface Emits {
  (e: 'close'): void
  (e: 'submit', data: CheckoutData, controls: SubmitControls): void
}

export interface CheckoutData {
  name: string
  phone: string
  comment: string
  customFormData?: Record<string, string>
  promoCode?: string
  promoId?: number | null
  promoDiscount?: number
  // Delivery
  latitude?: number | null
  longitude?: number | null
  address?: string
  house_number?: string
  apartment_number?: string
  entrance_number?: string
  doorphone_code?: string
  delivery_fee?: number
  delivery_slot?: string | null
  payment_method?: PaymentMethod
}

interface SubmitControls {
  onSuccess: (orderId: number | string) => void
  onError: (message: string) => void
  onFinally: () => void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const hasPreorderItems = computed(() =>
  (props.cartItems ?? []).some(i => i.product.is_preorder_active)
)

// ── Payment method ────────────────────────────────────────────────
const paymentLogos: Record<PaymentMethod, string> = {
  payme: paymeLogo,
  click: clickLogo,
  cash: cashLogo,
}
const paymentOptions = computed<PaymentMethodOption[]>(() => props.paymentMethods ?? [])
const showPaymentBlock = computed(() => paymentOptions.value.length > 0)
const selectedPaymentMethod = ref<PaymentMethod | null>(null)
const selectedOption = computed(() => paymentOptions.value.find(m => m.method === selectedPaymentMethod.value) ?? null)
const selectedIsOnline = computed(() => selectedOption.value?.online ?? false)
const selectedMethodName = computed(() => selectedOption.value?.name ?? '')

function initPaymentMethod() {
  const opts = paymentOptions.value
  if (!opts.length) { selectedPaymentMethod.value = null; return }
  const def = props.defaultPaymentMethod
  selectedPaymentMethod.value = (def && opts.some(o => o.method === def))
    ? def
    : opts[0]!.method
}

watch(paymentOptions, () => { if (!selectedPaymentMethod.value) initPaymentMethod() }, { immediate: true })

// ── Delivery state ────────────────────────────────────────────────
const deliveryAddress = reactive({
  address: '',
  house_number: '',
  apartment_number: '',
  entrance_number: '',
  doorphone_code: '',
})
const gpsLat = ref<number | null>(null)
const gpsLng = ref<number | null>(null)
const gpsLoading = ref(false)
const gpsError = ref('')
const deliveryFee = ref(0)
const distanceKm = ref<number | null>(null)

// Available delivery slots
const availableSlots = ref<DeliverySlot[]>([])
const slotsLoading = ref(false)
const selectedDate = ref('')
const selectedSlot = ref('')
const slotDates = computed(() => {
  if (!props.deliverySchedule) return []
  const days = props.deliverySchedule.days ?? [0,1,2,3,4,5,6]
  const result: { key: string; label: string }[] = []
  const today = new Date()
  for (let offset = 0; offset < 7 && result.length < 3; offset++) {
    const d = new Date(today)
    d.setDate(today.getDate() + offset)
    if (days.includes(d.getDay())) {
      const key = d.toISOString().slice(0, 10)
      const label = offset === 0 ? 'Сегодня' : offset === 1 ? 'Завтра'
        : d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })
      result.push({ key, label })
    }
  }
  return result
})

const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

const calcDeliveryFee = (lat: number, lng: number) => {
  const zones = props.deliveryZones
  const originLat = props.deliveryOriginLat
  const originLng = props.deliveryOriginLng
  if (!zones || !originLat || !originLng) { deliveryFee.value = 0; return }

  const dist = haversineKm(originLat, originLng, lat, lng)
  distanceKm.value = Math.round(dist * 10) / 10

  // Free delivery threshold
  if (props.deliveryFreeFrom && (props.cartSubtotal ?? 0) >= props.deliveryFreeFrom) {
    deliveryFee.value = 0
    return
  }

  const sorted = [...zones].sort((a, b) => a.max_km - b.max_km)
  for (const z of sorted) {
    if (dist <= z.max_km) { deliveryFee.value = z.fee; return }
  }
  deliveryFee.value = -1 // out of range
}

const requestGps = () => {
  gpsError.value = ''
  gpsLoading.value = true

  let settled = false
  let watchdog: ReturnType<typeof setTimeout> | null = null

  const cleanup = () => {
    settled = true
    if (watchdog) { clearTimeout(watchdog); watchdog = null }
  }

  const setPosition = (lat: number, lng: number) => {
    if (settled) return
    cleanup()
    gpsLat.value = lat
    gpsLng.value = lng
    gpsLoading.value = false
    calcDeliveryFee(lat, lng)
  }

  const handleError = () => {
    if (settled) return
    cleanup()
    gpsLoading.value = false
    gpsError.value = 'Геолокация недоступна. Включите доступ к местоположению.'
  }

  const browserGeo = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition(pos.coords.latitude, pos.coords.longitude),
        handleError,
        { timeout: 10000 },
      )
    } else {
      handleError()
    }
  }

  // Failsafe: the Telegram LocationManager callback may never fire (e.g. on a
  // second open within the same session, since the manager stays initialized).
  // Never leave the spinner hanging — fall back to the browser after a delay.
  watchdog = setTimeout(() => {
    if (!settled) browserGeo()
  }, 8000)

  // Telegram WebApp LocationManager (v8.0+)
  const lm: any = (window as any).Telegram?.WebApp?.LocationManager
  if (lm) {
    const proceed = () => {
      if (settled) return
      if (lm.isLocationAvailable) {
        lm.getLocation((loc: any) => {
          if (loc) setPosition(loc.latitude, loc.longitude)
          else browserGeo()
        })
      } else {
        browserGeo()
      }
    }
    // Re-initializing an already-inited manager won't re-fire the callback,
    // which previously left the request hanging — call getLocation directly.
    if (lm.isInited) proceed()
    else lm.init(proceed)
  } else {
    browserGeo()
  }
}

const loadSlots = async (date: string) => {
  if (!props.storeId || !date) return
  slotsLoading.value = true
  availableSlots.value = []
  try {
    const res = await apiRequest<{ success: boolean; data: DeliverySlot[] }>({
      url: `/public/stores/${props.storeId}/delivery-slots`,
      method: 'get',
      params: { date },
    })
    if (res?.success) availableSlots.value = res.data
  } catch { /* ignore */ }
  finally { slotsLoading.value = false }
}

watch(selectedDate, (d) => { selectedSlot.value = ''; if (d) loadSlots(d) })
watch(slotDates, (dates) => { if (dates.length && !selectedDate.value) selectedDate.value = dates[0]?.key ?? '' }, { immediate: true })

const deliveryReady = computed(() => {
  if (!props.deliveryEnabled) return true
  if (gpsLat.value === null) return false   // GPS required
  if (deliveryFee.value === -1) return false // out of range
  if (props.deliverySlotsEnabled && !selectedSlot.value) return false
  return true
})

const outOfZone = computed(() => deliveryFee.value === -1)

// ── Promo code state (coupon)
const promoCodeInput = ref('')
const promoValidating = ref(false)
const promoError = ref('')
const localAppliedPromo = ref<AppliedPromo | null>(null)
const localPromoDiscount = ref(0)

const appliedPromoDisplay = computed(() => props.appliedPromo ?? localAppliedPromo.value)
const promoDiscountDisplay = computed(() => (props.promoDiscount ?? 0) + localPromoDiscount.value)

// `total` prop already has the auto-applied promo removed; subtract the coupon
// entered here in the modal so the grand total reflects it.
const grandTotal = computed(() => Math.max(0, props.total - localPromoDiscount.value))

const validateCoupon = async () => {
  const code = promoCodeInput.value.trim().toUpperCase()
  if (!code) return
  promoValidating.value = true
  promoError.value = ''
  try {
    const res = await apiRequest<{ success: boolean; promotion: AppliedPromo; discount_amount: number; message?: string }>({
      url: `/public/stores/${props.storeId}/promotions/validate`,
      method: 'post',
      data: {
        code,
        subtotal: props.cartSubtotal ?? props.total,
        telegram_user_id: props.telegramUserId ?? null,
        items: (props.cartItems ?? []).map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      },
    })
    if (res?.success) {
      localAppliedPromo.value = res.promotion
      localPromoDiscount.value = res.discount_amount
    }
  } catch (err: any) {
    promoError.value = err.response?.data?.message || 'Промокод недействителен'
    localAppliedPromo.value = null
    localPromoDiscount.value = 0
  } finally {
    promoValidating.value = false
  }
}

const clearCoupon = () => {
  promoCodeInput.value = ''
  promoError.value = ''
  localAppliedPromo.value = null
  localPromoDiscount.value = 0
}

const formData = reactive<CheckoutData>({
  name: '',
  phone: '',
  comment: ''
})

const customFormData = reactive<Record<string, string>>({})

const errors = reactive({
  name: '',
  phone: ''
})

const hasCustomFields = computed(() => (props.checkoutFormFields?.length ?? 0) > 0)

const customFieldErrors = reactive<Record<string, string>>({})

// Условная логика полей формы (место тренировки → сплит/формат)
const fieldConditions = computed(() =>
  computeServiceFieldConditions(props.checkoutFormFields, customFormData)
)

// Очищаем значения заблокированных/скрытых полей, чтобы они не уходили в заказ
watch(fieldConditions, (cond) => {
  for (const id of cond.disabledIds) customFormData[id] = ''
  for (const id of cond.hiddenIds) customFormData[id] = ''
})

const isSubmitting = ref(false)
const submitError = ref('')
const successOrderId = ref<number | string | null>(null)

const submitLabel = computed(() => {
  if (successOrderId.value) return 'В магазин'
  if (submitError.value) return 'Повторить'
  return selectedIsOnline.value ? 'Оплатить' : 'Подтвердить заказ'
})

// Prefill name + phone from the saved user profile (takes priority over Telegram data).
const PROFILE_KEY = 'tgstore_user_profile'
function loadProfileDefaults() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return
    const profile = JSON.parse(raw) as { name?: string; phone?: string }
    if (profile.name && !formData.name) formData.name = profile.name
    if (profile.phone && !formData.phone) formData.phone = formatUzPhone(profile.phone)
  } catch { /* ignore */ }
}
loadProfileDefaults()

watch(() => props.telegramUser, (user) => {
  if (user && !formData.name) {
    formData.name = user.first_name + (user.last_name ? ` ${user.last_name}` : '')
  }
  if (user?.phone_number && !formData.phone) {
    formData.phone = formatUzPhone(user.phone_number)
  }
}, { immediate: true })

// Re-apply profile defaults each time the modal opens (covers profile edits between sessions).
watch(() => props.isOpen, (open) => {
  if (open) loadProfileDefaults()
})

watch(() => props.isOpen, (opened) => {
  if (opened) {
    submitError.value = ''
    successOrderId.value = null
    initPaymentMethod()
    Object.keys(customFormData).forEach(key => delete customFormData[key])
    Object.keys(customFieldErrors).forEach(key => delete customFieldErrors[key])
  }
})

const handleMainButtonClick = () => {
  if (isSubmitting.value) return
  if (successOrderId.value) {
    handleSuccessClose()
    return
  }
  handleSubmit()
}

const hideMainButton = () => {
  const webApp: any = (window as any).Telegram?.WebApp
  const mainButton = webApp?.MainButton
  if (!mainButton) return
  mainButton.offClick(handleMainButtonClick)
  mainButton.hideProgress()
  mainButton.hide()
  mainButton.enable()
}

const updateMainButton = () => {
  const webApp: any = (window as any).Telegram?.WebApp
  const mainButton = webApp?.MainButton
  if (!mainButton) return

  if (!props.isOpen) {
    hideMainButton()
    return
  }

  const buttonText = submitLabel.value
  mainButton.setParams({
    text: buttonText,
    color: props.store?.primary_color || props.telegramTheme.button_color,
    text_color: '#FFFFFF',
    is_visible: true
  })

  mainButton.offClick(handleMainButtonClick)
  mainButton.onClick(handleMainButtonClick)

  if (isSubmitting.value) {
    mainButton.disable()
    mainButton.showProgress(true)
  } else {
    mainButton.hideProgress()
    mainButton.enable()
  }

  mainButton.show()
}

watch(
  [() => props.isOpen, isSubmitting, successOrderId, selectedPaymentMethod, () => props.store?.primary_color, () => props.telegramTheme.button_color],
  () => { if (!props.asPage) updateMainButton() },
  { immediate: true }
)

function validate(): boolean {
  let isValid = true
  errors.name = ''
  errors.phone = ''

  if (!formData.name.trim()) {
    errors.name = 'Введите ваше имя'
    isValid = false
  }

  if (!formData.phone.trim()) {
    errors.phone = 'Введите номер телефона'
    isValid = false
  } else if (!isValidPhone(formData.phone)) {
    errors.phone = 'Некорректный номер телефона'
    isValid = false
  }

  if (hasCustomFields.value && props.checkoutFormFields) {
    const { disabledIds, hiddenIds } = fieldConditions.value
    for (const field of props.checkoutFormFields) {
      if (disabledIds.has(field.id) || hiddenIds.has(field.id)) {
        customFieldErrors[field.id] = ''
        continue
      }
      const err = validateField(field, customFormData[field.id])
      customFieldErrors[field.id] = err
      if (err) isValid = false
    }
  }

  return isValid
}

function validateField(field: ServiceFormField, value: string | undefined): string {
  const val = (value ?? '').trim()
  if (field.required && !val) return 'Обязательное поле'
  if (val && field.validation) {
    const { min, max, pattern } = field.validation
    if (field.type === 'number') {
      const num = Number(val)
      if (min !== undefined && num < min) return `Минимальное значение: ${min}`
      if (max !== undefined && num > max) return `Максимальное значение: ${max}`
    } else if (!['select', 'date', 'time'].includes(field.type)) {
      if (min !== undefined && val.length < min) return `Минимум ${min} символов`
      if (max !== undefined && val.length > max) return `Максимум ${max} символов`
    }
    if (pattern) {
      try {
        if (!new RegExp(pattern).test(val)) return 'Неверный формат'
      } catch { /* invalid regex — skip */ }
    }
  }
  return ''
}

// Formats any input into the Uzbek mask: +998 XX XXX XX XX
function formatUzPhone(value: string): string {
  let digits = (value || '').replace(/\D/g, '')
  // Strip the country code if the user typed it (or a leading 8/0)
  if (digits.startsWith('998')) digits = digits.slice(3)
  // 9 national digits: operator code (2) + number (7)
  digits = digits.slice(0, 9)

  let result = '+998'
  if (digits.length > 0) result += ' ' + digits.slice(0, 2)
  if (digits.length > 2) result += ' ' + digits.slice(2, 5)
  if (digits.length > 5) result += ' ' + digits.slice(5, 7)
  if (digits.length > 7) result += ' ' + digits.slice(7, 9)
  return result
}

function onPhoneInput(e: Event) {
  formData.phone = formatUzPhone((e.target as HTMLInputElement).value)
}

function onPhoneFocus() {
  if (!formData.phone) formData.phone = '+998 '
}

function onPhoneBlur() {
  // Clear the bare prefix so the required-field check still triggers
  if (formData.phone.replace(/\D/g, '') === '998') formData.phone = ''
}

function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, '')
}

function isValidPhone(value: string): boolean {
  const digitsOnly = value.replace(/\D/g, '')
  return digitsOnly.length === 12 && digitsOnly.startsWith('998')
}

async function handleSubmit() {
  if (!validate()) {
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.notificationOccurred?.('error')
    return
  }

  isSubmitting.value = true
  submitError.value = ''

  try {
    await new Promise<void>((resolve) => {
      let customPayload: Record<string, string> | undefined
      if (hasCustomFields.value) {
        const { disabledIds, hiddenIds } = fieldConditions.value
        customPayload = {}
        for (const [id, value] of Object.entries(customFormData)) {
          if (disabledIds.has(id) || hiddenIds.has(id)) continue
          customPayload[id] = value
        }
      }
      emit('submit', {
        ...formData,
        name: formData.name.trim(),
        phone: normalizePhone(formData.phone),
        comment: formData.comment.trim(),
        customFormData: customPayload,
        promoCode: localAppliedPromo.value ? promoCodeInput.value.trim().toUpperCase() : undefined,
        promoId: appliedPromoDisplay.value?.id ?? null,
        promoDiscount: promoDiscountDisplay.value || undefined,
        latitude: gpsLat.value,
        longitude: gpsLng.value,
        address: deliveryAddress.address || undefined,
        house_number: deliveryAddress.house_number || undefined,
        apartment_number: deliveryAddress.apartment_number || undefined,
        entrance_number: deliveryAddress.entrance_number || undefined,
        doorphone_code: deliveryAddress.doorphone_code || undefined,
        delivery_fee: props.deliveryEnabled ? deliveryFee.value : undefined,
        delivery_slot: (props.deliveryEnabled && props.deliverySlotsEnabled) ? selectedSlot.value || null : null,
        payment_method: selectedPaymentMethod.value ?? undefined
      }, {
        onSuccess: (orderId) => {
          successOrderId.value = orderId
          submitError.value = ''
          const webApp: any = (window as any).Telegram?.WebApp
          webApp?.HapticFeedback?.notificationOccurred?.('success')
        },
        onError: (message) => {
          submitError.value = message || 'Не удалось оформить заказ. Попробуйте еще раз.'
          const webApp: any = (window as any).Telegram?.WebApp
          webApp?.HapticFeedback?.notificationOccurred?.('error')
        },
        onFinally: () => resolve()
      })
    })
  } catch (error) {
    console.error('Checkout error:', error)
    const webApp: any = (window as any).Telegram?.WebApp
    webApp?.HapticFeedback?.notificationOccurred?.('error')
  } finally {
    isSubmitting.value = false
  }
}

function handleSuccessClose() {
  formData.name = ''
  formData.phone = ''
  formData.comment = ''
  Object.keys(customFormData).forEach(key => delete customFormData[key])
  emit('close')
}

function handleClose() {
  if (isSubmitting.value) return
  emit('close')
}

function handleBackdropClick() {
  if (isSubmitting.value) return
  emit('close')
}

onUnmounted(() => {
  hideMainButton()
})

function dismissKeyboard(e: MouseEvent) {
  const target = e.target as HTMLElement
  const tag = target.tagName.toUpperCase()
  if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    ;(document.activeElement as HTMLElement)?.blur()
  }
}

function htmlInputType(type: string): string {
  const map: Record<string, string> = {
    text: 'text', number: 'number', email: 'email', phone: 'tel', date: 'date', time: 'time'
  }
  return map[type] ?? 'text'
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}
</script>

<style scoped>
.checkout-modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
}

.checkout-modal--page {
  position: relative;
  inset: auto;
  z-index: auto;
  display: block;
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
}

.checkout-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  transition: opacity 0.3s;
}

.checkout-modal__container {
  position: relative;
  width: 100%;
  max-height: 90vh;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(0);
  transition: transform 0.3s;
}

.checkout-modal--page .checkout-modal__container {
  max-height: none;
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  border-radius: 0;
  box-shadow: none;
  display: flex;
  flex-direction: column;
}

.checkout-modal__handle-wrapper {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.checkout-modal__handle {
  width: 48px;
  height: 4px;
  border-radius: 2px;
}

.checkout-modal__header {
  padding: 0 16px 16px;
  border-bottom: 1px solid;
}

.checkout-modal--page .checkout-modal__header {
  padding: 16px 16px 16px;
}

.checkout-modal__header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.checkout-modal__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
}

.checkout-modal__subtitle {
  font-size: 14px;
  line-height: 1.4;
  margin: 4px 0 0;
}

.checkout-modal__close-btn {
  padding: 8px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.checkout-modal__close-btn:hover {
  opacity: 0.8;
}

.checkout-modal__close-btn:active {
  transform: scale(0.95);
}

.checkout-modal__close-icon {
  width: 20px;
  height: 20px;
  display: block;
}

.checkout-modal__content {
  flex: 1;
  overflow-y: auto;
  max-height: 60vh;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.checkout-modal--page .checkout-modal__content {
  max-height: none;
  overflow-y: visible;
  padding-bottom: 100px;
}

.checkout-modal__content--success {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.checkout-modal__success-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
}

.checkout-modal__success-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.checkout-modal__success-text {
  margin: 8px 0 0;
  font-size: 14px;
}

.checkout-modal__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkout-modal__section-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.checkout-modal__delivery-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkout-modal__gps-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.checkout-modal__gps-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: opacity 0.15s;
  justify-content: center;
}

.checkout-modal__gps-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.checkout-modal__gps-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.checkout-modal__gps-hint {
  font-size: 12px;
  text-align: center;
  margin: 0;
}

.checkout-modal__delivery-error {
  font-size: 12px;
  color: #dc2626;
  margin: 0;
}

.checkout-modal__gps-acquired {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 10px;
}

.checkout-modal__gps-ok {
  font-size: 13px;
  font-weight: 600;
  color: #15803d;
}

.checkout-modal__gps-reset {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #64748b;
  font-family: inherit;
  text-decoration: underline;
}

.checkout-modal__zone-error {
  padding: 10px 12px;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  border-radius: 10px;
  font-size: 13px;
  color: #dc2626;
}

.checkout-modal__delivery-fee-hint {
  font-size: 13px;
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: 8px;
}

.checkout-modal__address-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}

.checkout-modal__slots-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkout-modal__slots-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.checkout-modal__date-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.checkout-modal__date-tab {
  padding: 7px 14px;
  border-radius: 20px;
  border: none;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
}

.checkout-modal__date-tab--active { font-weight: 700; }

.checkout-modal__slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 8px;
}

.checkout-modal__slot-btn {
  padding: 10px 8px;
  border: 1.5px solid;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  text-align: center;
  transition: all 0.15s;
}

.checkout-modal__slot-btn--active { font-weight: 700; }
.checkout-modal__slot-btn--disabled { opacity: 0.4; cursor: not-allowed; text-decoration: line-through; }

.checkout-modal__slots-loading,
.checkout-modal__slots-empty {
  font-size: 13px;
  padding: 8px 0;
}

.checkout-modal__slot-required {
  font-size: 12px;
  margin: 0;
}

.checkout-modal__promo-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.checkout-modal__promo-input-row {
  display: flex;
  gap: 8px;
}

.checkout-modal__promo-input {
  flex: 1;
  letter-spacing: 0.05em;
}

.checkout-modal__promo-apply {
  padding: 0 14px;
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  min-width: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.15s;
}

.checkout-modal__promo-apply:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.checkout-modal__promo-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.checkout-modal__promo-applied {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #15803d;
}

.checkout-modal__promo-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: #15803d;
  font-size: 14px;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: inherit;
}

@keyframes spin { to { transform: rotate(360deg); } }

.checkout-modal__preorder-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 10px;
  font-size: 13px;
  color: #0369a1;
  margin-bottom: 4px;
}

.checkout-modal__preorder-notice-icon {
  flex-shrink: 0;
  font-size: 16px;
}

.checkout-modal__field {
  display: flex;
  flex-direction: column;
}

.checkout-modal__label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 4px;
}

.checkout-modal__required {
  color: #ef4444;
}

.checkout-modal__input,
.checkout-modal__textarea {
  width: 100%;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid;
  font-size: 16px;
  font-family: inherit;
  outline: none;
  transition: all 0.2s;
}

.checkout-modal__input:focus,
.checkout-modal__textarea:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkout-modal__input--error {
  border-color: #f87171 !important;
}

.checkout-modal__input--error:focus {
  box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.1) !important;
}

.checkout-modal__textarea {
  resize: none;
}

.checkout-modal__error {
  font-size: 12px;
  color: #ef4444;
  margin: 4px 0 0;
}

.checkout-modal__summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid;
}

.checkout-modal__summary-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.checkout-modal__summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}

.checkout-modal__summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 700;
  padding-top: 8px;
}

.checkout-modal__submit-error {
  margin-top: 4px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(248, 113, 113, 0.1);
  color: #b91c1c;
  font-size: 13px;
}

/* Payment method */
.checkout-modal__pay-group {
  border: 1px solid;
  border-radius: 12px;
  overflow: hidden;
}

.checkout-modal__pay-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
  border-bottom: 1px solid;
  transition: background 0.15s;
}

.checkout-modal__pay-row:last-child {
  border-bottom: none !important;
}

.checkout-modal__pay-row:active {
  opacity: 0.85;
}

.checkout-modal__pay-logo {
  width: 60px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.checkout-modal__pay-logo-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
}

.checkout-modal__pay-info {
  flex: 1;
  min-width: 0;
}

.checkout-modal__pay-name {
  font-size: 14.5px;
  font-weight: 600;
}

.checkout-modal__pay-desc {
  font-size: 11.5px;
  margin-top: 1px;
}

.checkout-modal__pay-radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.15s;
}

.checkout-modal__pay-radio-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.checkout-modal__pay-note {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  margin: 0;
  padding-top: 2px;
}

.checkout-modal__pay-note svg {
  flex-shrink: 0;
}

.checkout-modal__footer {
  border-top: 1px solid;
  padding: 16px;
}

.checkout-modal--page .checkout-modal__footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: inherit;
  z-index: 10;
}

.checkout-modal__submit-btn {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  font-weight: 500;
  font-size: 16px;
  color: white;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
}

.checkout-modal__submit-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.checkout-modal__submit-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.checkout-modal__submit-btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.checkout-modal__submit-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.checkout-modal__spinner {
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
}

.checkout-modal__spinner-circle {
  opacity: 0.25;
}

.checkout-modal__spinner-path {
  opacity: 0.75;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.checkout-modal__footer-text {
  font-size: 12px;
  text-align: center;
  margin: 8px 0 0;
}

.checkout-modal__content::-webkit-scrollbar {
  width: 4px;
}

.checkout-modal__content::-webkit-scrollbar-track {
  background: transparent;
}

.checkout-modal__content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}
</style>
