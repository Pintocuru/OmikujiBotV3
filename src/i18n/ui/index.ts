// src/i18n/ui/index.ts
import * as ja from './ja'
import { mergeMessageModules, type LocaleMessages } from '../mergeLocaleMessages'

export const uiMessages: LocaleMessages = {
  ja: mergeMessageModules([ja]),
}
