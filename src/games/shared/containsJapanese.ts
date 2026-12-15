// src/games/shared/containsJapanese.ts

/** ひらがな・カタカナ・漢字・全角の句読点/記号を含むか。en/ko の出力に日本語が混ざっていないかのテスト用 */
export const containsJapanese = (text: string): boolean =>
  /[\u3000-\u303f\u3040-\u30ff\u4e00-\u9fff\uff00-\uffef]/.test(text)
