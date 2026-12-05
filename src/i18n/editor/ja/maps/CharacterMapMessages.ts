// src/i18n/editor/ja/maps/CharacterMapMessages.ts
export const characterMapMessages = {
  mapText: {
    characterEmotion: {
      default: {
        label: 'デフォルト',
        description: '標準の表情',
      },
      happy: {
        label: '嬉しい',
        description: '喜びの表情',
      },
      surprised: {
        label: '驚き',
        description: '驚きの表情',
      },
      sad: {
        label: '悲しみ',
        description: '悲しみの表情',
      },
      angry: {
        label: '怒り',
        description: '怒りの表情',
      },
      thinking: {
        label: '考え中',
        description: '考え込む表情',
      },
    },
    loopMotion: {
      none: {
        label: 'なし',
        description: 'ループアニメーションなし',
      },
      bounce: {
        label: 'バウンド',
        description: '上下に跳ね続ける',
      },
      shake: {
        label: '小刻みシェイク',
        description: '左右に小刻みに揺れる',
      },
      swing: {
        label: '左右揺れ',
        description: 'ブランコのように左右に揺れる',
      },
      wobble: {
        label: '大きく揺れ',
        description: '全体が大きくゆがみながら揺れる',
      },
      rotate: {
        label: '回転（時計回り）',
        description: '時計回りに回転し続ける',
      },
      rotateR: {
        label: '逆回転',
        description: '反時計回りに回転し続ける',
      },
      rubberBand: {
        label: 'ゴムバンド',
        description: 'ゴムのように伸び縮みする',
      },
      jello: {
        label: 'ゼリー',
        description: 'ゼリーのようにぷるぷる揺れる',
      },
      tilt: {
        label: '傾き',
        description: '左右に少し傾き続ける',
      },
      headShake: {
        label: '首振り',
        description: '首を横に振るような動き',
      },
      pulse: {
        label: '点滅',
        description: 'ゆっくり拡大縮小・明滅を繰り返す',
      },
      flash: {
        label: '高速明滅',
        description: '素早く点滅を繰り返す',
      },
      tada: {
        label: 'タダ！',
        description: '強調するように揺れる',
      },
      combo: {
        label: 'よろこび',
        description: '喜びを表現する複合ループアニメーション',
      },
      joyful: {
        label: 'ぴょこぴょこ',
        description: '楽しそうにぴょこぴょこ動く',
      },
      gentle: {
        label: 'ゆったり（呼吸）',
        description: '深呼吸のようにゆったり拡大縮小する',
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
