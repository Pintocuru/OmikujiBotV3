// tools/viteBuild/utils/CleanOutputs.ts
import fs from 'fs'
import path from 'path'
import { ResolvedPackageBuildConfig } from '@tools/types/ViteBuild'
import { isOutputOfPackage } from './outputName'

/**
 * 今回ビルドするパッケージの古い出力 (別バージョン・別日付のフォルダと ZIP) だけを消す
 * ビルド対象外のパッケージの出力は残す (dist 全体は消さない)
 */
export function cleanStaleOutputs(packageRoot: string, configs: ResolvedPackageBuildConfig[]): void {
  const distRoot = path.join(packageRoot, 'dist')
  const zippedRoot = path.join(distRoot, 'distZipped')
  const ids = configs.map((c) => c.key)

  for (const dir of [distRoot, zippedRoot]) {
    if (!fs.existsSync(dir)) continue
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      // dist 直下はフォルダ、distZipped は <フォルダ名>.zip
      const isTarget = dir === distRoot ? entry.isDirectory() : entry.isFile() && entry.name.endsWith('.zip')
      if (!isTarget) continue
      const name = dir === distRoot ? entry.name : entry.name.slice(0, -'.zip'.length)
      if (ids.some((id) => isOutputOfPackage(id, name))) {
        fs.rmSync(path.join(dir, entry.name), { recursive: true, force: true })
        console.log(`🧹 古い出力を削除: ${path.relative(packageRoot, path.join(dir, entry.name))}`)
      }
    }
  }
}
