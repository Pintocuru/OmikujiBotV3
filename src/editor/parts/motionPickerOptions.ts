// src/editor/parts/motionPickerOptions.ts
// MotionPicker の選択肢定義(登場・退場モーション / ループモーション)
import type { Component } from 'vue'
import {
  Activity,
  AudioWaveform,
  ArrowDown,
  ArrowDownFromLine,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpFromLine,
  Ban,
  Blend,
  ChevronsDown,
  ChevronsUp,
  Dessert,
  FlipHorizontal2,
  FlipVertical2,
  MoveHorizontal,
  PartyPopper,
  RotateCcw,
  RotateCw,
  Smile,
  Sparkles,
  StretchHorizontal,
  TriangleRight,
  Vibrate,
  Volleyball,
  Waves,
  Wind,
  Zap,
  ZoomIn,
} from '@lucide/vue'
import type { EnterMotionType, LoopMotionType } from '@/types/OmikujiData'

export type MotionPickerItem = { value: string; label: string; icon: Component }
export type MotionPickerCategory = { label: string; items: MotionPickerItem[] }

type Translate = (key: string) => string

const enterMotionIcons: Record<EnterMotionType, Component> = {
  none: Ban,
  slideUp: ArrowUp,
  slideDown: ArrowDown,
  slideLeft: ArrowLeft,
  slideRight: ArrowRight,
  flipInY: FlipHorizontal2,
  flipX: FlipVertical2,
  rotateIn: RotateCw,
  zoomIn: ZoomIn,
  zoomInUp: ArrowUpFromLine,
  zoomInDown: ArrowDownFromLine,
  backInUp: ChevronsUp,
  backInDown: ChevronsDown,
  bounce: Volleyball,
  fade: Blend,
}

// EnterMotionMap の分類に合わせる。分類漏れは型で検出する
const enterMotionCategoryKeys = [
  { key: 'slide', motions: ['slideUp', 'slideDown', 'slideLeft', 'slideRight'] },
  { key: 'flip', motions: ['flipInY', 'flipX', 'rotateIn'] },
  { key: 'zoom', motions: ['zoomIn', 'zoomInUp', 'zoomInDown'] },
  { key: 'bounce', motions: ['backInUp', 'backInDown', 'bounce'] },
  { key: 'other', motions: ['fade', 'none'] },
] as const satisfies readonly { key: string; motions: readonly EnterMotionType[] }[]

type CategorizedEnterMotion = (typeof enterMotionCategoryKeys)[number]['motions'][number]
const _allEnterMotionsCategorized: Record<Exclude<EnterMotionType, CategorizedEnterMotion>, never> = {}

export const enterMotionCategories = (t: Translate): MotionPickerCategory[] =>
  enterMotionCategoryKeys.map((category) => ({
    label: t(`uiSettings.common.motionCategories.${category.key}`),
    items: category.motions.map((key) => ({
      value: key,
      label: t(`mapText.enterMotion.${key}.label`),
      icon: enterMotionIcons[key],
    })),
  }))

const loopMotionIcons: Record<LoopMotionType, Component> = {
  none: Ban,
  bounce: Volleyball,
  shake: AudioWaveform,
  swing: MoveHorizontal,
  wobble: Waves,
  rotate: RotateCw,
  rotateR: RotateCcw,
  rubberBand: StretchHorizontal,
  jello: Dessert,
  tilt: TriangleRight,
  headShake: Vibrate,
  pulse: Activity,
  flash: Zap,
  tada: PartyPopper,
  combo: Sparkles,
  joyful: Smile,
  gentle: Wind,
}

const loopMotionCategoryKeys = [
  { key: 'sway', motions: ['shake', 'swing', 'wobble', 'headShake', 'tilt'] },
  { key: 'rotate', motions: ['rotate', 'rotateR'] },
  { key: 'bounce', motions: ['bounce', 'rubberBand', 'jello', 'pulse'] },
  { key: 'effect', motions: ['flash', 'tada', 'combo', 'joyful', 'gentle'] },
  { key: 'other', motions: ['none'] },
] as const satisfies readonly { key: string; motions: readonly LoopMotionType[] }[]

type CategorizedLoopMotion = (typeof loopMotionCategoryKeys)[number]['motions'][number]
const _allLoopMotionsCategorized: Record<Exclude<LoopMotionType, CategorizedLoopMotion>, never> = {}

export const loopMotionCategories = (t: Translate): MotionPickerCategory[] =>
  loopMotionCategoryKeys.map((category) => ({
    label: t(`uiSettings.common.motionCategories.${category.key}`),
    items: category.motions.map((key) => ({
      value: key,
      label: t(`mapText.loopMotion.${key}.label`),
      icon: loopMotionIcons[key],
    })),
  }))
