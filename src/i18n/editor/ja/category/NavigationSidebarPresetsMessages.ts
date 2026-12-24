// src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts
export const navigationSidebarPresetsMessages = {
  presets: {
    comments: {
      omikuji: { label: 'おみくじ', description: '「おみくじ」コメントにランダムな運勢を返信' },
      fortune: { label: '占い', description: '「占い」コメントに運勢とラッキーカラー・アイテムを返信' },
      dice: { label: 'ダイス', description: '「ダイス」コメントに1〜6の出目を返信' },
      greeting: { label: '挨拶返し', description: '「こんにちは」などにランダムに返信' },
      excludeUser: {
        label: 'ユーザー除外',
        description: '指定ユーザー（配信者など）をおみくじから除外。追加後にユーザー名を設定',
      },
    },
    timers: {
      hourlyChime: { label: '時報', description: '毎正時に通知' },
      reminder: { label: '定期告知', description: '10分ごとにコメントを促す' },
      viewerWordParty: {
        label: '同時接続数 WordParty',
        description: '30秒ごとに同時接続数と同じ回数だけWordPartyを再生。追加後にIDを設定',
      },
    },
    services: {
      upVotePeak: { label: '高評価 過去最大', description: '高評価数が過去最高を更新するたびに通知' },
      viewerEvery10: { label: '同時接続 10ごと', description: '同時接続数が10の倍数を超えるたびに祝福' },
      followerUp: { label: 'フォロー感謝', description: 'フォロワーが増えたらお礼を伝える' },
    },
    reactions: {
      reactionSurge: {
        label: 'リアクション盛り上がり',
        description: '直近10秒で50回押されたら「盛り上がってる～」と表示',
      },
      heartSurge: { label: 'ハート盛り上がり', description: 'ハートが盛り上がったらお礼を伝える' },
    },
    surveys: {
      surveyAnnounce: { label: 'アンケート告知と結果発表', description: '開始で告知し、終了で結果を発表' },
    },
    platformEvents: {
      raidThanks: { label: 'レイドのお礼', description: 'レイドが来たらお礼を伝える' },
    },
    waitingList: {
      turnNotice: { label: '順番のお知らせ', description: '順番が来た人に知らせる' },
    },
    setList: {
      requestThanks: { label: 'リクエストのお礼', description: 'リクエストを受け付けたことを伝える' },
    },
    spreadsheets: {
      formArrived: { label: 'フォーム受付', description: '新しい回答が届いたら知らせる(URLを設定してください)' },
    },
    mikuji: {
      omikuji5: { label: 'おみくじ(5段階)', description: '大吉〜凶の5段階のおみくじ箱です' },
      fortune: {
        label: '占い(運勢+ラッキー)',
        description: '運勢とラッキーカラー/アイテム付きの占いです。プレースホルダーも一緒に追加されます',
      },
      coinToss: { label: 'コイントス', description: '表・裏をランダムに返します' },
    },
    scenarios: {
      thanks: { label: 'お礼', description: 'お礼の2秒後にもう一言続ける' },
      cheer: { label: '応援', description: '盛り上げメッセージを1件投稿' },
    },
    placeholders: {
      luckyColor: { label: 'ラッキーカラー', description: '色の候補を9件' },
      luckyItem: { label: 'ラッキーアイテム', description: '身近なアイテムを7件' },
      cheerWord: { label: '応援メッセージ', description: '短い応援の言葉を4件' },
    },
    characters: {
      basic: { label: 'サンプル(オレンジ)', description: '表情6種の枠つき。画像は作成後に設定します' },
      cool: { label: 'クール(青)', description: '青系の配色。画像は作成後に設定します' },
      dark: { label: 'ダーク', description: '暗い背景向けの配色。画像は作成後に設定します' },
    },
  },
} as const
