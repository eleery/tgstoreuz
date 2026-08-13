<template>
  <div class="profile-page" :class="{ 'profile-page--kb': keyboardActive }" :style="{ backgroundColor: theme.bg_color }" @click="dismissKeyboard">

    <!-- Avatar Block -->
    <div class="profile-avatar-block" :style="{ backgroundColor: theme.secondary_bg_color }">
      <div class="profile-avatar-wrap">
        <div class="profile-avatar" :style="avatarBgStyle" @click="triggerAvatarPicker">
          <img v-if="avatarDataUrl" :src="avatarDataUrl" class="profile-avatar-img" alt="avatar" />
          <img v-else-if="tgUser?.photo_url" :src="tgUser.photo_url" class="profile-avatar-img" alt="avatar" />
          <span v-else class="profile-avatar-initials" :style="{ color: '#ffffff' }">{{ initials }}</span>
          <div class="profile-avatar-edit">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 20H21" stroke="white" stroke-width="2" stroke-linecap="round"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z" stroke="white" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
        <input ref="avatarInput" type="file" accept="image/*" hidden @change="handleAvatarChange" />
      </div>
      <div class="profile-tg-info">
        <p class="profile-tg-name" :style="{ color: theme.text_color }">
          {{ profile.name || tgUser?.first_name || 'Пользователь' }}
          <span v-if="tgUser?.last_name && !profile.name"> {{ tgUser.last_name }}</span>
        </p>
        <p v-if="tgUser?.username" class="profile-tg-username" :style="{ color: theme.hint_color }">@{{ tgUser.username }}</p>
      </div>
    </div>

    <!-- Stats Row -->
    <div class="profile-stats" :style="{ backgroundColor: theme.secondary_bg_color }">
      <div class="profile-stat">
        <span class="profile-stat-value" :style="{ color: primaryColor }">{{ orderCount }}</span>
        <span class="profile-stat-label" :style="{ color: theme.hint_color }">Заказов</span>
      </div>
      <div class="profile-stat-divider" :style="{ backgroundColor: theme.section_separator_color }"></div>
      <div class="profile-stat">
        <span class="profile-stat-value" :style="{ color: primaryColor }">{{ loyaltyPoints }}</span>
        <span class="profile-stat-label" :style="{ color: theme.hint_color }">Бонусов</span>
      </div>
    </div>

    <!-- Fields -->
    <div class="profile-fields">
      <div class="profile-section" :style="{ backgroundColor: theme.secondary_bg_color }">
        <p class="profile-section-title" :style="{ color: theme.hint_color }">ЛИЧНЫЕ ДАННЫЕ</p>

        <div class="profile-field" :style="{ borderBottomColor: theme.section_separator_color }">
          <label class="profile-field-label" :style="{ color: theme.hint_color }">Имя</label>
          <input
            v-model="profile.name"
            class="profile-field-input"
            :style="{ color: theme.text_color, backgroundColor: 'transparent' }"
            placeholder="Ваше имя"
            enterkeyhint="done"
            @keyup.enter="blurActiveField"
            @focus="onFieldFocus"
            @blur="onFieldBlur"
          />
        </div>

        <div class="profile-field" :style="{ borderBottomColor: theme.section_separator_color }">
          <label class="profile-field-label" :style="{ color: theme.hint_color }">Телефон</label>
          <input
            :value="profile.phone"
            class="profile-field-input"
            :style="{ color: theme.text_color, backgroundColor: 'transparent' }"
            placeholder="+998 XX XXX XX XX"
            type="tel"
            inputmode="tel"
            maxlength="17"
            enterkeyhint="done"
            @input="onPhoneInput"
            @keyup.enter="blurActiveField"
            @focus="onFieldFocus"
            @blur="onFieldBlur"
          />
        </div>

        <div class="profile-field">
          <label class="profile-field-label" :style="{ color: theme.hint_color }">Email</label>
          <input
            v-model="profile.email"
            class="profile-field-input"
            :style="{ color: emailError ? '#f04438' : theme.text_color, backgroundColor: 'transparent' }"
            placeholder="mail@example.com"
            type="email"
            inputmode="email"
            autocapitalize="off"
            autocomplete="email"
            enterkeyhint="done"
            @keyup.enter="blurActiveField"
            @focus="onFieldFocus"
            @input="onEmailInput"
            @blur="onFieldBlur"
          />
          <p v-if="emailError" class="profile-field-error">{{ emailError }}</p>
        </div>
      </div>

      <div class="profile-section" :style="{ backgroundColor: theme.secondary_bg_color }">
        <div class="profile-field">
          <label class="profile-field-label" :style="{ color: theme.hint_color }">День рождения</label>
          <input
            v-model="profile.birthday"
            class="profile-field-input"
            :style="{ color: theme.text_color, backgroundColor: 'transparent' }"
            placeholder="ДД.ММ.ГГГГ"
            enterkeyhint="done"
            @keyup.enter="blurActiveField"
            @focus="onFieldFocus"
            @blur="onFieldBlur"
          />
        </div>
      </div>
    </div>

    <!-- Save Button -->
    <div class="profile-actions">
      <button
        class="profile-save-btn"
        :style="{ backgroundColor: primaryColor }"
        @click="saveProfile"
      >
        Сохранить изменения
      </button>
    </div>

    <div v-if="saved" class="profile-saved-toast" :style="{ backgroundColor: theme.secondary_bg_color, color: theme.text_color }">
      ✓ Сохранено
    </div>

    <!-- Floating "Done" button anchored above the keyboard -->
    <button
      v-if="keyboardActive"
      class="profile-kb-done"
      :style="{ bottom: (keyboardOffset + 12) + 'px', backgroundColor: primaryColor }"
      @mousedown.prevent
      @click="blurActiveField"
    >
      Готово
    </button>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useStoreContext } from '@/stores/storeContext'

const route = useRoute()
const storeContext = useStoreContext()
const storeSlug = computed(() => String(route.params.storeSlug || ''))

const theme = computed(() => ({
  bg_color: storeContext.bgColor || '#F6F7F9',
  text_color: storeContext.textColor || '#000000',
  hint_color: storeContext.hintColor || '#999999',
  secondary_bg_color: storeContext.secondaryBgColor || '#F1F1F1',
  section_separator_color: storeContext.separatorColor || '#E1E1E1',
}))

const primaryColor = computed(() => storeContext.theme?.primaryColor || '#3b82f6')
const tgUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user

const PROFILE_KEY = 'tgstore_user_profile'
const AVATAR_KEY = 'tgstore_user_avatar'

interface UserProfile {
  name: string
  phone: string
  email: string
  birthday: string
}

const profile = ref<UserProfile>({
  name: '',
  phone: '',
  email: '',
  birthday: '',
})

const avatarDataUrl = ref<string | null>(null)
const avatarInput = ref<HTMLInputElement | null>(null)
const saved = ref(false)

const initials = computed(() => {
  const name = profile.value.name || tgUser?.first_name || 'U'
  return name.slice(0, 2).toUpperCase()
})

const avatarBgStyle = computed(() => {
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6']
  const seed = (tgUser?.id || 1) % colors.length
  return { backgroundColor: colors[seed] }
})

const orderCount = computed(() => {
  try {
    const orders = JSON.parse(localStorage.getItem(`orders:${storeSlug.value}`) || '[]')
    return Array.isArray(orders) ? orders.length : 0
  } catch { return 0 }
})

const loyaltyPoints = computed(() => orderCount.value * 10)

const loadProfile = () => {
  try {
    const saved = localStorage.getItem(PROFILE_KEY)
    if (saved) {
      Object.assign(profile.value, JSON.parse(saved))
    }
    // Normalize a previously-saved phone into the Uzbek mask format.
    if (profile.value.phone) profile.value.phone = formatUzPhone(profile.value.phone)
    avatarDataUrl.value = localStorage.getItem(AVATAR_KEY)
  } catch { /* ignore */ }
}

// Formats any input into the Uzbek mask: +998 XX XXX XX XX
function formatUzPhone(value: string): string {
  let digits = (value || '').replace(/\D/g, '')
  if (digits.startsWith('998')) digits = digits.slice(3)
  digits = digits.slice(0, 9)

  let result = '+998'
  if (digits.length > 0) result += ' ' + digits.slice(0, 2)
  if (digits.length > 2) result += ' ' + digits.slice(2, 5)
  if (digits.length > 5) result += ' ' + digits.slice(5, 7)
  if (digits.length > 7) result += ' ' + digits.slice(7, 9)
  return result
}

function onPhoneInput(e: Event) {
  profile.value.phone = formatUzPhone((e.target as HTMLInputElement).value)
}

const emailError = ref('')

const validateEmail = (): boolean => {
  const value = profile.value.email.trim()
  if (!value) {
    emailError.value = ''
    return true
  }
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  emailError.value = ok ? '' : 'Некорректный email'
  return ok
}

// Clear the error as soon as the value becomes valid again while typing.
const onEmailInput = () => {
  if (emailError.value) validateEmail()
}

const saveProfile = () => {
  const tg = (window as any).Telegram?.WebApp
  if (!validateEmail()) {
    tg?.HapticFeedback?.notificationOccurred('error')
    return
  }
  // Drop a bare "+998" prefix that has no actual number entered.
  if (profile.value.phone.replace(/\D/g, '') === '998') profile.value.phone = ''
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile.value))
  saved.value = true
  setTimeout(() => { saved.value = false }, 2000)
  tg?.HapticFeedback?.notificationOccurred('success')
}

// Keyboard handling: the mobile keyboard overlays the page without resizing it,
// so the focused field can end up hidden behind it. Add bottom room and scroll
// the field into view once the keyboard has finished animating in.
const keyboardActive = ref(false)
// Distance of the keyboard top from the bottom of the window (its height).
const keyboardOffset = ref(0)

const updateKeyboardOffset = () => {
  const vv = window.visualViewport
  if (!vv) return
  const offset = window.innerHeight - vv.height - vv.offsetTop
  keyboardOffset.value = offset > 80 ? offset : 0
}

const blurActiveField = () => {
  (document.activeElement as HTMLElement | null)?.blur?.()
}

// Tap anywhere outside the inputs dismisses the keyboard.
const dismissKeyboard = (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest('input, textarea, select, button')) return
  blurActiveField()
}

const onFieldFocus = (e: FocusEvent) => {
  keyboardActive.value = true
  const el = e.target as HTMLElement
  setTimeout(() => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    updateKeyboardOffset()
  }, 300)
}

const onFieldBlur = () => {
  keyboardActive.value = false
  saveProfile()
}

onMounted(() => {
  window.visualViewport?.addEventListener('resize', updateKeyboardOffset)
  window.visualViewport?.addEventListener('scroll', updateKeyboardOffset)
})

onUnmounted(() => {
  window.visualViewport?.removeEventListener('resize', updateKeyboardOffset)
  window.visualViewport?.removeEventListener('scroll', updateKeyboardOffset)
})

const triggerAvatarPicker = () => {
  avatarInput.value?.click()
}

const handleAvatarChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    const result = ev.target?.result as string
    avatarDataUrl.value = result
    localStorage.setItem(AVATAR_KEY, result)
  }
  reader.readAsDataURL(file)
}

onMounted(loadProfile)
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  min-height: var(--tg-viewport-height, 100vh);
  display: flex;
  flex-direction: column;
  scroll-padding-bottom: 50vh;
}

/* Extra scroll room so the lower fields can be lifted above the keyboard */
.profile-page--kb {
  padding-bottom: 50vh;
}

/* Floating "Done" button that sits just above the keyboard */
.profile-kb-done {
  position: fixed;
  right: 16px;
  z-index: 1000;
  border: none;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  font-family: inherit;
  padding: 9px 20px;
  border-radius: 22px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
  cursor: pointer;
  transition: bottom 0.15s ease, opacity 0.15s;
}

.profile-kb-done:active {
  opacity: 0.85;
}

/* Avatar Block */
.profile-avatar-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 16px 20px;
  gap: 12px;
}

.profile-avatar-wrap {
  position: relative;
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  position: relative;
}

.profile-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-avatar-initials {
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.profile-avatar-edit {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0,0,0,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-tg-info {
  text-align: center;
}

.profile-tg-name {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}

.profile-tg-username {
  font-size: 13px;
  margin: 4px 0 0;
}

/* Stats */
.profile-stats {
  display: flex;
  align-items: center;
  margin: 8px 0;
  padding: 14px 0;
}

.profile-stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.profile-stat-value {
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.profile-stat-label {
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.profile-stat-divider {
  width: 1px;
  height: 32px;
}

/* Fields */
.profile-fields {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 0 8px;
}

.profile-section {
  padding: 0 16px;
}

.profile-section-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0;
  padding: 12px 0 8px;
}

.profile-field {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 0.5px solid;
}

.profile-field-error {
  width: 100%;
  margin: 0;
  font-size: 12px;
  text-align: right;
  color: #f04438;
}

.profile-field:last-child {
  border-bottom: none;
}

.profile-field-label {
  font-size: 15px;
  min-width: 90px;
  flex-shrink: 0;
}

.profile-field-input {
  flex: 1;
  /* 16px keeps iOS Safari from auto-zooming the page on focus */
  font-size: 16px;
  border: none;
  outline: none;
  text-align: right;
  font-family: inherit;
  padding: 0;
}

.profile-field-input::placeholder {
  opacity: 0.4;
}

/* Actions */
.profile-actions {
  padding: 16px;
}

.profile-save-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  border: none;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
  font-family: inherit;
}

.profile-save-btn:active {
  opacity: 0.85;
}

/* Toast */
.profile-saved-toast {
  position: fixed;
  bottom: calc(var(--tg-nav-height, 60px) + 16px);
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  z-index: 999;
  white-space: nowrap;
}

</style>
