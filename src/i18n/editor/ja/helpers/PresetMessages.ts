// src/i18n/editor/ja/helpers/PresetMessages.ts
export const presetMessages = {
  modalFooter: {
    cancel: 'キャンセル',
    save: '保存',
  },
  saveIssues: {
    count: {
      one: '{count}件',
      other: '{count}件',
    },
    title: {
      one: '読み込み時に{count}件を除外しています',
      other: '読み込み時に{count}件を除外しています',
    },
    description: 'このまま保存すると、除外した要素は保存先から削除されます。',
    recommendation: '元のファイルは上書きせずに残すことをおすすめします。',
    confirm: '除外して保存',
  },
  presetExport: {
    success: {
      title: '設定ファイルをダウンロードしました',
      description: 'omikujiData.js を同じフォルダに保存し、OBSを再起動してください。',
    },
    invalidData: {
      title: '設定データに問題があります',
      description: 'エラーを修正して再試行してください。',
    },
    downloadFailed: {
      title: '設定ファイルをダウンロードできませんでした',
      description: '再試行してください。',
    },
    exportFailed: {
      title: '設定ファイルの出力中にエラーが発生',
      description: '詳細はコンソールを確認してください。',
    },
  },
  presetImport: {
    modeLabel: '読み込み方法',
    merge: 'マージ',
    replace: '置き換え',
    new: '新規',
    settingsLabel: '使用する設定',
    importedSettings: '読み込み側の設定',
    existingSettings: '既存の設定',
    itemCount: {
      one: '{count}項目',
      other: '{count}項目',
    },
    previewTitle: '読み込み内容のプレビュー',
    totalItems: {
      one: '総項目数: {count}',
      other: '総項目数: {count}',
    },
    dataCategories: 'データカテゴリ',
    itemSettings: 'アイテム設定',
    import: '読み込む',
    loadingPreview: 'プレビューを読み込み中...',
    conflicts: {
      one: '競合項目 ({count}件):',
      other: '競合項目 ({count}件):',
    },
  },
} as const
