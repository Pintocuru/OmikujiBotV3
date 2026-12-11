// src/i18n/editor/en/maps/EventMapMessages.ts
export const eventMapMessages = {
  mapText: {
    reactionCondition: {
      milestone: {
        label: 'Increased',
        description: 'Fires every time the total reaches a multiple of n (e.g. every 100)',
      },
      burstSustain: {
        label: 'Increased (level ref)',
        description: 'Fires every n presses while at or above the specified level',
      },
      equal: { label: 'Equals value', description: 'Fires once when the total equals the specified value' },
      burstReach: { label: 'On level up', description: 'Fires once when reaching the specified level' },
      burstDrop: { label: 'On level down', description: 'Fires once when dropping to or below the specified level' },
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
