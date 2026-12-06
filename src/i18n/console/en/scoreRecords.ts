// src/i18n/console/en/scoreRecords.ts
export const scoreRecords = {
  label: 'Score & Team Records',
  list: { title: 'Records ({count})', empty: 'No saved records' },
  body: {
    loading: 'Loading...',
    noRecords: 'No score or team records yet',
    selectRecord: 'Select a record from the list',
    teamTotals: 'Team totals',
    points: '{score} pts',
    breakdown: 'Members {member} + team {team}',
    unassigned: 'No team: {score} pts',
    usersTitle: '1 user | {count} users',
    columnUser: 'User',
    columnTeam: 'Team',
    columnScore: 'Score',
    noTeam: 'No team',
    noUsers: 'No users were included in this record',
    usersNote: 'Only users assigned to a team or with a score are included',
  },
  record: {
    heading: 'Record #{number}: {title}',
    untitled: '(Untitled)',
    edit: 'Edit',
    editTitle: 'Edit title & description',
    remove: 'Delete',
    removeTitle: 'Delete record #{number}?',
    removeText: 'This record cannot be restored. Record numbers are never reused.',
    deleteTooltip: 'Delete this record',
  },
  editDialog: {
    title: 'Edit record #{number}',
    description:
      'You can edit the title, description, each user’s score and team, and the team scores. The record number and date do not change.',
    usersTitle: 'Scores by user',
    teamScoresTitle: 'Team scores',
  },
  errors: { action: 'Action failed: {message}' },
} as const
