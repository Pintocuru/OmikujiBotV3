// src/i18n/console/en/scoreRecords.ts
export const scoreRecords = {
  label: 'Score & Team Records',
  list: { title: 'Records ({count})', empty: 'No saved records' },
  body: {
    loading: 'Loading...', noRecords: 'No score or team records yet',
    selectRecord: 'Select a record from the list', teamTotals: 'Team totals',
    points: '{score} pts', breakdown: 'Members {member} + team {team}',
    unassigned: 'No team: {score} pts', usersTitle: 'Users ({count} user) | Users ({count} users)',
    columnUser: 'User', columnTeam: 'Team', columnScore: 'Score', noTeam: 'No team',
    noUsers: 'No users were included in this record',
    usersNote: 'Only users assigned to a team or with a score are included',
  },
  record: {
    heading: 'Record #{number}: {title}', untitled: '(Untitled)',
    edit: 'Edit', editTitle: 'Edit title & description', remove: 'Delete',
    removeTitle: 'Delete record #{number}?', removeText: 'This record cannot be restored. Record numbers are never reused.',
  },
  editDialog: { title: 'Edit record #{number}', description: 'You can only edit the title and description. Scores and users cannot be changed.' },
  errors: { action: 'Action failed: {message}' },
} as const
