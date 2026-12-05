// src/i18n/editor/ja/events/TriggerAccess.ts
export const triggerAccessMessages = {
  triggerAccess: {
    label: 'ユーザーの役職',
    description: 'ユーザーの役職に応じた発動条件を設定',
    // バッジなどの選択肢の文言もここに統合する
    conditions: {
      basic: {
        label: '一般ユーザー',
        description: '以下のどれにも該当しないユーザー',
      },
      member: {
        label: '有料メンバー',
        description: 'YouTubeなどのメンバーシップ',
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
        description: '匿名ユーザー',
      },
    },
  },
} as const
