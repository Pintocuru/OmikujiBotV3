// src/i18n/editor/en/helpers/PresetMessages.ts
export const presetMessages = {
  modalFooter: { save: 'Save' },
  saveIssues: {
    count: '{count} items',
    title: '{count} items were excluded on load',
    description: 'Saving will remove the excluded items from the destination.',
    recommendation: 'Keep the original file without overwriting it.',
    confirm: 'Save with exclusions',
  },
  presetExport: {
    success: {
      title: 'Config file downloaded',
      description: 'Save omikujiData.js in the same folder and restart OBS.',
    },
    invalidData: { title: 'Config data has problems', description: 'Fix the errors and try again.' },
    downloadFailed: { title: 'Could not download config file', description: 'Please try again.' },
    exportFailed: { title: 'Error while exporting config', description: 'Check the console for details.' },
  },
  presetImport: {
    modeLabel: 'Import mode',
    merge: 'Merge',
    replace: 'Replace',
    new: 'New',
    settingsLabel: 'Settings to use',
    importedSettings: 'Imported settings',
    existingSettings: 'Existing settings',
    itemCount: '{count} items',
    previewTitle: 'Import preview',
    totalItems: 'Total items: {count}',
    dataCategories: 'Data categories',
    itemSettings: 'Item settings',
    import: 'Import',
    loadingPreview: 'Loading preview...',
    conflicts: 'Conflicts ({count}):',
  },
} as const
