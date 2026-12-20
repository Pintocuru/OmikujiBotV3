// src/common/MockUser/MockGenerators.ts
import { BotMessageRankingSchema, BotMessageRankingType } from '@/types/generator'
import { UserStatsRecord, UserStatsRecordSchema } from '@/types/api'
import { LocaleType } from '@/types/OmikujiData/'
import { MOCK_USER_POOL_MAX, RANKING_POINTS_RANGE, SUFFIX_PROBABILITY, USER_STATS_RANGES } from './MockConstants'
import { MOCK_FAMILY_NAME_JA_LIST, MOCK_USER_GIVEN_JA_LIST } from './maps/MockUserJaMaps'
import { MOCK_FAMILY_NAME_EN_LIST, MOCK_GIVEN_NAME_EN_LIST } from './maps/MockUserEnMaps'
import { NAME_SUFFIXES } from './maps/MockUserMaps'

type DummyRankingSettings = { limit?: number; sortOrder?: 'high' | 'low' | 'new' }

// 言語を足すときは、maps/ の名前リストを作ってここへ追加する (Ko / Th / Zh は作成済み。対応する言語の追加時に使う)
const GIVEN_NAME_LIST_MAP: Record<LocaleType, readonly string[]> = {
  ja: MOCK_USER_GIVEN_JA_LIST,
  en: MOCK_GIVEN_NAME_EN_LIST,
}

const FAMILY_NAME_LIST_MAP: Record<LocaleType, readonly string[]> = {
  ja: MOCK_FAMILY_NAME_JA_LIST,
  en: MOCK_FAMILY_NAME_EN_LIST,
}

const FALLBACK_LOCALE: LocaleType = 'ja'

const randInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min
const pickRandom = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

const pickGivenName = (locale: LocaleType): string => {
  const list = GIVEN_NAME_LIST_MAP[locale] ?? GIVEN_NAME_LIST_MAP[FALLBACK_LOCALE]
  return pickRandom(list)
}

const pickFamilyName = (locale: LocaleType): string | undefined => {
  const list = FAMILY_NAME_LIST_MAP[locale] ?? FAMILY_NAME_LIST_MAP[FALLBACK_LOCALE]
  return list.length > 0 ? pickRandom(list) : undefined
}

const buildUserName = (locale: LocaleType): string => {
  const baseName = pickGivenName(locale)
  const familyName = Math.random() < SUFFIX_PROBABILITY ? pickFamilyName(locale) : undefined
  const nameWithFamily = familyName ? `${familyName} ${baseName}` : baseName

  if (Math.random() < SUFFIX_PROBABILITY) {
    const suffix = pickRandom(NAME_SUFFIXES)
    return nameWithFamily + suffix
  }
  return nameWithFamily
}

const givenNameCount = (locale: LocaleType): number =>
  (GIVEN_NAME_LIST_MAP[locale] ?? GIVEN_NAME_LIST_MAP[FALLBACK_LOCALE]).length

const LAST_COMMENTS: Record<LocaleType, readonly string[]> = {
  ja: ['こんにちは！', 'おつかれさまです', '888888', '初見です、よろしくお願いします', 'すごい！'],
  en: ['Hello!', 'Thanks for the stream!', 'Nice!', 'First time here. Nice to meet you!', 'Amazing!'],
}

export const generateDummyUserStats = (count: number, locale: LocaleType = 'ja'): UserStatsRecord[] => {
  const { tc, no, score, giftPrice } = USER_STATS_RANGES
  const maxCount = Math.min(count, MOCK_USER_POOL_MAX)
  let previewIdCounter = 0

  return Array.from({ length: maxCount }, () => {
    const userName = buildUserName(locale)
    return UserStatsRecordSchema.parse({
      userName,
      userId: `${userName}-${previewIdCounter++}`,
      isSyoken: Math.random() < 0.05,
      tc: randInt(tc.min, tc.max),
      no: randInt(no.min, no.max),
      score: randInt(score.min, score.max),
      lastComment: pickRandom(LAST_COMMENTS[locale] ?? LAST_COMMENTS[FALLBACK_LOCALE]),
      tags: {},
      giftPrice: Math.random() < giftPrice.zeroProbability ? 0 : randInt(giftPrice.min, giftPrice.max),
    })
  })
}

export const generateDummyMessages = (
  settings: DummyRankingSettings,
  locale: LocaleType = 'ja'
): BotMessageRankingType[] => {
  const count = settings.limit ?? 10
  const usedNames = new Set<string>()
  const { min, max } = RANKING_POINTS_RANGE
  const nameLimit = givenNameCount(locale)

  const messages: BotMessageRankingType[] = Array.from({ length: count }, () => {
    let listName: string
    do {
      listName = pickGivenName(locale)
    } while (usedNames.has(listName) && usedNames.size < nameLimit)
    usedNames.add(listName)

    const points = randInt(min, max)
    return BotMessageRankingSchema.parse({
      user: { userName: listName, userId: listName },
      slots: { listName, label: String(points), score: points },
    })
  })

  switch (settings.sortOrder) {
    case 'high':
      return messages.sort((a, b) => b.slots.score - a.slots.score)
    case 'low':
      return messages.sort((a, b) => a.slots.score - b.slots.score)
    case 'new':
    default:
      return messages
  }
}
