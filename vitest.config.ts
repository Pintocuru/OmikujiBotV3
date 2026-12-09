// vitest.config.ts
import { defineConfig } from 'vitest/config'
import { alias } from './vite.config.ts'

const target = process.env.OMIKUJI_TEST_TARGET ?? 'engine'

export default defineConfig({
  test: {
    globals: true,
    include: target === 'product' ? ['products/**/*.test.ts'] : ['**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', ...(target === 'engine' ? ['products/**'] : [])],
  },
  resolve: { alias },
})
