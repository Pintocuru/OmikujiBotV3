// src/i18n/console/ConsoleMessages.ts
export const consoleMessages = {
  ja: {
    console: {
      title: 'おみくじBOT コンソール',
      categories: { control: '配信中の操作', log: '記録・閲覧', game: 'ゲーム' },
      empty: '表示できる画面が登録されていません',
      loadFailed: '画面の読み込みに失敗しました',
      header: {
        navLabel: 'コンソール画面',
        language: '表示言語',
        themeToLight: 'ライトテーマに切り替え',
        themeToDark: 'ダークテーマに切り替え',
      },
      server: {
        online: '接続中',
        offline: '未接続',
        checking: '確認中',
        switchTo: '{mode}に切り替え',
      },
      dialog: {
        ok: 'OK',
        cancel: 'キャンセル',
        confirm: '実行する',
        delete: '削除する',
        deleteTitle: '削除しますか？',
        deleteText: 'この操作は取り消せません',
      },
      views: {
        eventPads: { label: 'ポン出し' },
        gameLog: { label: 'ゲームの記録' },
      },
      eventPads: {
        layout: 'ボタン構成',
        layoutOption: '{count}個 ({size}×{size})',
        help: '使い方',
      },
      status: {
        offlineTitle: 'サーバーに接続できません',
        offlineBody:
          'LiveConsole は、データを保存しているサーバー（わんコメのプラグイン、開発中は npm run dev の API サーバー）が起動している必要があります。起動してから「更新」を押してください。自動更新がオンなら、つながり次第表示されます。',
        errorTitle: 'データを読み込めませんでした',
      },
    },
  },
  en: {
    console: {
      title: 'Omikuji BOT Console',
      categories: { control: 'Live Controls', log: 'Logs & History', game: 'Games' },
      empty: 'No console views are registered.',
      loadFailed: 'Failed to load the view.',
      header: {
        navLabel: 'Console views',
        language: 'Display language',
        themeToLight: 'Switch to light theme',
        themeToDark: 'Switch to dark theme',
      },
      server: {
        online: 'Connected',
        offline: 'Disconnected',
        checking: 'Checking',
        switchTo: 'Switch to {mode}',
      },
      dialog: {
        ok: 'OK',
        cancel: 'Cancel',
        confirm: 'Confirm',
        delete: 'Delete',
        deleteTitle: 'Delete this?',
        deleteText: 'This action cannot be undone.',
      },
      views: {
        eventPads: { label: 'Soundboard' },
        gameLog: { label: 'Game Log' },
      },
      eventPads: {
        layout: 'Button layout',
        layoutOption: '{count} buttons ({size}×{size})',
        help: 'How to use',
      },
      status: {
        offlineTitle: 'Cannot connect to the server',
        offlineBody:
          'LiveConsole requires the server that stores its data (the OneComme plugin, or the API server started by npm run dev during development). Start the server, then select Refresh. If auto-refresh is enabled, the view will appear once connected.',
        errorTitle: 'Failed to load data',
      },
    },
  },
} as const
