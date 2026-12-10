// src/i18n/editor/ja/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'ギフト条件',
    description: '金額や種類で発動条件を設定',
    kindsLabel: '種類（未選択ならすべて）',
    tiersLabel: '金額の段階（有料ギフトのみ）',
    info: '種類（有料・無料・メンバー/サブスク）と金額段階で絞ります。\n金額段階は有料ギフトのみ有効。未選択なら種類・金額を問わない。',
    kinds: {
      paid: { label: '有料' },
      free: { label: '無料' },
      member: { label: 'メンバー/サブスク' },
    },
    conditions: {
      all: {
        label: '全て',
      },
    },
  },
} as const
