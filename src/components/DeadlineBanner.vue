<template>
  <div v-if="visible" class="deadline-banner" :style="{ backgroundColor: bgColor, color: textColor }">
    <div class="deadline-banner__content">
      <span class="deadline-banner__icon">⏰</span>
      <div class="deadline-banner__info">
        <div class="deadline-banner__name">{{ promo.name }}</div>
        <div class="deadline-banner__discount">
          {{ discountText }} — автоматически применяется к заказу
        </div>
      </div>
      <div class="deadline-banner__timer">
        <template v-if="days > 0">
          <span class="deadline-timer-unit">{{ pad(days) }}<span class="deadline-timer-label">дн</span></span>
          <span class="deadline-timer-sep">:</span>
        </template>
        <span class="deadline-timer-unit">{{ pad(hours) }}<span class="deadline-timer-label">ч</span></span>
        <span class="deadline-timer-sep">:</span>
        <span class="deadline-timer-unit">{{ pad(minutes) }}<span class="deadline-timer-label">мин</span></span>
        <span class="deadline-timer-sep">:</span>
        <span class="deadline-timer-unit">{{ pad(seconds) }}<span class="deadline-timer-label">сек</span></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface PromoInfo {
  id: number
  name: string
  type: string
  discount_type: 'percent' | 'sum'
  discount_value: number
  expires_at: string | null
}

const props = defineProps<{
  promo: PromoInfo
  primaryColor?: string
  currency?: string
}>()

const bgColor = computed(() => props.primaryColor || '#f59e0b')
const textColor = '#fff'

const discountText = computed(() => {
  if (props.promo.discount_type === 'percent') return `-${props.promo.discount_value}%`
  return `-${Number(props.promo.discount_value).toLocaleString('ru-RU')} ${props.currency || ''}`
})

const deadline = computed(() => props.promo.expires_at ? new Date(props.promo.expires_at).getTime() : null)

const days = ref(0)
const hours = ref(0)
const minutes = ref(0)
const seconds = ref(0)
const visible = ref(true)
let timer: ReturnType<typeof setInterval> | null = null

const pad = (n: number) => String(n).padStart(2, '0')

const tick = () => {
  const now = Date.now()
  const dl = deadline.value
  if (!dl) return
  const diff = dl - now
  if (diff <= 0) {
    visible.value = false
    if (timer) clearInterval(timer)
    return
  }
  days.value    = Math.floor(diff / 86400000)
  hours.value   = Math.floor((diff % 86400000) / 3600000)
  minutes.value = Math.floor((diff % 3600000) / 60000)
  seconds.value = Math.floor((diff % 60000) / 1000)
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.deadline-banner {
  border-radius: 14px;
  margin: 8px 12px 0;
  overflow: hidden;
}

.deadline-banner__content {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
}

.deadline-banner__icon {
  font-size: 22px;
  flex-shrink: 0;
}

.deadline-banner__info {
  flex: 1;
  min-width: 0;
}

.deadline-banner__name {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
}

.deadline-banner__discount {
  font-size: 12px;
  opacity: 0.88;
  margin-top: 2px;
}

.deadline-banner__timer {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.deadline-timer-unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  min-width: 28px;
  text-align: center;
}

.deadline-timer-label {
  font-size: 9px;
  font-weight: 500;
  opacity: 0.75;
  line-height: 1;
}

.deadline-timer-sep {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 8px;
  opacity: 0.7;
}
</style>
