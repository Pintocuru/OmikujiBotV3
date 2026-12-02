// src/register/define/uiDefinitionPure.test.ts
// withUiEditor を使う definition.ts は、呼び出しに @__PURE__ が必要。
// 付いていないと、配信画面(main.ts)の配布ビルドにエディターのコードが同梱される(コード分割をしないため)
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const collect = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules') return []
    return statSync(path).isDirectory() ? collect(path) : name === 'definition.ts' ? [path] : []
  })

describe('withUiEditor の @__PURE__', () => {
  const files = ['src/ui', 'products/src/ui'].flatMap((dir) => {
    try {
      return collect(dir)
    } catch {
      return [] // products がない環境
    }
  })

  it.each(files.map((f) => [f]))('%s', (file) => {
    const source = readFileSync(file, 'utf-8')
    for (const match of source.matchAll(/withUiEditor\(/g)) {
      const before = source.slice(Math.max(0, match.index! - 20), match.index)
      expect(before).toContain('@__PURE__')
    }
  })
})
