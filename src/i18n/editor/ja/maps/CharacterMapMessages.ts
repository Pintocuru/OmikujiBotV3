// src/i18n/editor/ja/maps/CharacterMapMessages.ts
export const characterMapMessages = {
  mapText: {
    characterEmotion: {
      default: {
        label: 'デフォルト',
      },
      happy: {
        label: '嬉しい',
      },
      surprised: {
        label: '驚き',
      },
      sad: {
        label: '悲しみ',
      },
      angry: {
        label: '怒り',
      },
      thinking: {
        label: '考え中',
      },
    },
    loopMotion: {
      none: {
        label: 'なし',
      },
      bounce: {
        label: 'バウンド',
      },
      shake: {
        label: '小刻みシェイク',
      },
      swing: {
        label: '左右揺れ',
      },
      wobble: {
        label: '大きく揺れ',
      },
      rotate: {
        label: '回転（時計回り）',
      },
      rotateR: {
        label: '逆回転',
      },
      rubberBand: {
        label: 'ゴムバンド',
      },
      jello: {
        label: 'ゼリー',
      },
      tilt: {
        label: '傾き',
      },
      headShake: {
        label: '首振り',
      },
      pulse: {
        label: '点滅',
      },
      flash: {
        label: '高速明滅',
      },
      tada: {
        label: 'タダ！',
      },
      combo: {
        label: 'よろこび',
      },
      joyful: {
        label: 'ぴょこぴょこ',
      },
      gentle: {
        label: 'ゆったり（呼吸）',
      },
    },
    enterMotion: {
      none: { label: 'なし' },
      slideUp: { label: '下から上へ' },
      slideDown: { label: '上から下へ' },
      slideLeft: { label: '右から左へ' },
      slideRight: { label: '左から右へ' },
      flipInY: { label: 'Y軸フリップ' },
      flipX: { label: 'X軸フリップ' },
      rotateIn: { label: '回転して登場' },
      zoomIn: { label: '拡大して登場' },
      zoomInUp: { label: '下から拡大して登場' },
      zoomInDown: { label: '上から拡大して登場' },
      backInUp: { label: '下から弾むように登場' },
      backInDown: { label: '上から弾むように登場' },
      bounce: { label: 'バウンスして登場' },
      fade: { label: 'フェード' },
    },
    displayMode: {
      comment: {
        label: 'わんコメ投稿',
        description: 'わんコメへの投稿と音声読み上げ',
      },
      voice: {
        label: '読み上げのみ',
        description: 'コメントを投稿せず、音声読み上げのみ',
      },
      none: {
        label: '読み上げしない',
        description: 'コメント投稿・音声読み上げを行わない',
      },
    },
  },
} as const
