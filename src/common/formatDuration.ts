// src/common/formatDuration.ts
/** 秒数をロケールに応じた短い単位表記へ変換する */
export const formatDuration = (seconds: number, locale: string): string => {
  const unit = seconds < 60 ? 'second' : seconds >= 3600 ? 'hour' : 'minute'
  const value = unit === 'second' ? seconds : unit === 'minute' ? seconds / 60 : seconds / 3600
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'narrow' }).format(value)
}
