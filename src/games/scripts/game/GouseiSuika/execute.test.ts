// src/games/scripts/game/GouseiSuika/execute.test.ts
import { describe, expect, it } from 'vitest'
import { gameLocales } from '@/types/OmikujiData'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { checkGameMessages } from '@/games/shared/gameMessages'
import { ExecuteScript } from './execute'
import { gouseiSuikaMessages } from './messages'
import { GameParamsSchema } from './params'

const locales = gameLocales.map((l) => l.value)
const comment = { userId: 'user-1', userName: 'テスト', comment: 'スイカ' } as OmikenCommentType

const messageOf = (result: ReturnType<ExecuteScript['run']>) => {
  const step = result.steps.find((s) => s.kind === 'message')
  return step && 'message' in step ? step.message : undefined
}

describe('GouseiSuika の言語対応', () => {
  const script = new ExecuteScript()

  it('辞書が全言語そろっていて、差し込みも一致する', () => {
    expect(checkGameMessages(gouseiSuikaMessages, locales)).toEqual([])
  })

  it('ctx 省略時は ja', () => {
    const result = script.run('', 'chara', comment)
    expect(messageOf(result)).toMatch(/^テストの得点は\d+!$/)
    expect(result.rankingMessages[0].slots.symbol).toBe('スイカ')
  })

  it('en: メッセージとランキングの symbol が英語になる', () => {
    const result = script.run('mode=pumpkin', 'chara', comment, { locale: 'en' })
    expect(messageOf(result)).toMatch(/^テスト's score is \d+!$/)
    expect(result.rankingMessages[0].slots.symbol).toBe('Pumpkin')
  })

  it('ko: メッセージとランキングの symbol が韓国語になる', () => {
    const result = script.run('mode=whale', 'chara', comment, { locale: 'ko' })
    expect(messageOf(result)).toMatch(/^テスト님의 점수는 \d+점!$/)
    expect(result.rankingMessages[0].slots.symbol).toBe('고래')
  })

  it('コメントが無いときの名前は言語ごとの BOT 名', () => {
    expect(messageOf(script.run('', 'chara', undefined, { locale: 'en' }))).toMatch(/^OmikujiBOT's score/)
  })

  it('sampleRun も ctx の言語で返す', () => {
    expect(script.sampleRun('', { locale: 'ja' })).toMatch(/^\[ユーザー名\]の得点は\d+!$/)
    expect(script.sampleRun('', { locale: 'en' })).toMatch(/^\[User name\]'s score is \d+!$/)
    expect(script.sampleRun('', { locale: 'ko' })).toMatch(/^\[사용자 이름\]님의 점수는 \d+점!$/)
  })
})

describe('GouseiSuika の mode', () => {
  it('英字の識別子を受け取り、不正値・空は watermelon にする', () => {
    expect(GameParamsSchema.parse({ mode: 'whale' }).mode).toBe('whale')
    expect(GameParamsSchema.parse({ mode: 'x' }).mode).toBe('watermelon')
    expect(GameParamsSchema.parse({}).mode).toBe('watermelon')
  })
  it('旧形式(日本語)の値も読み替える', () => {
    expect(GameParamsSchema.parse({ mode: 'カボチャ' }).mode).toBe('pumpkin')
    expect(GameParamsSchema.parse({ mode: 'クジラ' }).mode).toBe('whale')
  })
})
