// packages/StrawberryChocolate/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  docsCategory: 'common',
  title: 'ストロベリーショコラ',
  description: '世話好きなお姉さん「ストロベリーショコラ」が挨拶してくれるジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: [
    'ショコラ',
    '初見判定',
    '初見詐欺',
    'ギフト',
    'コメント数表示',
    'コメントチェック',
    '閲覧数チェック',
    'じゃんけん',
    '告知',
  ],
  boothId: '7733810',
  licenseLabel: '利用規約に準拠',
}

// バリエーション定義
const extraFiles = [
  // サムネイル
  { from: 'packages/StrawberryChocolate/StrawberryChocolate.gif', to: 'thumb.gif' },
  // キャラクター
  { from: 'packages/StrawberryChocolate/images/chocolate/', to: 'images/chocolate/' },
]

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    withConsole: true,
    extraFiles,
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
