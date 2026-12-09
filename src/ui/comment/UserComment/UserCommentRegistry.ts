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
export type UserCommentComponentDefinition = UiComponentDefinition
export type UserCommentComponentDefinitionSets = UiComponentSets

export const registerUserCommentComponents = (sets: UserCommentComponentDefinitionSets, select: ReadonlySet<string>) =>
  registerUiComponents(UI_NAME, sets, select)
export const getUserCommentComponentSets = () => getUiComponentSets(UI_NAME)
export const getUserCommentComponent = (id: string) => getUiComponent(UI_NAME, id)
export const isKnownUserCommentComponent = (id: string): id is UserCommentComponent => hasUiComponent(UI_NAME, id)
