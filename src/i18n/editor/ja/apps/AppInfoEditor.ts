// src/i18n/editor/ja/apps/AppInfoEditor.ts
export const appInfoEditorMessages = {
  appInfoEditor: {
    appSettings: {
      label: 'アプリ設定',
      description: 'おみくじBOTエディターの設定',
    },
    appFeatures: {
      label: '利用可能な機能',
      description: 'このバージョンで使えるUI・レイアウト・スクリプト',
    },
    packageBasic: {
      label: '基本情報',
      description: 'おみくじパッケージの情報',
    },
    packageDistribution: {
      label: '配布情報',
      description: 'おみくじパッケージのライセンスと配布先',
    },
    packageSystem: {
      label: 'システム情報',
      description: 'おみくじBOTの情報',
    },
    features: {
      ui: {
        title: 'UI(アイテム)',
        description: 'ジェネレーターで表示できるUI',
        empty: '利用可能なUIはありません',
      },
      layout: {
        title: 'レイアウト',
        description: 'UIの配置プリセット',
        empty: '利用可能なレイアウトはありません',
      },
      gameScript: {
        title: 'スクリプト',
        description: '複雑な処理でミニゲーム等を実現します',
        empty: '利用可能なスクリプトはありません',
      },
    },
    settings: {
      generator: {
        title: 'ジェネレーター設定',
        description: 'UI・効果音など、配信挙動に関わる設定',
        commentType: {
          label: 'コメント購読タイプ',
          description: 'コメントを受け取るアプリ（現在はわんコメのみ）',
          options: { OneComme: 'わんコメ' },
        },
        basicDelaySeconds: {
          label: '投稿の基本遅延時間',
          description: 'BOTメッセージの表示や投稿を遅延（秒）',
        },
        soundEnabled: {
          label: '効果音を鳴らす',
          description: 'ジェネレーターで鳴る効果音を再生するか',
          on: '音を鳴らす',
          off: 'ミュートする',
        },
        showCooldownNotice: {
          label: 'クールダウンのブロック通知',
          description: 'ブロックされたとき、ジェネレーターの右下にトースト表示',
          on: '表示する',
          off: '表示しない',
        },
      },
      editor: {
        title: 'エディター設定',
        description: 'エディターの見た目・動作・ライセンス',
        theme: {
          label: 'エディターテーマ',
          description: '説明不要',
          random: '🎲',
        },
        locale: {
          label: '言語(Language)',
          description: 'エディターの表示言語',
        },
        initialCategory: {
          label: '起動時に開くカテゴリ',
          description: '起動時に開くカテゴリ',
        },
      },
      common: {
        help: 'ヘルプを開く',
        reset: 'デフォルト値に戻す',
        warning: '注意が必要な設定です',
      },
    },
  },
} as const
