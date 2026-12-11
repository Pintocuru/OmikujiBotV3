export const triggerAccessMessages = {
  triggerAccess: {
    label: 'User role', description: 'Match by user role',
    conditions: {
      basic: { label: 'Regular user' }, member: { label: 'Paid member' },
      moderator: { label: 'Moderator' }, owner: { label: 'Streamer' }, anonymous: { label: 'Anonymous' },
    },
  },
} as const
