// src/ui/bot/CommentBubble/components/mini/register.ts
import type { BubbleComponentOf } from '@/types/ui'
import {
  registerCommentBubbleComponents,
  type CommentBubbleComponent,
} from '@/ui/bot/CommentBubble/CommentBubbleRegistry'

/**
 * CommentBubble ミニセット(画面の隅に置く、小さなフキダシ)
 */
const miniComponents = {
  miniLeft: {
    labelKey: 'uiComponents.commentBubble.miniLeft.label',
    hasCharacter: true,
    loader: () => import('./MiniLeft.vue'),
  },
  miniRight: {
    labelKey: 'uiComponents.commentBubble.miniRight.label',
    hasCharacter: true,
    loader: () => import('./MiniRight.vue'),
  },
} satisfies Record<BubbleComponentOf<'mini'>, CommentBubbleComponent>

export const registerMiniBubbleComponents = (select: ReadonlySet<string>) =>
  registerCommentBubbleComponents({ mini: miniComponents }, select)
