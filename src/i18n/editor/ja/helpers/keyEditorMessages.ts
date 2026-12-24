// src/i18n/editor/ja/helpers/keyEditorMessages.ts

export const keyEditorMessages = {
  keyEditor: {
    buttonLabel: 'Keyを編集',
    title: '{category}のKeyを編集',
    currentKey: '現在のKey',
    newKey: '新しいKey',
    newKeyPlaceholder: '新しいKey',
    validation: {
      required: 'Keyを入力',
      format: 'Keyに使える文字は英数字、アンダースコア（_）、ハイフン（-）のみ',
      duplicate: 'このKeyは使用済み',
    },
    errors: {
      unsupported: 'サポートされていないカテゴリです',
      failed: 'Keyを更新できませんでした',
      exception: 'Keyの更新中にエラーが発生',
    },
    usage: {
      title: 'このキャラクターの使用状況',
      unused: '使用されていません',
      count: '{count}箇所',
      events: {
        comments: 'コメントイベント',
        timers: 'タイマーイベント',
        services: '配信数値イベント',
        reactions: 'リアクションイベント',
        surveys: 'アンケートイベント',
        platformEvents: 'プラットフォームイベント',
        waitingList: '参加待ちイベント',
        setList: 'セットリストイベント',
        spreadsheets: 'スプレッドシートイベント',
        pads: 'ポン出しイベント',
      },
    },
    warning: {
      base: 'Keyを変更すると、この{target}を参照するほかの設定にも影響する可能性があります。',
      notes: {
        mikuji: 'このみくじ箱を指定しているイベントの設定が自動的に更新されます。',
        scenarios: 'このシナリオを呼び出しているステップが自動的に更新されます。',
        placeholders: 'このプレースホルダーを使っているメッセージや他のプレースホルダーの内容が自動的に更新されます。',
        characters: 'このキャラクターを使っているステップ(みくじ箱・シナリオ)が自動的に更新されます。',
      },
    },
  },
} as const
