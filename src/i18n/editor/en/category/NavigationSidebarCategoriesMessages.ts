// src/i18n/editor/en/category/NavigationSidebarCategoriesMessages.ts
export const navigationSidebarCategoriesMessages = {
  categories: {
    jsonMerge: { label: 'JSON merge (Dev)', description: 'Merge JSON files at build time and output' },
    comments: { label: 'Comment events', description: 'Fire based on chat content or user info' },
    timers: { label: 'Timer events', description: 'Auto-fire after a set time' },
    services: { label: 'Stream metric events', description: 'Fire on viewer or like count changes' },
    reactions: { label: 'Reaction events (YouTube)', description: 'Fire on viewer reactions' },
    surveys: { label: 'Poll events', description: 'Fire when a poll starts, updates, or finishes' },
    platformEvents: { label: 'Platform events', description: 'Fire on raids, subs, ads and more' },
    waitingList: { label: 'Waiting list events', description: 'Fire on waiting list changes' },
    setList: { label: 'Setlist events', description: 'Fire on requests and finished songs' },
    pads: { label: 'Soundboard events', description: 'Fire from LiveConsole soundboard buttons' },
    mikuji: { label: 'Mikuji box', description: 'Configure fortune contents' },
    scenarios: { label: 'Scenarios', description: 'Create BOT comment and WordParty presets' },
    placeholders: { label: 'Placeholders', description: 'Placeholders used in comments and timers' },
    characters: { label: 'Characters', description: 'BOT message characters and bubble/toast colors' },
    ui: { label: 'Items', description: 'Items shown in the Generator' },
    orphans: { label: 'Unused items', description: 'Find and delete items not reachable from events' },
    cooldown: { label: 'Cooldown list', description: 'List and adjust cooldowns for all fortunes' },
    scenarioEffects: { label: 'Scenario effects', description: 'Review effect steps across all scenarios' },
    appInfo: { label: 'Settings / app info', description: 'Generator and Editor features and controls' },
  },
} as const
