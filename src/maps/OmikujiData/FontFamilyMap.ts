// src/maps/OmikujiData/FontFamilyMap.ts
import type { FontFamilyType, GameLocaleType } from '@/types/OmikujiData'
import { gameLocales } from '@/types/OmikujiData'

/**
 * フォント定義の置き場(フォントを足すときは、ここと FontFamilyType の fontFamilies の2か所だけ)
 * CSS のクラスは作らない。family と weight を style として当てる(resolveFontFamilyStyle を参照)
 */
export type FontFamilyEntry = {
  /** 設定画面の表示名 */
  name: string
  /** CSS の font-family に入れる値(未指定フォントのときは空文字) */
  family: string
  /** CSS の font-weight。省略時は指定しない */
  weight?: number
  /** Google Fonts の CSS の URL(読み込み不要なら null)。読み込み済みの太さと weight をそろえる */
  googleFontsUrl: string | null
  category: 'gothic' | 'rounded' | 'mincho' | 'handwriting' | 'display' | null
  /**
   * そのフォントが想定する言語。日本語フォントは ja のみ。
   * 韓国語(ko)などは Hangul を含むフォントが別に必要なので、言語ごとのフォントを足すときに使う
   */
  locales: GameLocaleType[]
}

/** Google Fonts の CSS の URL を作る(query は「family=」の右側。例: 'Kosugi+Maru' / 'Klee+One:wght@600') */
const googleFont = (query: string) => `https://fonts.googleapis.com/css2?family=${query}&display=swap`

/**
 * フォント情報のマップ(UI 表示・CSS・読み込み先を1つにまとめている)
 */
export const fontFamilyMap: Record<FontFamilyType, FontFamilyEntry> = {
  // ───── システム ─────
  default: {
    name: '',
    family: '',
    googleFontsUrl: null,
    category: null,
    locales: gameLocales.map((l) => l.value),
  },

  // ───── ゴシック・サンセリフ系 ─────
  // 最も標準的なゴシック
  notoSansJp: {
    name: 'Noto Sans JP',
    family: "'Noto Sans JP', sans-serif",
    weight: 600,
    googleFontsUrl: googleFont('Noto+Sans+JP:wght@600'),
    category: 'gothic',
    locales: ['ja'],
  },
  // 標準的なゴシック
  mplus1p: {
    name: 'M PLUS 1p',
    family: "'M PLUS 1p', sans-serif",
    googleFontsUrl: googleFont('M+PLUS+1p:wght@600'),
    category: 'gothic',
    locales: ['ja'],
  },
  // M PLUS 1p より洗練・細め
  mplus2: {
    name: 'M PLUS 2',
    family: "'M PLUS 2', sans-serif",
    googleFontsUrl: googleFont('M+PLUS+2:wght@600'),
    category: 'gothic',
    locales: ['ja'],
  },
  // UD書体・視認性重視
  bizUdGothic: {
    name: 'BIZ UDGothic',
    family: "'BIZ UDGothic', sans-serif",
    weight: 700,
    googleFontsUrl: googleFont('BIZ+UDGothic:wght@700'),
    category: 'gothic',
    locales: ['ja'],
  },
  // LINEブランドフォント
  lineSeedJp: {
    name: 'LINE Seed JP',
    family: "'LINE Seed JP_OTF', sans-serif",
    weight: 700,
    googleFontsUrl: googleFont('LINE+Seed+JP_OTF:wght@700'),
    category: 'gothic',
    locales: ['ja'],
  },

  // ───── 丸ゴシック ─────
  // 柔らかい丸ゴシック
  kosugiMaru: {
    name: 'Kosugi Maru',
    family: "'Kosugi Maru', sans-serif",
    googleFontsUrl: googleFont('Kosugi+Maru'),
    category: 'rounded',
    locales: ['ja'],
  },
  mplusRounded1c: {
    name: 'M PLUS Rounded 1c',
    family: "'M PLUS Rounded 1c', sans-serif",
    weight: 600,
    googleFontsUrl: googleFont('M+PLUS+Rounded+1c:wght@400;500;700'),
    category: 'rounded',
    locales: ['ja'],
  },
  // 柔らかい丸みのある明朝
  kiwiMaru: {
    name: 'Kiwi Maru',
    family: "'Kiwi Maru', serif",
    googleFontsUrl: googleFont('Kiwi+Maru'),
    category: 'rounded',
    locales: ['ja'],
  },

  // ───── 明朝・セリフ系 ─────
  // 最も標準的な明朝
  notoSerifJp: {
    name: 'Noto Serif JP',
    family: "'Noto Serif JP', serif",
    weight: 600,
    googleFontsUrl: googleFont('Noto+Serif+JP:wght@600'),
    category: 'mincho',
    locales: ['ja'],
  },
  // 少し筆っぽいクセのある明朝
  shipporiMincho: {
    name: 'Shippori Mincho',
    family: "'Shippori Mincho', serif",
    weight: 600,
    googleFontsUrl: googleFont('Shippori+Mincho:wght@600'),
    category: 'mincho',
    locales: ['ja'],
  },
  // うろこ付きのどちらかというと明朝
  kaiseiDecol: {
    name: 'Kaisei Decol',
    family: "'Kaisei Decol', serif",
    weight: 500,
    googleFontsUrl: googleFont('Kaisei+Decol:wght@500'),
    category: 'mincho',
    locales: ['ja'],
  },
  // 古風・格調ある明朝
  zenOldMincho: {
    name: 'Zen Old Mincho',
    family: "'Zen Old Mincho', serif",
    weight: 600,
    googleFontsUrl: googleFont('Zen+Old+Mincho:wght@600'),
    category: 'mincho',
    locales: ['ja'],
  },
  // アンティーク調の崩れた風合い
  zenAntique: {
    name: 'Zen Antique',
    family: "'Zen Antique', serif",
    googleFontsUrl: googleFont('Zen+Antique'),
    category: 'mincho',
    locales: ['ja'],
  },

  // ───── 手書き・カジュアル系 ─────
  // 手書き風の丸文字
  hachiMaruPop: {
    name: 'Hachi Maru Pop',
    family: "'Hachi Maru Pop', cursive",
    googleFontsUrl: googleFont('Hachi+Maru+Pop'),
    category: 'handwriting',
    locales: ['ja'],
  },
  // ざっくりした手書き風
  yuseiMagic: {
    name: 'Yusei Magic',
    family: "'Yusei Magic', sans-serif",
    googleFontsUrl: googleFont('Yusei+Magic'),
    category: 'handwriting',
    locales: ['ja'],
  },
  // やわらかい手書き風
  zenKurenaido: {
    name: 'Zen Kurenaido',
    family: "'Zen Kurenaido', sans-serif",
    googleFontsUrl: googleFont('Zen+Kurenaido'),
    category: 'handwriting',
    locales: ['ja'],
  },
  // ⚠️細め・大きめサイズ推奨
  kleeOne: {
    name: 'Klee One',
    family: "'Klee One', cursive",
    weight: 600,
    googleFontsUrl: googleFont('Klee+One:wght@600'),
    category: 'handwriting',
    locales: ['ja'],
  },
  // ⚠️細め・大きめサイズ推奨
  yujiMai: {
    name: 'Yuji Mai',
    family: "'Yuji Mai', serif",
    googleFontsUrl: googleFont('Yuji+Mai'),
    category: 'handwriting',
    locales: ['ja'],
  },
  // ⚠️細め・大きめサイズ推奨
  newTegomin: {
    name: 'New Tegomin',
    family: "'New Tegomin', serif",
    googleFontsUrl: googleFont('New+Tegomin'),
    category: 'handwriting',
    locales: ['ja'],
  },

  // ───── 装飾・ディスプレイ系 ─────
  // ドット風
  dotGothic: {
    name: 'DotGothic16',
    family: "'DotGothic16', sans-serif",
    googleFontsUrl: googleFont('DotGothic16'),
    category: 'display',
    locales: ['ja'],
  },
  // 縦に細長
  wdxlLubrifont: {
    name: 'WDXL Lubrifont JP N',
    family: "'WDXL Lubrifont JP N', sans-serif",
    googleFontsUrl: googleFont('WDXL+Lubrifont+JP+N'),
    category: 'display',
    locales: ['ja'],
  },
  // 極太・丸い・OBS映え
  pottaOne: {
    name: 'Potta One',
    family: "'Potta One', cursive",
    googleFontsUrl: googleFont('Potta+One'),
    category: 'display',
    locales: ['ja'],
  },
  // 創英角ポップ体のような踊る文字
  mochiyPop: {
    name: 'Mochiy Pop One',
    family: "'Mochiy Pop One', sans-serif",
    googleFontsUrl: googleFont('Mochiy+Pop+One'),
    category: 'display',
    locales: ['ja'],
  },
  // 太くて勢いのあるポップ体
  rocknrollOne: {
    name: 'RocknRoll One',
    family: "'RocknRoll One', sans-serif",
    googleFontsUrl: googleFont('RocknRoll+One'),
    category: 'display',
    locales: ['ja'],
  },
  // 太くてうねりのあるインパクト体
  reggaeOne: {
    name: 'Reggae One',
    family: "'Reggae One', cursive",
    googleFontsUrl: googleFont('Reggae+One'),
    category: 'display',
    locales: ['ja'],
  },
  // 中空アウトライン体
  rampartOne: {
    name: 'Rampart One',
    family: "'Rampart One', cursive",
    googleFontsUrl: googleFont('Rampart+One'),
    category: 'display',
    locales: ['ja'],
  },
  // ⚠️細め・大きめサイズ推奨
  stick: {
    name: 'Stick',
    family: "'Stick', sans-serif",
    googleFontsUrl: googleFont('Stick'),
    category: 'display',
    locales: ['ja'],
  },
  // 超極太のロゴ向けゴシック
  delaGothicOne: {
    name: 'Dela Gothic One',
    family: "'Dela Gothic One', sans-serif",
    googleFontsUrl: googleFont('Dela+Gothic+One'),
    category: 'display',
    locales: ['ja'],
  },
}
