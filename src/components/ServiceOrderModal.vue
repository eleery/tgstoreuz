<template>
  <div class="som">
    <div class="som__backdrop" @click="emit('close')"></div>

    <div class="som__container" :style="{ backgroundColor: telegramTheme.bg_color }" @click="dismissKeyboard">
      <!-- Handle -->
      <div class="som__handle-wrapper">
        <div class="som__handle" :style="{ backgroundColor: telegramTheme.section_separator_color }"></div>
      </div>

      <!-- Header -->
      <div class="som__header" :style="{ borderColor: telegramTheme.section_separator_color }">
        <button @click="emit('close')" class="som__back-btn" :style="{ backgroundColor: telegramTheme.secondary_bg_color }">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" :style="{ color: telegramTheme.text_color }">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <span class="som__header-title" :style="{ color: telegramTheme.text_color }">
          {{ product.service_button_label || 'Записаться' }}
        </span>
      </div>

      <!-- Success screen -->
      <div v-if="submitted" class="som__success" :style="{ color: telegramTheme.text_color }">
        <div class="som__success-icon">
          <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h3 class="som__success-title">Заявка принята!</h3>
        <p class="som__success-subtitle" :style="{ color: telegramTheme.hint_color }">
          Заказ #{{ orderId }} — мы свяжемся с вами в ближайшее время.
        </p>
        <button
          @click="emit('submitted')"
          class="som__submit-btn"
          :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
        >
          Закрыть
        </button>
      </div>

      <!-- Form -->
      <div v-else class="som__content">
        <!-- Product summary -->
        <div class="som__product-card" :style="{ backgroundColor: telegramTheme.section_bg_color }">
          <div class="som__product-name" :style="{ color: telegramTheme.text_color }">
            {{ product.name }}
          </div>
          <div v-if="selectedVariation" class="som__product-variation" :style="{ color: telegramTheme.hint_color }">
            {{ selectedVariationText }}
          </div>
          <div v-if="displayPrice > 0" class="som__product-price">
            {{ formatPrice(displayPrice) }} {{ storeCtx.currency }}
          </div>
        </div>

        <!-- Dynamic service fields -->
        <div v-if="product.service_form_fields && product.service_form_fields.length > 0" class="som__section">
          <div
            v-for="field in product.service_form_fields"
            v-show="!fieldConditions.hiddenIds.has(field.id)"
            :key="field.id"
            class="som__field-group"
          >
            <label class="som__label" :style="{ color: telegramTheme.text_color }">
              {{ field.label }}<span v-if="field.required" class="som__required"> *</span>
            </label>

            <textarea
              v-if="field.type === 'textarea'"
              v-model="serviceData[field.id]"
              class="som__input som__textarea"
              :class="{ 'som__input--error': fieldErrors[field.id] }"
              :placeholder="field.placeholder || field.label"
              :style="inputStyle"
              :disabled="fieldConditions.disabledIds.has(field.id)"
              rows="3"
            />

            <select
              v-else-if="field.type === 'select'"
              v-model="serviceData[field.id]"
              class="som__input som__select"
              :class="{ 'som__input--error': fieldErrors[field.id] }"
              :style="inputStyle"
              :disabled="fieldConditions.disabledIds.has(field.id)"
            >
              <option value="" disabled>Выберите вариант</option>
              <option v-for="opt in (field.options || [])" :key="opt" :value="opt">{{ opt }}</option>
            </select>

            <input
              v-else
              v-model="serviceData[field.id]"
              :type="htmlInputType(field.type)"
              class="som__input"
              :class="{ 'som__input--error': fieldErrors[field.id] }"
              :placeholder="field.placeholder || field.label"
              :style="inputStyle"
              :disabled="fieldConditions.disabledIds.has(field.id)"
            />

            <p v-if="fieldErrors[field.id]" class="som__field-error">{{ fieldErrors[field.id] }}</p>
          </div>
        </div>

        <!-- Customer info -->
        <div class="som__section">
          <p class="som__section-title" :style="{ color: telegramTheme.text_color }">Контактные данные</p>

          <div class="som__field-group">
            <label class="som__label" :style="{ color: telegramTheme.text_color }">
              Ваше имя <span class="som__required">*</span>
            </label>
            <input
              v-model="customerName"
              type="text"
              class="som__input"
              :class="{ 'som__input--error': nameError }"
              placeholder="Введите имя"
              :style="inputStyle"
            />
            <p v-if="nameError" class="som__field-error">{{ nameError }}</p>
          </div>

          <div class="som__field-group">
            <label class="som__label" :style="{ color: telegramTheme.text_color }">
              Телефон <span class="som__required">*</span>
            </label>
            <input
              v-model="phone"
              type="tel"
              class="som__input"
              :class="{ 'som__input--error': phoneError }"
              placeholder="+998 90 123 45 67"
              :style="inputStyle"
            />
            <p v-if="phoneError" class="som__field-error">{{ phoneError }}</p>
          </div>

          <div class="som__field-group">
            <label class="som__label" :style="{ color: telegramTheme.text_color }">Комментарий</label>
            <textarea
              v-model="comment"
              class="som__input som__textarea"
              placeholder="Дополнительные пожелания..."
              :style="inputStyle"
              rows="2"
            />
          </div>
        </div>

        <!-- Error -->
        <div v-if="errorMsg" class="som__error">{{ errorMsg }}</div>

        <!-- Submit -->
        <div class="som__footer">
          <button
            @click="handleSubmit"
            :disabled="loading"
            class="som__submit-btn"
            :style="{ backgroundColor: store?.primary_color || telegramTheme.button_color }"
          >
            {{ loading ? 'Отправка...' : (product.service_button_label || 'Записаться') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue'
import type { Product, Store, ServiceFormField } from '@/stores/store'
import { API_BASE_URL } from '@/services/api'
import { useStoreContext } from '@/stores/storeContext'
import { computeServiceFieldConditions } from '@/utils/serviceFormConditions'

const storeCtx = useStoreContext()

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
}

interface TelegramTheme {
  bg_color: string
  text_color: string
  hint_color: string
  button_color: string
  button_text_color: string
  secondary_bg_color: string
  section_bg_color: string
  subtitle_text_color: string
  section_separator_color: string
  destructive_text_color: string
}

interface Props {
  product: Product
  store: Store | null
  telegramTheme: TelegramTheme
  telegramUser: TelegramUser | null
  selectedVariation: any | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submitted'): void
}>()

const customerName = ref('')
const phone = ref('')
const comment = ref('')
const serviceData = reactive<Record<string, string>>({})
const loading = ref(false)
const errorMsg = ref('')
const submitted = ref(false)
const orderId = ref<number | null>(null)

const nameError = ref('')
const phoneError = ref('')
const fieldErrors = reactive<Record<string, string>>({})

// Условная логика полей формы (место тренировки → сплит/формат)
const fieldConditions = computed(() =>
  computeServiceFieldConditions(props.product.service_form_fields, serviceData)
)

// Очищаем значения заблокированных/скрытых полей, чтобы они не уходили в заказ
watch(fieldConditions, (cond) => {
  for (const id of cond.disabledIds) serviceData[id] = ''
  for (const id of cond.hiddenIds) serviceData[id] = ''
})

// Pre-fill name from Telegram user
onMounted(() => {
  if (props.telegramUser) {
    const parts = [props.telegramUser.first_name, props.telegramUser.last_name].filter(Boolean)
    customerName.value = parts.join(' ')
  }
})

const displayPrice = computed(() => {
  if (props.selectedVariation) {
    return Number(props.selectedVariation.sale_price ?? props.selectedVariation.price ?? props.product.effective_price)
  }
  return Number(props.product.effective_price)
})

const selectedVariationText = computed(() => {
  if (!props.selectedVariation) return ''
  const v = props.selectedVariation as any
  if (v.attributes && typeof v.attributes === 'object') {
    return Object.entries(v.attributes as Record<string, string>).map(([k, val]) => `${k}: ${val}`).join(', ')
  }
  if (v.key && typeof v.key === 'string' && v.key.includes(':')) {
    return v.key.split('|').map((p: string) => p.replace(':', ': ')).join(', ')
  }
  return v.display_name || ''
})

const inputStyle = computed(() => ({
  color: props.telegramTheme.text_color,
  backgroundColor: props.telegramTheme.secondary_bg_color,
  borderColor: props.telegramTheme.section_separator_color
}))

const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price)

const htmlInputType = (type: string): string => {
  const map: Record<string, string> = {
    text: 'text',
    number: 'number',
    email: 'email',
    phone: 'tel',
    date: 'date',
    time: 'time'
  }
  return map[type] ?? 'text'
}

function dismissKeyboard(e: MouseEvent) {
  const target = e.target as HTMLElement
  const tag = target.tagName.toUpperCase()
  if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    ;(document.activeElement as HTMLElement)?.blur()
  }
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

const handleSubmit = async () => {
  errorMsg.value = ''
  nameError.value = ''
  phoneError.value = ''
  Object.keys(fieldErrors).forEach(k => delete fieldErrors[k])

  let hasErrors = false

  if (!customerName.value.trim()) {
    nameError.value = 'Укажите ваше имя'
    hasErrors = true
  }
  if (!phone.value.trim()) {
    phoneError.value = 'Укажите номер телефона'
    hasErrors = true
  }

  if (props.product.service_form_fields) {
    const { disabledIds, hiddenIds } = fieldConditions.value
    for (const field of props.product.service_form_fields) {
      if (disabledIds.has(field.id) || hiddenIds.has(field.id)) continue
      const err = validateField(field, serviceData[field.id])
      if (err) {
        fieldErrors[field.id] = err
        hasErrors = true
      }
    }
  }

  if (hasErrors) return

  loading.value = true
  try {
    // Build service_form_data: map field IDs to {label, value}
    const formDataPayload: Record<string, string> = {}
    if (props.product.service_form_fields) {
      const { disabledIds, hiddenIds } = fieldConditions.value
      for (const field of props.product.service_form_fields) {
        if (disabledIds.has(field.id) || hiddenIds.has(field.id)) continue
        if (serviceData[field.id] !== undefined && serviceData[field.id] !== '') {
          formDataPayload[field.label] = serviceData[field.id]!
        }
      }
    }

    const body = {
      customer_name: customerName.value.trim(),
      phone: phone.value.trim(),
      comment: comment.value.trim() || null,
      items: [
        {
          product_id: props.product.id,
          variation_id: props.selectedVariation?.id ?? null,
          quantity: 1,
          service_form_data: Object.keys(formDataPayload).length > 0 ? formDataPayload : null
        }
      ]
    }

    const response = await fetch(`${API_BASE_URL}/stores/${props.product.store_id}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    const data = await response.json()
    if (data.success) {
      orderId.value = data.data?.id ?? null
      submitted.value = true
      const webApp: any = (window as any).Telegram?.WebApp
      webApp?.HapticFeedback?.notificationOccurred?.('success')
    } else {
      errorMsg.value = data.message || 'Ошибка при отправке заявки'
    }
  } catch {
    errorMsg.value = 'Ошибка сети. Попробуйте ещё раз.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.som {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: flex-end;
}

.som__backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.som__container {
  position: relative;
  width: 100%;
  max-height: 92vh;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
}

.som__handle-wrapper {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

.som__handle {
  width: 48px;
  height: 4px;
  border-radius: 2px;
}

.som__header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px 12px;
  border-bottom: 1px solid;
}

.som__back-btn {
  padding: 8px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.som__header-title {
  font-size: 17px;
  font-weight: 600;
}

.som__content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

/* Product card */
.som__product-card {
  padding: 14px;
  border-radius: 12px;
}

.som__product-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.som__product-variation {
  font-size: 13px;
  margin-bottom: 4px;
}

.som__product-price {
  font-size: 16px;
  font-weight: 700;
  color: #3b82f6;
}

/* Sections */
.som__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.som__section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.som__field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.som__label {
  font-size: 14px;
  font-weight: 500;
}

.som__required {
  color: #ef4444;
}

.som__input {
  padding: 10px 14px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.2s;
  width: 100%;
  box-sizing: border-box;
}

.som__input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.som__input--error {
  border-color: #f87171 !important;
}

.som__input--error:focus {
  box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.15) !important;
}

.som__field-error {
  font-size: 12px;
  color: #ef4444;
  margin: 4px 0 0;
}

.som__textarea {
  resize: vertical;
  font-family: inherit;
}

.som__select {
  appearance: none;
  cursor: pointer;
}

.som__error {
  padding: 10px 14px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
}

/* Footer */
.som__footer {
  padding-bottom: 8px;
}

.som__submit-btn {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 17px;
  color: white;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}

.som__submit-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.som__submit-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.som__submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Success screen */
.som__success {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  gap: 12px;
  text-align: center;
}

.som__success-icon {
  color: #22c55e;
  margin-bottom: 8px;
}

.som__success-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
}

.som__success-subtitle {
  font-size: 15px;
  margin: 0;
  line-height: 1.5;
}

.som__success .som__submit-btn {
  margin-top: 16px;
  max-width: 240px;
}
</style>
