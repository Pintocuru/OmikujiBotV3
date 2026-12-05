// src/i18n/editor/ja/helpers/CharacterChangerMessages.ts
export const characterChangerMessages = {
  mapping: {
    clearAll: 'すべてクリア',
    before: '変更前',
    after: '変更後',
    emptyKey: '空欄',
    noChange: '変更しない',
    undefinedKey: '未定義: {key}',
    usageCount: {
      one: '{count}箇所',
      other: '{count}箇所',
    },
    usageInUse: {
      one: '{count}箇所で使用中',
      other: '{count}箇所で使用中',
    },
    review: '変更内容の確認',
    caution: '⚠️ この操作は関連するシナリオに影響し、元に戻せません。',
    itemChange: '「{before}」 → 「{after}」 ({usageCount})',
  },
  characterChanger: {
    tooltip: {
      invalid: '存在しないキャラクターが使用されています！',
      normal: '使用中のキャラクターを確認する',
    },
    buttonLabel: '使用キャラ',
    invalidCount: '未定義 {count}',
    title: '使用キャラクター',
    changeAll: 'すべてのキャラクターを変更する',
    change: 'キャラクターを変更する',
    execute: '変更を実行',
    mappingTitle: 'キャラクターの変更設定',
    currentListTitle: '使用中のキャラクター',
    invalidAlert: {
      title: '存在しないキャラクターが使用されています。',
      description: 'これらのキャラクターは正常に動作しません。有効なキャラクターに変更してください。',
    },
  },
  iconKeyChanger: {
    tooltip: {
      invalid: '不正なアイコンキーが使用されています！',
      normal: '使用中のアイコンを確認する',
    },
    buttonLabel: '使用アイコン',
    invalidCount: '不正 {count}',
    title: '使用アイコン',
    currentListTitle: '使用中のアイコン',
    emptyList: '使用中のアイコンはありません',
    invalidStatistics: '不正アイコンキー',
    invalidAlert: {
      title: '存在しないアイコンキーが使用されています。',
      description: '画像が表示されません。有効なキーに変更してください。',
    },
    validAlert: 'すべてのアイコンキーは有効です。',
    execute: '変更を実行',
    mappingTitle: 'アイコンの変更設定',
    mappingBeforeValue: '{character} / {iconKey}',
    characterUndefinedHint: 'キャラクターが未定義のためアイコンを選べません。先にキャラクターを変更してください。',
    noSelectableIcon: 'このキャラクターには、選べる画像付きのアイコンがありません。',
  },
} as const
