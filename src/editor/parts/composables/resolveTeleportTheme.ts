// src/editor/parts/composables/resolveTeleportTheme.ts
// Teleport 先(body など)には data-theme が届かないので、元の位置のテーマを取り出して引き継ぐ。
// origin に最も近い data-theme を優先し、無ければ <html> の値を使う
export const resolveTeleportTheme = (origin?: Element | null): string | undefined =>
  origin?.closest('[data-theme]')?.getAttribute('data-theme') ??
  document.documentElement.getAttribute('data-theme') ??
  undefined
