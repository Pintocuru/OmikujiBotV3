// src/editor/events/normalizeNumberInput.ts

/**
 * 数値入力を範囲内の整数にそろえて、入力欄にも反映する
 * 空欄や数値でない入力は fallback に戻す
 */
export function normalizeNumberInput(event: Event, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const input = event.target as HTMLInputElement
  const n = input.value.trim() === '' ? NaN : Number(input.value)
  const value = Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
  input.value = String(value)
  return value
}
