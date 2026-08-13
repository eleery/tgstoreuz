import type { ServiceFormField } from '@/stores/store'

const norm = (s?: string | null) => (s ?? '').toLowerCase().trim()

const isLocationField = (f: ServiceFormField) => norm(f.label).includes('место трен')
const isSplitField    = (f: ServiceFormField) => norm(f.label).includes('сплит')
const isFormatField   = (f: ServiceFormField) => norm(f.label).includes('формат')

// триггер: значение места тренировки = «дома» или «смешанное»
const locationTriggers = (v?: string) => {
  const x = norm(v)
  return x.includes('дома') || x.includes('смешан')
}

export interface FieldConditionResult {
  disabledIds: Set<string>  // сплит — виден, но disabled, значение очищается
  hiddenIds: Set<string>    // формат — убран из DOM, submit и валидации
}

/**
 * Условная логика для формы услуги (direct onboarding и обычный заказ услуги).
 * Если в поле «место тренировки» выбрано «дома» или «смешанное»:
 *  - поле «тип сплита» блокируется (disabled, значение очищается);
 *  - поле «формат тренировки» скрывается (не валидируется и не отправляется).
 * Поля распознаются точечно по label (фиксированных ключей у полей нет).
 */
export function computeServiceFieldConditions(
  fields: ServiceFormField[] | null | undefined,
  values: Record<string, string>,
): FieldConditionResult {
  const disabledIds = new Set<string>()
  const hiddenIds = new Set<string>()
  if (!fields) return { disabledIds, hiddenIds }

  const loc = fields.find(isLocationField)
  if (loc && locationTriggers(values[loc.id])) {
    for (const f of fields) {
      if (f.id === loc.id) continue
      if (isSplitField(f)) disabledIds.add(f.id)
      else if (isFormatField(f)) hiddenIds.add(f.id)
    }
  }
  return { disabledIds, hiddenIds }
}
