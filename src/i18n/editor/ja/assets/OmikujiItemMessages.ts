// src/i18n/editor/ja/assets/OmikujiItemMessages.ts
// OmikujiItem* の labelKey / descriptionKey 用

export const omikujiItemMessages = {
  omikujiItem: {
    cooldownHelp: {
      title: 'クールダウン(秒)について',
      summary: '実行後、指定秒数の間、これより小さい値のおみくじをブロックします。同じ値や大きい値はブロックしません。',
      basis: '判定基準は直前に実行された1件のみです。',
      zero: '0・未設定のおみくじは他をブロックしませんが、ブロック対象にはなります。',
      negative: '負の値も使用可能。-3なら3秒間、-4以下のおみくじをブロックします。',
      blocked: 'ブロックされた回は投稿せず、再実行もしません。',
      examplesTitle: '使い方の例',
      example1: '初見さんの挨拶を5に設定 → 5秒間、0の定期案内に上書きされない',
      example2: 'レアなおみくじを10に設定 → 10秒間、通常のおみくじが割り込めない（演出時間を確保）',
    },
    list: {
      testTooltip: 'わんコメ起動中に投稿を確認',
      add: 'おみくじを追加',
      headerOmikuji: 'おみくじ',
    },
    summary: {
      unnamed: 'アイテム',
      editNameDescription: '名前・説明を編集',
      criteriaBadge: '追加条件',
    },
    priority: {
      criteria: {
        label: '追加発動条件',
        description: '条件を満たした場合の優先度',
      },
      priority: {
        label: '優先度',
        badge: '追加条件(優先)',
        description: '追加条件を満たすと優先的に選択',
      },
      sectionTitle: '追加条件',
      sectionDescription: 'このおみくじに適用する追加条件',
      enable: '設定する',
      priorityEnabledMessage: '条件を満たすと、このおみくじを適用',
      priorityDisabledMessage: '他のおみくじと同じ条件で抽選',
    },
    scenario: {
      label: 'シナリオ',
      description: 'このおみくじを引くと実行',
      none: 'シナリオが選ばれていません…',
      noneShort: 'シナリオ未選択',
      missing: '「{key}」は存在しません',
      missingShort: 'シナリオが見つかりません',
      pick: 'シナリオを選ぶ',
      edit: 'シナリオを編集',
      create: '新しいシナリオを作成する',
      shared: '他に {count} 件のおみくじでも使用',
      controlNote: 'シナリオを実行せず、処理の流れを制御',
      dialog: {
        title: 'シナリオを選択',
        search: '名前・説明・Key で絞り込み',
        empty: '該当するシナリオがありません…',
        steps: 'ステップ {count}件',
      },
    },
    header: {
      name: {
        label: '運勢の種類',
        description: '識別しやすい名前',
      },
      cooldown: {
        label: 'クールダウン',
        description: '実行後、この秒数の間、これより小さい値のおみくじをブロック',
        inputTitle: 'クールダウン(秒)',
        unit: '秒',
      },
    },
    dialogs: {
      baseTitle: '名前・説明',
    },
    editor: {
      kind: {
        label: '実行内容',
      },
      command: {
        label: '制御の種類',
      },
    },
    control: {
      label: '評価ブロック',
      description: 'この制御の実行時に評価',
      info: "変数の代入・計算をします。表示はメッセージ側の [[変数名]]。\n式はそのまま記述。{'{{ }}'} で囲まないでください。",
      notice: {
        label: '配信画面の通知',
        titlePlaceholder: 'タイトル(空なら通知しない)',
        textPlaceholder: '補足(省略可)',
        kind: {
          info: '情報',
          warning: '警告',
          error: 'エラー',
          success: '成功',
        },
      },
    },
    criteria: {
      label: '適用する発動条件',
      help: {
        conditionDescription: '【追加発動条件】は、コメント内容やチャット数などを基に、イベントの発動を制御',
        allRequired: '複数の条件がある場合、すべて満たすと発動',
        nonCommentEvents:
          'コメントイベント以外では、コメント・ユーザー・判定式に関する条件は無視され、時間帯とサーバー接続のみ適用されます。',
        adminCommands: '管理者限定コマンドなどにも応用可能',
        empty: '発動条件が指定されていません',
      },
    },
  },
} as const
