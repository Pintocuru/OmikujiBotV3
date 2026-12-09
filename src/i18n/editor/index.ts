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

// 各インポート
import { managerMessages } from '../manager'
import { uiMessages } from '../ui'
import { mergeMessageModules, mergeMessages, type LocaleMessages } from '../mergeLocaleMessages'

// editor・manager・ui を 1 つの言語別辞書にまとめる(言語を足すときは、ja と並べて各ルートに言語フォルダを追加する)
export const editorMessages: LocaleMessages = {
  ja: mergeMessages(
    mergeMessageModules([common, maps, apps, assets, category, content, events, helpers, preview, shell]),
    uiMessages.ja,
    managerMessages.ja
  ),
}
