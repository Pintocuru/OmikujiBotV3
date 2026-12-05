// src/i18n/editor/ja/content/TopPageMessages.ts
export const topPageMessages = {
  topPage: {
    label: 'TOPページ',
    description: '編集する項目を選択',
    count: '{count}件',
    countOne: '{count}件',
    orderHelp: {
      title: 'トリガー（判定）の順番',
      summary: '番号順にトリガーの条件を判定します。ドラッグで並び替え可能',
      comments:
        'コメントは、最初に反応（投稿）したイベントで判定を終了し、後続イベントは判定しません。配信者を反応対象外にするイベントは先頭に配置してください。',
    },
  },
} as const
