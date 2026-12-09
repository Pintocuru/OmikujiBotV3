// src/i18n/editor/ja/apps/CooldownOverviewMessages.ts
export const cooldownOverviewMessages = {
  cooldownOverview: {
    description: 'イベントで使用中のおみくじのクールダウン。イベントをまたいで適用されます。',
    empty: '使用中のおみくじはありません',
    columns: {
      item: 'おみくじ',
      events: '使われるイベント',
      cooldown: 'クールダウン',
      blockedBy: '止められうる',
      blocks: '止めうる',
    },
    blockedByTooltip: 'このおみくじを時間内にブロックできる、ほかのおみくじの数',
    blocksTooltip: 'このおみくじが時間内にブロックできる、ほかのおみくじの数',
    disabledSuffix: '(無効)',
  },
} as const
