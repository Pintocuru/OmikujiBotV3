// src/i18n/console/en/gameLog.ts
export const gameLog = {
  label: 'Game Log',
  body: {
    loading: 'Loading...',
    selectStream: 'Select a stream to view its game records. Records appear here when GameRanking is active.',
    noRecordsForStream: 'This stream has no game records yet.',
    event: 'Event',
    views: { ranking: 'Ranking', users: 'By User', logs: 'Logs' },
  },
  toolbar: { searchLabel: 'Search (user name / content)', columns: 'Columns' },
  streams: {
    title: 'Streams ({count})',
    empty: 'No saved streams yet.',
    deleteTooltip: 'Delete this stream’s logs',
    removeTitle: 'Delete the logs for {stream}?',
    removeText: 'This cannot be undone.',
  },
  ranking: {
    sort: { high: 'Highest first', low: 'Lowest first', new: 'Newest first' },
    unique: 'One entry per user',
    limit: 'Rows to show',
    empty: 'No records yet.',
    columns: { rank: 'Rank', user: 'User', score: 'Score', createdAt: 'Recorded at' },
  },
  users: {
    empty: 'No records yet.',
    bestOrder: 'Best score by',
    columns: {
      user: 'User',
      draws: 'Plays',
      totalPoints: 'Total points',
      bestScore: 'Best score',
      lastPlayedAt: 'Last played',
    },
  },
  logs: {
    empty: 'No records yet.',
    more: 'Show more ({count} left)',
    columns: { time: 'Time', icon: 'Icon', user: 'User', item: 'Content', score: 'Score', flag: 'Flag' },
  },
}
