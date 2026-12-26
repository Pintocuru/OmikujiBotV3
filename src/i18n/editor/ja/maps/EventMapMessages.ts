// src/i18n/editor/ja/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    surveyTiming: {
      start: { label: '開始', description: 'アンケートが開始したとき' },
      update: { label: '募集中', description: '募集中に票数が変動したとき(YouTubeのみ)' },
      finish: { label: '終了', description: 'アンケートが終了したとき' },
    },
    platformEventKind: {
      raid: {
        label: 'レイド',
        description: '他の配信からレイドで視聴者が来たとき',
      },
      sub: {
        label: 'サブスク',
        description: 'サブスクに加入したとき',
      },
      resub: {
        label: 'サブスク継続',
        description: 'サブスクに加入したとき',
      },
      subgift: {
        label: 'サブスクギフト',
        description: 'サブスクをギフトしたとき',
      },
      watchStreak: {
        label: '連続視聴',
        description: '連続視聴の節目に達したとき',
      },
      milestone: {
        label: 'マイルストーン',
        description: '視聴者マイルストーンに達したとき',
      },
      adBreak: {
        label: '広告期間',
        description: '広告期間の開始・終了など',
      },
      redirect: {
        label: 'リダイレクト',
        description: '他の配信へリダイレクトしたとき',
      },
      nicoad: {
        label: 'ニコニ広告',
        description: 'ニコニ広告が入ったとき',
      },
      cruise: {
        label: 'クルーズ',
        description: 'クルーズで視聴者が来たとき',
      },
      ichiba: {
        label: '市場',
        description: 'ニコニ市場で商品が貼られたとき',
      },
      programExtended: {
        label: '放送延長',
        description: '放送が延長されたとき',
      },
      rankingIn: {
        label: 'ランクイン',
        description: 'ランキングに入ったとき',
      },
      rankingUpdated: {
        label: 'ランキング更新',
        description: 'ランキングが更新されたとき',
      },
      visited: {
        label: '来場',
        description: '視聴者が来場したとき',
      },
    },
    waitingListTiming: {
      added: {
        label: '追加',
        description: '参加待ちに追加されたとき',
      },
      turn: {
        label: '順番到来',
        description: '順番が来てプレイ中になったとき',
      },
      completed: {
        label: '完了',
        description: '完了になったとき',
      },
      pending: {
        label: '保留',
        description: '保留になったとき',
      },
      canceled: {
        label: 'キャンセル',
        description: 'キャンセルされたとき',
      },
    },
    setListTiming: {
      request: {
        label: 'リクエスト受信',
        description: '曲リクエストを受け取ったとき',
      },
      completed: {
        label: '曲完了',
        description: '曲が完了になったとき',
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
        description: '直近の秒数以内に指定回数以上押された瞬間に1回だけ発火',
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
      lc: { label: '配信枠のコメント数', description: 'この配信枠全体のコメント数' },
      tc: { label: '個人コメント数（総数）', description: 'そのユーザーの累計コメント数' },
    },
    syokenCondition: {
      syoken: { label: '初見', description: '初めてコメントしたユーザー' },
      again: { label: '7日以上経過', description: '前回のコメントから7日以上空いたユーザー' },
      firstVisit: {
        label: '配信枠での初回',
        description: '初見・久しぶりではなく、この配信枠で初めてコメントしたユーザー',
      },
    },
  },
} as const
