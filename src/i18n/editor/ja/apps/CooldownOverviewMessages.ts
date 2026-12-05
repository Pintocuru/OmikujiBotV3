// src/i18n/editor/ja/apps/CooldownOverviewMessages.ts
export const cooldownOverviewMessages = {
  cooldownOverview: {
    description:
      'イベントで使用中のおみくじのクールダウン。イベントをまたいで適用されます。値の変更と、おみくじ名からの移動ができます。',
    empty: '使用中のおみくじはありません',
    columns: {
      item: 'おみくじ / おみくじ箱',
      events: '使われるイベント',
      cooldown: 'クールダウン',
      blockedBy: '止められうる',
      blocks: '止めうる',
    },
    blockedByTooltip: 'このおみくじを時間内にブロックできる、ほかのおみくじの数',
    blocksTooltip: 'このおみくじが時間内にブロックできる、ほかのおみくじの数',
    disabledSuffix: '(無効)',
    note: '無効なイベントでのみ使われるおみくじは薄く表示し、件数の計算から除外します。件数はブロックされる可能性のある数です。実際にブロックされるかは、直前に実行されたおみくじと経過時間で決まります。',
  },
} as const
