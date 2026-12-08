// server/dev-api.ts
import express, { Request, Response, Application, NextFunction } from 'express'
import cors from 'cors'
import { Server } from 'http'
import { setupExpressRoutes } from './adapters/expressAdapter'
import path from 'path'
import { SERVER_ROOT } from './constants'
import { DEV_API, DIR_NAME } from './core/constants'
import { seedCommentUsers } from './core/services/userListService'
import { startSingleStreamActivity } from './core/services/streamActivityService'
import { generateDummyUserStats } from '@/common/MockUser/MockGenerators'
import { registerProductRoutesOnce } from './core/productRoutes'

// Product独自のAPIルートを開発用APIサーバーに追加 (products/ が無いときは何もしない)
// products/ は Submodule で、無い環境もある。import の指定を変数にして、tsc が存在しないファイルを解決しようとしないようにする
// (plugin.ts は import.meta.glob で同じ事情に対応している。ここは Node で動くため、変数にした動的 import を使う)
const PRODUCT_ROUTES_MODULE = '../products/server/registerPrivateRoutes'
try {
  const productRoutes = (await import(PRODUCT_ROUTES_MODULE)) as { registerPrivateServerRoutes: () => void }
  registerProductRoutesOnce([productRoutes.registerPrivateServerRoutes])
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ERR_MODULE_NOT_FOUND') throw error
}

let server: Server | null = null

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])
const REQUEST_LOG_FLUSH_INTERVAL_MS = 60_000

type RequestLogEntry = {
  method: string
  path: string
  action: string
  count: number
}

const requestLogEntries = new Map<string, RequestLogEntry>()
let requestLogTimer: NodeJS.Timeout | null = null

// Origin / Host が、自分の PC (localhost) のものか
function isLocalUrl(value: string): boolean {
  try {
    return LOCAL_HOSTNAMES.has(new URL(value).hostname)
  } catch {
    return false
  }
}

/**
 * 他のサイトからの呼び出しを断る
 * - Origin: 他のサイトのページから fetch されると、ブラウザが付ける。
 *   CORS は「結果を読ませない」だけで、リクエスト自体は届く。?action=delete-preset-file&fileName=... のようにクエリだけで動く POST は
 *   プリフライトなしで届くため、cors() だけでは防げない。
 * - Host: DNS リバインディング対策
 */
function localOnlyMiddleware(req: Request, res: Response, next: NextFunction): void {
  const { host, origin } = req.headers
  if (!host || !isLocalUrl(`http://${host}`) || (origin !== undefined && !isLocalUrl(origin))) {
    res.status(403).json({ code: 403, response: JSON.stringify({ error: 'Forbidden' }) })
    return
  }
  next()
}

// 開発用APIサーバーを起動
export function startDevApiServer(): Server | null {
  if (server) {
    console.log('⚠️ Dev API server is already running')
    return server
  }

  const app: Application = express()
  const port = DEV_API.port

  // 開発サーバーにはわんコメがなく、コメントを受け取れないため、ダミーのユーザーを入れておく
  // meta も来ないので、枠はプロセス起動時の単一枠にする (ダミーの活動値を入れる前に確定させる)
  startSingleStreamActivity()
  const dummyUsers = generateDummyUserStats(DEV_API.dummyUserCount)
  seedCommentUsers(dummyUsers)

  // ミドルウェア設定
  app.use(localOnlyMiddleware)
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || isLocalUrl(origin)) }))
  app.use(express.json({ limit: DEV_API.bodyLimit }))
  app.use(logMiddleware)

  // ルート設定
  setupExpressRoutes(app)

  // サーバー起動
  server = app.listen(port, DEV_API.host, () => {
    console.log(`🚀 Dev API server running on http://localhost:${port}`)
    console.log(`📁 Config files directory: ${path.join(SERVER_ROOT, DIR_NAME.data)}`)
  })

  // プロセス終了時の処理
  process.on('SIGTERM', () => {
    flushRequestLogs()
    if (server) {
      server.close()
      server = null
    }
  })
  process.once('SIGINT', flushRequestLogs)

  return server
}

/**
 * 同じ種類のAPIリクエストを一定時間まとめて表示する。
 * リクエスト本文やクエリ全体は出力せず、action のみを表示する。
 */
function logMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startedAt = Date.now()
  const actionValue = req.query.action
  const rawAction = typeof actionValue === 'string' ? actionValue : '(none)'
  const action = rawAction.replace(/[\r\n\t]/g, ' ').slice(0, 80)
  let apiCode: number | undefined
  const originalJson = res.json.bind(res)
  res.json = ((body: unknown) => {
    if (body && typeof body === 'object' && 'code' in body && typeof body.code === 'number') {
      apiCode = body.code
    }
    return originalJson(body)
  }) as Response['json']

  res.once('finish', () => {
    const duration = Date.now() - startedAt
    const status = res.statusCode

    // HTTPエラーは集約せず、発生ごとに確認できるようにする。
    if (status >= 400 || (apiCode !== undefined && apiCode >= 400)) {
      const apiCodeLabel = apiCode === undefined ? '' : ` · API code ${apiCode}`
      console.error(
        `❌ [DEV API] ${req.method} ${req.path} · action=${action} · HTTP ${status}${apiCodeLabel} · ${duration}ms`
      )
      return
    }

    const key = JSON.stringify([req.method, req.path, action])
    const entry = requestLogEntries.get(key)

    if (entry) {
      entry.count += 1
    } else {
      requestLogEntries.set(key, {
        method: req.method,
        path: req.path,
        action,
        count: 1,
      })
    }

    if (!requestLogTimer) {
      requestLogTimer = setTimeout(flushRequestLogs, REQUEST_LOG_FLUSH_INTERVAL_MS)
    }
  })

  next()
}

/** 60秒間に発生した正常なAPIリクエストを1行にまとめて出力する */
function flushRequestLogs(): void {
  if (requestLogTimer) {
    clearTimeout(requestLogTimer)
    requestLogTimer = null
  }

  if (requestLogEntries.size === 0) return

  const summary = [...requestLogEntries.values()]
    .map((entry) => `${entry.method} ${entry.action} × ${entry.count}`)
    .join(' / ')

  console.log(`📡 [DEV API] 60秒集計: ${summary}`)
  requestLogEntries.clear()
}
