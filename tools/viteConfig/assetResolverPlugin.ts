// tools/viteConfig/assetResolverPlugin.ts
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

interface AssetResolverOptions {
  publicPrefix: '/images/' | '/sounds/'
  roots: string[]
  intermediateFolders: string[]
  discoverPackageAssets?: 'images' | 'sounds'
}

interface AssetRoot {
  path: string
  /** パッケージ内 assets の場合、URL 先頭に付くパッケージ名 */
  requestPrefix?: string
}

function isIntermediateFolder(name: string, configured: string[]): boolean {
  return configured.includes(name) || /^\\d{4}-Q\\d+$/.test(name)
}

function getRoots(projectRoot: string, options: AssetResolverOptions): AssetRoot[] {
  const roots: AssetRoot[] = options.roots.map((root) => ({ path: path.resolve(projectRoot, root) }))

  if (options.discoverPackageAssets) {
    const packagesDir = path.resolve(projectRoot, 'packages')
    if (fs.existsSync(packagesDir)) {
      for (const category of fs.readdirSync(packagesDir, { withFileTypes: true })) {
        if (!category.isDirectory()) continue

        const categoryDir = path.resolve(packagesDir, category.name)

        // packages/<category>/images (従来の配置)
        const categoryAssetDir = path.resolve(categoryDir, options.discoverPackageAssets)
        if (fs.existsSync(categoryAssetDir) && fs.statSync(categoryAssetDir).isDirectory()) {
          roots.push({ path: categoryAssetDir })
        }

        // packages/<category>/<package>/images (パッケージ内にまとめる配置)
        for (const packageEntry of fs.readdirSync(categoryDir, { withFileTypes: true })) {
          if (!packageEntry.isDirectory()) continue
          const packageAssetDir = path.resolve(categoryDir, packageEntry.name, options.discoverPackageAssets)
          if (fs.existsSync(packageAssetDir) && fs.statSync(packageAssetDir).isDirectory()) {
            roots.push({ path: packageAssetDir, requestPrefix: packageEntry.name })
          }
        }
      }
    }
  }

  return roots.filter(({ path: root }) => {
    const relative = path.relative(projectRoot, root)
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new Error('[asset-resolver] Asset roots must be inside the Vite project root.')
    }
    return fs.existsSync(root) && fs.statSync(root).isDirectory()
  })
}

export function assetResolverPlugin(projectRoot: string, options: AssetResolverOptions): Plugin {
  const projectRootResolved = path.resolve(projectRoot)

  return {
    name: `asset-resolver-${options.publicPrefix.slice(1, -1)}`,
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const originalUrl = req.url
        if (!originalUrl?.startsWith(options.publicPrefix)) return next()

        let requested: string
        try {
          requested = decodeURIComponent(originalUrl.slice(options.publicPrefix.length).split('?')[0])
        } catch {
          return next()
        }
        if (!requested || requested.split('/').some((part) => part === '..') || path.isAbsolute(requested)) return next()

        const roots = getRoots(projectRootResolved, options)
        const matches: string[] = []

        for (const root of roots) {
          const candidates = [path.resolve(root.path, requested)]

          // パッケージ内 assets は URL の先頭にパッケージ名を付けて参照する。
          // 例: /images/OshikuraChain/title.webp
          if (root.requestPrefix && requested.startsWith(root.requestPrefix + '/')) {
            candidates.push(path.resolve(root.path, requested.slice(root.requestPrefix.length + 1)))
          }

          const topFolders = fs.readdirSync(root.path, { withFileTypes: true })
            .filter((entry) => entry.isDirectory() && isIntermediateFolder(entry.name, options.intermediateFolders))
            .map((entry) => entry.name)

          // Allow URLs with or without common/core/wip/quarter folder prefixes.
          for (const folder of topFolders) {
            if (requested === folder || requested.startsWith(folder + '/')) continue
            candidates.push(path.resolve(root.path, folder, requested))
          }

          for (const candidate of candidates) {
            const relative = path.relative(root.path, candidate)
            if (relative.startsWith('..') || path.isAbsolute(relative)) continue
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              matches.push(candidate)
              break
            }
          }
        }

        if (matches.length > 1) {
          console.warn(`[asset-resolver] Duplicate asset '${requested}'. Using ${matches[0]}`)
        }
        const selected = matches[0]
        if (!selected) return next()

        req.url = `/${path.relative(projectRootResolved, selected).replace(/\\\\/g, '/')}${originalUrl.includes('?') ? originalUrl.slice(originalUrl.indexOf('?')) : ''}`
        next()
      })
    },
  }
}

export function imageAssetsPlugin(projectRoot: string): Plugin {
  return assetResolverPlugin(projectRoot, {
    publicPrefix: '/images/',
    roots: [],
    intermediateFolders: ['common', 'wip'],
    discoverPackageAssets: 'images',
  })
}

export function soundAssetsPlugin(projectRoot: string): Plugin {
  return assetResolverPlugin(projectRoot, {
    publicPrefix: '/sounds/',
    roots: [],
    intermediateFolders: ['core', 'wip'],
    discoverPackageAssets: 'sounds',
  })
}
