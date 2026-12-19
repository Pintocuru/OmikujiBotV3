// tools/viteBuild/utils/outputName.ts
// 出力フォルダ (dist/<id>_<version>) の名前に関する共通処理

/** ファイル名に使えない文字を _ にする */
export const sanitizeName = (str: string) => str.replace(/[<>:"/\\|?*]/g, '_')

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * パッケージ (id = key + variant) の出力フォルダ名かどうか (バージョン違いも含む)
 * 出力名は `<id>_<version>` で version は数字始まり。`Foo` と `Foo_Bar` のような名前の前方一致を避けるため、`_` の直後が数字のものだけを対象にする
 */
export const isOutputOfPackage = (id: string, name: string): boolean =>
  new RegExp(`^${escapeRegExp(sanitizeName(id))}_\\d`).test(name)
