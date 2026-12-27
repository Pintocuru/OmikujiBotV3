// server/core/commentFilters.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CommentFilterRuleType } from '@/types/api'

const tags = vi.hoisted(() => new Map<string, string>())

vi.mock('@server/core/services/userStatsStore', () => ({
  getUserStatsTag: async (userId: string, key: string) => tags.get(`${userId}:${key}`),
}))

import {
  clearCommentFilters,
  runCommentFilters,
  setCommentFilterRules,
  COMMENT_FILTER_RULE_TTL_MS,
} from './commentFilters'

function comment(): Comment {
  return {
    id: 'c1',
    data: {
      comment: 'こんにちは',
      speechText: 'こんにちは',
      name: '元の名前',
      displayName: '元の名前',
      nickname: '元の名前',
    },
  } as Comment
}

function omiken(userId = 'user1'): OmikenCommentType {
  return { userId } as OmikenCommentType
}

const hideRule: CommentFilterRuleType = {
  when: { tagKey: 'contestRank', equals: '映す価値なし' },
  action: { type: 'hide' },
}
const renameRule: CommentFilterRuleType = {
  when: { tagKey: 'contestRank', equals: '三流' },
  action: { type: 'renameFromTag', tagKey: 'zakoshiName' },
}

beforeEach(() => {
  clearCommentFilters()
  tags.clear()
})

describe('runCommentFilters: ルール未登録', () => {
  it('コメントをそのまま返す', async () => {
    const input = comment()
    await expect(runCommentFilters(input, omiken())).resolves.toBe(input)
  })
})

describe('runCommentFilters: hide', () => {
  it('タグ値が一致したら false を返す', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000)).resolves.toBe(false)
  })

  it('タグ値が一致しなければ素通しする', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '一流')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('タグが無ければ素通しする', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })
})

describe('runCommentFilters: renameFromTag', () => {
  it('一致したら表示名を指定タグの値に差し替える', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    expect(result).not.toBe(false)
    if (result !== false) {
      expect(result.data.name).toBe('ざこし')
      expect(result.data.displayName).toBe('ざこし')
      expect(result.data.nickname).toBe('ざこし')
    }
  })

  it('名前読み上げ設定では、読み上げ文の先頭の名前も差し替える', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const input = comment()
    input.data.speechText = '元の名前さん、こんにちは'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) expect(result.data.speechText).toBe('ざこしさん、こんにちは')
  })

  it('区切りがコロンや空白でも、読み上げ文の先頭の名前を差し替える', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const input = comment()
    input.data.speechText = '元の名前：こんにちは'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) expect(result.data.speechText).toBe('ざこし：こんにちは')
  })

  it('名前なし読み上げ設定では、読み上げ文を変更しない', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.speechText).toBe('こんにちは')
  })

  it('本文中に偶然含まれる名前は置き換えない', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const input = comment()
    input.data.comment = '元の名前って誰'
    input.data.speechText = '元の名前って誰'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) expect(result.data.speechText).toBe('元の名前って誰')
  })

  it('表示名の候補が複数ある場合、読み上げ文に含まれるものを差し替える', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const input = comment()
    input.data.name = 'アカウント名'
    input.data.displayName = '表示名'
    input.data.nickname = 'あだ名'
    input.data.speechText = 'あだ名、こんにちは'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) expect(result.data.speechText).toBe('ざこし、こんにちは')
  })

  it('差し替え先タグが無ければ元の名前のまま', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.name).toBe('元の名前')
  })
})

describe('runCommentFilters: appendNameSuffix', () => {
  const suffixRule = (rank: string, suffix: string): CommentFilterRuleType => ({
    when: { tagKey: 'contestRank', equals: rank },
    action: { type: 'appendNameSuffix', suffix },
  })

  it('表示名に敬称を付け、名前読み上げ設定では読み上げの名前部分にも付ける', async () => {
    setCommentFilterRules('owner', [suffixRule('一流', '様')], 1000)
    tags.set('user1:contestRank', '一流')
    const input = comment()
    input.data.speechText = '元の名前、こんにちは'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) {
      expect(result.data.name).toBe('元の名前様')
      expect(result.data.displayName).toBe('元の名前様')
      expect(result.data.nickname).toBe('元の名前様')
      expect(result.data.speechText).toBe('元の名前様、こんにちは')
    }
  })

  it('名前なし読み上げ設定では、読み上げ文に付けない', async () => {
    setCommentFilterRules('owner', [suffixRule('普通', 'さん')], 1000)
    tags.set('user1:contestRank', '普通')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) {
      expect(result.data.name).toBe('元の名前さん')
      expect(result.data.speechText).toBe('こんにちは')
    }
  })

  it('既に敬称が付いている名前には二重に付けない', async () => {
    setCommentFilterRules('owner', [suffixRule('二流', 'ちゃん')], 1000)
    tags.set('user1:contestRank', '二流')
    const input = comment()
    input.data.name = '元の名前さん'
    input.data.displayName = '元の名前さん'
    input.data.nickname = '元の名前さん'
    input.data.speechText = '元の名前さん、こんにちは'
    const result = await runCommentFilters(input, omiken(), 1000)
    if (result !== false) {
      expect(result.data.name).toBe('元の名前さん')
      expect(result.data.speechText).toBe('元の名前さん、こんにちは')
    }
  })
})

describe('setCommentFilterRules: 有効期間と所有者', () => {
  it('TTLを過ぎたら失効する', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000 + COMMENT_FILTER_RULE_TTL_MS)).resolves.toBe(input)
  })

  it('送り直すと有効期間が延びる', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    const expiresAt = setCommentFilterRules('owner', [hideRule], 1000 + COMMENT_FILTER_RULE_TTL_MS - 1)
    expect(expiresAt).toBe(1000 + COMMENT_FILTER_RULE_TTL_MS - 1 + COMMENT_FILTER_RULE_TTL_MS)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000 + COMMENT_FILTER_RULE_TTL_MS)).resolves.toBe(false)
  })

  it('同じ所有者の登録は上書きされる', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('空のルールで解除される', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    expect(setCommentFilterRules('owner', [], 1000)).toBeNull()
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('所有者が違えば両方のルールが効く', async () => {
    setCommentFilterRules('ownerA', [renameRule], 1000)
    setCommentFilterRules('ownerB', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000)).resolves.toBe(false)
  })
})

describe('runCommentFilters: 条件 oneOf / atLeast', () => {
  const oneOfRule: CommentFilterRuleType = {
    when: { tagKey: 'madnessMountain', oneOf: ['七合目', '九合目', '山頂'] },
    action: { type: 'appendText', text: 'てけり' },
  }
  const atLeastRule: CommentFilterRuleType = {
    when: { tagKey: 'level', atLeast: 3 },
    action: { type: 'hide' },
  }

  it('oneOf: 候補のどれかに一致したら実行する', async () => {
    setCommentFilterRules('owner', [oneOfRule], 1000)
    tags.set('user1:madnessMountain', '九合目')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.comment).toBe('こんにちはてけり')
  })

  it('oneOf: 候補に無ければ素通しする', async () => {
    setCommentFilterRules('owner', [oneOfRule], 1000)
    tags.set('user1:madnessMountain', '五合目')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
    expect(input.data.comment).toBe('こんにちは')
  })

  it('atLeast: 数値タグが閾値以上なら実行する', async () => {
    setCommentFilterRules('owner', [atLeastRule], 1000)
    tags.set('user1:level', '3')
    await expect(runCommentFilters(comment(), omiken(), 1000)).resolves.toBe(false)
  })

  it('atLeast: 閾値未満・数値でないタグは素通しする', async () => {
    setCommentFilterRules('owner', [atLeastRule], 1000)
    tags.set('user1:level', '2')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
    tags.set('user1:level', '七合目')
    const input2 = comment()
    await expect(runCommentFilters(input2, omiken(), 1000)).resolves.toBe(input2)
  })
})

describe('runCommentFilters: 本文加工', () => {
  const whenMad: CommentFilterRuleType['when'] = { tagKey: 'madnessMountain', equals: '七合目' }

  beforeEach(() => {
    tags.set('user1:madnessMountain', '七合目')
  })

  it('replaceText: 語彙置換を表示と読み上げの両方に適用する', async () => {
    setCommentFilterRules(
      'owner',
      [{ when: whenMad, action: { type: 'replaceText', replacements: [{ from: 'こんにちは', to: '山が呼ぶ' }] } }],
      1000
    )
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) {
      expect(result.data.comment).toBe('山が呼ぶ')
      expect(result.data.speechText).toBe('山が呼ぶ')
    }
  })

  it('appendText: 末尾に足す。probability 0 では足さない', async () => {
    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'appendText', text: '。てけり' } }], 1000)
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.comment).toBe('こんにちは。てけり')

    setCommentFilterRules(
      'owner',
      [{ when: whenMad, action: { type: 'appendText', text: '。てけり', probability: 0 } }],
      1000
    )
    const result2 = await runCommentFilters(comment(), omiken(), 1000, () => 0)
    if (result2 !== false) expect(result2.data.comment).toBe('こんにちは')
  })

  it('repeatTail: 末尾の文字を繰り返す', async () => {
    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'repeatTail', chars: 2, times: 2 } }], 1000)
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.comment).toBe('こんにちはちはちは')
  })

  it('erodeText: rate 1 で全文伏せ、rate 0 で素通し。空白は残す', async () => {
    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'erodeText', rate: 1, replacement: '・' } }], 1000)
    const input = comment()
    input.data.comment = 'あ い'
    input.data.speechText = 'あ い'
    const result = await runCommentFilters(input, omiken(), 1000, () => 0)
    if (result !== false) {
      expect(result.data.comment).toBe('・ ・')
      expect(result.data.speechText).toBe('・ ・')
    }

    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'erodeText', rate: 0, replacement: '・' } }], 1000)
    const result2 = await runCommentFilters(comment(), omiken(), 1000, () => 0)
    if (result2 !== false) expect(result2.data.comment).toBe('こんにちは')
  })

  it('erodeText: 乱数で文字ごとに判定する (注入した乱数で決定的)', async () => {
    setCommentFilterRules(
      'owner',
      [{ when: whenMad, action: { type: 'erodeText', rate: 0.5, replacement: 'り' } }],
      1000
    )
    const rolls = [0.1, 0.9, 0.1, 0.9, 0.1]
    let index = 0
    const result = await runCommentFilters(comment(), omiken(), 1000, () => rolls[index++ % rolls.length])
    if (result !== false) {
      expect(result.data.comment).toBe('りんりちり')
      // 表示と読み上げの原文が同じなら加工結果も同じ
      expect(result.data.speechText).toBe('りんりちり')
    }
  })

  it('muteSpeech: 読み上げだけ空にし、表示は残す', async () => {
    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'muteSpeech' } }], 1000)
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) {
      expect(result.data.comment).toBe('こんにちは')
      expect(result.data.speechText).toBe('')
    }
  })

  it('本文加工は重ねがけできる (置換→語尾追加)', async () => {
    setCommentFilterRules(
      'owner',
      [
        { when: whenMad, action: { type: 'replaceText', replacements: [{ from: 'こんにちは', to: '山' }] } },
        { when: whenMad, action: { type: 'appendText', text: 'てけり・り' } },
      ],
      1000
    )
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.comment).toBe('山てけり・り')
  })

  it('条件に当たらなければ本文加工もしない', async () => {
    tags.set('user1:madnessMountain', 'ベースキャンプ')
    setCommentFilterRules('owner', [{ when: whenMad, action: { type: 'erodeText', rate: 1, replacement: '・' } }], 1000)
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
    expect(input.data.comment).toBe('こんにちは')
  })
})
