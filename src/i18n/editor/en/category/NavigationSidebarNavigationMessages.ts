export const navigationSidebarNavigationMessages = {
  navigation: {
    saveFileTip: 'Save file', saveFile: 'Save {name}', hasChanged: 'Unsaved changes',
    exportConfig: 'Export config (js)', exportConfigTip: 'Export the config file. Press this button to save',
    unnamed: '(unnamed)',
    groups: { events: 'Events', assets: 'Assets', ui: 'UI', check: 'Check', other: 'Other' },
    create: {
      button: 'New', buttonTip: 'Create a new "{category}"', defaultName: 'New {category}',
      success: 'Created "{name}"', emptyMessage: 'Create data from the navigation',
      emptyHint: 'Add from "New" in the sidebar (expand if collapsed)',
    },
    preset: {
      buttonTip: 'Create from "{category}" presets', title: 'Create from preset',
      success: 'Added preset "{name}"', contents: 'Data to add', more: '{count} more', apply: 'Add preset',
    },
    menu: {
      enable: 'Enable', disable: 'Disable', toggleSuccess: 'Enabled/disabled updated',
      duplicateSuccess: 'Item duplicated', pasteNotObject: 'Clipboard is not item JSON',
      pasteDiffCategory: 'Cannot paste: different category',
      pasteDiffCategoryText: 'Source: {source} → Target: {target}',
      pasteCrossConfirmTitle: 'Different category',
      pasteCrossConfirmText: 'Paste "{source}" data as "{target}".\nSome settings (e.g. triggers) will reset; fortune settings are kept. Continue?',
      pasteConfirmButton: 'Paste', pasteValidateError: 'Validation failed',
      pasteSuccess: 'Pasted JSON', pasteCrossSuccess: 'Converted and pasted from "{source}"',
      deleteConfirmTitle: 'Delete "{name}"?', deleteSuccess: 'Deleted "{name}"',
    },
  },
} as const
