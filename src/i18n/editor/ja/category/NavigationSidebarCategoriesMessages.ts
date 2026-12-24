// src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts
export const navigationSidebarCategoriesMessages = {
  categories: {
    jsonMerge: {
      label: 'JSONマージ(Dev)',
      description: 'ビルド時にJSONファイルをマージして出力',
    },
    comments: {
      label: 'コメントイベント',
      description: 'チャット内容やユーザー情報を基に発動',
    },
    timers: {
      label: 'タイマーイベント',
      description: '指定時間の経過後に自動発動',
    },
    services: {
      label: '配信数値イベント',
      description: '視聴者数や高評価数の変化で発動',
    },
    reactions: {
      label: 'リアクションイベント(Youtube)',
      description: '視聴者のリアクションで発動',
    },
    surveys: { label: 'アンケートイベント', description: 'アンケートの開始・募集中・終了で発動' },
    platformEvents: { label: 'プラットフォームイベント', description: 'レイド・サブスク・広告などで発動' },
    waitingList: { label: '参加待ちイベント', description: '参加待ちリストの変化で発動' },
    setList: { label: 'セットリストイベント', description: 'リクエスト受信・曲完了で発動' },
    spreadsheets: { label: 'スプレッドシートイベント', description: 'Googleスプレッドシートの新着行で発動' },
    pads: {
      label: 'ポン出しイベント',
      description: 'LiveConsoleのポン出しボタンで発動',
    },
    mikuji: {
      label: 'みくじ箱',
      description: 'おみくじの内容を設定',
    },
    scenarios: {
      label: 'シナリオ',
      description: 'BOTコメントやWordPartyのプリセットを作成',
    },
    placeholders: {
      label: 'プレースホルダー',
      description: 'コメントやタイマーで使うプレースホルダーを設定',
    },
    characters: {
      label: 'キャラクター',
      description: 'BOTメッセージのキャラクターと吹き出し・トーストの色を設定',
    },
    ui: {
      label: 'アイテム',
      description: 'ジェネレーターに表示するアイテムを設定',
    },
    orphans: {
      label: '使われていないアイテム',
      description: 'イベントから辿れないアイテムを検索・削除',
    },
    cooldown: {
      label: 'クールダウン一覧',
      description: 'すべてのおみくじのクールダウンを一覧・調整',
    },
    scenarioEffects: {
      label: '演出一覧',
      description: '全シナリオの演出ステップを横断して確認',
    },
    appInfo: {
      label: '設定 / アプリ情報',
      description: 'ジェネレーターとエディターの機能と制御',
    },
  },
} as const
