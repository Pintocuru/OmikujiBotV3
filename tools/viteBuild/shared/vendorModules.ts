// tools/viteBuild/shared/vendorModules.ts
// vendor.js (全 entry 共通) に束ねるライブラリの一覧 (唯一の定義)
// - 各 entry のビルド (viteConfig.ts) は、ここの module を external + globals として扱う
// - vendor.ts は、ここの global 名で window に公開する (型で過不足を検出する)
// 追加するときは、ここに足したあと vendor.ts の `exposed` にも足す (足し忘れは型エラーになる)
export const VENDOR_MODULES = [
  { module: 'axios', global: 'OmikujiAxios' },
  { module: '@vueuse/motion', global: 'OmikujiMotion' },
  { module: 'expr-eval-fork', global: 'OmikujiExprEval' },
] as const

export type VendorGlobal = (typeof VENDOR_MODULES)[number]['global']

/** module 名 → global 名 (rolldown の output.globals 用) */
export const VENDOR_GLOBALS: Record<string, string> = Object.fromEntries(
  VENDOR_MODULES.map(({ module, global }) => [module, global])
)
