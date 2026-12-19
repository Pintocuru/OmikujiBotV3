// packages/OmikujiBot/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: 'おみくじBOT',
  description: 'おみくじ付きBOTジェネレーターとエディター(アップデート用)',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: [],
  boothId: '',
  licenseLabel: 'Apache-2.0',
}

// アップデート用: プリセットJSONを持たない (jsonFileName: null)
const VARIANTS: PackageVariant[] = [
  { variant: '', withEditor: true, withConsole: true, jsonFileName: null, extraFiles: [] },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
