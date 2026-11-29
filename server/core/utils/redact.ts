// server/core/utils/redact.ts
// ログに出す文字列から、秘密情報 (API キー・認証トークン) を取り除く

const REDACTED = '[REDACTED]'

/**
 * 秘密情報をマスクした文字列を返す
 * - secrets: 実際のキー文字列。完全一致で置換する (最も確実。JSON 内のエスケープ形も対象)
 * - そのほか、Bearer トークン・api key の値・代表的なキー形式 (sk-… / AIza…) を、パターンでマスクする
 * 長さで切り詰める場合は、マスクしてから切ること (先に切ると、キーが途中で切れて一致しなくなる)
 */
export const redactSecrets = (text: string, secrets: readonly string[] = []): string => {
  const targets = secrets
    .filter((secret) => secret !== '')
    .flatMap((secret) => [secret, JSON.stringify(secret).slice(1, -1)])
    .sort((a, b) => b.length - a.length) // 長いものから (短いキーが長いキーの一部でも、取り残さない)

  let result = text
  for (const target of targets) result = result.split(target).join(REDACTED)

  return result
    .replace(/(Bearer\s+)[^\s"',;]+/gi, `$1${REDACTED}`)
    .replace(/(api[_\s-]?key["']?\s*[:=]\s*["']?)[^\s,"'&;}]+/gi, `$1${REDACTED}`)
    .replace(/\bsk-[A-Za-z0-9_-]{8,}/g, REDACTED)
    .replace(/\bAIza[0-9A-Za-z_-]{20,}/g, REDACTED)
}
