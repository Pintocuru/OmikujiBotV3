// src/console/control/UsersConsole/maps/UsersMessageMap.ts
// ユーザー操作画面の文言 (日本語)。画面のコンポーネントは、文字をここから取る。
// i18n 化するときは、この map を翻訳ファイルに置き換える (関数の項目は、引数つきの文言)。
export const usersMessages = {
  common: {
    add: '追加',
  },
  toolbar: {
    autoRefresh: '自動更新',
    refresh: '更新',
  },
  errors: {
    action: (message: string) => `操作に失敗しました: ${message}`,
  },
  toolbox: {
    searchLabel: '名前で検索',
    teamSettings: 'チーム設定',
  },
  teamBars: {
    title: 'チーム合計',
    teamScoreLabel: 'チーム自体の得点',
    teamScoreControls: 'チーム自体の得点を調整',
    adjustTeamScore: (delta: number) => `チーム自体の得点を${delta > 0 ? '+' : ''}${delta}する`,
  },
  teamNameDialog: {
    title: 'チーム設定',
    description: '空欄にすると、初期の名前に戻ります。',
    placeholder: '初期の名前',
    reset: '初期の名前に戻す',
  },
  actions: {
    placeholder: 'ユーザーを追加(コメントしない人など)',
    menu: 'その他の操作',
    listTitle: 'ユーザーの一覧',
    reset: 'ユーザーを空にする',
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
    title: (userName: string) => `「${userName}」の二つ名・バッジ・タグ`,
    badges: 'アプリ付与バッジ',
    noBadges: 'バッジはありません',
    image: '画像ファイル',
    badgeLabel: 'バッジ名',
    removeBadge: (label: string) => `「${label}」を削除`,
    imageHint: (maxMb: number, edge: number) =>
      `PNG / JPEG / WebP、元画像 ${maxMb} MB 以下。登録時に最大 ${edge} × ${edge} px に縮小します。`,
    imageTypeError: 'PNG / JPEG / WebP の画像を選択してください。',
    imageSizeError: (maxMb: number) => `画像は ${maxMb} MB 以下にしてください。`,
    imageReadError: '画像を読み込めませんでした。別の画像を選択してください。',
    titleLabel: '二つ名',
    titlePlaceholder: '空欄にすると二つ名を外します',
    tags: 'タグ',
    noTags: 'タグはありません',
    tagKey: 'キー',
    tagValue: '値',
    addTag: 'タグを追加',
    removeTag: (key: string) => `タグ「${key}」を削除`,
    tagsResetHint: 'タグは「チーム・並び順・ピン・タグ」のリセットで消えます。',
    tagEmptyKeyError: '値だけのタグは保存できません。キーを入力するか、行を削除してください。',
    tagKeyTooLongError: (max: number) => `タグのキーは ${max} 文字以下にしてください。`,
    tagUnsafeKeyError: 'そのキーは保存できません。別のキーにしてください。',
    tagValueTooLongError: (max: number) => `タグの値は ${max} 文字以下にしてください。`,
    tagDuplicateKeyError: '同じキーのタグが複数あります。1つにまとめてください。',
  },
  table: {
    noUsers:
      'まだユーザーがいません。コメントがあると、ここに増えていきます。コメントしない人は、上の入力欄から追加できます。',
    noMatch: '該当するユーザーがいません',
    user: 'ユーザー',
    team: 'チーム',
    score: '得点',
    manual: '手動',
    owner: '配信者',
    moderator: 'モデレーター',
    member: 'メンバー',
    pinOn: 'ピン留めする (常に先頭に表示)',
    pinOff: 'ピン留めを外す',
    edit: '二つ名・バッジ・タグを編集',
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
