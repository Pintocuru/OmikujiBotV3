// tools/JsonMerge/presetBuildCheck.ts
// パッケージの register.test.ts 用: 「ビルドで同梱される最終データ」が、そのパッケージの登録内容で動くかを調べる
// - プリセット JSON 単体ではなく、ビルドと同じ手順(jsonMerge の取り込み → 余計な UI 設定の除去)で組み立てたデータを調べる。
//   他のプリセットを取り込む商品では、取り込み元の message step / gameScript step も要求に入るため
// - registry を見るので、registerForEditor / registerForGenerator の後に呼ぶ
import path from 'path'
import { fileURLToPath } from 'url'
import type { OmikujiDataType } from '@/types/OmikujiData'
import { PROJECT_ROOT } from '@tools/viteBuild/constants/system'
import { resolveJson } from '@tools/viteBuild/core/ConfigResolver'
import { readJsonFile } from '@tools/viteBuild/processors/json/BuildJson'
import { assembleBuildJson } from './JsonMergeProcessor'
import { canCollectRequirements } from '@/common/buildValidation/collectRequirements'
import { validateAgainstBuild } from '@/common/buildValidation/validateAgainstBuild'
import { describeUnsupportedForDeveloper } from '@/common/buildValidation/describeMismatch'

/**
 * ビルドと同じ手順で組み立てた最終データ
 * @param jsonFileName build.ts の jsonFileName(省略時の `${key}.json` も、ここでは明示する)
 * @param testFileUrl 呼び出し元テストの import.meta.url(パッケージのフォルダを求める)
 */
export const assemblePackagePreset = async (jsonFileName: string, testFileUrl: string): Promise<OmikujiDataType> => {
  const packageDir = path.dirname(fileURLToPath(testFileUrl))
  const { jsonPathRoot, jsonPath, jsonSearchRoots } = resolveJson(jsonFileName, packageDir, PROJECT_ROOT)
  const original = readJsonFile(path.resolve(jsonPathRoot, jsonPath))
  return assembleBuildJson(original as unknown as OmikujiDataType, jsonSearchRoots)
}

/**
 * 最終データが使う UI / レイアウト / gameScript のうち、このパッケージで未登録のものの説明
 * @returns 問題がなければ空配列。あれば「どの step が要求したか」と対処を含む文字列
 */
export const collectPresetProblems = async (jsonFileName: string, testFileUrl: string): Promise<string[]> => {
  const data = await assemblePackagePreset(jsonFileName, testFileUrl)

  // 古い dataVersion は生データから判定できない(判定できないまま「問題なし」にしない)
  const dataVersion = Number(data.meta?.dataVersion)
  if (!canCollectRequirements(dataVersion)) {
    return [
      `${jsonFileName}: dataVersion ${data.meta?.dataVersion} は生データから使用機能を判定できません。プリセットを最新にしてください`,
    ]
  }

  return describeUnsupportedForDeveloper(validateAgainstBuild(data))
}
