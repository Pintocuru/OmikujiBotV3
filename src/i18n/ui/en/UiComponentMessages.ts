// src/i18n/ui/en/UiComponentMessages.ts
export const uiComponentMessages = {
  uiComponents: {
    commentBubble: {
      standard: { label: 'Standard' },
      left: { label: 'Left (char left, bubble right)' },
      right: { label: 'Right (char right, bubble left)' },
      miniLeft: { label: 'Mini left (bottom left, small bubble)' },
      miniRight: { label: 'Mini right (bottom right, small bubble)' },
    },
    gameRanking: {
      standard: { label: 'Standard' },
      suikaGame: { label: 'Suika Game-style ranking' },
    },
    cookieCounter: {
      pixelBadge: { label: 'Pixel badge' },
      puniBadge: { label: 'Puni badge' },
      sakura: { label: 'Sakura twin 🌸' },
    },
    kujibikiPanel: {
      tarot: { label: 'Tarot' },
      omikuji: { label: 'Fortune' },
    },
    userComment: {
      standard: { label: 'Standard' },
    },
    userBoard: {
      ranking: { label: 'Personal score list' },
      rankingPlain: {
        label: 'Personal score list (no background)',
        description:
          'Compact text without background, users by score high to low (0 hidden). Outline uses background color; good for overlay on the game view',
      },
      podium: { label: 'Personal scores (podium)' },
      rankingStrip: { label: 'Personal scores (horizontal)' },
      winner: { label: 'Winner' },
    },
  },
} as const
