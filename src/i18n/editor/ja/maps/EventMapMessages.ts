// src/i18n/editor/ja/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    reactionCondition: {
      milestone: {
        label: '増加した',
        description: '累計がnの倍数に達するたびに発火（例：100回ごと）',
      },
      burstSustain: {
        label: '増加した(レベル参照)',
        description: '指定レベル以上で、n回押されるたびに発火',
      },
      equal: {
        label: '指定値と等しい',
        description: '累計が指定値に一致したとき1回だけ発火',
      },
      burstReach: {
        label: 'レベルアップ時',
        description: '指定レベルに達した瞬間に1回だけ発火',
      },
      burstDrop: {
        label: 'レベルダウン時',
        description: '指定レベル以下になった瞬間に1回だけ発火',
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
