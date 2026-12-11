// src/i18n/editor/index.ts
import * as maps from './ja/maps'
import * as apps from './ja/apps'
import * as assets from './ja/assets'
import * as category from './ja/category'
import * as content from './ja/content'
import * as events from './ja/events'
import * as helpers from './ja/helpers'
import * as preview from './ja/preview'
import * as shell from './ja/shell'
import * as common from './ja/common'
import * as mapsEn from './en/maps'
import * as appsEn from './en/apps'
import * as assetsEn from './en/assets'
import * as categoryEn from './en/category'
import * as contentEn from './en/content'
import * as eventsEn from './en/events'
import * as helpersEn from './en/helpers'
import * as previewEn from './en/preview'
import * as shellEn from './en/shell'
import * as commonEn from './en/common'
import { managerMessages } from '../manager'
import { uiMessages } from '../ui'
import { mergeMessageModules, mergeMessages, type LocaleMessages } from '../mergeLocaleMessages'
export const editorMessages: LocaleMessages = {
  ja: mergeMessages(
    mergeMessageModules([common, maps, apps, assets, category, content, events, helpers, preview, shell]),
    uiMessages.ja,
    managerMessages.ja
  ),
  en: mergeMessages(
    mergeMessageModules([
      commonEn,
      mapsEn,
      appsEn,
      assetsEn,
      categoryEn,
      contentEn,
      eventsEn,
      helpersEn,
      previewEn,
      shellEn,
    ]),
    uiMessages.en,
    managerMessages.en
  ),
}
