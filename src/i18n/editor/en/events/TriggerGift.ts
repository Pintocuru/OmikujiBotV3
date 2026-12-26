// src/i18n/editor/en/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'Gift conditions',
    description: 'Set conditions by amount or type',
    kindsLabel: 'Types (all if none selected)',
    tiersLabel: 'Amount tiers (paid gifts only)',
    info: 'Filter by type (paid / free / member-sub) and amount tier.\nAmount tiers apply to paid gifts only. With none selected, any type/amount matches.',
    kinds: {
      paid: { label: 'Paid', description: 'A paid gift with an amount' },
      free: { label: 'Free', description: 'A free gift with no amount' },
      member: { label: 'Member / sub', description: 'A membership / subscription (amount treated as 0)' },
    },
    conditions: { all: { label: 'All' } },
  },
} as const
