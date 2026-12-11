// src/ui/bot/CommentBubble/components/bubble/register.ts
import type { BubbleComponentOf } from '@/types/ui'
import {
  registerCommentBubbleComponents,
  type CommentBubbleComponent,
} from '@/ui/bot/CommentBubble/CommentBubbleRegistry'

/**
 * CommentBubble フキダシセット
 */
const bubbleComponents = {
  standard: {
    labelKey: 'uiComponents.commentBubble.standard.label',
    hasCharacter: true,
    loader: () => import('./Standard.vue'),
  },
  left: { labelKey: 'uiComponents.commentBubble.left.label', hasCharacter: true, loader: () => import('./Left.vue') },
  right: {
    labelKey: 'uiComponents.commentBubble.right.label',
    hasCharacter: true,
    loader: () => import('./Right.vue'),
  },
} satisfies Record<BubbleComponentOf<'bubble'>, CommentBubbleComponent>

export const registerBubbleBubbleComponents = (select: ReadonlySet<string>) =>
  registerCommentBubbleComponents({ bubble: bubbleComponents }, select)
