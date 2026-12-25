// src/i18n/editor/ja/content/TopPageMessages.ts
export const topPageMessages = {
  topPage: {
    label: 'TOPページ',
    count: '{count}件',
    untaggedCount: 'タグなし {count}件',
    itemMenu: {
      open: 'アイテムメニューを開く',
      edit: '基本設定を編集',
    },
    orderHelp: {
      title: 'トリガー（判定）の順番',
      summary: '番号順にトリガーの条件を判定します。ドラッグで並び替え可能',
      comments:
        'コメントは、最初に反応（投稿）したイベントで判定を終了し、後続イベントは判定しません。配信者を反応対象外にするイベントは先頭に配置してください。',
    },
  },
} as const
