// src/i18n/ui/en/UiSettingsDisplayMessages.ts
export const uiSettingsDisplay = {
  uiSettings: {
    userBoard: {
      liveConsoleNote: 'Shows user scores and teams controlled in LiveConsole (console.html). Preview is dummy data.',
      color: {
        label: 'Color settings',
        description: 'Display colors (team colors are assigned in LiveConsole)',
      },
    },
    commentBubble: {
      persistentCharacter: {
        label: 'Always-on character',
        description: 'If unset, shown only when a comment arrives',
      },
      characterSize: {
        label: 'Character size',
        description: 'Character image width',
        current: 'Current: {size}px',
      },
      autoHide: {
        label: 'Hide comments automatically',
        description: 'When off, a comment stays until the next one arrives (applied after the stream view reloads)',
      },
      preview: {
        replay: 'Replay',
        userName: 'Test user',
        sample1: 'This is a preview.',
        sample2: 'Same layout as the live display type.',
      },
    },
  },
} as const
