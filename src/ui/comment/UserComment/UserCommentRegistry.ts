// src/ui/comment/UserComment/UserCommentRegistry.ts
import {
  getUiComponent,
  getUiComponentSets,
  hasUiComponent,
  registerUiComponents,
  type UiComponentDefinition,
  type UiComponentSets,
} from '@/ui/common/uiComponentRegistry'
import type { UserCommentComponent } from '@/types/ui/comment/UserCommentSchema'

const UI_NAME = 'userComment'

/**
 * 表示データの出所
 * - botMessages: BOTが反応したコメントと結果(既定)
 * - allComments: 受信した全コメント
 */
export type UserCommentSource = 'botMessages' | 'allComments'
export type UserCommentComponentMeta = {
  source?: UserCommentSource
}
export type UserCommentComponentDefinition = UiComponentDefinition<UserCommentComponentMeta>
export type UserCommentComponentDefinitionSets = UiComponentSets<UserCommentComponentMeta>

export const registerUserCommentComponents = (sets: UserCommentComponentDefinitionSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getUserCommentComponentSets = () => getUiComponentSets<UserCommentComponentMeta>(UI_NAME)
export const getUserCommentComponent = (id: string) => getUiComponent<UserCommentComponentMeta>(UI_NAME, id)
export const isKnownUserCommentComponent = (id: string): id is UserCommentComponent => hasUiComponent(UI_NAME, id)
