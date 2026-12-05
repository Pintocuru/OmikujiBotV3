// src/i18n/console/ja/scoreRecords.ts
export const scoreRecords = {
  label: '得点・チームの記録',
  list: { title: '記録一覧 ({count})', empty: '保存された記録はありません' },
  body: {
    loading: '読み込み中...', noRecords: 'まだ得点・チームの記録がありません',
    selectRecord: '左の一覧から記録を選択してください', teamTotals: 'チーム合計',
    points: '{score} 点', breakdown: 'メンバー {member} + チーム {team}',
    unassigned: 'チーム未所属：{score} 点', usersTitle: 'ユーザー別（{count}人）',
    columnUser: 'ユーザー', columnTeam: 'チーム', columnScore: '得点', noTeam: '未所属',
    noUsers: '記録の対象になったユーザーはいません',
    usersNote: 'チームに所属している、または得点があったユーザーだけが記録されます',
  },
  record: {
    heading: '第{number}回：{title}', untitled: '（タイトルなし）',
    edit: '修正', editTitle: 'タイトル・概要を修正', remove: '削除',
    removeTitle: '第{number}回の記録を削除しますか?', removeText: '記録は元に戻せません。通し番号は再利用されません。',
  },
  editDialog: { title: '第{number}回の記録を修正', description: 'タイトルと概要だけを直せます。得点やユーザーは変えられません。' },
  errors: { action: '操作に失敗しました: {message}' },
} as const
