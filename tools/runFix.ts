// tools/runFix.ts
import { execSync } from 'node:child_process'

const cmds = [
  'tsx tools/fileName/UpdateTsFiles.ts',
  'prettier --write "{src,server,tools,packages,products/src}/**/*.{ts,tsx,js,vue,md}"',
  'eslint src server tools packages products/src --fix',
]

for (const cmd of cmds) {
  console.log(`> ${cmd}`)
  execSync(cmd, {
    stdio: 'inherit',
  })
}
