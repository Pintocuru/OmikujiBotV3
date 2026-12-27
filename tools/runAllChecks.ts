// tools/runAllChecks.ts
import { execSync } from 'node:child_process'

const cmds = [
  'tsx tools/i18n-usage.ts',
  'tsx tools/runCheck.ts vue-tsc',
  'tsx tools/runCheck.ts depcruise',
  'vitest run',
  'tsx tools/runProductTest.ts',
  'eslint src server tools packages products/src --fix',
  'tsx tools/find-unused-icons.ts',
]

for (const cmd of cmds) {
  console.log(`> ${cmd}`)
  execSync(cmd, { stdio: 'inherit' })
}
