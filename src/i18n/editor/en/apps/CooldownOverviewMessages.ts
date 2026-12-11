// src/i18n/editor/en/apps/CooldownOverviewMessages.ts
export const cooldownOverviewMessages = {
  cooldownOverview: {
    description: 'Cooldowns of fortunes used by events. Applied across events.',
    empty: 'No fortunes in use',
    columns: {
      item: 'Fortune',
      events: 'Events using it',
      cooldown: 'Cooldown',
      blockedBy: 'Can be blocked by',
      blocks: 'Can block',
    },
    blockedByTooltip: 'Number of other fortunes that can block this one within their window',
    blocksTooltip: 'Number of other fortunes this one can block within its window',
    disabledSuffix: '(disabled)',
  },
} as const
