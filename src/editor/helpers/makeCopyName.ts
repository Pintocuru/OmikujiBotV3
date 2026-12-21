// src/editor/helpers/makeCopyName.ts
import i18n from '@/i18n/editorI18n'

/** 複製したレコードの名前(例: 「大吉」→「大吉(コピー)」) */
export const makeCopyName = (name: string): string => String(i18n.global.t('dataOperation.copyName', { name }))
