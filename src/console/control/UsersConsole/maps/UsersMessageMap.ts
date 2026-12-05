// src/console/control/UsersConsole/maps/UsersMessageMap.ts
// ユーザー操作画面の文言 (日本語)。画面のコンポーネントは、文字をここから取る。
// i18n 化するときは、この map を翻訳ファイルに置き換える (関数の項目は、引数つきの文言)。
export const usersMessages = {
  toolbar: {
    updatedAt: (time: string) => `更新 ${time}`,
    autoRefresh: '自動更新',
    refresh: '更新',
  },
  connection: {
    error: 'エラー',
    loading: '読み込み中',
  },
  errors: {
    action: (message: string) => `操作に失敗しました: ${message}`,
    mock: (message: string) => `テスト用ユーザーを追加できませんでした: ${message}`,
  },
  toolbox: {
    searchPlaceholder: '名前で検索',
    team: 'チーム',
    noTeamMark: '-',
    teamSettings: 'チーム設定',
    userCount: (visible: number, total: number) => `${visible} / ${total}人`,
  },
  teamBars: {
    title: 'チーム合計',
    total: (score: string, members: number) => `${score}`,
    teamScore: (score: string) => `チーム: ${score}`,
    teamScoreControls: 'チーム自体の得点を調整',
    adjustTeamScore: (delta: number) => `チーム自体の得点を${delta > 0 ? '+' : ''}${delta}する`,
  },
  teamNameDialog: {
    title: 'チーム設定',
    description: '空欄にすると、初期の名前に戻ります。',
    placeholder: '初期の名前',
    maxLength: 20,
    reset: '初期の名前に戻す',
  },
  actions: {
    manualAdd: '手動追加',
    placeholder: 'ユーザーを追加(コメントしない人など)',
    add: '追加',
    menu: 'その他の操作',
    listTitle: 'ユーザーの一覧',
    reset: 'ユーザーを空にする',
    mock: '🧪 テストユーザーを追加',
    mockTitle: '開発用: コメントしたユーザーとして、テスト用のユーザーを追加します(本番では表示されません)',
  },
  scoreRecord: {
    button: '記録してリセット',
    title: '得点・チームを記録',
    description:
      'チームに所属している、または得点があるユーザーを保存します。保存に成功すると、ユーザーの得点だけを 0 に戻します。',
    save: '記録してリセット',
  },
  resetScopes: {
    title: '操作結果のリセット',
    score: '得点のみ',
    management: 'チーム・並び順・ピン・タグ',
    awards: '二つ名・バッジ',
    confirmTitle: 'リセットしますか?',
    confirmText: {
      score: '全ユーザーの得点を 0 にします。チーム・並び順・ピン・タグ・二つ名・バッジは残ります。',
      management: '全ユーザーのチーム・並び順・ピン留め・タグを消去します。得点・二つ名・バッジは残ります。',
    },
    confirmButton: 'リセットする',
    awardsFirstTitle: '二つ名・バッジを削除しますか?',
    awardsFirstText: '保存済みの操作結果から、全ユーザーの二つ名とアプリ付与バッジを削除します。次の確認に進みますか?',
    nextButton: '次へ',
    awardsFinalTitle: '最終確認: 二つ名・バッジの削除',
    awardsFinalText:
      '対象: 保存済み操作結果の全ユーザー。二つ名とアプリ付与バッジを削除します。この操作は元に戻せません。',
    deleteButton: '削除する',
  },
  editor: {
    title: (userName: string) => `「${userName}」の二つ名・バッジ`,
    badges: 'アプリ付与バッジ',
    noBadges: 'バッジはありません',
    image: '画像ファイル',
    badgeLabel: 'バッジ名',
    addBadge: '追加',
    removeBadge: (label: string) => `「${label}」を削除`,
    imageHint: 'PNG / JPEG / WebP、元画像 2 MB 以下。登録時に最大 24 × 24 px に縮小します。',
    imageTypeError: 'PNG / JPEG / WebP の画像を選択してください。',
    imageSizeError: '画像は 2 MB 以下にしてください。',
    imageReadError: '画像を読み込めませんでした。別の画像を選択してください。',
    titleLabel: '二つ名',
    titlePlaceholder: '空欄にすると二つ名を外します',
    titleMaxLength: 30,
  },
  table: {
    loading: '読み込み中...',
    noUsers:
      'まだユーザーがいません。コメントがあると、ここに増えていきます。コメントしない人は、上の入力欄から追加できます。',
    noMatch: '該当するユーザーがいません',
    pin: 'ピン',
    user: 'ユーザー',
    team: 'チーム',
    score: '得点',
    manual: '手動',
    owner: '配信者',
    moderator: 'モデレーター',
    member: 'メンバー',
    // ユーザー名の横に表示するため、コメント数は絵文字で示し単位を省略する
    commentCount: (total: number, stream: number) => `💬${total}${stream > 0 ? `(+${stream})` : ''}`,
    // この配信でのギフト金額 (桁区切りに整形したものを受け取る)
    giftPrice: (formattedPrice: string) => `🎁 ${formattedPrice}`,
    pinOn: 'ピン留めする (常に先頭に表示)',
    pinOff: 'ピン留めを外す',
    edit: '二つ名・バッジを編集',
    teamNone: 'チームなし',
    teamSelect: 'チームを選ぶ',
    remove: 'このユーザーを削除',
  },
  confirm: {
    resetTitle: 'ユーザーを空にしますか?',
    resetText:
      'コメントしたユーザーの一覧を空にします。手動で追加したユーザーと、得点・チーム・ピン留めは残ります(同じ人が次にコメントすると戻ります。名簿にいない間は、一覧にも出ませんが、記録してリセットの対象には含まれます)。',
    resetButton: '空にする',
    removeTitle: (userName: string) => `「${userName}」を削除しますか?`,
    removeText: '得点などの記録も消えます。',
  },
} as const
