// src/i18n/editor/ja/events/CommentTriggerEditor.ts
export const commentTriggerMessages = {
  commentTrigger: {
    information: {
      descriptionBody: 'ギフトやチャット数などを基にイベントの発動を制御',
      note: '複数の条件がある場合、すべて満たすと発動（ANDのみ対応）',
    },
    setting: {
      label: '適用する発動条件',
    },
    noParams: {
      message: 'すべてのコメントで適用されます',
    },
    conditions: {
      comment: {
        label: 'チャットワード',
        description: 'チャット内のキーワードで判定',
      },
      syoken: {
        label: '初見判定ちゃん',
        description: '初見ユーザーと配信中の初回コメントを判定',
      },
      access: {
        label: 'ユーザーの役職',
        description: '配信者・モデレーターなどを判定',
      },
      gift: {
        label: 'ギフト',
        description: 'ギフトの種類や金額で判定',
      },
      count: {
        label: 'チャット数',
        description: '配信枠・ユーザーごとのコメント数で判定',
      },
      username: {
        label: 'ユーザー名',
        description: '指定したユーザー名で判定',
      },
      expression: {
        label: '判定式',
        description: '式の評価結果で判定',
      },
      server: {
        label: 'サーバー接続',
        description: 'サーバーの接続状態で判定',
      },
      timeRange: {
        label: '時間帯',
        description: '指定した時間帯にコメントした場合のみ発動',
      },
    },
  },
  triggerServer: {
    label: 'プラグイン稼働',
    description: 'おみくじBOTプラグインV3が稼働しているかどうか',
    options: {
      connected: '稼働中のみ',
      offline: '未稼働のみ',
    },
  },
  triggerTimeRange: {
    label: '時間帯',
    description: '開始時刻を含み、終了時刻は含まない（24時間制）',
    start: '開始',
    end: '終了',
  },
} as const
