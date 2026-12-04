// src/console/log/ScoreRecords/maps/ScoreRecordsMessageMap.ts
// 記録帳画面の文言 (日本語)。画面のコンポーネントは、文字をここから取る。
// i18n 化するときは、この map を翻訳ファイルに置き換える (関数の項目は、引数つきの文言)。
export const scoreRecordsMessages = {
  list: {
    title: (count: number) => `記録一覧 (${count})`,
    empty: '保存された記録はありません',
  },
  body: {
    loading: '読み込み中...',
    noRecords: 'まだ得点・チームの記録がありません',
    selectRecord: '左の一覧から記録を選択してください',
    teamTotals: 'チーム合計',
    points: (score: string) => `${score} 点`,
    // 合計の内訳 (チーム自体の得点があるときだけ表示する)
    breakdown: (member: string, team: string) => `メンバー ${member} + チーム ${team}`,
    unassigned: (score: string) => `チーム未所属：${score} 点`,
    usersTitle: (count: number) => `ユーザー別（${count}人）`,
    columnUser: 'ユーザー',
    columnTeam: 'チーム',
    columnScore: '得点',
    noTeam: '未所属',
    noUsers: '記録の対象になったユーザーはいません',
    usersNote: 'チームに所属している、または得点があったユーザーだけが記録されます',
  },
  record: {
    heading: (number: number, title: string) => `第${number}回：${title || '（タイトルなし）'}`,
    edit: '修正',
    editTitle: 'タイトル・概要を修正',
    remove: '削除',
    removeTitle: (number: number) => `第${number}回の記録を削除しますか?`,
    removeText: '記録は元に戻せません。通し番号は再利用されません。',
  },
  editDialog: {
    title: (number: number) => `第${number}回の記録を修正`,
    description: 'タイトルと概要だけを直せます。得点やユーザーは変えられません。',
    save: '保存',
    cancel: 'キャンセル',
  },
  errors: {
    action: (message: string) => `操作に失敗しました: ${message}`,
  },
} as const
