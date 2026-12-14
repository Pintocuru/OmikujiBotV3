// src/i18n/ui/ja/UiSettingsDisplayMessages.ts
export const uiSettingsDisplay = {
  uiSettings: {
    userBoard: {
      liveConsoleNote:
        'LiveConsole(console.html)で操作した、ユーザーの得点・チームが表示されます。プレビューはダミーです。',
      color: {
        label: 'カラー設定',
        description: '表示カラー（チームの色はLiveConsoleで割り当て）',
      },
    },
    commentBubble: {
      persistentCharacter: {
        label: '常時表示キャラクター',
        description: '未設定ならコメント受信時のみ表示',
      },
      characterSize: {
        label: 'キャラクターの大きさ',
        description: 'キャラクター画像の横幅',
        current: '現在値: {size}px',
      },
      autoHide: {
        label: 'コメントを自動で消す',
        description: 'オフにすると、次のコメントが来るまで表示し続けます(配信画面の再読み込み後に反映)',
      },
      preview: {
        replay: '再表示',
        userName: 'テストユーザー',
        sample1: 'これはプレビュー表示です。',
        sample2: '実際の表示タイプと同じ配置で確認できます。',
      },
    },
  },
} as const
