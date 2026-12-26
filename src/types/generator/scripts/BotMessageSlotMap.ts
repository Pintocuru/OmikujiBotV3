// src/types/generator/scripts/BotMessageSlotMap.ts
import type { UiKind } from '@/types/OmikujiData'

/**
 * slots のキー名(UI ごと)。意味・表示名は i18n(uiSettings.slots.<UI名>.<キー>.title / .description)
 * 注意: キー名は保存データ・評価ブロックに残るため、改名には保存データの変換が要る。
 * 追加は新しいキー名で、廃止はキーを外すだけ(データ側の未知キーは editor が知らせる)。
 */

/** userComment (reply: BOTの返信文。元のコメントは origin から表示する) */
export const UserCommentSlotKeys = ['reply'] as const
export type UserCommentSlotKey = (typeof UserCommentSlotKeys)[number]

/** gameRanking */
export const RankingSlotKeys = ['gameKey', 'listName', 'symbol', 'scoreText', 'score'] as const
export type RankingSlotKey = (typeof RankingSlotKeys)[number]

/** kujibikiPanel (score: 運勢などの比較用の数値文字列。GameLog の score になる。未設定・不正値は 0) */
export const KujibikiSlotKeys = ['result', 'detail', 'subResult', 'subDetail', 'score'] as const
export type KujibikiSlotKey = (typeof KujibikiSlotKeys)[number]

/**
 * characterStage(キャラ画像だけを表示する演出用 UI)
 * - 値は文字列で届く(editor・評価ブロック経由)ことがあるため、UI 側で number / boolean に変換する
 * - 空の slot は、既定値(resolveStageSlots の STAGE_DEFAULTS)にフォールバックする
 * - 位置は % (X は左端が 0、Y は上端が 0)。キャラ画像のどの点をその位置に置くかは anchor で決める
 */
export const CharacterStageSlotKeys = [
  'seconds',
  'xMin',
  'xMax',
  'yMin',
  'yMax',
  'scale',
  'enterMotion',
  'leaveMotion',
  'clearPrevious',
  'motionDuration',
  'anchor',
] as const
export type CharacterStageSlotKey = (typeof CharacterStageSlotKeys)[number]

/**
 * UI ごとの「投稿メッセージの仕様」
 */
export type UiMessageSpec = {
  slots: readonly string[]
  /** キャラクター選択を使う UI */
  usesCharacter?: boolean
  /** slots が空でも投稿を受け取る UI(FlightSeat のように到着だけを受け取る) */
  acceptsEmptyMessage?: boolean
  /**
   * 投稿文に入れる slot。宣言がある UI だけ、message step の投稿 ON/OFF を使える。
   * 投稿stepの初期messageに並べる slot でもある (省略時は slots 全部)
   */
  postSlots?: readonly string[]
  /** 新規 message step の投稿を ON にする (postSlots が必要) */
  postByDefault?: boolean
  /** 投稿文で slot をつなぐ区切り(省略時は半角スペース) */
  postSeparator?: string
}

export const UiMessageSpecs: Partial<Record<UiKind, UiMessageSpec>> = {
  characterStage: { slots: CharacterStageSlotKeys, usesCharacter: true },
  commentBubble: { slots: ['message'], postSlots: ['message'], postByDefault: true, usesCharacter: true },
  kujibikiPanel: {
    slots: KujibikiSlotKeys,
    postSlots: ['result', 'detail', 'subResult', 'subDetail'],
  },
  gameRanking: { slots: RankingSlotKeys },
}

export const getUiMessageSpec = (kind: UiKind): UiMessageSpec | undefined => UiMessageSpecs[kind]

/** 投稿を受け取れる UI か (editor の UI 選択に出すか) */
export const acceptsPost = (kind: UiKind): boolean => {
  const spec = getUiMessageSpec(kind)
  return (spec?.slots.length ?? 0) > 0 || !!spec?.acceptsEmptyMessage
}

export const postUiKinds: UiKind[] = []

const refreshPostUiKinds = () => {
  postUiKinds.splice(0, postUiKinds.length, ...(Object.keys(UiMessageSpecs) as UiKind[]).filter(acceptsPost))
}

refreshPostUiKinds()

export const registerUiMessageSpecs = (specs: Partial<Record<UiKind, UiMessageSpec>>) => {
  for (const [kind, spec] of Object.entries(specs)) {
    const postSlots = spec?.postSlots
    if (postSlots?.some((key) => !spec?.slots.includes(key))) {
      throw new Error(`UI "${kind}" の postSlots は、slots にある名前だけを指定してください`)
    }
    if (spec?.postByDefault && !postSlots?.length) {
      throw new Error(`UI "${kind}" の postByDefault には postSlots が必要です`)
    }
  }
  Object.assign(UiMessageSpecs, specs)
  refreshPostUiKinds()
}
