// src/console/control/UsersConsole/scripts/draftKey.ts
// 編集中の一覧 (バッジ・タグ) の行に、消しても変わらない key を付ける
// 行は同じオブジェクトのまま入力・削除されるので、オブジェクトごとに番号を覚えておけばよい (index を key にすると、途中の行を消したとき入力欄が入れ替わる)
const keys = new WeakMap<object, number>()
let seq = 0

export const draftKeyOf = (row: object): number => {
  let key = keys.get(row)
  if (key === undefined) {
    key = ++seq
    keys.set(row, key)
  }
  return key
}
