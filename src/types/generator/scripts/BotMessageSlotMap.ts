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
  'motion',
  'clearPrevious',
  'motionDuration',
  'anchor',
] as const
export type CharacterStageSlotKey = (typeof CharacterStageSlotKeys)[number]

/**
 * UI ごとの「投稿メッセージの仕様」
 */
export type UiMessageSpec = {
  /**
   * 'comment' は commentBubble 専用(表示と投稿が一体の例外)。
   * それ以外の UI は false にして slots で表示し、投稿は投稿stepが担う。
   * 'character' は characterStage がキャラクター運搬に使う
   */
  bubble: 'comment' | 'character' | false
  slots: readonly string[]
  /** bubble を使わないがキャラクター選択を使う UI(FlashBanner など) */
  usesCharacter?: boolean
  /** slots が空でも投稿を受け取る UI(FlightSeat のように到着だけを受け取る) */
  acceptsEmptyMessage?: boolean
  /**
   * 投稿stepを追加するとき、初期messageに参照を並べる slot(省略時は slots 全部)。
   * score のような投稿文に要らない slot はここから外す
   */
  postSlots?: readonly string[]
  /** 初期messageで slot 参照をつなぐ区切り(省略時は半角スペース) */
  postSeparator?: string
}

export const UiMessageSpecs: Partial<Record<UiKind, UiMessageSpec>> = {
  characterStage: { bubble: 'character', slots: CharacterStageSlotKeys },
  commentBubble: { bubble: 'comment', slots: [] },
  // 表示は slots のみ。投稿・読み上げは投稿step(post)が担う
  kujibikiPanel: {
    bubble: false,
    slots: KujibikiSlotKeys,
    postSlots: ['result', 'detail', 'subResult', 'subDetail'],
  },
  gameRanking: { bubble: false, slots: RankingSlotKeys },
}

export const getUiMessageSpec = (kind: UiKind): UiMessageSpec | undefined => UiMessageSpecs[kind]

/** 投稿を受け取れる UI か (editor の UI 選択に出すか) */
export const acceptsPost = (kind: UiKind): boolean => {
  const spec = getUiMessageSpec(kind)
  return !!spec?.bubble || (spec?.slots.length ?? 0) > 0 || !!spec?.acceptsEmptyMessage
}

export const postUiKinds: UiKind[] = []

const refreshPostUiKinds = () => {
  postUiKinds.splice(0, postUiKinds.length, ...(Object.keys(UiMessageSpecs) as UiKind[]).filter(acceptsPost))
}

refreshPostUiKinds()

export const registerUiMessageSpecs = (specs: Partial<Record<UiKind, UiMessageSpec>>) => {
  for (const [kind, spec] of Object.entries(specs)) {
    // bubble: 'comment' は commentBubble だけの例外。それ以外の UI は slots で表示する
    if (kind !== 'commentBubble' && spec?.bubble === 'comment') {
      throw new Error(
        `UI "${kind}" は bubble: 'comment' を使えません。commentBubble 以外の UI は bubble: false にして、` +
          '表示内容を slots で受け取り、わんコメへの投稿は投稿step(post)を使ってください'
      )
    }
  }
  Object.assign(UiMessageSpecs, specs)
  refreshPostUiKinds()
}
