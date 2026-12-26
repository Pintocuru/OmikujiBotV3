// src/i18n/editor/ja/events/TriggerAccess.ts
export const triggerAccessMessages = {
  triggerAccess: {
    label: 'ユーザーの役職',
    description: 'ユーザーの役職で判定',
    conditions: {
      basic: {
        label: '一般ユーザー',
        description: '役職のない一般の視聴者',
      },
      member: {
        label: '有料メンバー',
        description: '有料メンバー／サブスクライバー',
      },
      moderator: {
        label: 'モデレーター',
        description: 'モデレーター権限を持つユーザー',
      },
      owner: {
        label: '配信者',
        description: '配信者本人',
      },
      anonymous: {
        label: '匿名ユーザー',
        description: '匿名で参加しているユーザー',
      },
    },
  },
} as const
