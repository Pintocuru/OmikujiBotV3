// tools/types/ViteBuild.ts
// Vite 版ビルダーの型定義

/**
 * パッケージ(製品)の共通情報
 * key と category は build.ts のあるフォルダ名から決まる (packages/<category>/<key>/build.ts)
 */
export type PackageProject = {
  title: string
  description: string
  /** template.json の author (配布物の作者名。必須: 既定値で他人の名義にならないよう明示する) */
  author: string
  tags: string[]
  boothId: string
  licenseLabel: string
  /** README・バナーの置き場所のシリーズ名 (既定: key) */
  series?: string
  /** README・バナーの置き場所のカテゴリ (既定: フォルダ由来の category。packages 直下の平置きパッケージは明示する) */
  docsCategory?: string
}

/**
 * パッケージのバリエーション定義
 * - variant: パッケージ名に付ける識別子
 * - withGenerator: main.ts (ジェネレーター) を同梱する (既定: true。false のとき index.html は console.html への入口になり、withConsole: true が必須)
 * - withEditor: editor.ts (エディター) を同梱する
 * - withConsole: console.ts (LiveConsole。ポン出し・ユーザー操作・ゲームの記録) を同梱する
 * - jsonFileName: 読み込むプリセットJSON (既定: `${key}.json`。null ならJSONなし = アップデート用)
 * - extraFiles: このバリエーションに追加でコピーするファイル/フォルダ (既定: なし)
 */
export interface PackageVariant {
  variant: string
  withGenerator?: boolean
  withEditor?: boolean
  withConsole?: boolean
  jsonFileName?: string | null
  extraFiles?: CopyFileItem[]
}

/**
 * definePackage が返すパッケージ定義
 */
export interface PackageDefinition {
  key: string
  category: string
  /** build.ts のあるフォルダ (main.ts / editor.ts / console.ts の場所) */
  dir: string
  project: PackageProject
  variants: PackageVariant[]
}

/**
 * テンプレート関連の設定
 */
export interface TemplateConfig {
  name: string
  label: string
  author: string
  boothURL: string
  readmeURL: string
  description: string
}

/**
 * JSON設定関連 (jsonFileName: null のパッケージは持たない)
 */
export interface JsonConfig {
  jsonPath: string
  jsonPathRoot: string
  /** マージ元 (jsonMerge の sourceFile) を探す置き場。先に書いたものが優先 (Product のメインは Product → 本家) */
  jsonSearchRoots: string[]
}

/**
 * コピーするファイル/フォルダの設定
 */
export type CopyFileItem = string | { from: string; to: string }

/**
 * システム共通データ
 */
export interface SystemCommonData {
  alias: Record<string, string>
  generatorName: string
  generatorVersion: string
  dataVersion: number
}

// -----------------------------

/**
 * Vite ビルドに必要な最小の設定
 */
export interface ViteBuildInput {
  packageRoot: string
  entryPoints: Record<string, string>
  system: SystemCommonData
}

/**
 * 1 バリエーションぶんの解決済みビルド設定
 * entryPoints (main.ts / editor.ts / console.ts) を Vite でビルドして梱包する
 */
export interface ResolvedPackageBuildConfig extends ViteBuildInput {
  key: string
  version: string
  outputFolderName: string
  filesToCopy: CopyFileItem[]
  name: string
  tags: string[]
  banner: string
  licenseLabel: string
  template: TemplateConfig
  json?: JsonConfig
}
