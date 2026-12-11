// src/i18n/ui/en/UiSettingsUserCommentMessages.ts
export const uiSettingsUserComment = {
  uiSettings: {
    userComment: {
      nameMode: {
        label: 'Name display',
        description: 'Show username as-is, or anonymous + ID (same user keeps same ID)',
        options: { userName: 'Username', anonymous: 'Anonymous + ID' },
      },
      maxItems: {
        label: 'Max items',
        description: 'Show up to this many newest comments (max 30)',
      },
    },
  },
} as const
