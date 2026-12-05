// src/console/control/UsersConsole/scripts/userTags.ts
// 汎用タグ (Record<string,string>) の表示・手動編集用の変換と検証 (純粋関数)
import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'

export interface UserTagDraft {
  key: string
  value: string
}

export type UserTagDraftError = 'empty-key' | 'key-too-long' | 'unsafe-key' | 'value-too-long' | 'duplicate-key'

export type BuildUserTagsResult =
  { tags: Record<string, string>; error?: undefined } | { tags?: undefined; error: UserTagDraftError }

/** 表示順を安定させるため、key 順に並べる */
export function userTagEntries(tags: Record<string, string>): UserTagDraft[] {
  return Object.entries(tags)
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => a.key.localeCompare(b.key))
}

export function userTagDrafts(tags: Record<string, string>): UserTagDraft[] {
  return userTagEntries(tags)
}

/**
 * 編集欄の下書きを保存用の Record にする。
 * key の前後の空白は取り除く。value は空文字も含め、そのまま保持する。
 * key・value とも空の行は、追加途中の行として無視する。
 */
export function buildUserTags(drafts: readonly UserTagDraft[]): BuildUserTagsResult {
  const tags: Record<string, string> = {}
  for (const draft of drafts) {
    const key = draft.key.trim()
    if (key === '' && draft.value === '') continue
    if (key === '') return { error: 'empty-key' }
    if (key.length > USER_TAG_KEY_MAX_LENGTH) return { error: 'key-too-long' }
    if (key === '__proto__') return { error: 'unsafe-key' }
    if (draft.value.length > USER_TAG_VALUE_MAX_LENGTH) return { error: 'value-too-long' }
    if (Object.hasOwn(tags, key)) return { error: 'duplicate-key' }
    tags[key] = draft.value
  }
  return { tags }
}

export function sameUserTags(a: Record<string, string>, b: Record<string, string>): boolean {
  const aKeys = Object.keys(a)
  if (aKeys.length !== Object.keys(b).length) return false
  return aKeys.every((key) => Object.hasOwn(b, key) && a[key] === b[key])
}
