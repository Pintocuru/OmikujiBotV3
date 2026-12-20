// tools/viteBuild/buildPackages.ts
import { PackageDefinition } from '@tools/types/ViteBuild'
import { PROJECT_ROOT } from './constants/system'
import { resolvePackageBuildConfigs } from './core/ConfigResolver'
import { executePackageBuild } from './core/BuildExecutor'
import { buildVendor } from './core/ViteRunner'
import { cleanStaleOutputs } from './utils/CleanOutputs'
import { buildZipFolders } from './utils/ZipBuilder'
import { runPackageRegistrationChecks, runPreBuildChecks } from './utils/CheckRunner'

interface BuildPackagesOptions {
  /** 全ビルド後に、今回ビルドしたフォルダを個別に ZIP 化する (既定: true = 配布用) */
  zip?: boolean
}

/**
 * パッケージをビルドする (失敗時は throw。呼び出し側で終了処理をする)
 * dist は全消しせず、今回ビルドするパッケージの古い出力 (別バージョン・別日付) だけを消す
 */
export async function buildPackages(definitions: PackageDefinition[], options: BuildPackagesOptions = {}) {
  const { zip = true } = options

  if (definitions.length === 0) {
    console.warn('⚠️ ビルド対象が指定されていません')
    return
  }

  // 先に解決する (main.ts や JSON が無ければ、dist に触る前に失敗する)
  const configs = resolvePackageBuildConfigs(definitions)
  console.log(`🚀 ビルドを開始します (${configs.length} パッケージ)`)

  // 型チェックと依存関係チェックは全体で1回だけ (ソースが前回成功時と同じなら飛ばす)
  // 失敗しても前回の成果物が残るよう、dist を触る前に行う
  runPreBuildChecks(PROJECT_ROOT)

  // 登録検査(register.test.ts)は、今回ビルドするパッケージだけ。ソースの変更に関係なく毎回行う
  runPackageRegistrationChecks(PROJECT_ROOT, definitions)

  // 古い出力が ZIP に混ざらないよう、今回ビルドするパッケージのぶんだけ消す
  cleanStaleOutputs(PROJECT_ROOT, configs)

  // 共通ライブラリ (vendor.js / vendor.css) は全パッケージで同一なので、1回だけビルドして各出力へコピーする
  const vendorDir = await buildVendor(configs[0])

  for (const config of configs) {
    await executePackageBuild(config, vendorDir)
  }

  if (zip)
    await buildZipFolders(
      PROJECT_ROOT,
      configs.map((c) => c.outputFolderName)
    )

  console.log('🎉 すべてのビルドが正常に完了しました！')
}
