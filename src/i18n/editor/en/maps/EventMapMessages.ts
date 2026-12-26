// src/i18n/editor/en/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    surveyTiming: {
      start: { label: 'Start', description: 'When a poll starts' },
      update: { label: 'Voting', description: 'When votes change during the poll (YouTube only)' },
      finish: { label: 'Finish', description: 'When a poll finishes' },
    },
    platformEventKind: {
      raid: {
        label: 'Raid',
        description: 'When viewers arrive via a raid',
      },
      sub: {
        label: 'Subscribe',
        description: 'When someone subscribes',
      },
      resub: {
        label: 'Resubscribe',
        description: 'When someone subscribes',
      },
      subgift: {
        label: 'Gift sub',
        description: 'When someone gifts a sub',
      },
      watchStreak: {
        label: 'Watch streak',
        description: 'When a watch streak milestone is reached',
      },
      milestone: {
        label: 'Milestone',
        description: 'When a viewer milestone is reached',
      },
      adBreak: {
        label: 'Ad break',
        description: 'Ad break start/end and similar',
      },
      redirect: {
        label: 'Redirect',
        description: 'When redirecting to another stream',
      },
      nicoad: {
        label: 'Nico ad',
        description: 'When a Nico ad is placed',
      },
      cruise: {
        label: 'Cruise',
        description: 'When viewers arrive via cruise',
      },
      ichiba: {
        label: 'Ichiba',
        description: 'When an item is posted to Ichiba',
      },
      programExtended: {
        label: 'Program extended',
        description: 'When the program is extended',
      },
      rankingIn: {
        label: 'Ranking in',
        description: 'When entering a ranking',
      },
      rankingUpdated: {
        label: 'Ranking updated',
        description: 'When a ranking updates',
      },
      visited: {
        label: 'Visit',
        description: 'When a viewer visits',
      },
    },
    waitingListTiming: {
      added: {
        label: 'Added',
        description: 'When added to the waiting list',
      },
      turn: {
        label: 'Turn',
        description: 'When their turn comes',
      },
      completed: {
        label: 'Completed',
        description: 'When completed',
      },
      pending: {
        label: 'Pending',
        description: 'When put on hold',
      },
      canceled: {
        label: 'Canceled',
        description: 'When canceled',
      },
    },
    setListTiming: {
      request: {
        label: 'Request received',
        description: 'When a song request is received',
      },
      completed: {
        label: 'Song completed',
        description: 'When a song is completed',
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
        description: 'Fires once when pressed at least the specified count within the recent seconds',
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
    countUnit: {
      lc: { label: 'Stream comment count', description: 'Total comments in this stream' },
      tc: { label: 'Personal comment total', description: "That user's cumulative comment count" },
    },
    syokenCondition: {
      syoken: { label: 'First-time', description: 'A user commenting for the first time' },
      again: { label: 'After 7+ days', description: 'A user whose last comment was 7+ days ago' },
      firstVisit: {
        label: 'First in this stream',
        description: 'Not first-time or returning, but commenting for the first time in this stream',
      },
    },
  },
} as const
