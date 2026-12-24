// src/i18n/editor/en/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    surveyTiming: {
      start: { label: 'Start' },
      update: { label: 'Voting' },
      finish: { label: 'Finish' },
    },
    platformEventKind: {
      raid: {
        label: 'Raid',
      },
      sub: {
        label: 'Subscribe',
      },
      resub: {
        label: 'Resubscribe',
      },
      subgift: {
        label: 'Gift sub',
      },
      watchStreak: {
        label: 'Watch streak',
      },
      milestone: {
        label: 'Milestone',
      },
      adBreak: {
        label: 'Ad break',
      },
      redirect: {
        label: 'Redirect',
      },
      nicoad: {
        label: 'Nico ad',
      },
      cruise: {
        label: 'Cruise',
      },
      ichiba: {
        label: 'Ichiba',
      },
      programExtended: {
        label: 'Program extended',
      },
      rankingIn: {
        label: 'Ranking in',
      },
      rankingUpdated: {
        label: 'Ranking updated',
      },
      visited: {
        label: 'Visit',
      },
    },
    waitingListTiming: {
      added: {
        label: 'Added',
      },
      turn: {
        label: 'Turn',
      },
      completed: {
        label: 'Completed',
      },
      pending: {
        label: 'Pending',
      },
      canceled: {
        label: 'Canceled',
      },
    },
    setListTiming: {
      request: {
        label: 'Request received',
      },
      completed: {
        label: 'Song completed',
      },
    },
    reactionCondition: {
      milestone: {
        label: 'Increased',
        description: 'Fires every time the total reaches a multiple of n (e.g. every 100)',
      },
      equal: { label: 'Equals value', description: 'Fires once when the total equals the specified value' },
      windowReach: {
        label: 'Recent surge',
        description: 'Fires once when the threshold is reached within the recent seconds',
      },
    },
    serviceCondition: {
      changed: { label: 'Changed', description: 'True when different from the previous value' },
      increased: { label: 'Increased', description: 'True when higher than the previous value' },
      decreased: { label: 'Decreased', description: 'True when lower than the previous value' },
      greaterThanPeak: { label: 'Exceeded peak', description: 'True when exceeding the all-time high' },
      lowerBound: { label: 'At least', description: 'True at or above the specified value' },
      upperBound: { label: 'At most', description: 'True at or below the specified value' },
      equal: { label: 'Equals value', description: 'True when equal to the specified value' },
      loop: { label: 'Loop', description: 'True on multiples of the value (e.g. every +10)' },
    },
    countComparison: {
      lowerBound: { label: 'At least' },
      upperBound: { label: 'At most' },
      equal: { label: 'Equal' },
      loop: { label: 'Loop' },
    },
    countUnit: { lc: { label: 'Stream comment count' }, tc: { label: 'Personal comment total' } },
    syokenCondition: {
      syoken: { label: 'First-time' },
      again: { label: 'After 7+ days' },
      firstVisit: { label: 'First in this stream' },
    },
  },
} as const
