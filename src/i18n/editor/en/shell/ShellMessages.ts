// src/i18n/editor/en/shell/ShellMessages.ts
export const shellMessages = {
  shell: {
    navigation: { label: 'Editor navigation', back: 'Back', forward: 'Forward', top: 'Go to top page' },
    contentTabs: { dev: 'Dev' },
    topBar: {
      sidebar: 'Toggle menu',
      themeLight: 'Switch to light mode',
      themeDark: 'Switch to dark mode',
      generator: {
        editor: 'Editor',
        checking: 'Checking OneComme...',
        unavailable: 'Generator unavailable',
        label: 'Generator',
        return: 'Back to Editor',
        unavailableTip: 'Cannot connect to OneComme. Click to recheck after launching it',
        showTip: 'Show Generator to verify behavior',
      },
    },
    generator: {
      loading: 'Loading Generator...',
      width: 'Width (px)',
      height: 'Height (px)',
      fit: 'Fit to view',
      scale: 'Zoom',
      background: { checker: 'Transparent', dark: 'Black', light: 'White' },
    },
    generatorView: { resetSession: 'Reset session', tools: 'Tools' },
    issues: {
      dropped: '{count} excluded ({breakdown})',
      defaulted: '{count} reset to default ({breakdown})',
      categoryCount: '{category}: {count}',
      explanation: 'Invalid data was excluded. Saving will remove the excluded data from the destination.',
      dropAction: 'Excluded',
      defaultAction: 'Reset to default',
      whole: '(whole)',
    },
    save: {
      more: 'Choose save target',
      preset: 'Save as preset',
      presetTip: 'Save with a name and open that file',
      presetPrompt: 'Enter file name',
      presetNameEmpty: 'Enter a file name',
      presetNameInvalid: 'Invalid characters ( \\ / : * ? " < > | )',
      presetNameTaken: 'A file with this name already exists',
      omikujiData: 'Save to omikujiData.js',
    },
  },
} as const
