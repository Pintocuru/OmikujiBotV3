// src/i18n/editor/ja/assets/OmikujiItemMessages.ts
// OmikujiItem* の labelKey / descriptionKey 用

export const omikujiItemMessages = {
  omikujiItem: {
    cooldownHelp: {
      title: 'クールダウン(秒)について',
      summary:
        '実行後、指定秒数の間、これより小さい値のおみくじをブロックします。同じ値や大きい値はブロックしません。',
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
      test: '抽選テスト',
      add: 'おみくじを追加',
      columns: 'おみくじ / シナリオ / クールダウン',
      headerOmikuji: 'おみくじ',
    },
    summary: {
      unnamed: 'アイテム',
      editNameDescription: '名前・説明を編集',
      criteriaBadge: '条件',
    },
    priority: {
      criteria: {
        label: '追加発動条件',
        description: '条件を満たした場合の優先度',
      },
      priority: {
        label: '優先度',
        badge: '優先',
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
      change: '変更',
      edit: 'シナリオを編集',
      unlink: '接続を解除',
      create: '新しいシナリオを作成する',
      shared: '他に {count} 件のおみくじでも使用',
      controlNote: 'シナリオを実行せず、処理の流れを制御',
      controlShort: '制御',
      dialog: {
        title: 'シナリオを選択',
        search: '名前・説明・Key で絞り込み',
        keyLabel: 'キー',
        empty: '該当するシナリオがありません…',
        noDescription: '説明はありません',
        steps: 'ステップ {count}件',
        select: '選択',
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
        description: 'このおみくじの処理内容',
      },
      command: {
        label: '制御の種類',
        description: '処理の流れを制御する方法',
      },
    },
    control: {
      label: '評価ブロック',
      description: 'この制御の実行時に評価',
    },
    criteria: {
      label: '適用する発動条件',
      description: 'トリガーの種類',
      help: {
        conditionName: '',
        conditionDescription: '【追加発動条件】は、コメント内容やチャット数などを基に、イベントの発動を制御',
        allRequired: '複数の条件がある場合、すべて満たすと発動',
        adminCommands: '管理者限定コマンドなどにも応用可能',
        empty: '発動条件が指定されていません',
      },
    },
  },
} as const
