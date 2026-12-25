// src/editor/presets/comments.ts
import { CommentTriggerSchema, OmikujiItemSchema } from '@/types/OmikujiData/'
import { generateId } from '@/types/core'
import { buildFortune, buildSimpleScenario, buildWeightedMikuji, message } from './helpers'
import type { PresetDefinition } from './types'

/** おみくじ: 「おみくじ」コメントで結果をランダム表示 */
const omikuji: PresetDefinition<'comments'> = {
  id: 'omikuji',
  category: 'comments',
  build: () => {
    const { key, mikuji, scenarios } = buildWeightedMikuji(
      'おみくじ',
      [
        ['大吉', 1],
        ['中吉', 3],
        ['小吉', 4],
        ['凶', 1],
      ],
      (name) => `<<user>> さんの運勢は【${name}】です！`
    )
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [
        {
          name: 'おみくじ',
          destination: { kind: 'mikuji', key },
          trigger: CommentTriggerSchema.parse({ conditions: ['comment'], comment: ['おみくじ'] }),
        },
      ],
    }
  },
}

/** 除外: 指定ユーザー(配信者)のコメントをここで打ち切る */
const excludeUser: PresetDefinition<'comments'> = {
  id: 'excludeUser',
  category: 'comments',
  build: () => {
    const key = generateId()
    return {
      assets: {
        mikuji: [
          {
            key,
            name: 'おみくじ除外',
            omikuji: [
              OmikujiItemSchema.parse({
                name: '除外(処理終了)',
                kind: 'control',
                command: 'return',
              }),
            ],
          },
        ],
      },
      events: [
        {
          name: 'おみくじ除外(ユーザー名を設定してください)',
          destination: { kind: 'mikuji', key },
          trigger: CommentTriggerSchema.parse({ conditions: ['username'], usernames: [] }),
        },
      ],
      eventsToTop: true, // 通常のおみくじより先に判定させる
    }
  },
}

/** 占い: 「占い」コメントで今日の運勢とラッキーカラー/アイテムを返す */
const fortune: PresetDefinition<'comments'> = {
  id: 'fortune',
  category: 'comments',
  build: () => {
    const { key, mikuji, scenarios, placeholders } = buildFortune()
    return {
      assets: { mikuji: [mikuji], scenarios, placeholders },
      events: [
        {
          name: '占い',
          destination: { kind: 'mikuji', key },
          trigger: CommentTriggerSchema.parse({ conditions: ['comment'], comment: ['占い'] }),
        },
      ],
    }
  },
}

/** 挨拶: 「こんにちは」などにランダムに返事 */
const greeting: PresetDefinition<'comments'> = {
  id: 'greeting',
  category: 'comments',
  build: () => {
    const { key, mikuji, scenarios } = buildWeightedMikuji(
      '挨拶返し',
      [
        ['こんにちは', 3],
        ['ようこそ', 2],
        ['来てくれてありがとう', 1],
      ],
      (text) => `<<user>> さん、${text}！`
    )
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [
        {
          name: '挨拶',
          destination: { kind: 'mikuji', key },
          trigger: CommentTriggerSchema.parse({
            conditions: ['comment'],
            comment: ['こんにちは', 'こんにちわ', 'こんばんは'],
          }),
        },
      ],
    }
  },
}

/** ダイス: 「ダイス」コメントで1〜6の目を返す(インラインのランダム構文を使用) */
const dice: PresetDefinition<'comments'> = {
  id: 'dice',
  category: 'comments',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('ダイス', [
      message("<<user>> さんの出目は <<'1','2','3','4','5','6'>> です"),
    ])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'ダイス',
          destination: { kind: 'scenario', key },
          trigger: CommentTriggerSchema.parse({ conditions: ['comment'], comment: ['ダイス'] }),
        },
      ],
    }
  },
}

export const commentPresets = [omikuji, fortune, dice, greeting, excludeUser]
