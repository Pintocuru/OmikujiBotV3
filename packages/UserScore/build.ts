// packages/UserScore/build.ts

import { definePackage } from '@tools/viteBuild'

import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  title: 'ユーザー全員名簿行き',
  description: 'コメントしたユーザーを自動で名簿に登録し、得点・チームを管理して記録に残す、LiveConsole向けユーザー管理セット',
  tags: ['ユーザー全員名簿行き', 'UserScore', 'ユーザー管理', '得点', 'チーム'],
  boothId: '',
  licenseLabel: '利用規約に従う',
}

// Console 専用パッケージ (Generator の main.ts と Editor は持たない)
// index.html は console.html への入口になる (withGenerator: false)
// プリセットJSONも持たない (jsonFileName: null)

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withGenerator: false,
    withConsole: true,
    jsonFileName: null,
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
