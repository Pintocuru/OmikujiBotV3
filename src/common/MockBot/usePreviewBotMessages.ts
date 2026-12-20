// src/common/MockBot/usePreviewBotMessages.ts
import { ref, type Ref } from 'vue'
import type { PreviewPreset } from './previewPresets'

let previewSeq = 0

/** プレビュー表示用のメッセージID(呼ぶたびに必ず新しいIDを返す) */
export const nextPreviewMessageId = (): string => `preview-${++previewSeq}`

/** UIごとに「プリセット1件 → 表示メッセージ1件(または複数)」の変換を渡す */
export type PreviewBotMessageBuild<T> = (preset: PreviewPreset, seq: number) => T[]

export type UsePreviewBotMessagesOptions<T> = {
  /** プリセットの選び方(指定しなければ text が空のプリセット) */
  selectPreset?: () => PreviewPreset
  /** add で積む位置('start' は先頭追加=新しいものを上に、'end' は末尾追加)。既定は 'end' */
  addPosition?: 'start' | 'end'
  /** 保持する件数の上限(超えた古い分を破棄) */
  max?: number
  /** メッセージIDを composable 側で毎回新規発番するか(既定 true。build が返した id は上書きされる) */
  issueIds?: boolean
  /** 初期表示(build の結果をそのまま入れる) */
  seed?: () => T[]
}

/**
 * プレビューで「押すたびに切り替わる」Bot投稿表示を共通化する。
 * サンプル配列の選択(循環/ランダム)は previewPresets 側、IDの毎回新規発番と
 * 表示メッセージ配列の組み立てはこの composable が担う。
 * UIごとに残すもの: slots への値の割り当て、表示コンポーネントへの渡し方、
 * わんコメ実投稿(TestComment固有)、タイマーによる自動消え(CharacterStage固有)。
 */
export function usePreviewBotMessages<T>(
  build: PreviewBotMessageBuild<T>,
  options: UsePreviewBotMessagesOptions<T> = {}
) {
  const { selectPreset, addPosition = 'end', max, issueIds = true, seed } = options

  const withNewIds = (messages: T[]): T[] =>
    // issueIds が true のときは build の結果の id を必ず新規発番に差し替える
    (issueIds ? messages.map((message) => ({ ...message, id: nextPreviewMessageId() })) : messages) as T[]

  const buildWith = (preset: PreviewPreset, seq: number): T[] => withNewIds(build(preset, seq))

  const current = ref<T[]>(seed ? withNewIds(seed()) : []) as Ref<T[]>

  /** 「押すたび」の切り替え(表示を build の結果で差し替える) */
  const next = () => {
    const seq = ++previewSeq
    current.value = buildWith(selectPreset ? selectPreset() : { text: '' }, seq)
  }

  /** 積み上げ型(GameRanking 等)向け。addPosition に従って追加する */
  const add = () => {
    const seq = ++previewSeq
    const added = buildWith(selectPreset ? selectPreset() : { text: '' }, seq)
    current.value = addPosition === 'start' ? [...added, ...current.value] : [...current.value, ...added]
    if (max !== undefined && current.value.length > max) {
      // 古い分を捨てる ('end' は先頭側が古く、'start' は末尾側が古い)
      current.value = addPosition === 'start' ? current.value.slice(0, max) : current.value.slice(-max)
    }
  }

  /** 空表示の確認用 */
  const clear = () => {
    current.value = []
  }

  /** アニメーションやり直し(IDが新しくなるので motion が再生される) */
  const replay = () => {
    next()
  }

  /** UI側でまとめて入れ替えたいとき用(locale 切替などの再生成) */
  const set = (messages: T[]) => {
    current.value = withNewIds(messages)
  }

  return { current, next, add, clear, replay, set }
}
