// src/i18n/console/ja/gameLog.ts
export const gameLog = {
  label: 'ゲームログ',
  body: {
    loading: '読み込み中...',
    selectStream: '配信を選ぶと、ゲームの記録を表示します。GameRanking が動くと、ここに記録が増えていきます。',
    noRecordsForStream: 'この配信には、まだゲームの記録がありません',
    event: 'イベント',
    views: { ranking: 'ランキング', users: 'ユーザー別', logs: 'ログ' },
  },
  toolbar: { searchLabel: '検索 (ユーザー名・内容)', columns: '表示項目' },
  streams: {
    title: '配信 ({count})',
    empty: '保存された配信はまだありません',
    deleteTooltip: 'この配信のログを削除',
    removeTitle: '{stream} の配信ログを削除しますか?',
    removeText: '配信ログは元に戻せません。',
  },
  ranking: {
    sort: { high: '高い順', low: '低い順', new: '新しい順' },
    unique: 'ユーザーごとに1件',
    limit: '表示件数',
    empty: 'まだ記録がありません',
    columns: { rank: '順位', user: 'ユーザー', score: 'スコア', createdAt: '記録時刻' },
  },
  users: {
    empty: 'まだ記録がありません',
    bestOrder: '自己ベストの基準',
    columns: {
      user: 'ユーザー',
      draws: '回数',
      totalPoints: '累計ポイント',
      bestScore: '自己ベスト',
      lastPlayedAt: '最後に遊んだ時刻',
    },
  },
  logs: {
    empty: 'まだ記録がありません',
    more: 'さらに表示 (残り {count} 件)',
    columns: { time: '時刻', icon: 'アイコン', user: '名前', item: '内容', score: 'スコア', flag: 'フラグ' },
  },
}
