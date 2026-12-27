// tools/viteBuild/core/ViteRunner.ts
import path from 'path'
import fs from 'fs'
import { build } from 'vite'
import { ViteBuildInput } from '@tools/types/ViteBuild'
import { createViteBuildConfig, createVendorBuildConfig } from '../buildOptions/viteConfig'

/**
 * 共通ライブラリ・共通 CSS (vendor.js / vendor.css) を 1 回だけビルドする
 * 内容は全パッケージで同一のため、ビルド全体の最初に 1 回だけ呼び、各パッケージの出力へはコピーする
 * @returns ビルド結果の置き場 (中に scripts/vendor.js などがある)
 */
export async function buildVendor(config: ViteBuildInput): Promise<string> {
  const vendorDir = path.join(config.packageRoot, 'node_modules', '.cache', 'omikuji-vendor')
  fs.rmSync(vendorDir, { recursive: true, force: true })
  await build(createVendorBuildConfig(config, vendorDir))
  return vendorDir
}

/**
 * Vite でビルドを実行 (entryPoints を entry ごとに iife でバンドルする)
 * 出力: scripts/vendor.js / scripts/vendor.css (buildVendor の結果をコピー) / scripts/<n>.js / scripts/<n>.css / scripts/entrypoints.js
 * ※ index.html / editor.html / script.js は assets/entry からコピーされるため、ここでは作らない
 */
export async function runVite(config: ViteBuildInput, outputSubDir: string, vendorDir: string): Promise<void> {
  const outDir = path.join(config.packageRoot, 'dist', outputSubDir)
  const scriptsDir = path.join(outDir, 'scripts')
  const manifest: Record<string, { css: string[]; js: string[] }> = {}

  // 共通ライブラリ・共通 CSS をコピー (CSS が無い場合もあり得る)
  fs.mkdirSync(scriptsDir, { recursive: true })
  fs.copyFileSync(path.join(vendorDir, 'scripts', 'vendor.js'), path.join(scriptsDir, 'vendor.js'))
  const vendorCssSrc = path.join(vendorDir, 'scripts', 'vendor.css')
  const vendorCss = fs.existsSync(vendorCssSrc) ? ['scripts/vendor.css'] : []
  if (vendorCss.length > 0) fs.copyFileSync(vendorCssSrc, path.join(scriptsDir, 'vendor.css'))

  // 本体は Apache License 2.0。配布物には LICENSE のコピーを含める必要があるため scripts へ同梱する
  fs.copyFileSync(path.join(config.packageRoot, 'LICENSE'), path.join(scriptsDir, 'LICENSE'))

  for (const [name, file] of Object.entries(config.entryPoints)) {
    await build(createViteBuildConfig(config, { name, file }, outDir))

    // CSS が無い entry もあり得るので、存在確認してから manifest に載せる
    const cssExists = fs.existsSync(path.join(scriptsDir, `${name}.css`))
    manifest[name] = {
      css: [...vendorCss, ...(cssExists ? [`scripts/${name}.css`] : [])],
      js: ['scripts/vendor.js', `scripts/${name}.js`],
    }
  }

  // ローダー (script.js) が読む entry 一覧
  fs.writeFileSync(
    path.join(scriptsDir, 'entrypoints.js'),
    `window.OmikujiEntrypoints=${JSON.stringify(manifest)};`,
    'utf-8'
  )

  console.log('[Build] Vite completed successfully')
}
