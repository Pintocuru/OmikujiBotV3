// src/productStub/register/registerPrivate.ts
// Product サブモジュール (products/) が無い本体単体チェック用のスタブ。
// tsconfig の paths が products/src を先に探すため、Product がある環境では実物が使われ、ここは読まれない。
// 実行時も、Product が無い環境では showProductPresets が false になり、この import 自体が走らない。

/** 本体単体では Product 側の登録はない */
export const registerAllPrivate = (): void => {
  // ( ´∀｀)＜ぬるぽ
}
