// src/i18n/editor/en/apps/AppInfoEditor.ts
export const appInfoEditorMessages = {
  appInfoEditor: {
    appSettings: { label: 'App settings' },
    appFeatures: { label: 'Available features', description: 'UI, layouts, and scripts available in this version' },
    packageBasic: { label: 'Basic info' },
    packageDistribution: { label: 'Distribution', description: 'License and distribution URL for the omikuji package' },
    packageSystem: { label: 'System info' },
    features: {
      ui: { title: 'UI (items)', description: 'UI available in the Generator' },
      layout: { title: 'Layout', description: 'UI placement presets' },
      gameScript: { title: 'Scripts', description: 'Scripts for complex logic and mini-games' },
    },
    settings: {
      generator: {
        title: 'Generator settings',
        description: 'Settings that affect stream behavior (UI, sound, etc.)',
        commentType: {
          label: 'Comment source',
          description: 'App that receives comments (currently OneComme only)',
          options: { OneComme: 'OneComme' },
        },
        locale: {
          label: 'Stream language',
          description: 'Language the games speak during the stream (separate from the editor language)',
        },
        basicDelaySeconds: { label: 'Base post delay', description: 'Delay for BOT message display/posting (seconds)' },
        soundEnabled: { label: 'Play sound effects', on: 'Sound on', off: 'Muted' },
        showCooldownNotice: {
          label: 'Cooldown block notice',
          description: 'Show a toast at the bottom-right of the Generator when blocked',
          on: 'Show',
          off: 'Hide',
        },
      },
      editor: {
        title: 'Editor settings',
        description: 'Editor appearance, behavior, and license',
        theme: { label: 'Editor theme', random: '🎲' },
        locale: { label: 'Language' },
      },
      common: {
        help: 'Open help',
        infoLink: 'See details',
        reset: 'Reset to default',
        warning: 'This setting needs care',
      },
    },
  },
} as const
