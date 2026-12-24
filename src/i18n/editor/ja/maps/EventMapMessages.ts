// src/i18n/editor/ja/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    surveyTiming: {
      start: { label: '開始' },
      update: { label: '募集中' },
      finish: { label: '終了' },
    },
    platformEventKind: {
      raid: {
        label: 'レイド',
      },
      sub: {
        label: 'サブスク',
      },
      resub: {
        label: 'サブスク継続',
      },
      subgift: {
        label: 'サブスクギフト',
      },
      watchStreak: {
        label: '連続視聴',
      },
      milestone: {
        label: 'マイルストーン',
      },
      adBreak: {
        label: '広告期間',
      },
      redirect: {
        label: 'リダイレクト',
      },
      nicoad: {
        label: 'ニコニ広告',
      },
      cruise: {
        label: 'クルーズ',
      },
      ichiba: {
        label: '市場',
      },
      programExtended: {
        label: '放送延長',
      },
      rankingIn: {
        label: 'ランクイン',
      },
      rankingUpdated: {
        label: 'ランキング更新',
      },
      visited: {
        label: '来場',
      },
    },
    waitingListTiming: {
      added: {
        label: '追加',
      },
      turn: {
        label: '順番到来',
      },
      completed: {
        label: '完了',
      },
      pending: {
        label: '保留',
      },
      canceled: {
        label: 'キャンセル',
      },
    },
    setListTiming: {
      request: {
        label: 'リクエスト受信',
      },
      completed: {
        label: '曲完了',
      },
    },
    reactionCondition: {
      milestone: {
        label: '増加した',
        description: '累計がnの倍数に達するたびに発火（例：100回ごと）',
      },
      equal: {
        label: '指定値と等しい',
        description: '累計が指定値に一致したとき1回だけ発火',
      },
      windowReach: {
        label: '直近で盛り上がった',
        description: '直近の秒数以内にしきい値回数以上押された瞬間に1回だけ発火',
      },
    },
    serviceCondition: {
      changed: {
        label: '変化した',
        description: '前回値と異なる場合に成立',
      },
      increased: {
        label: '増えた',
        description: '前回値より増加した場合に成立',
      },
      decreased: {
        label: '減った',
        description: '前回値より減少した場合に成立',
      },
      greaterThanPeak: {
        label: 'ピーク値を超えた',
        description: '過去最高値を超えた場合に成立',
      },
      lowerBound: {
        label: '指定値以上',
        description: '指定値以上で成立',
      },
      upperBound: {
        label: '指定値以下',
        description: '指定値以下で成立',
      },
      equal: {
        label: '指定値と等しい',
        description: '指定値と一致した場合に成立',
      },
      loop: {
        label: 'ループ',
        description: '指定値の倍数で成立（例：10増えるごと）',
      },
    },
    countComparison: {
      lowerBound: { label: '指定値以上' },
      upperBound: { label: '指定値以下' },
      equal: { label: '等しい' },
      loop: { label: 'ループ' },
    },
    countUnit: {
      lc: { label: '配信枠のコメント数' },
      tc: { label: '個人コメント数（総数）' },
    },
    syokenCondition: {
      syoken: { label: '初見' },
      again: { label: '7日以上経過' },
      firstVisit: { label: '配信枠での初回' },
    },
  },
} as const
