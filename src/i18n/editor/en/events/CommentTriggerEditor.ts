// src/i18n/editor/en/events/CommentTriggerEditor.ts
export const commentTriggerMessages = {
  commentTrigger: {
    setting: {
      label: 'Trigger conditions',
      description: 'Extra conditions applied to this comment event',
      info: 'Control event firing based on gifts, chat count, and more\nWhen multiple conditions exist, all must match (AND only)',
    },
    noParams: { message: 'Applies to all comments' },
    conditions: {
      comment: { label: 'Chat words', description: 'Match by keywords in chat' },
      syoken: { label: 'First-time check', description: 'Detect first-time users and first comment in the stream' },
      access: { label: 'User role', description: 'Match streamer, moderator, etc.' },
      gift: { label: 'Gift', description: 'Match by gift type or amount' },
      count: { label: 'Chat count', description: 'Match by stream or per-user comment count' },
      username: { label: 'Username', description: 'Match specified usernames' },
      expression: { label: 'Expression', description: 'Match by expression result' },
      server: { label: 'Server connection', description: 'Match by server connection state' },
      timeRange: { label: 'Time range', description: 'Match comments sent during the specified hours' },
    },
  },
  triggerServer: {
    label: 'Server condition',
    description: 'Choose which state triggers',
    options: {
      connected: { label: 'Connected', description: 'Only when connected' },
      offline: { label: 'Offline', description: 'Only when offline' },
    },
  },
  triggerTimeRange: {
    label: 'Time range',
    description: 'Start is inclusive and end is exclusive (24-hour clock)',
    start: 'Start',
    end: 'End',
  },
} as const
