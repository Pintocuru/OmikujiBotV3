// src/i18n/editor/ja/apps/BaseSettingsEditor.ts
// BaseEditor.vue が t('baseSettings.xxx.label') で参照する。
// 必ず最上位キーを `baseSettings` で包むこと（包まないと key / name / description が最上位に漏れる）

export const baseSettingsMessages = {
  baseSettings: {
    key: {
      edit: 'キー名を変更',
      description: 'プレースホルダー名やフォルダ名として使います',
    },
    isEnabled: {
      label: '有効にする',
    },

    name: {
      label: '名前',
    },
    description: {
      label: '説明',
    },
    tags: {
      label: 'タグ',
      placeholder: 'タグを追加',
    },
  },
} as const
