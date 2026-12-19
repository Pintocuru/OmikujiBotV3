// tools/viteBuild/processors/PostBuildProcessor.ts
import path from 'path'
import { ResolvedPackageBuildConfig } from '@tools/types/ViteBuild'
import { generateTemplateJson } from './template/TemplateJsonProcessor'
import { generateReadmeTxt } from './template/ReadmeTxtProcessor'
import { loadBuildJson } from './json/BuildJson'
import { generateOutputFiles } from './json/GenerateOutputFiles'

/**
 * ポストビルド処理実行
 */
export async function processPostBuild(config: ResolvedPackageBuildConfig, outputSubDir: string): Promise<void> {
  const distDir = path.join(config.packageRoot, 'dist', outputSubDir)

  // 依存関係のない処理を並列実行 (失敗のログは呼び出し元の BuildExecutor が出す)
  await Promise.all([generateReadmeTxt(distDir, config), generateTemplateJson(distDir, config)])

  // JSON処理 (jsonFileName: null のパッケージは json を持たない)
  if (config.json) {
    const jsonData = await loadBuildJson(config.json, config)
    generateOutputFiles(distDir, jsonData)
  }
}
