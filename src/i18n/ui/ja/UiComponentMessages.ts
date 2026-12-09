// src/i18n/ui/ja/UiComponentMessages.ts
export const uiComponentMessages = {
  uiComponents: {
    commentBubble: {
      standard: { label: 'スタンダード' },
      left: { label: 'レフト(キャラ左・吹き出し右)' },
      right: { label: 'ライト(キャラ右・吹き出し左)' },
    },
    gameRanking: {
      standard: { label: 'スタンダード' },
      suikaGame: { label: 'スイカゲーム風ランキング' },
    },
    cookieCounter: {
      pixelBadge: { label: 'ピクセルバッジ' },
      sakura: { label: 'さくらツイン🌸' },
    },
    kujibikiPanel: {
      tarot: { label: 'タロット' },
      omikuji: { label: 'おみくじ' },
    },
    userComment: {
      standard: { label: 'スタンダード' },
    },
    userBoard: {
      ranking: {
        label: '個人の得点リスト',
        description: '得点の高い順に、ユーザーを表示します',
      },
      podium: {
        label: '個人の得点(表彰台)',
        description: '得点の上位3名を、表彰台の形で表示します',
      },
      rankingStrip: {
        label: '個人の得点(横一列)',
        description: '得点の高い順に、ユーザーを横一列に並べて表示します。画面の上端や下端に置くのに向いています',
      },
      winner: {
        label: '優勝',
      },
    },
  },
} as const
