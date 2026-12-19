// tools/runFix.ts
import { execSync } from 'node:child_process'

const cmds = [
  'tsx tools/fileName/UpdateTsFiles.ts', // 1行目コメントをファイルパスにする
  // 'tsx tools/find-unused-icons.ts --fix', // 未使用アイコンの削除 (たまに使う: npm run icons:unused [-- --fix])
  'prettier --write "{src,server,tools,packages,products/src}/**/*.{ts,vue}"', // prettier
  'eslint src server tools packages products/src --fix', // eslint
]

for (const cmd of cmds) {
  console.log(`> ${cmd}`)
  execSync(cmd, {
    stdio: 'inherit',
  })
}
