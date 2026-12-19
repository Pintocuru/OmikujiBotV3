// tools/viteBuild/core/ConfigResolver.ts
import fs from 'fs'
import path from 'path'
import { PackageDefinition, PackageVariant, ResolvedPackageBuildConfig } from '@tools/types/ViteBuild'
import { APP_VERSION, BUILD_DATE_SHORT } from '@/version'
import { DOCS_RAW_BASE } from '../constants/repositoryUrls'
import { PROJECT_ROOT, SYSTEM_COMMON_DATA } from '../constants/system'
import {
  CONSOLE_FILES_TO_COPY,
  CONSOLE_GATE_FILES_TO_COPY,
  DEFAULT_FILES_TO_COPY,
  EDITOR_FILES_TO_COPY,
  GENERATOR_FILES_TO_COPY,
} from '../projectFactory/defaults'
import { findJsonPath, findJsonPathInRoots } from '../projectFactory/findJsonPath'
import { sanitizeName } from '../utils/outputName'

/**
 * パッケージ定義 (全バリエーション) からビルド設定を解決
 */
export function resolvePackageBuildConfigs(definitions: PackageDefinition[]): ResolvedPackageBuildConfig[] {
  const configs = definitions.flatMap((def) => def.variants.map((variant) => resolveVariant(def, variant)))

  // 同じ出力フォルダに書き込む定義があると、後のビルドが前のものを壊す
  const seen = new Set<string>()
  for (const { outputFolderName } of configs) {
    if (seen.has(outputFolderName)) throw new Error(`[Package] 出力先が重複しています: ${outputFolderName}`)
    seen.add(outputFolderName)
  }
  return configs
}

function resolveVariant(def: PackageDefinition, v: PackageVariant): ResolvedPackageBuildConfig {
  const { key, category, dir, project } = def
  const { variant, withGenerator = true, withEditor = false, withConsole = false } = v

  // Console 専用 (withGenerator: false) は index.html が console.html への入口になるため、console.ts が必須
  if (!withGenerator && !withConsole) {
    throw new Error(`[Package] withGenerator: false には withConsole: true が必要です: ${key}${variant}`)
  }

  const id = `${key}${variant}`
  const variantLabel = variant ? `${variant} ` : ''
  const series = project.series ?? key
  const version = `${APP_VERSION}+${BUILD_DATE_SHORT}`
  const docsBase = `${DOCS_RAW_BASE}/${category}/${series}/`

  return {
    packageRoot: PROJECT_ROOT,
    system: SYSTEM_COMMON_DATA,
    outputFolderName: `${sanitizeName(id)}_${sanitizeName(version)}`,

    key: id,
    version,
    name: project.title,
    tags: project.tags,
    banner: `${docsBase}${id}.webp`,
    licenseLabel: project.licenseLabel,

    // Vite のアクセスポイント (ジェネレーター・エディター・コンソールは別の entry = 別ページ)
    entryPoints: {
      ...(withGenerator ? { main: resolveEntry(dir, 'main.ts') } : {}),
      ...(withEditor ? { editor: resolveEntry(dir, 'editor.ts') } : {}),
      ...(withConsole ? { console: resolveEntry(dir, 'console.ts') } : {}),
    },

    template: {
      name: `おみくじBOT ${project.title} ${variantLabel}OmikujiBot ${id}`,
      label: [project.title, variant, id].filter(Boolean).join(' '),
      author: project.author,
      boothURL: `https://pintocuru.booth.pm/items/${project.boothId}`,
      readmeURL: `${docsBase}README.ja.md`,
      description: project.description,
    },

    // jsonFileName: null (アップデート用) は omikujiData.js を出さないので JSON を読まない
    json: v.jsonFileName === null ? undefined : resolveJson(v.jsonFileName ?? `${key}.json`, dir),

    filesToCopy: [
      ...(v.extraFiles ?? []),
      ...DEFAULT_FILES_TO_COPY,
      ...(withGenerator ? GENERATOR_FILES_TO_COPY : CONSOLE_GATE_FILES_TO_COPY),
      ...(withEditor ? EDITOR_FILES_TO_COPY : []),
      ...(withConsole ? CONSOLE_FILES_TO_COPY : []),
    ],
  }
}

/** entry ファイル (main.ts / editor.ts / console.ts) の絶対パス (無ければ早めに失敗させる) */
function resolveEntry(dir: string, fileName: string): string {
  const entry = path.resolve(dir, fileName)
  if (!fs.existsSync(entry)) throw new Error(`[Package] ${fileName} が見つかりません: ${entry}`)
  return entry
}

export function resolveJson(jsonFileName: string, packageDir: string, projectRoot: string = PROJECT_ROOT) {
  const productsRoot = path.resolve(projectRoot, 'products')
  const relativeToProducts = path.relative(productsRoot, packageDir)
  const isProductPackage =
    relativeToProducts !== '' && !relativeToProducts.startsWith('..') && !path.isAbsolute(relativeToProducts)
  const publicPresetRoot = path.resolve(projectRoot, 'server/presets/')
  const productPresetRoot = path.resolve(projectRoot, 'products/server/presets/')

  if (!isProductPackage) {
    return {
      jsonPathRoot: publicPresetRoot,
      jsonSearchRoots: [publicPresetRoot],
      jsonPath: findJsonPath(publicPresetRoot, jsonFileName),
    }
  }

  const { root: jsonPathRoot, relativePath: jsonPath } = findJsonPathInRoots(
    [productPresetRoot, publicPresetRoot],
    jsonFileName
  )
  // マージ元は、メインが Product にあれば Product → 本家 の順に探す (本家のプリセットを取り込む商品があるため)
  const jsonSearchRoots =
    jsonPathRoot === productPresetRoot ? [productPresetRoot, publicPresetRoot] : [publicPresetRoot]
  return { jsonPathRoot, jsonSearchRoots, jsonPath }
}
