// src/ui/comment/UserComment/components/standard/register.ts
import type { UserCommentComponentOf } from '@/types/ui/comment/UserCommentSchema'
import {
  registerUserCommentComponents,
  type UserCommentComponentDefinition,
} from '@/ui/comment/UserComment/UserCommentRegistry'

/**
 * UserComment 標準セット
 */
const standardComponents = {
  standard: {
    labelKey: 'uiComponents.userComment.standard.label',
    loader: () => import('./Standard.vue'),
  },
} satisfies Record<UserCommentComponentOf<'standard'>, UserCommentComponentDefinition>

export const registerStandardUserCommentComponents = (select: ReadonlySet<string>) =>
  registerUserCommentComponents({ standard: standardComponents }, select)
