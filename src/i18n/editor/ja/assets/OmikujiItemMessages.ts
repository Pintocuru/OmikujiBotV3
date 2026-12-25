// src/i18n/editor/ja/assets/OmikujiItemMessages.ts
// OmikujiItem* の labelKey / descriptionKey 用

export const omikujiItemMessages = {
  omikujiItem: {
    lotteryHelp: {
      title: 'おみくじの抽選について',
      summary: '追加条件で候補を絞り込んだあと、優先設定と出現確率に従って1件を選びます。',
      candidates:
        '追加条件を設定していないおみくじは、条件による絞り込みを受けず、常に候補になります。設定した場合は、その条件をすべて満たしたときだけ候補になります。',
      priority:
        '「追加条件(優先)」が有効なおみくじは、条件を満たすと通常のおみくじより優先されます。複数該当した場合は、一覧の上にあるもの（配列の先頭）が選ばれます。',
      weight:
        '優先おみくじが該当しない場合は、候補になった通常のおみくじから Weight（重み）による抽選を行います。優先おみくじの Weight は使用しません。',
      cooldown: '選ばれたおみくじがクールダウンでブロックされても、別のおみくじを引き直しません。',
      order: '一覧のドラッグ操作で順番を変更できます。優先おみくじが複数該当した場合、この順番が選択結果に影響します。',
    },
    cooldownHelp: {
      title: 'クールダウン(秒)について',
      summary: '実行後、指定秒数の間、これより小さい値のおみくじをブロックします。同じ値や大きい値はブロックしません。',
      basis: '判定基準は直前に実行された1件のみです。',
      zero: '0・未設定のおみくじは負数のおみくじをブロックします。正の値のおみくじにはブロックされます。',
      negative: '負の値も使用可能。-8のおみくじは、直前の表示から8秒経つまで出てきません。',
      blocked: 'ブロックされた回は投稿せず、再実行もしません。',
      examplesTitle: '使い方の例',
      example1: '初見さんの挨拶を5に設定 → 5秒間、0の定期案内に上書きされない',
      example2: 'レアなおみくじを10に設定 → 10秒間、通常のおみくじが割り込めない（演出時間を確保）',
    },
    list: {
      testTooltip: 'わんコメ起動中に投稿を確認',
      add: 'おみくじを追加',
      empty: 'おみくじが1つもありません',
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
      dialog: {
        title: 'シナリオを選択',
        search: '名前・説明・Key で絞り込み',
        empty: '該当するシナリオがありません…',
        steps: 'ステップ {count}件',
      },
    },
    header: {
      cooldown: {
        label: 'クールダウン',
        inputTitle: 'クールダウン(秒)',
        unit: '秒',
      },
    },
    dialogs: {
      baseTitle: '名前・説明',
    },
    editor: {
      kind: {
        label: 'シナリオ/制御',
        description: 'おみくじ当選後の処理',
      },
      command: {
        label: '制御の種類',
        description: '次のみくじ箱を行うかを選択',
      },
    },
    control: {
      label: '評価ブロック',
      description: 'この制御の実行時に評価',
      info: "変数の代入・計算をします。表示はメッセージ側の [[変数名]]。\n式はそのまま記述。{'{{ }}'} で囲まないでください。",
      notice: {
        label: '配信画面の通知',
        description: 'ジェネレーターの右下にトーストを表示',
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
      description: 'このおみくじに適用する追加条件',
      info: '【追加発動条件】は、コメント内容やチャット数などを基に、イベントの発動を制御\n複数の条件がある場合、すべて満たすと発動\nコメントイベント以外では、コメント・ユーザー・判定式に関する条件は無視され、時間帯とサーバー接続のみ適用されます。\n管理者限定コマンドなどにも応用可能',
      help: {
        ignoredOutsideComment:
          'この箱はコメント以外のイベントからも使われています。そのイベントでは、コメント・ユーザー・判定式の条件は無視されます(常に成立扱い)。',
        empty: '発動条件が指定されていません',
      },
    },
  },
} as const
