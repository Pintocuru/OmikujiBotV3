// tools/viteBuild/utils/ZipBuilder.ts
import fs from 'fs'
import path from 'path'
import { ZipArchive } from 'archiver'

/**
 * 今回ビルドしたフォルダ (dist 直下) だけを個別に zip する
 * @param folderNames 出力フォルダ名 (ResolvedPackageBuildConfig.outputFolderName)
 */
export async function buildZipFolders(packageRoot: string, folderNames: string[]): Promise<void> {
  const distRoot = path.resolve(packageRoot, 'dist')
  const zippedDir = path.resolve(distRoot, 'distZipped')

  const folders = folderNames.filter((name) => fs.existsSync(path.join(distRoot, name)))
  if (folders.length === 0) {
    console.warn('zip化するフォルダが見つかりません')
    return
  }

  fs.mkdirSync(zippedDir, { recursive: true })

  for (const folder of folders) {
    const zipName = `${folder}.zip`
    await zipDirectory(path.join(distRoot, folder), path.join(zippedDir, zipName), false)
    console.log(`✔ ${zipName} を作成しました`)
  }
}

/**
 * フォルダを zip にする
 * @param rootInArchive zip の中のルートフォルダ名 (false なら中身をそのまま zip の直下に置く)
 */
export function zipDirectory(sourceDir: string, outPath: string, rootInArchive: string | false): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outPath)
    const archive = new ZipArchive({ zlib: { level: 9 } })

    output.on('close', resolve)
    output.on('error', reject)
    archive.on('error', reject)

    archive.pipe(output)
    archive.directory(sourceDir, rootInArchive)
    archive.finalize()
  })
}
