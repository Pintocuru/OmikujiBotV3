// src/i18n/editor/ja/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'ギフト条件',
    description: '金額や種類で発動条件を設定',
    kindsLabel: '種類（未選択ならすべて）',
    tiersLabel: '金額の段階（有料ギフトのみ）',
    kinds: {
      paid: { label: '有料' },
      free: { label: '無料' },
      member: { label: 'メンバー/サブスク' },
    },
    conditions: {
      all: {
        label: '全て',
      },
      blue: {
        label: '200円未満',
      },
      lightBlue: {
        label: '200-499円',
      },
      green: {
        label: '500-999円',
      },
      yellow: {
        label: '1000-1999円',
      },
      orange: {
        label: '2000-4999円',
      },
      pink: {
        label: '5000-9999円',
      },
      red: {
        label: '10000円-19999円',
      },
      purple: {
        label: '20000円以上',
      },
    },
  },
} as const
