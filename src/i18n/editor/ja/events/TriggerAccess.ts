// src/i18n/editor/ja/events/TriggerAccess.ts
export const triggerAccessMessages = {
  triggerAccess: {
    label: 'ユーザーの役職',
    description: 'ユーザーの役職に応じた発動条件を設定',
    // バッジなどの選択肢の文言もここに統合する
    conditions: {
      basic: {
        label: '一般ユーザー',
      },
      member: {
        label: '有料メンバー',
      },
      moderator: {
        label: 'モデレーター',
      },
      owner: {
        label: '配信者',
      },
      anonymous: {
        label: '匿名ユーザー',
      },
    },
  },
} as const
