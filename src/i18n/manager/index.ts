// src/i18n/manager/index.ts
import { managerJaMessages } from './ja'
import { managerEnMessages } from './en'
import type { LocaleMessages } from '../mergeLocaleMessages'
export const managerMessages: LocaleMessages = { ja: managerJaMessages, en: managerEnMessages }
