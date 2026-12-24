// src/types/engine/placeholder/DefaultPlaceholders.ts
import z from 'zod'

/**
 * プレースホルダー一覧
 * slot:'comment'（コメントイベントのみ）と slot:'event'（全体）
 */
export const defaultPlaceholderLabel = [
  'viewer',
  'upVote',
  'follower',
  'lc',
  'commenter',
  'syoken',
  'eventKind',
  'eventPhase',
  'eventMessage',
  'eventUser',
  'waitingName',
  'waitingTiming',
  'waitingCount',
  'setListTitle',
  'setListName',
  'setListTiming',
  'sheet1',
  'sheet2',
  'sheet3',
  'sheet4',
  'sheet5',
  'surveyTitle',
  'surveyTotal',
  'surveyResult',
  'user',
  'userId',
  'price',
  'giftCount',
  'tc',
] as const

export type DefaultPlaceholders = (typeof defaultPlaceholderLabel)[number]

export const defaultPlaceholders = [...defaultPlaceholderLabel] as DefaultPlaceholders[]

/**
 * Meta プレースホルダー
 */
export const DefaultPlaceholdersMetaSchema = z.object({
  viewer: z.coerce.number().default(0).catch(0),
  upVote: z.coerce.number().default(0).catch(0),
  follower: z.coerce.number().default(0).catch(0),
  commenter: z.coerce.number().default(0).catch(0),
  syoken: z.coerce.number().default(0).catch(0),
  eventKind: z.string().default('').catch(''),
  eventPhase: z.string().default('').catch(''),
  eventMessage: z.string().default('').catch(''),
  eventUser: z.string().default('').catch(''),
  waitingName: z.string().default('').catch(''),
  waitingTiming: z.string().default('').catch(''),
  waitingCount: z.coerce.number().default(0).catch(0),
  setListTitle: z.string().default('').catch(''),
  setListName: z.string().default('').catch(''),
  setListTiming: z.string().default('').catch(''),
  sheet1: z.string().default('').catch(''),
  sheet2: z.string().default('').catch(''),
  sheet3: z.string().default('').catch(''),
  sheet4: z.string().default('').catch(''),
  sheet5: z.string().default('').catch(''),
  surveyTitle: z.string().default('').catch(''),
  surveyTotal: z.coerce.number().default(0).catch(0),
  surveyResult: z.string().default('').catch(''),
})

export const DefaultPlaceholdersCommentSchema = z.object({
  user: z.string().default('Test User').catch('Test User'),
  userId: z.string().default('test').catch('test'),
  price: z.coerce.number().default(0).catch(0),
  giftCount: z.coerce.number().default(0).catch(0),
  tc: z.coerce.number().default(0).catch(0),
  lc: z.coerce.number().default(0).catch(0),
  ...DefaultPlaceholdersMetaSchema.shape,
})
