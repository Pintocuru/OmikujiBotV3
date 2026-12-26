// src/i18n/editor/en/events/TriggerAccess.ts
export const triggerAccessMessages = {
  triggerAccess: {
    label: 'User role',
    description: 'Match by user role',
    conditions: {
      basic: { label: 'Regular user', description: 'A regular viewer with no role' },
      member: { label: 'Paid member', description: 'A paid member / subscriber' },
      moderator: { label: 'Moderator', description: 'A user with moderator permissions' },
      owner: { label: 'Streamer', description: 'The streamer' },
      anonymous: { label: 'Anonymous', description: 'A user participating anonymously' },
    },
  },
} as const
