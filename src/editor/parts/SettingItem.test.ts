// src/editor/parts/SettingItem.test.ts
// SettingItem の説明ダイアログへの移行を、SFC のソース検査で確認する
// (コンポーネントのマウントテストは既存テストの流儀に無いため、既存の pure TS テストの方式に合わせる)
import { describe, expect, it } from 'vitest'
import settingItemSource from './SettingItem.vue?raw'
import timerIntervalSource from '@/editor/events/timer/TimerIntervalEditor.vue?raw'
import triggerExpressionSource from '@/editor/events/trigger/TriggerExpression.vue?raw'
import characterColorCardSource from '@/editor/assets/characters/color/CharacterColorCard.vue?raw'
import commentVoiceCardSource from '@/editor/assets/characters/service/CommentVoiceCard.vue?raw'
import baseSummarySource from '@/editor/content/summary/BaseSummary.vue?raw'
import omikujiItemHeaderSource from '@/editor/assets/mikuji/item/OmikujiItemHeader.vue?raw'
import { appInfoEditorMessages } from '@/i18n/editor/ja/apps/AppInfoEditor'
import { eventTriggersMessages } from '@/i18n/editor/ja/events/EventTriggers'
import { triggerExpressionMessages } from '@/i18n/editor/ja/events/TriggerExpression'

const common = appInfoEditorMessages.appInfoEditor.settings.common

describe('SettingItem の説明ダイアログ', () => {
  it('廃止したスロット・props・details ドロップダウンが残っていない', () => {
    expect(settingItemSource).not.toContain('label-extra')
    expect(settingItemSource).not.toContain('#help')
    expect(settingItemSource).not.toContain('helpUrl')
    expect(settingItemSource).not.toContain('helpLabel')
    expect(settingItemSource).not.toContain('<details')
  })

  it('info 系 props と説明ダイアログを持つ', () => {
    for (const token of ['infoKey', 'infoUrl', 'infoLinkLabel', 'infoLabel', 'showEdit']) {
      expect(settingItemSource).toContain(token)
    }
    expect(settingItemSource).toContain('BaseDialog')
    expect(settingItemSource).toContain('whitespace-pre-wrap')
    expect(settingItemSource).toContain('noopener noreferrer')
    expect(settingItemSource).toContain(':aria-label')
  })

  it('リンク表示名の共通 i18n 文言がある', () => {
    expect(typeof common.infoLink).toBe('string')
    expect(common.help).toBe('ヘルプを開く')
  })
})

describe('help スロット・label-extra からの移行', () => {
  const migrated = [
    timerIntervalSource,
    triggerExpressionSource,
    characterColorCardSource,
    commentVoiceCardSource,
    baseSummarySource,
    omikujiItemHeaderSource,
  ]

  it('旧スロット・旧 props の利用が残っていない', () => {
    for (const src of migrated) {
      expect(src).not.toContain('label-extra')
      expect(src).not.toContain('#help')
      expect(src).not.toContain('helpUrl')
    }
  })

  it('help 利用2か所は infoKey + infoUrl へ移行している', () => {
    expect(timerIntervalSource).toContain('infoKey="timerInterval.conditionInfo"')
    expect(timerIntervalSource).toContain('TIMER_CONDITION_HELP_URL')
    expect(triggerExpressionSource).toContain('infoKey="triggerExpression.info"')
    expect(triggerExpressionSource).toContain('TRIGGER_EXPRESSION_HELP_URL')
  })

  it('編集ボタン3か所は show-edit + @edit へ移行している', () => {
    for (const src of [characterColorCardSource, commentVoiceCardSource, baseSummarySource]) {
      expect(src).toContain('show-edit')
      expect(src).toContain('@edit')
    }
    // CooldownHelpButton はデフォルトスロット側(入力欄の横)へ移動
    expect(omikujiItemHeaderSource).toContain('<CooldownHelpButton />')
  })

  it('旧 i18n キーが削除され、新キー(改行つきの info 文言)がある', () => {
    const timer = eventTriggersMessages.timerInterval
    expect('conditionHelpLabel' in timer).toBe(false)
    expect('conditionHelpDescription' in timer).toBe(false)
    expect('conditionHelpExampleLabel' in timer).toBe(false)
    expect(timer.conditionInfo).toContain('\n')

    const trig = triggerExpressionMessages.triggerExpression
    expect('helpLabel' in trig).toBe(false)
    expect('helpDescription' in trig).toBe(false)
    expect('helpExampleLabel' in trig).toBe(false)
    expect(trig.info).toContain('\n')
  })
})
