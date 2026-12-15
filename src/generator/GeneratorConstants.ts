// src/generator/GeneratorConstants.ts
// ジェネレーターの動作を決める数値をまとめる。値を変えるときは、ここだけを見ればよい。
// (単位は名前の末尾で示す: _MS = ミリ秒 / _COUNT = 回数)

/**
 * コメントに反応する期間 (ミリ秒)
 * 投稿からこの時間を過ぎたコメントには、おみくじで返信しない。
 * 再接続後などに届いた古いコメントへ、まとめて返信してしまうのを防ぐ。
 * (ユーザー統計と配信統計への記録には使わない。初回読み込みでも無視する)
 */
export const COMMENT_RESPONSE_WINDOW_MS = 10_000

/**
 * LiveConsole で操作したユーザー統計を、サーバーから取り込む間隔 (ミリ秒)
 */
export const USER_STATS_POLL_INTERVAL_MS = 3000

/**
 * パッドの押下を、サーバーへ確認する間隔 (ミリ秒)
 */
export const PAD_POLL_INTERVAL_MS = 500

/**
 * タイマー(範囲指定)の待ち時間を決める刻み (ミリ秒)
 * 最小秒〜最大秒の間で、この刻みごとにランダムに選ぶ。
 */
export const TIMER_RANGE_STEP_MS = 500

/**
 * リアクションの履歴を残す件数の上限
 * 超えたら古いものから捨てる。
 */
export const REACTION_HISTORY_MAX = 5000

/**
 * 右下の通知を表示しておく時間 (ミリ秒)
 */
export const NOTICE_DISPLAY_MS = {
  cooldown: 3000,
  error: 5000,
  control: 5000,
} as const

/**
 * 配信中から非配信への切り替えを反映するまでの猶予 (ミリ秒)
 * サービスメタは WebSocket で届く。「配信していない」を受け取っても、この時間のあいだに配信中へ戻らなければ、
 * 配信が終わったと判断する (再接続などの一時的な揺らぎで、配信開始リセットが走らないようにするため)。
 * (以前のポーリング方式の「0.5 秒 × 10 回」と同じ 5 秒)
 */
export const META_OFFLINE_GRACE_MS = 5_000
