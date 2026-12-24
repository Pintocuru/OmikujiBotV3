// src/common/GoogleSheet/googleSheet.ts
// Google Spreadsheet の gviz エンドポイントから、行を取得する(generator の取得と、エディターの接続テストで使う)

export type SheetSource = { url: string; sheetName: string }

export type SheetErrorReason = 'url' | 'access' | 'response'

export class SheetError extends Error {
  constructor(
    readonly reason: SheetErrorReason,
    readonly detail = ''
  ) {
    super(`シートを取得できません(${reason}) ${detail}`)
    this.name = 'SheetError'
  }
}

/** 貼り付けた URL から、取得先の URL を作る。作れないときは null */
export function buildSheetRequestUrl({ url, sheetName }: SheetSource): string | null {
  const id = url.match(/\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{20,})/)?.[1]
  if (!id) return null

  const params = new URLSearchParams({ tqx: 'out:json', headers: '1' })
  const gid = url.match(/[?#&]gid=(\d+)/)?.[1]
  if (sheetName.trim()) params.set('sheet', sheetName.trim())
  else if (gid) params.set('gid', gid)

  return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?${params}`
}

type GvizCell = { v?: unknown; f?: string } | null
type GvizResponse = {
  status?: string
  errors?: { detailed_message?: string; message?: string }[]
  table?: { rows?: { c?: GvizCell[] }[] }
}

/** gviz の応答(関数呼び出しの形)を、文字列の行にする。末尾の空行は除く */
export function parseSheetResponse(text: string): string[][] {
  const body = text.match(/setResponse\(([\s\S]*)\);?\s*$/)?.[1]
  if (!body) throw new SheetError('access')

  let response: GvizResponse
  try {
    response = JSON.parse(body) as GvizResponse
  } catch {
    throw new SheetError('response')
  }
  if (response.status === 'error') {
    throw new SheetError('response', response.errors?.[0]?.detailed_message ?? response.errors?.[0]?.message)
  }
  if (!response.table?.rows) throw new SheetError('response')

  const rows = response.table.rows.map((row) => (row.c ?? []).map((cell) => String(cell?.f ?? cell?.v ?? '')))
  while (rows.length > 0 && rows[rows.length - 1].every((value) => value === '')) rows.pop()
  return rows
}

export async function fetchSheetRows(source: SheetSource): Promise<string[][]> {
  const requestUrl = buildSheetRequestUrl(source)
  if (!requestUrl) throw new SheetError('url')

  let text: string
  try {
    const response = await fetch(requestUrl, { cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (!response.ok) throw new SheetError('access', `HTTP ${response.status}`)
    text = await response.text()
  } catch (error) {
    // 非公開のシートはログイン画面へ転送され、fetch 自体が失敗する
    if (error instanceof SheetError) throw error
    throw new SheetError('access', error instanceof Error ? error.message : String(error))
  }
  return parseSheetResponse(text)
}
