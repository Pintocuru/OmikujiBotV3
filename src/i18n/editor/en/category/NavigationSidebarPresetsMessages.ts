// src/i18n/editor/en/category/NavigationSidebarPresetsMessages.ts
export const navigationSidebarPresetsMessages = {
  presets: {
    comments: {
      omikuji: { label: 'Fortune', description: 'Reply with a random fortune to "omikuji" comments' },
      fortune: { label: 'Divination', description: 'Reply with fortune plus lucky color/item to "uranai" comments' },
      dice: { label: 'Dice', description: 'Reply with 1–6 to "dice" comments' },
      greeting: { label: 'Greeting reply', description: 'Random replies to "hello" etc.' },
      excludeUser: {
        label: 'Exclude user',
        description: 'Exclude specified users (e.g. streamer) from fortunes. Set usernames after adding',
      },
    },
    timers: {
      hourlyChime: { label: 'Hourly chime', description: 'Notify on the hour' },
      reminder: { label: 'Periodic notice', description: 'Prompt comments every 10 minutes' },
      viewerWordParty: {
        label: 'Viewer WordParty',
        description: 'Play WordParty equal to concurrent viewers every 30s. Set ID after adding',
      },
    },
    services: {
      upVotePeak: { label: 'Likes all-time high', description: 'Notify when likes hit a new peak' },
      viewerEvery10: {
        label: 'Viewers every 10',
        description: 'Celebrate when concurrent viewers cross multiples of 10',
      },
      followerUp: { label: 'Follow thanks', description: 'Thank new followers' },
    },
    reactions: {
      reactionSurge: { label: 'Reaction surge', description: 'Show "It\'s heating up~" at 50 reactions in 10 seconds' },
      heartSurge: { label: 'Heart surge', description: 'Thank when hearts surge' },
    },
    surveys: {
      surveyAnnounce: {
        label: 'Poll notice and result',
        description: 'Announce on start and report the result on finish',
      },
    },
    platformEvents: {
      raidThanks: { label: 'Raid thanks', description: 'Thank the raider' },
    },
    waitingList: {
      turnNotice: { label: 'Turn notice', description: 'Tell the user it is their turn' },
    },
    setList: {
      requestThanks: { label: 'Request thanks', description: 'Acknowledge a song request' },
    },
    spreadsheets: {
      formArrived: { label: 'Form received', description: 'Announce new responses (set the URL)' },
    },
    mikuji: {
      omikuji5: { label: 'Fortune (5 tiers)', description: 'Five-tier fortune box from great luck to bad' },
      fortune: {
        label: 'Divination (fortune + lucky)',
        description: 'Fortune with lucky color/item. Placeholders are added together',
      },
      coinToss: { label: 'Coin toss', description: 'Random heads or tails' },
    },
    scenarios: {
      thanks: { label: 'Thanks', description: 'Thanks, then one more line after 2 seconds' },
      cheer: { label: 'Cheer', description: 'Post one hype message' },
    },
    placeholders: {
      luckyColor: { label: 'Lucky color', description: '9 color candidates' },
      luckyItem: { label: 'Lucky item', description: '7 everyday items' },
      cheerWord: { label: 'Cheer messages', description: '4 short cheer lines' },
    },
    characters: {
      basic: { label: 'Sample (orange)', description: '6 expressions with frame. Set images after creating' },
      cool: { label: 'Cool (blue)', description: 'Blue palette. Set images after creating' },
      dark: { label: 'Dark', description: 'Palette for dark backgrounds. Set images after creating' },
    },
  },
} as const
