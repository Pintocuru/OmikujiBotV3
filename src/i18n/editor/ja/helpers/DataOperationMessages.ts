// src/i18n/editor/ja/helpers/DataOperationMessages.ts
export const dataOperationMessages = {
  dataOperation: {
    loadError: 'データの読み込み中にエラーが発生',
    newerVersion: 'このデータは v{incoming} 形式です。このアプリ（v{current}）では読み込めません。',
    notOmikujiData: 'おみくじBOTのデータではありません（meta がありません）。',
    migrated: {
      title: '古いバージョンのデータを変換しました',
      text: 'v{from} → v{to} 形式に変換し、廃止された項目は破棄しました。',
    },
    exportValidationError: {
      title: 'データの検証に失敗しました',
      description: 'データに不備があるためエクスポートできません。',
    },
    mergeSuccess: 'データを部分更新しました',
    copyName: '{name}(コピー)',
    mergeError: 'データの更新中にエラーが発生',
  },
} as const
