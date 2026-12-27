// server/core/commentFilters.ts
// コメントフィルタールールの汎用エンジン
//
// プラグインは商品固有の条件・動作を持たない。商品側の画面 (console など) が
// API でルールをデータとして渡し、開いている間だけ有効化する。
// - 所有者キーごとに保持し、同じ所有者の登録は上書き、空のルールで解除する
// - 有効期間 (TTL) を過ぎたら失効する。画面はハートビートで送り直す。
//   画面を閉じれば送り直しが止まり、ルールは自動で消える
// - 保存はしない (サーバー再起動で空に戻る)
//
// 以前あった「Product 側コードがフィルター関数を登録する」フックは廃止した。
// Product コードも共通プラグインに同梱され全員に配られるため、
// 商品固有仕様が全商品に入ってしまうため。
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CommentFilterRuleType } from '@/types/api'
import { getUserStatsTag } from '@server/core/services/userStatsStore'

/** ルールの有効期間。画面側のハートビート間隔 (5秒想定) より十分長く取る */
export const COMMENT_FILTER_RULE_TTL_MS = 15_000

interface OwnerRules {
  rules: CommentFilterRuleType[]
  expiresAt: number
}

const owners = new Map<string, OwnerRules>()

/**
 * 所有者のルールを設定する (上書き)。空のルールは解除。
 * 戻り値は失効時刻 (解除時は null)。
 */
export function setCommentFilterRules(
  owner: string,
  rules: CommentFilterRuleType[],
  now: number = Date.now()
): number | null {
  if (rules.length === 0) {
    owners.delete(owner)
    return null
  }
  const expiresAt = now + COMMENT_FILTER_RULE_TTL_MS
  owners.set(owner, { rules, expiresAt })
  return expiresAt
}

/** 有効なルールを、所有者の登録順に返す。失効した所有者はここで掃除する */
function activeRules(now: number): CommentFilterRuleType[] {
  const rules: CommentFilterRuleType[] = []
  for (const [owner, entry] of owners) {
    if (entry.expiresAt <= now) {
      owners.delete(owner)
      continue
    }
    rules.push(...entry.rules)
  }
  return rules
}

type RuleAction = CommentFilterRuleType['action']
type TextAction = Extract<RuleAction, { type: 'replaceText' | 'appendText' | 'repeatTail' | 'erodeText' }>

/** 条件判定。タグが無い・空白のときはどの条件にも当たらない */
function matchesWhen(when: CommentFilterRuleType['when'], tagValue: string | undefined): boolean {
  if (!tagValue) return false
  if ('equals' in when) return tagValue === when.equals
  if ('oneOf' in when) return when.oneOf.includes(tagValue)
  const numeric = Number(tagValue)
  return Number.isFinite(numeric) && numeric >= when.atLeast
}

/** 確率判定。probability 省略時は必ず実行する */
function roll(probability: number | undefined, random: () => number): boolean {
  return probability === undefined || random() < probability
}

/** 本文加工を1つの文字列へ適用する。乱数はテストから注入できる */
function applyTextAction(text: string, action: TextAction, random: () => number): string {
  switch (action.type) {
    case 'replaceText': {
      let result = text
      for (const { from, to } of action.replacements) {
        result = result.split(from).join(to)
      }
      return result
    }
    case 'appendText':
      return roll(action.probability, random) ? text + action.text : text
    case 'repeatTail': {
      if (!roll(action.probability, random)) return text
      const tail = Array.from(text).slice(-action.chars).join('')
      return text + tail.repeat(action.times)
    }
    case 'erodeText':
      return Array.from(text)
        .map((char) => (/\s/.test(char) || random() >= action.rate ? char : action.replacement))
        .join('')
  }
}


/**
 * 読み上げ文の先頭にある名前部分だけを加工する。
 * ユーザー名を読み上げるかはわんコメ側の設定次第で、speechText の形式も
 * 設定で変わる (名前+区切り+本文 / 本文だけ)。そのため、先頭が元の名前で
 * 始まり、直後が区切り (空白・句読点・敬称など) のときだけ名前部分とみなす。
 * 本文中に偶然含まれる名前や、名前なし設定の speechText は変更しない。
 * transform は名前部分と残りを受け取り、置き換え後の先頭部分を返す (null なら変更なし)。
 */
const SPEECH_HONORIFIC = /^(?:さん|様|さま|ちゃん|くん|君|氏)/
const SPEECH_NAME_SEPARATOR = /^[\s:：、。，．・「」『』()（）【】\[\]<>＜＞|｜/／\\~〜…!！?？-]/
function transformSpeechNamePrefix(
  speechText: string,
  originalNames: readonly (string | undefined)[],
  transform: (matchedName: string, rest: string) => string | null
): string {
  const candidates = [...new Set(originalNames.filter((n): n is string => !!n))].sort((a, b) => b.length - a.length)
  for (const original of candidates) {
    if (!speechText.startsWith(original)) continue
    const rest = speechText.slice(original.length)
    if (rest === '' || SPEECH_NAME_SEPARATOR.test(rest) || SPEECH_HONORIFIC.test(rest)) {
      return transform(original, rest) ?? speechText
    }
  }
  return speechText
}

/** 既に敬称が付いている名前か (二重付け防止) */
const NAME_HONORIFIC_SUFFIX = /(?:さん|様|さま|ちゃん|くん|君|氏)$/

/**
 * 有効なルールを順に適用する。
 * - 条件に当たったルールの動作を、登録順に実行する (本文加工は重ねがけできる)
 * - hide に当たったら false を返し、後続ルールは実行しない
 * - renameFromTag は、指定タグの値があれば表示名を差し替える (無ければ元の名前)。
 *   読み上げ文の先頭に元の名前がある場合 (名前読み上げ設定) は、その部分も差し替える
 * - 本文加工は表示本文と読み上げ文の両方へ同じ加工を適用する
 * - appendNameSuffix は表示名に接尾辞 (敬称など) を付ける。既に敬称が付いていれば付けない。
 *   読み上げ文も、先頭の名前部分がある場合だけ付ける
 * - muteSpeech は読み上げ文だけ空にする (表示は残す)
 */
export async function runCommentFilters(
  comment: Comment,
  omiken: OmikenCommentType,
  now: number = Date.now(),
  random: () => number = Math.random
): Promise<Comment | false> {
  const rules = activeRules(now)
  if (rules.length === 0) return comment

  // 同じタグキーを何度も読まない
  const tagCache = new Map<string, Promise<string | undefined>>()
  const getTag = (key: string): Promise<string | undefined> => {
    let cached = tagCache.get(key)
    if (!cached) {
      cached = getUserStatsTag(omiken.userId, key)
      tagCache.set(key, cached)
    }
    return cached
  }

  for (const rule of rules) {
    if (!matchesWhen(rule.when, await getTag(rule.when.tagKey))) continue
    const action = rule.action
    switch (action.type) {
      case 'hide':
        return false
      case 'renameFromTag': {
        const name = await getTag(action.tagKey)
        if (name) {
          const originalNames = [comment.data.displayName, comment.data.nickname, comment.data.name]
          comment.data.name = name
          comment.data.displayName = name
          comment.data.nickname = name
          if (comment.data.speechText) {
            comment.data.speechText = transformSpeechNamePrefix(
              comment.data.speechText,
              originalNames,
              (_matched, rest) => name + rest
            )
          }
        }
        break
      }
      case 'appendNameSuffix': {
        const originalNames = [comment.data.displayName, comment.data.nickname, comment.data.name]
        const withSuffix = (value: string | undefined): string | undefined =>
          value && !value.endsWith(action.suffix) && !NAME_HONORIFIC_SUFFIX.test(value) ? value + action.suffix : value
        comment.data.name = withSuffix(comment.data.name) ?? comment.data.name
        comment.data.displayName = withSuffix(comment.data.displayName)
        comment.data.nickname = withSuffix(comment.data.nickname)
        if (comment.data.speechText) {
          comment.data.speechText = transformSpeechNamePrefix(
            comment.data.speechText,
            originalNames,
            (matched, rest) =>
              matched.endsWith(action.suffix) || NAME_HONORIFIC_SUFFIX.test(matched) || SPEECH_HONORIFIC.test(rest)
                ? null
                : matched + action.suffix + rest
          )
        }
        break
      }
      case 'muteSpeech':
        comment.data.speechText = ''
        break
      default: {
        const original = comment.data.comment
        const processed = applyTextAction(original, action, random)
        comment.data.comment = processed
        if (comment.data.speechText) {
          // 表示と読み上げの原文が同じなら、加工結果も同じにする (確率判定の食い違い防止)
          comment.data.speechText =
            comment.data.speechText === original ? processed : applyTextAction(comment.data.speechText, action, random)
        }
      }
    }
  }
  return comment
}

/** テスト用: 全所有者のルールを消す */
export function clearCommentFilters(): void {
  owners.clear()
}
