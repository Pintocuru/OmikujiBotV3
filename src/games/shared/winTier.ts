// src/games/shared/winTier.ts

/**
 * 配当の大きさに応じた勝利ラベル(🎯BIG WIN🎯 など)の共通定義
 *
 * - ラベルは言語によらず共通。翻訳辞書(messages.ts)には置かない
 * - 各ゲームは「閾値 → 段階名」の表だけを持ち、文字列の照合・分岐はしない
 * - ラベルの後ろの空白は winBanner が付ける。テンプレート側では付けない
 */
export const WIN_TIER_LABELS = {
  max: '🌟MAX WIN🌟',
  jackpot: '👑JACKPOT👑',
  epic: '💎EPIC WIN💎',
  fever: '♕FEVER♕',
  big: '🎯BIG WIN🎯',
  hit: '✌WIN✌',
} as const

export type WinTier = keyof typeof WIN_TIER_LABELS

/** [閾値, 段階] の表。上から順に調べ、配当が閾値以上になった最初の行を使う(大きい順に並べる) */
export type WinThresholds = readonly (readonly [threshold: number, tier: WinTier])[]

/** 配当に当てはまる段階。どれにも届かなければ null */
export function findWinTier(payout: number, thresholds: WinThresholds): WinTier | null {
  return thresholds.find(([threshold]) => payout >= threshold)?.[1] ?? null
}

/** 段階のラベル + 空白1つ。null のときは空文字(メッセージ中に差し込む用) */
export function winBanner(tier: WinTier | null): string {
  return tier ? `${WIN_TIER_LABELS[tier]} ` : ''
}
