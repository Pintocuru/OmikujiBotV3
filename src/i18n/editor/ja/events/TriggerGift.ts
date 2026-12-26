// src/i18n/editor/ja/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'ギフト条件',
    description: '金額や種類で発動条件を設定',
    kindsLabel: '種類（未選択ならすべて）',
    tiersLabel: '金額の段階（有料ギフトのみ）',
    info: '種類（有料・無料・メンバー/サブスク）と金額段階で絞ります。\n金額段階は有料ギフトのみ有効。未選択なら種類・金額を問わない。',
    kinds: {
      paid: { label: '有料', description: '金額のある有料ギフト' },
      free: { label: '無料', description: '金額のない無料ギフト' },
      member: { label: 'メンバー/サブスク', description: 'メンバー加入・サブスク（金額は0として扱う）' },
    },
    conditions: {
      all: {
        label: '全て',
      },
    },
  },
} as const
