// src/console/common/maps/ScoreRecordFieldsMessageMap.ts
// 記録のタイトル・概要の入力欄の文言 (日本語)。UsersConsole の「記録してリセット」と、ScoreRecords の「記録を修正」で共有する。
// i18n 化するときは、この map を翻訳ファイルに置き換える。
export const scoreRecordFieldsMessages = {
  titleLabel: 'タイトル',
  titlePlaceholder: '空欄でも記録できます',
  descriptionLabel: '概要',
  descriptionPlaceholder: '記録についてのメモ（任意）',
  recentTitles: '最近のタイトル',
} as const
