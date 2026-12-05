// src/i18n/editor/ja/events/TriggerGift.ts
export const triggerGiftMessages = {
  triggerGift: {
    label: 'ギフト条件',
    description: '金額や種類で発動条件を設定',
    kindsLabel: '種類（未選択ならすべて）',
    tiersLabel: '金額の段階（有料ギフトのみ）',
    kinds: {
      paid: { label: '有料', description: '収益になるギフト（スパチャ・ジュエル・ビッツなど）' },
      free: { label: '無料', description: 'お茶など、無料のギフト' },
      member: { label: 'メンバー/サブスク', description: 'メンバーシップ・サブスクの加入やギフト' },
    },
    conditions: {
      all: {
        label: '全て',
        description: '金額を問わないすべてのギフト（無料・メンバー／サブスクを含む）',
      },
      blue: {
        label: '200円未満',
        description: '200円未満の小額ギフト',
      },
      lightBlue: {
        label: '200-499円',
        description: '200円以上500円未満のギフト',
      },
      green: {
        label: '500-999円',
        description: '500円以上1000円未満のギフト',
      },
      yellow: {
        label: '1000-1999円',
        description: '1000円以上2000円未満のギフト',
      },
      orange: {
        label: '2000-4999円',
        description: '2000円以上5000円未満のギフト',
      },
      pink: {
        label: '5000-9999円',
        description: '5000円以上10000円未満のギフト',
      },
      red: {
        label: '10000円-19999円',
        description: '10000円以上20000円未満の高額ギフト',
      },
      purple: {
        label: '20000円以上',
        description: '20000円以上の超高額ギフト',
      },
    },
  },
} as const
