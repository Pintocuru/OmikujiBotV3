// tools/viteBuild/processors/file/FileCopier.ts
import { promises } from 'fs'
import path from 'path'
import { CopyFileItem } from '@tools/types/ViteBuild'

/**
 * CopyFileItem のファイルをコピー
 */
export const copyFiles = async (files: CopyFileItem[], packageRoot: string, outputDir: string): Promise<void> => {
  const distPath = path.join(packageRoot, 'dist', outputDir)

  for (const item of files) {
    const from = typeof item === 'string' ? item : item.from
    const to = typeof item === 'string' ? path.basename(item) : item.to

    const src = path.resolve(packageRoot, from)
    const dest = path.resolve(distPath, to)

    await promises.mkdir(path.dirname(dest), { recursive: true })
    await promises.cp(src, dest, { recursive: true })
    console.log(`[Copy] ${src} -> ${dest}`)
  }
}
