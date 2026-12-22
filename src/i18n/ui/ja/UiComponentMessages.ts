// src/i18n/ui/ja/UiComponentMessages.ts
export const uiComponentMessages = {
  uiComponents: {
    commentBubble: {
      standard: { label: 'スタンダード' },
      left: { label: 'レフト(キャラ左・吹き出し右)' },
      right: { label: 'ライト(キャラ右・吹き出し左)' },
      miniLeft: { label: 'ミニ・レフト(画面左下・小さな吹き出し)' },
      miniRight: { label: 'ミニ・ライト(画面右下・小さな吹き出し)' },
    },
    gameRanking: {
      standard: { label: 'スタンダード' },
      suikaGame: { label: '得点の表示されるランキング' },
    },
    cookieCounter: {
      pixelBadge: { label: 'ピクセルバッジ' },
      puniBadge: { label: 'ぷにバッジ' },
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
      },
      rankingPlain: {
        label: '個人の得点リスト(背景なし)',
        description:
          '背景のない小さな文字で、得点の高い順にユーザーを表示します(0点は非表示)。縁取りの色には背景色を使うので、ゲーム画面の全体表示に重ねる用途に向いています',
      },
      podium: {
        label: '個人の得点(表彰台)',
      },
      rankingStrip: {
        label: '個人の得点(横一列)',
      },
      winner: {
        label: '優勝',
      },
    },
  },
} as const
