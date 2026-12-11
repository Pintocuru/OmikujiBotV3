// src/i18n/editor/en/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'Gift conditions',
    description: 'Set conditions by amount or type',
    kindsLabel: 'Types (all if none selected)',
    tiersLabel: 'Amount tiers (paid gifts only)',
    info: 'Filter by type (paid / free / member-sub) and amount tier.\nAmount tiers apply to paid gifts only. With none selected, any type/amount matches.',
    kinds: { paid: { label: 'Paid' }, free: { label: 'Free' }, member: { label: 'Member / sub' } },
    conditions: { all: { label: 'All' } },
  },
} as const
