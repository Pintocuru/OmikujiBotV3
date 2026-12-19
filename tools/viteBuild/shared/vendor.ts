// tools/viteBuild/shared/vendor.ts
// 全 entry (main / editor / console) で重複していたライブラリを 1 回だけ束ねる。
// 各 entry のビルドでは external + globals で、ここが公開するグローバルを参照する。
//
// 注意: iife の external は、default import が「Node モード」の互換処理で包まれる。
//   import axios from 'axios' → グローバルオブジェクト自身が default になる (.default は見られない)
// そのため default 形式で使うライブラリは、default export そのものを公開する。
// (axios.AxiosError のような名前付き export も、default export 自身の持つプロパティで参照できる)
import './shared.css'
import axios from 'axios'
import * as motion from '@vueuse/motion'
import * as exprEval from 'expr-eval-fork'
import type { VendorGlobal } from './vendorModules'

// どちらの互換処理でも動くように、自分自身を default としても持たせる
const selfDefault = <T extends object>(value: T): T => Object.assign(value, { default: value })

// 名前付き import だけで使うライブラリは、名前空間をそのまま展開する
const named = (ns: object) => ({ ...ns, __esModule: true })

// 公開する global の一覧 (vendorModules.ts の VENDOR_MODULES と過不足があると型エラーになる)
const exposed: Record<VendorGlobal, object> = {
  OmikujiAxios: selfDefault(axios),
  OmikujiMotion: named(motion),
  OmikujiExprEval: named(exprEval),
}
Object.assign(window, exposed)
