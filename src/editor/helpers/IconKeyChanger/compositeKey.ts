// src/editor/helpers/IconKeyChanger/compositeKey.ts
// iconKey のマッピング・使用回数で使う (characterKey, iconKey) の複合キー。
// 区切り文字を使うと characterKey / iconKey に含まれる ':' などで曖昧になるため、JSON 配列で表す。

export const toCompositeKey = (characterKey: string, iconKey: string): string => JSON.stringify([characterKey, iconKey])

export const parseCompositeKey = (compositeKey: string): { characterKey: string; iconKey: string } => {
  try {
    const [characterKey, iconKey] = JSON.parse(compositeKey) as [string, string]
    return { characterKey: String(characterKey), iconKey: String(iconKey) }
  } catch {
    return { characterKey: compositeKey, iconKey: '' }
  }
}
