<template>
  <div class="tg-input-wrapper">
    <label v-if="label" class="tg-input__label" :style="{ color: theme.text_color }">
      {{ label }}
      <span v-if="required" class="tg-input__required">*</span>
    </label>

    <div
      :class="[
        'tg-input',
        { 'tg-input--error': error },
        { 'tg-input--disabled': disabled },
        { 'tg-input--focused': isFocused }
      ]"
      :style="inputContainerStyle"
    >
      <span v-if="$slots.prefix" class="tg-input__prefix">
        <slot name="prefix" />
      </span>

      <input
        v-if="!multiline"
        ref="inputRef"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        class="tg-input__field"
        :style="{ color: theme.text_color }"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown="$emit('keydown', $event)"
      >

      <textarea
        v-else
        ref="inputRef"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :rows="rows"
        class="tg-input__field tg-input__field--textarea"
        :style="{ color: theme.text_color }"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      />

      <span v-if="$slots.suffix" class="tg-input__suffix">
        <slot name="suffix" />
      </span>

      <button
        v-if="clearable && modelValue"
        type="button"
        class="tg-input__clear"
        :style="{ color: theme.hint_color }"
        @click="handleClear"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <p v-if="error" class="tg-input__error" :style="{ color: theme.destructive_text_color }">
      {{ error }}
    </p>

    <p v-else-if="hint" class="tg-input__hint" :style="{ color: theme.hint_color }">
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTheme, hapticFeedback } from './useTheme'

interface Props {
  modelValue?: string | number
  type?: 'text' | 'email' | 'tel' | 'password' | 'number' | 'search'
  placeholder?: string
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  multiline?: boolean
  rows?: number
  inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
  autocomplete?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  rows: 3,
  autocomplete: 'off'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

const { theme } = useTheme()
const inputRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)
const isFocused = ref(false)

const inputContainerStyle = computed(() => ({
  backgroundColor: theme.value.secondary_bg_color,
  borderColor: props.error
    ? theme.value.destructive_text_color
    : isFocused.value
      ? theme.value.accent_text_color
      : theme.value.section_separator_color
}))

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

const handleFocus = (event: FocusEvent) => {
  isFocused.value = true
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false
  emit('blur', event)
}

const handleClear = () => {
  emit('update:modelValue', '')
  hapticFeedback('light')
  inputRef.value?.focus()
}

const focus = () => inputRef.value?.focus()
const blur = () => inputRef.value?.blur()

defineExpose({ focus, blur, inputRef })
</script>

<style scoped>
.tg-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--tg-spacing-1);
}

.tg-input__label {
  font-size: 14px;
  font-weight: 500;
}

.tg-input__required {
  color: #ef4444;
  margin-left: 2px;
}

.tg-input {
  display: flex;
  align-items: center;
  gap: var(--tg-spacing-2);
  padding: 0 var(--tg-spacing-3);
  border-radius: var(--tg-radius-lg);
  border: 1px solid;
  transition: border-color 0.2s, box-shadow 0.2s;
  min-height: 48px;
}

.tg-input--focused {
  box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.1);
}

.tg-input--error {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.tg-input--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tg-input__field {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  font-size: 16px;
  line-height: 1.5;
  padding: var(--tg-spacing-3) 0;
}

.tg-input__field::placeholder {
  color: var(--tg-hint-color, #999999);
}

.tg-input__field--textarea {
  resize: vertical;
  min-height: 80px;
}

.tg-input__prefix,
.tg-input__suffix {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  color: inherit;
  opacity: 0.6;
}

.tg-input__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.tg-input__clear:active {
  background-color: rgba(0, 0, 0, 0.05);
}

.tg-input__error,
.tg-input__hint {
  font-size: 12px;
  margin: 0;
  margin-top: var(--tg-spacing-1);
}
</style>
