export const eventTriggersMessages = {
  triggerCount: {
    label: 'Chat count', description: 'Match by chat count during the stream', placeholder: 'Number',
    info: 'Unit is lc (stream sequence) or tc (user total).\nCompare with at-least, at-most, equal, or multiple.',
  },
  triggerSyoken: {
    label: 'First-time check', description: 'Match first-time users or first comment in the stream',
    info: 'Three kinds: first-time (lifetime 1st), after 7+ days, first in this stream.\nMultiple selectable. See docs for details.',
  },
  triggerUserId: {
    label: 'User IDs', description: 'Specify user IDs. Multiple lines OK. Prefix with ! to exclude',
    placeholder: 'e.g.\nuser123456\nuser789012\n!excludeUser\n!anotherExcludeUser',
    normalHint: '• Normal: only that user', negativeHint: '• Exclude (!): exclude that user',
  },
  serviceTrigger: {
    conditionLabel: 'Trigger conditions',
    conditions: { upVote: '👍 Likes', viewer: '👀 Viewers', follower: '⭐ Subscribers' },
    conditionDescription: 'Metadata to watch',
    upVoteLabel: 'Likes', upVoteDescription: 'Watch changes in like count',
    viewerLabel: 'Viewers', viewerDescription: 'Watch changes in viewer count',
    follower: {
      title: 'Subscriber changes',
      line1: '• Reacts when subscriber count increases',
      line2: '• OneComme only exposes the top 3 digits due to API limits.',
      line3: '• So when over 1000, it reacts on +10 or +100 steps.',
    },
    placeholder: {
      lowerBound: 'Lower bound', upperBound: 'Upper bound', equal: 'Exact value',
      loop: 'Step (e.g. 10)', default: 'Number',
    },
  },
  reactionTrigger: {
    targetLabel: 'Target reactions', targetDescription: 'Reactions to watch (multi-select)',
    conditionLabel: 'Trigger condition', conditionDescription: 'How reaction count must change',
    thresholdLabel: 'Threshold', thresholdDescription: 'Value used by the condition',
    thresholdPlaceholder: 'e.g. 10', levelLabel: 'Fire by level', levelDescription: 'Fire based on reaction count level',
  },
  timerInterval: {
    modeLabel: 'Mode', modeDescription: 'Run type', onStart: 'On start only', interval: 'Repeat', range: 'Random interval',
    intervalLabel: 'Interval (30s–1h)', intervalDescription: 'Auto-run fortune at this interval',
    baseZeroLabel: 'Fix base time to 0:00', baseZeroDescription: 'For hourly chimes etc.',
    baseZeroOn: 'On (fixed base time)', baseZeroOff: 'Off (count from start)',
    rangeLabel: 'Random interval (1–60s)', rangeDescription: 'Pick a random wait between min and max each run',
    rangeMin: 'Min', rangeMax: 'Max', rangeUnit: 'sec',
    conditionLabel: 'Run condition (expression)', conditionDescription: 'Run only when true. Blank = always',
    conditionInfo: 'Blank runs every time. Runs when true; skips when false.\n\ne.g.\nfireworks_on == 1\nannounce_count < 5',
  },
} as const
