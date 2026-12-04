// server/api/actions.ts
// クライアント (src/manager/services) とサーバ (server/core/router.ts) が共有する API

/**
 * プリセットの置き場 (list / load / save / move / delete の scope パラメーター。省略すると 'data')
 * - data: 本家の presets
 * - product: Product repo のプリセット (開発サーバー専用 = ctx.allowMock。プラグインでは存在しないアクションと同じ 404 を返す)
 */
export const PRESET_SCOPES = ['data', 'product'] as const
export type PresetScope = (typeof PRESET_SCOPES)[number]

export const API_ACTION = {
  // GET
  health: { method: 'GET', action: 'health' },
  list: { method: 'GET', action: 'list' },
  load: { method: 'GET', action: 'load' },
  loadGenerator: { method: 'GET', action: 'load-generator' },
  listPackages: { method: 'GET', action: 'list-packages' },
  listGameStates: { method: 'GET', action: 'list-game-states' },
  loadGameState: { method: 'GET', action: 'load-game-state' },
  listScoreRecords: { method: 'GET', action: 'list-score-records' },
  loadUserStats: { method: 'GET', action: 'load-user-stats' },
  loadUsers: { method: 'GET', action: 'load-users' },
  loadPadStatus: { method: 'GET', action: 'load-pad-status' },
  loadGameConfig: { method: 'GET', action: 'load-game-config' },
  loadAiSettings: { method: 'GET', action: 'load-ai-settings' },
  loadTeamSettings: { method: 'GET', action: 'load-team-settings' },

  // POST
  move: { method: 'POST', action: 'move' },
  save: { method: 'POST', action: 'save' },
  delete: { method: 'POST', action: 'delete' },
  saveGenerator: { method: 'POST', action: 'save-generator' },
  deletePackage: { method: 'POST', action: 'delete-package' },
  saveOmikuji: { method: 'POST', action: 'save-omikuji' },
  appendGameLog: { method: 'POST', action: 'append-game-log' },
  appendGameLogs: { method: 'POST', action: 'append-game-logs' },
  deleteGameState: { method: 'POST', action: 'delete-game-state' },
  updateUserStats: { method: 'POST', action: 'update-user-stats' },
  resetUserStats: { method: 'POST', action: 'reset-user-stats' },
  addManualUser: { method: 'POST', action: 'add-manual-user' },
  removeManualUser: { method: 'POST', action: 'remove-manual-user' },
  resetUsers: { method: 'POST', action: 'reset-users' },
  seedMockUsers: { method: 'POST', action: 'seed-mock-users' }, // 開発サーバー専用 (ctx.allowMock)
  triggerPad: { method: 'POST', action: 'trigger-pad' },
  saveGameConfig: { method: 'POST', action: 'save-game-config' },
  saveAiSettings: { method: 'POST', action: 'save-ai-settings' },
  askAi: { method: 'POST', action: 'ask-ai' },
  saveTeamSettings: { method: 'POST', action: 'save-team-settings' },
  saveScoreRecord: { method: 'POST', action: 'save-score-record' },
  updateScoreRecord: { method: 'POST', action: 'update-score-record' },
  deleteScoreRecord: { method: 'POST', action: 'delete-score-record' },
  updateTeamScores: { method: 'POST', action: 'update-team-scores' },
} as const

/**
 * Engine の外 (Product など) が registerApiRoutes で足すアクション名。
 * Engine は中身を知らないので string。Product 側が自分のアクション表 (as const) で型を守る
 */
export type ExtensionActionName = string & Record<never, never>

type ApiActionEntry = (typeof API_ACTION)[keyof typeof API_ACTION]

/** 全アクション名 ('health' | 'list' | ...) */
export type ApiActionName = ApiActionEntry['action']

/** GET で呼ぶアクション名 */
export type GetActionName = Extract<ApiActionEntry, { method: 'GET' }>['action']

/** POST で呼ぶアクション名 */
export type PostActionName = Extract<ApiActionEntry, { method: 'POST' }>['action']
