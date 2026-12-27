// server/api/actions.ts
// クライアント (src/manager/services) とサーバ (server/core/router.ts) が共有する API
// 用途別に並べる。呼び出し入口は src/manager/services、処理担当は server/core/router.ts

/**
 * プリセットの置き場 (プリセット設定ファイル系アクションの scope パラメーター。省略すると 'data')
 * - data: 本家の presets
 * - product: Product repo のプリセット (開発サーバー専用 = ctx.allowMock。プラグインでは存在しないアクションと同じ 404 を返す)
 */
export const PRESET_SCOPES = ['data', 'product'] as const
export type PresetScope = (typeof PRESET_SCOPES)[number]

export const API_ACTION = {
  // 接続確認
  health: { method: 'GET', action: 'health' },

  // プリセット設定ファイル (scope で置き場を選ぶ)
  listPresetFiles: { method: 'GET', action: 'list-preset-files' },
  loadPresetFile: { method: 'GET', action: 'load-preset-file' },
  movePresetFile: { method: 'POST', action: 'move-preset-file' },
  savePresetFile: { method: 'POST', action: 'save-preset-file' },
  deletePresetFile: { method: 'POST', action: 'delete-preset-file' },

  // ジェネレーター設定 / パッケージ
  // load / save は fileName なしで generator.json、ありで packages/<fileName> が対象
  loadGenerator: { method: 'GET', action: 'load-generator' },
  saveGenerator: { method: 'POST', action: 'save-generator' },
  listPackages: { method: 'GET', action: 'list-packages' },
  deletePackage: { method: 'POST', action: 'delete-package' },

  // おみくじデータ
  saveOmikuji: { method: 'POST', action: 'save-omikuji' },

  // ゲーム状態 / GameLog (配信ごと)
  listGameStates: { method: 'GET', action: 'list-game-states' },
  loadGameState: { method: 'GET', action: 'load-game-state' },
  appendGameLog: { method: 'POST', action: 'append-game-log' }, // 1件追記
  appendGameLogs: { method: 'POST', action: 'append-game-logs' }, // まとめて追記
  deleteGameState: { method: 'POST', action: 'delete-game-state' },

  // ユーザー / チーム
  loadUserStats: { method: 'GET', action: 'load-user-stats' }, // 操作結果の差分取得
  loadUsers: { method: 'GET', action: 'load-users' }, // UsersConsole 用の一覧取得
  updateUserStats: { method: 'POST', action: 'update-user-stats' },
  resetUserStats: { method: 'POST', action: 'reset-user-stats' }, // 指定項目のリセット (LiveConsole の手動操作専用)
  addManualUser: { method: 'POST', action: 'add-manual-user' },
  removeManualUser: { method: 'POST', action: 'remove-manual-user' },
  resetUsers: { method: 'POST', action: 'reset-users' }, // コメント由来のリストを空にする (手動ユーザーと操作結果は残る)
  declareWinner: { method: 'POST', action: 'declare-winner' }, // 優勝の宣言・切り替え・解除 (配信者の手動操作。サーバーは計算しない)
  seedMockUsers: { method: 'POST', action: 'seed-mock-users' }, // 開発サーバー専用 (ctx.allowMock)
  loadTeamSettings: { method: 'GET', action: 'load-team-settings' },
  saveTeamSettings: { method: 'POST', action: 'save-team-settings' },
  updateTeamScores: { method: 'POST', action: 'update-team-scores' },

  // 得点・チームの記録
  listScoreRecords: { method: 'GET', action: 'list-score-records' },
  saveScoreRecord: { method: 'POST', action: 'save-score-record' }, // 記録を保存し、得点をリセットする
  updateScoreRecord: { method: 'POST', action: 'update-score-record' }, // タイトル・概要だけを直す
  deleteScoreRecord: { method: 'POST', action: 'delete-score-record' },

  // コメントフィルタールール (商品側の画面が、開いている間だけ有効化する)
  setCommentFilterRules: { method: 'POST', action: 'set-comment-filter-rules' },

  // ポン出し
  triggerPad: { method: 'POST', action: 'trigger-pad' }, // 押す側 (LiveConsole)
  loadPadStatus: { method: 'GET', action: 'load-pad-status' }, // 受け取る側 (Generator) がポーリングする

  // ゲーム設定 (LiveConsole)
  loadGameConfig: { method: 'GET', action: 'load-game-config' },
  saveGameConfig: { method: 'POST', action: 'save-game-config' },

  // AI
  loadAiSettings: { method: 'GET', action: 'load-ai-settings' },
  saveAiSettings: { method: 'POST', action: 'save-ai-settings' },
  askAi: { method: 'POST', action: 'ask-ai' },
} as const

/**
 * Engine の外 (Product など) が registerApiRoutes で足すアクション名。
 * Engine は中身を知らないので string。Product 側が自分のアクション表 (as const) で型を守る
 */
export type ExtensionActionName = string & Record<never, never>

type ApiActionEntry = (typeof API_ACTION)[keyof typeof API_ACTION]

/** 全アクション名 ('health' | 'list-preset-files' | ...) */
export type ApiActionName = ApiActionEntry['action']

/** GET で呼ぶアクション名 */
export type GetActionName = Extract<ApiActionEntry, { method: 'GET' }>['action']

/** POST で呼ぶアクション名 */
export type PostActionName = Extract<ApiActionEntry, { method: 'POST' }>['action']
