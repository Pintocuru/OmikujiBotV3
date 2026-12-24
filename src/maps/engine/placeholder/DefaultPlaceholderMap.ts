// src/maps/engine/placeholder/DefaultPlaceholderMap.ts
import type { DefaultPlaceholders } from '@/types/engine'

/**
 * デフォルトプレースホルダーの利用可能スロット
 */
export const defaultPlaceholderMap: Record<DefaultPlaceholders, 'comment' | 'event'> = {
  viewer: 'event',
  upVote: 'event',
  follower: 'event',
  lc: 'comment',
  tc: 'comment',
  commenter: 'event',
  syoken: 'event',
  eventKind: 'event',
  eventPhase: 'event',
  eventMessage: 'event',
  eventUser: 'event',
  waitingName: 'event',
  waitingTiming: 'event',
  waitingCount: 'event',
  setListTitle: 'event',
  setListName: 'event',
  setListTiming: 'event',
  sheet1: 'event',
  sheet2: 'event',
  sheet3: 'event',
  sheet4: 'event',
  sheet5: 'event',
  surveyTitle: 'event',
  surveyTotal: 'event',
  surveyResult: 'event',
  user: 'comment',
  userId: 'comment',
  price: 'comment',
  giftCount: 'comment',
}
