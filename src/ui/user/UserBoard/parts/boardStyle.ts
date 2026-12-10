// src/ui/user/UserBoard/parts/boardStyle.ts
import type { DaisyUIColorType } from '@/types/core'
import type { UserBoardType } from '@/types/ui/user'

/**
 * CharacterColorSchema の4色 (name / text / background / accent) を CSS 変数として流し込む (GameRanking と同じ)
 */
const boardColorVars = (settings: UserBoardType) => ({
  '--rk-name': settings.color.name,
  '--rk-text': settings.color.text,
  '--rk-bg': settings.color.background,
  '--rk-accent': settings.color.accent,
})

export const boardRootStyle = (settings: UserBoardType) => ({
  ...boardColorVars(settings),
  backgroundColor: 'var(--rk-bg)',
  color: 'var(--rk-text)',
})

/** 縁取りの方向の数 */
export const OUTLINE_STEPS = 8

/** 全方向への text-shadow で縁をつける (文字が背景に同化しないように) */
export const outlineShadow = (width: number, color = 'var(--rk-bg)') =>
  Array.from({ length: OUTLINE_STEPS }, (_, i) => {
    const angle = (i / OUTLINE_STEPS) * Math.PI * 2
    const x = Math.round(Math.cos(angle) * width * 100) / 100
    const y = Math.round(Math.sin(angle) * width * 100) / 100
    return `${x}px ${y}px 0 ${color}`
  }).join(', ')

/** 背景なしの表示 (ゲーム画面に重ねる用): 背景色は塗らず、縁取りの色として使う。text-shadow は子要素にも継承される */
export const boardPlainRootStyle = (settings: UserBoardType) => ({
  ...boardColorVars(settings),
  color: 'var(--rk-text)',
  textShadow: `${outlineShadow(1.5)}, 0 0 4px var(--rk-bg)`,
})

export const mix = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

/** チーム色 (DaisyUI のテーマ色) */
export const teamColor = (team: DaisyUIColorType) => `var(--color-${team})`
export const teamContentColor = (team: DaisyUIColorType) => `var(--color-${team}-content)`

/** 優勝の強調 (金色のリングと影。優勝でない側は、通常表示のまま) */
export const winnerRingStyle = () => ({
  boxShadow: '0 0 0 3px rgba(250, 204, 21, 0.9), 0 0 18px rgba(250, 204, 21, 0.45)',
})

/** 優勝の強調 (行ごと。リングに加えて、うっすら金色の背景を重ねる) */
export const winnerRowStyle = () => ({
  ...winnerRingStyle(),
  backgroundColor: 'rgba(250, 204, 21, 0.12)',
})

/** 上位3位の背景 (accent の濃淡で表現。1位が最も濃い) */
export const RANK_ROW_ALPHA = [70, 45, 25] as const

export const rankRowStyle = (rank: number) => {
  const alpha = RANK_ROW_ALPHA[rank - 1]
  return alpha ? { backgroundColor: mix('var(--rk-accent)', alpha) } : {}
}

export const rankBadgeStyle = (rank: number) =>
  rank <= RANK_ROW_ALPHA.length
    ? { backgroundColor: 'var(--rk-accent)', color: 'var(--rk-bg)' }
    : { backgroundColor: mix('var(--rk-text)', 15), color: 'var(--rk-text)' }

export const scoreBadgeStyle = () => ({ backgroundColor: mix('var(--rk-accent)', 25), color: 'var(--rk-text)' })
