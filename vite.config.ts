// vite.config.ts
import { defineConfig } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import checker from 'vite-plugin-checker'
import { createViteAliases } from './tools/viteConfig/CreateViteAliases.ts'
import { imageAssetsPlugin, soundAssetsPlugin } from './tools/viteConfig/assetResolverPlugin.ts'

// projectRoot の設定
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname)

// tsconfig.json からエイリアスを生成
export const alias = { ...createViteAliases(projectRoot) }

const serverDataDir = path.resolve(projectRoot, 'server/data').replace(/\\/g, '/')
const omikujiDataFile = `${serverDataDir}/omikujiData.js`

export default defineConfig({
  root: projectRoot,
  plugins: [
    vue(),
    tailwindcss(),
    checker({
      // テンプレート内もチェック
      overlay: { initialIsOpen: 'error' },
      terminal: true,
    }),
    // 設定済みの共通フォルダと packages / products/packages 内からアセットを探す独自プラグイン
    imageAssetsPlugin(projectRoot),
    soundAssetsPlugin(projectRoot),
  ],
  resolve: { alias },
  server: {
    watch: {
      ignored: [
        path.resolve(projectRoot, 'server/presets/**'),
        // server/data は監視しない。ただし omikujiData.js は index.html が読むので除外しない
        (p: string) => {
          const f = p.replace(/\\/g, '/')
          return f.startsWith(`${serverDataDir}/`) && f !== omikujiDataFile
        },
      ],
    },
  },
})
