// tools/viteConfig/assetResolverPlugin.ts
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

interface AssetResolverOptions {
  publicPrefix: '/images/' | '/sounds/'
  roots: string[]
  intermediateFolders: string[]
  discoverPackageImages?: boolean
}

function isIntermediateFolder(name: string, configured: string[]): boolean {
  return configured.includes(name) || /^\\d{4}-Q\\d+$/.test(name)
}

function getRoots(projectRoot: string, options: AssetResolverOptions): string[] {
  const roots = options.roots.map((root) => path.resolve(projectRoot, root))

  if (options.discoverPackageImages) {
    const packagesDir = path.resolve(projectRoot, 'packages')
    if (fs.existsSync(packagesDir)) {
      for (const entry of fs.readdirSync(packagesDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const imagesDir = path.resolve(packagesDir, entry.name, 'images')
        if (fs.existsSync(imagesDir) && fs.statSync(imagesDir).isDirectory()) roots.push(imagesDir)
      }
    }
  }

  return [...new Set(roots)].filter((root) => {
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
          const candidates = [path.resolve(root, requested)]
          const topFolders = fs.readdirSync(root, { withFileTypes: true })
            .filter((entry) => entry.isDirectory() && isIntermediateFolder(entry.name, options.intermediateFolders))
            .map((entry) => entry.name)

          // Allow URLs with or without common/core/wip/quarter folder prefixes.
          for (const folder of topFolders) {
            if (requested === folder || requested.startsWith(folder + '/')) continue
            candidates.push(path.resolve(root, folder, requested))
          }

          for (const candidate of candidates) {
            const relative = path.relative(root, candidate)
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

        req.url = `/${path.relative(projectRootResolved, selected).replace(/\\/g, '/')}${originalUrl.includes('?') ? originalUrl.slice(originalUrl.indexOf('?')) : ''}`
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
    discoverPackageImages: true,
  })
}

export function soundAssetsPlugin(projectRoot: string): Plugin {
  return assetResolverPlugin(projectRoot, {
    publicPrefix: '/sounds/',
    roots: ['packages/OmikujiBot/sounds'],
    intermediateFolders: ['core', 'wip'],
  })
}
