// src/i18n/editor/ja/apps/BaseSettingsEditor.ts
// BaseEditor.vue が t('baseSettings.xxx.label') で参照する。
// 必ず最上位キーを `baseSettings` で包むこと（包まないと key / name / description が最上位に漏れる）

export const baseSettingsMessages = {
  baseSettings: {
    key: {
      label: 'キー名',
      edit: 'キー名を変更',
      description: 'プレースホルダー名やフォルダ名として使います',
    },
    isEnabled: {
      label: '有効にする',
      description: 'おみくじの有効・無効',
    },

    name: {
      label: '名前',
      description: '識別しやすい名前',
    },
    description: {
      label: '説明',
      description: 'データの紹介文',
    },
    tags: {
      label: 'タグ',
      description: 'データに関連するタグ',
      placeholder: 'タグを追加',
      add: '追加',
      suggestions: '候補（クリックで追加）',
    },
  },
} as const
