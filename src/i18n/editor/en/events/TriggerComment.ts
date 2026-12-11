// src/i18n/editor/en/events/TriggerComment.ts
export const triggerCommentMessages = {
  triggerComment: {
    label: 'Chat words',
    description: 'Supports regex. Separate multiple with newlines',
    placeholder: 'e.g.\\n^hello|hi$\\ntest.*\\n^thanks',
    info: 'Matches comment text with regex.\\nNFKC normalize, case-insensitive, collapses whitespace. Leading ^ for prefix match.',
  },
} as const
