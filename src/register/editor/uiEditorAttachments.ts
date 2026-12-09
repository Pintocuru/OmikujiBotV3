// src/register/editor/uiEditorAttachments.ts
// UI kind → エディター定義の添付表。このモジュールは、エディター側の入口(startEditor / テスト)からしか
// import されない。配信画面(main.ts)の配布ビルドはコード分割をしないため、ここから import すると
// エディターのコードが OBS 配布物に同梱される(loaders は lazy import なので、このモジュール自体も
// 配信画面側からは import しないこと)
import type { Manifest } from '@/register/manifest/defineManifest'
import type { UiEditorEntry, UiDefinition } from '@/register/define/defineUi'
import { collectManifestEditorProblems, collectManifestUis } from '@/register/manifest/registerManifest'
import type { UiKind } from '@/types/OmikujiData'

/** 本体の既知 UI のエディター添付。Product 固有 UI は registerUiEditorAttachment() で追加する */
const attachments: Partial<Record<UiKind, UiEditorEntry>> = {
  characterStage: {
    editor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageEditor.vue'),
    slotsEditor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageSlotsEditor.vue'),
    preview: () => import('@/ui/bot/CharacterStage/editor/CharacterStagePreview.vue'),
  },
  commentBubble: () => import('@/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue'),
  cookieCounter: () => import('@/ui/counter/CookieCounter/editor/CookieCounterEditor.vue'),
  gameRanking: {
    editor: () => import('@/ui/game/GameRanking/editor/GameRankingEditor.vue'),
    preview: () => import('@/ui/game/GameRanking/editor/GameRankingMessagePreview.vue'),
  },
  kujibikiPanel: {
    editor: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelEditor.vue'),
    preview: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelMessagePreview.vue'),
  },
  userComment: () => import('@/ui/comment/UserComment/editor/UserCommentEditor.vue'),
  userBoard: () => import('@/ui/user/UserBoard/editor/UserBoardEditor.vue'),
}

/** Product 固有 UI などのエディター添付を登録する(二重登録は例外) */
export const registerUiEditorAttachment = (kind: UiKind, entry: UiEditorEntry): void => {
  if (attachments[kind]) throw new Error(`UI ${kind}: エディターの添付が二重登録されています`)
  attachments[kind] = entry
}

/**
 * manifest のレイアウトが使う UI のエディター定義を、添付表から導出する。
 * 過不足(未登録の添付)があれば、何も返さずに例外にする
 */
export const resolveManifestEditors = (manifest: Manifest): UiDefinition[] => {
  const editors: UiDefinition[] = []
  const problems: string[] = []
  for (const ui of collectManifestUis(manifest)) {
    const entry = attachments[ui.kind]
    if (!entry) {
      problems.push(`${ui.kind}: エディターの添付が未登録(uiEditorAttachments に追加してください)`)
      continue
    }
    editors.push({ ...ui, editor: entry })
  }
  if (problems.length > 0) {
    throw new Error(`エディターの登録に問題があります:\n${problems.map((p) => `- ${p}`).join('\n')}`)
  }
  const excess = collectManifestEditorProblems(manifest, editors)
  if (excess.length > 0) {
    throw new Error(`エディターの登録に問題があります:\n${excess.map((p) => `- ${p}`).join('\n')}`)
  }
  return editors
}
