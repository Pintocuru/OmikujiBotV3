// src/i18n/console/en/shell.ts
export const shell = {
  title: 'Omikuji BOT Console',
  categories: { control: 'Live Controls', log: 'Logs & History', game: 'Games' },
  empty: 'No console views are registered.',
  loadFailed: 'Failed to load the view.',
  header: {
    navLabel: 'Console views',
    language: 'Display language',
    currentLanguage: 'English',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
  },
  server: {
    online: 'Connected',
    offline: 'Disconnected',
    checking: 'Checking',
    switchTo: 'Switch to {mode}',
    mode: { express: 'Express', plugin: 'Plugin' },
    switchFailed: {
      title: 'Could not switch servers',
      body: 'Could not connect to {mode}. Make sure the server is running.',
    },
  },
  windowOpenFailed: {
    title: 'Could not open the window',
    body: 'Allow pop-ups in your browser and try again.',
  },
  status: {
    offlineTitle: 'Cannot connect to the server',
    offlineBody:
      'LiveConsole requires the server that stores its data (the OneComme plugin, or the API server started by npm run dev during development). Start the server, then select Refresh. If auto-refresh is enabled, the view will appear once connected.',
    errorTitle: 'Failed to load data',
  },
}
