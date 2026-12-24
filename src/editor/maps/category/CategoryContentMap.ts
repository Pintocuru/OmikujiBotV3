// src/editor/maps/category/CategoryContentMap.ts
import type { Component } from 'vue'
import type { CategoryType } from '@/types/OmikujiData'
import type { ItemContentDef } from '@/editor/types/apps'
import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import { categoryIconMap } from './CategoryIconMap'

import JsonMergeEditor from '@/editor/apps/JsonMerge/JsonMergeEditor.vue'
import AppInfoEditor from '@/editor/apps/appInfo/AppInfoEditor.vue'
import OrphanItemsEditor from '@/editor/apps/orphans/OrphanItemsEditor.vue'
import CooldownOverviewEditor from '@/editor/apps/cooldown/CooldownOverviewEditor.vue'
import ScenarioEffectsOverviewEditor from '@/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue'
import UiEditor from '@/editor/ui/UiEditor.vue'

import ItemEditor from '@/editor/content/item/ItemEditor.vue'

import CommentTriggerEditor from '@/editor/events/comment/CommentTriggerEditor.vue'
import TimerIntervalEditor from '@/editor/events/timer/TimerIntervalEditor.vue'
import ServiceTrigger from '@/editor/events/service/ServiceTrigger.vue'
import ReactionTriggerEditor from '@/editor/events/reaction/ReactionTriggerEditor.vue'
import SurveyTriggerEditor from '@/editor/events/survey/SurveyTriggerEditor.vue'
import PlatformEventsTriggerEditor from '@/editor/events/platformEvent/PlatformEventsTriggerEditor.vue'
import WaitingListTriggerEditor from '@/editor/events/waitingList/WaitingListTriggerEditor.vue'
import SetListTriggerEditor from '@/editor/events/setList/SetListTriggerEditor.vue'
import SpreadsheetsTriggerEditor from '@/editor/events/spreadsheet/SpreadsheetsTriggerEditor.vue'
import PadTriggerEditor from '@/editor/events/pad/PadTriggerEditor.vue'

import MikujiBoxEditor from '@/editor/assets/mikuji/MikujiBoxEditor.vue'
import ScenarioStepsEditor from '@/editor/assets/scenarios/ScenarioStepsEditor.vue'
import PlaceholderValuesEditor from '@/editor/assets/placeholders/PlaceholderValuesEditor.vue'
import CharacterEditor from '@/editor/assets/characters/CharacterEditor.vue'

/**
 * カテゴリごとの、ContentArea に出す内容の定義
 */
export type CategoryContentDef = {
  /** カテゴリのアイコン(値は CategoryIconMap が持つ) */
  icon: LucideIconName
  editor: Component
  item?: ItemContentDef
}

// 「発動条件」のセクション(timers 以外のイベントで共通)
const triggerSection: ItemContentDef['section'] = {
  icon: 'Filter',
  labelKey: 'categorySections.trigger.label',
}

// おみくじのセクション
const stepsSection: ItemContentDef['section'] = {
  icon: 'Box',
  labelKey: 'categorySections.mikuji.label',
  descriptionKey: 'categorySections.mikuji.description',
}

// シナリオのセクション
const scenariosSection: ItemContentDef['section'] = {
  icon: 'FilePen',
  labelKey: 'categorySections.scenarios.label',
  descriptionKey: 'categorySections.scenarios.description',
}

// 「発動条件」セクションを持つイベント(timers 以外)の item 定義
const triggerItem = (component: Component, extra: Partial<ItemContentDef> = {}): ItemContentDef => ({
  component,
  section: triggerSection,
  modelField: 'trigger',
  keyProp: 'selectedItemKey',
  ...extra,
})

export const categoryContentMap: Record<CategoryType, CategoryContentDef> = {
  jsonMerge: { icon: categoryIconMap.jsonMerge, editor: JsonMergeEditor },

  // events
  comments: { icon: categoryIconMap.comments, editor: ItemEditor, item: triggerItem(CommentTriggerEditor) },

  timers: {
    icon: categoryIconMap.timers,
    editor: ItemEditor,
    item: {
      component: TimerIntervalEditor,
      section: {
        icon: 'Timer',
        labelKey: 'categorySections.timerInterval.label',
      },
    },
  },
  services: { icon: categoryIconMap.services, editor: ItemEditor, item: triggerItem(ServiceTrigger) },
  reactions: {
    icon: categoryIconMap.reactions,
    editor: ItemEditor,
    item: triggerItem(ReactionTriggerEditor, { noticeKey: 'reactionEditor.platformNotice' }),
  },
  surveys: {
    icon: categoryIconMap.surveys,
    editor: ItemEditor,
    item: triggerItem(SurveyTriggerEditor, { noticeKey: 'surveyEditor.platformNotice' }),
  },
  platformEvents: {
    icon: categoryIconMap.platformEvents,
    editor: ItemEditor,
    item: triggerItem(PlatformEventsTriggerEditor),
  },
  waitingList: {
    icon: categoryIconMap.waitingList,
    editor: ItemEditor,
    item: triggerItem(WaitingListTriggerEditor),
  },
  setList: {
    icon: categoryIconMap.setList,
    editor: ItemEditor,
    item: triggerItem(SetListTriggerEditor),
  },
  spreadsheets: {
    icon: categoryIconMap.spreadsheets,
    editor: ItemEditor,
    item: triggerItem(SpreadsheetsTriggerEditor),
  },
  pads: {
    icon: categoryIconMap.pads,
    editor: ItemEditor,
    item: triggerItem(PadTriggerEditor, { noticeKey: 'padEditor.notice' }),
  },

  // assets
  mikuji: {
    icon: categoryIconMap.mikuji,
    editor: ItemEditor,
    item: { component: MikujiBoxEditor, section: stepsSection, modelField: null, keyProp: 'mikujiKey' },
  },
  scenarios: {
    icon: categoryIconMap.scenarios,
    editor: ItemEditor,
    item: { component: ScenarioStepsEditor, section: scenariosSection, modelField: 'steps', keyProp: 'currentKey' },
  },
  placeholders: {
    icon: categoryIconMap.placeholders,
    editor: ItemEditor,
    item: {
      component: PlaceholderValuesEditor,
      section: {
        icon: 'Brackets',
        labelKey: 'categorySections.placeholder.label',
      },
    },
  },
  characters: { icon: categoryIconMap.characters, editor: CharacterEditor },

  // UI
  ui: { icon: categoryIconMap.ui, editor: UiEditor },

  // settings
  orphans: { icon: categoryIconMap.orphans, editor: OrphanItemsEditor },
  cooldown: { icon: categoryIconMap.cooldown, editor: CooldownOverviewEditor },
  scenarioEffects: { icon: categoryIconMap.scenarioEffects, editor: ScenarioEffectsOverviewEditor },
  appInfo: { icon: categoryIconMap.appInfo, editor: AppInfoEditor },
}
