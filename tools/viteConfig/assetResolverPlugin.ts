// tools/viteConfig/assetResolverPlugin.ts
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

interface AssetResolverOptions {
  publicPrefix: '/images/' | '/sounds/'
  roots: string[]
  intermediateFolders: string[]
}

function isIntermediateFolder(name: string, configured: string[]): boolean {
  return configured.includes(name) || /^\d{4}-Q\d+$/.test(name)
}

export function assetResolverPlugin(projectRoot: string, options: AssetResolverOptions): Plugin {
  const roots = options.roots.map((root) => path.resolve(projectRoot, root))
  if (roots.some((root) => {
    const relative = path.relative(projectRoot, root)
    return relative.startsWith('..') || path.isAbsolute(relative)
  })) {
    throw new Error('[asset-resolver] Asset roots must be inside the Vite project root.')
  }

  return {
    name: `asset-resolver-${options.publicPrefix.slice(1, -1)}`,
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const originalUrl = req.url
        if (!originalUrl?.startsWith(options.publicPrefix)) return next()

        const requested = decodeURIComponent(originalUrl.slice(options.publicPrefix.length).split('?')[0])
        if (!requested || requested.split('/').some((part) => part === '..')) return next()

        const explicitFolder = requested.includes('/') ? requested.split('/')[0] : undefined
        const explicit = explicitFolder && isIntermediateFolder(explicitFolder, options.intermediateFolders)
        const filename = explicit ? requested.slice(explicitFolder.length + 1) : requested
        const folders = explicit ? [explicitFolder] : [...new Set(roots.flatMap((root) => {
          if (!fs.existsSync(root)) return []
          return fs.readdirSync(root, { withFileTypes: true })
            .filter((entry) => entry.isDirectory() && isIntermediateFolder(entry.name, options.intermediateFolders))
            .map((entry) => entry.name)
        }))]

        const matches: string[] = []
        for (const root of roots) {
          for (const folder of folders) {
            const candidate = path.resolve(root, folder, filename)
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) matches.push(candidate)
          }
        }
        if (matches.length > 1) {
          console.warn(`[asset-resolver] Duplicate asset '${requested}'. Using ${matches[0]}`)
        }
        const selected = matches[0]
        if (!selected) return next()

        req.url = `/${path.relative(projectRoot, selected).replace(/\\/g, '/')}${originalUrl.includes('?') ? originalUrl.slice(originalUrl.indexOf('?')) : ''}`
        next()
      })
    },
  }
}

export function imageAssetsPlugin(projectRoot: string): Plugin {
  return assetResolverPlugin(projectRoot, {
    publicPrefix: '/images/',
    roots: ['assets/images', 'products/assets/images'],
    intermediateFolders: ['common', 'wip'],
  })
}

export function soundAssetsPlugin(projectRoot: string): Plugin {
  return assetResolverPlugin(projectRoot, {
    publicPrefix: '/sounds/',
    roots: ['packages/OmikujiBot/sounds', 'products/assets/sounds'],
    intermediateFolders: ['core', 'wip'],
  })
}
