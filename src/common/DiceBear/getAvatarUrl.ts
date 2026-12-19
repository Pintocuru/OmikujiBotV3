// src/common/DiceBear/getAvatarUrl.ts

const AVATAR_STYLES = ['bottts', 'lorelei', 'notionists', 'open-peeps', 'pixel-art']

/** キーが無いとき (匿名) の種。毎回違う絵にならないよう固定する */
const ANONYMOUS_KEY = 'anonymous'

/** 文字列から 53bit のハッシュを作る (cyrb53。同じ文字列は、いつも同じ値) */
const hash53 = (str: string, salt = 0): number => {
  let h1 = 0xdeadbeef ^ salt
  let h2 = 0x41c6ce57 ^ salt
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

/**
 * ユーザーのアバター画像 URL (DiceBear 9.x 固定。同じキーなら、いつも同じ絵)
 * @param userKey ユーザーを区別するキー。userId を渡す (名前は変わる・重なることがあるため)
 *
 * DiceBear (外部サービス) へ送るのは、キーそのものではなく、そのハッシュ値だけ。
 * 視聴者の名前や ID は外に出ない。キーが空のときは、固定の匿名アバターにする
 */
export const getAvatarUrl = (userKey?: string) => {
  const key = userKey?.trim() || ANONYMOUS_KEY
  const style = AVATAR_STYLES[hash53(key, 1) % AVATAR_STYLES.length]
  const seed = hash53(key).toString(16)
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${seed}&size=32`
}
