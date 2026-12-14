// src/ui/comment/UserComment/scripts/userCommentName.ts

export const ANONYMOUS_NAME = '名無しさん'

export function resolveCommentName(user: { userName: string }): string {
  return user.userName.trim() || ANONYMOUS_NAME
}

export function resolveCommentTitle(title: string | undefined): string {
  return (title ?? '').trim()
}

/**
 * 設定されたタグキーに対応する値を、設定順に返す。
 * 空のキー・重複したキー・空の値は表示しない。
 */
export function resolveCommentTags(
  tagKeys: readonly string[],
  tags: Readonly<Record<string, string>> | undefined
): string[] {
  if (!tags) return []
  const seenKeys = new Set<string>()
  const values: string[] = []
  for (const rawKey of tagKeys) {
    const key = rawKey.trim()
    if (!key || seenKeys.has(key)) continue
    seenKeys.add(key)
    const value = (tags[key] ?? '').trim()
    if (value) values.push(value)
  }
  return values
}
