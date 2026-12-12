// src/i18n/ui/ja/UiSettingsComponentsMessages.ts
// UI 設定の翻訳: kujibikiPanel / gameRanking / cookieCounter / fontFamily / layout / unused / editorSections
export const uiSettingsComponents = {
  uiSettings: {
    kujibikiPanel: {
      title: {
        label: 'タイトル',
      },
      displaySeconds: {
        label: '表示時間（秒）',
        description: '0なら常時表示します',
      },
      character: {
        title: 'フレームキャラクター',
        label: 'キャラクター{n}',
      },
      iconSize: {
        label: 'アイコンサイズ',
      },
      // エディターのプレビューに出すサンプル(result=結果の見出し、body=本文)
      preview: {
        samples: {
          s1: { result: '大吉', body: '運気は上昇の一途。思い切った行動が吉と出るでしょう。' },
          s2: { result: '中吉', body: '焦らず着実に進むことで道が開けます。' },
          s3: { result: '小吉', body: '小さな幸せを大切に。身近なところに喜びが隠れています。' },
          s4: { result: '吉', body: '今は種まきの時期。丁寧に取り組む姿勢が後の大きな実りへと繋がります。' },
          s5: { result: '末吉', body: '焦りは禁物。じっくりと準備を整えれば、必ず好転の兆しが訪れます。' },
          s6: { result: '凶', body: '今は嵐の前の静けさ。無理に動かず、内側を整える時期と捉えましょう。' },
        },
      },
    },
    gameRanking: {
      sortOrder: {
        label: '順位のソート',
        options: {
          new: '新着順',
          high: 'スコア高い順',
          low: 'スコア低い順',
        },
      },
      limit: {
        label: '表示件数',
        description: 'ランキングの表示件数（最大20）',
      },
      uniqueUser: {
        label: 'ユーザーごとに1件だけ表示',
        description: '同じユーザーは最新の1件のみ表示',
      },
      preview: {
        add: 'ダミーのデータを1件追加',
        clear: 'データを空にする(未記録の表示を確認)',
      },
    },
    counterSelector: {
      orderTitle: '表示順(最大 {max} 個): 現在 {count} 個',
      form: {
        variableName: '変数名',
        variablePlaceholder: 'point など',
        displayName: '表示名',
        displayPlaceholder: 'ポイント',
        add: '追加',
        save: '保存',
        cancel: 'キャンセル',
      },
      default: {
        label: '標準カウンター',
        options: {
          syoken: '初コメ',
          commenter: 'コメントをしたユーザー数',
          lc: '配信コメント数',
          totalComments: '累計コメント数',
          upVote: '高評価数',
          viewer: '同時接続数',
          totalPrice: 'ギフト金額',
          follower: '登録者数',
          reaction: 'リアクション数(Youtubeのみ)',
        },
      },
      variable: {
        label: '評価ブロックカウンター',
        description: '評価ブロック名とラベルを入力',
      },
    },
    cookieCounter: {
      incrementAll: '🎲 全て +1',
      character: {
        title: 'キャラクター設定',
        label: 'キャラクター{n}',
      },
      color: {
        add: '色を追加',
        remove: 'この色を削除',
      },
    },
    fontFamily: {
      label: 'フォントファミリー',
      previewTitle: 'プレビュータイトル',
      previewText: 'これはフォント確認用のサンプルです。',
      default: 'デフォルト',
      categories: {
        all: 'すべて',
        gothic: 'ゴシック',
        mincho: '明朝',
        rounded: '丸ゴシック',
        handwriting: '手書き',
        display: '装飾',
      },
    },
    layout: {
      label: 'レイアウト',
      description: 'ジェネレーターで使用するレイアウト',
      mismatch: 'データが不一致です: {details}',
    },
    unused: {
      label: '未使用UIの設定',
      description: '現在の設定で使わないUI設定を削除',
      empty: '削除できる設定はありません',
      delete: '削除',
      deleteAll: '未使用をすべて削除',
      deleteOneConfirm: '「{label}」の設定を削除しますか？',
      deleteAllConfirm: {
        one: '未使用の {count} 件の設定を削除しますか？',
        other: '未使用の {count} 件の設定を削除しますか？',
      },
      deleteSuccess: '削除しました',
    },
    editorSections: {
      layout: {
        label: 'レイアウト',
        description: 'ジェネレーターで使用するレイアウトを切り替え',
      },
      common: {
        label: 'フォント設定',
      },
    },
  },
} as const
