// src/i18n/editor/en/helpers/DataOperationMessages.ts
export const dataOperationMessages = {
  dataOperation: {
    loadError: 'Error while loading data',
    newerVersion: 'This data is in v{incoming} format and cannot be loaded by this app (v{current}).',
    notOmikujiData: 'This is not OmikujiBot data (meta is missing).',
    migrated: {
      title: 'Converted data from an older version',
      text: 'Converted from v{from} to v{to} format. Removed features were discarded.',
    },
    exportValidationError: {
      title: 'Data validation failed',
      description: 'Cannot export because the data is invalid.',
    },
    mergeSuccess: 'Data partially updated',
    copyName: '{name} (copy)',
    mergeError: 'Error while updating data',
  },
} as const
