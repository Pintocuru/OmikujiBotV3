// src/i18n/console/ja/shell.ts
export const shell = {
  title: 'おみくじBOT コンソール',
  categories: { control: '配信中の操作', log: '記録・閲覧', game: 'ゲーム' },
  empty: '表示できる画面が登録されていません',
  loadFailed: '画面の読み込みに失敗しました',
  header: {
    navLabel: 'コンソール画面',
    language: '表示言語',
    currentLanguage: '日本語',
    themeToLight: 'ライトテーマに切り替え',
    themeToDark: 'ダークテーマに切り替え',
  },
  server: {
    online: '接続中',
    offline: '未接続',
    checking: '確認中',
    switchTo: '{mode}に切り替え',
    mode: { express: 'Express', plugin: 'プラグイン' },
    switchFailed: {
      title: 'サーバーを切り替えられませんでした',
      body: '{mode}に接続できません。サーバーが起動していることを確認してください',
    },
  },
  windowOpenFailed: {
    title: 'ウィンドウを開けませんでした',
    body: 'ブラウザのポップアップのブロックを解除してください',
  },
  status: {
    offlineTitle: 'サーバーに接続できません',
    offlineBody:
      'LiveConsole は、データを保存しているサーバー（わんコメのプラグイン、開発中は npm run dev の API サーバー）が起動している必要があります。起動してから「更新」を押してください。自動更新がオンなら、つながり次第表示されます。',
    errorTitle: 'データを読み込めませんでした',
  },
}
