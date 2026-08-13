<template>
  <div class="tg-error">
    <div class="tg-error__icon-wrapper">
      <div class="tg-error__icon">
        <slot name="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </slot>
      </div>
    </div>

    <div class="tg-error__content">
      <h3 class="tg-error__title">
        {{ title }}
      </h3>

      <p v-if="message" class="tg-error__message">
        {{ message }}
      </p>
    </div>

    <div v-if="$slots.action || retryable" class="tg-error__action">
      <slot name="action">
        <TgButton v-if="retryable" variant="outline" @click="$emit('retry')">
          Попробовать снова
        </TgButton>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import TgButton from './TgButton.vue'

interface Props {
  title?: string
  message?: string
  retryable?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Ошибка',
  retryable: false
})

defineEmits<{
  retry: []
}>()
</script>

<style scoped>
.tg-error {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--tg-radius-lg);
  padding: var(--tg-spacing-4);
  margin: var(--tg-spacing-4);
}

.tg-error__icon-wrapper {
  display: flex;
}

.tg-error__icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  color: #f87171;
}

.tg-error__icon > svg {
  width: 100%;
  height: 100%;
}

.tg-error__content {
  margin-top: var(--tg-spacing-2);
}

.tg-error__title {
  font-size: 14px;
  font-weight: 500;
  color: #991b1b;
  margin: 0 0 var(--tg-spacing-1);
}

.tg-error__message {
  font-size: 14px;
  color: #b91c1c;
  margin: 0;
}

.tg-error__action {
  margin-top: var(--tg-spacing-3);
}
</style>
