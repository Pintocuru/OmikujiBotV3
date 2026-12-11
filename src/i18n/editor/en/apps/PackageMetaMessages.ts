// src/i18n/editor/en/apps/PackageMetaMessages.ts
export const packageMetaMessages = {
  packageMeta: {
    system: {
      latestVersionTitle: 'Get the latest version',
      appName: { label: 'App name', description: 'App that generated this package' },
      appVersion: { label: 'App version' },
      dataVersion: { label: 'Data version', description: 'Schema version of the data' },
    },
    distribution: {
      license: { label: 'License', description: 'License for omikujiData.js (images etc. not included)' },
      url: { label: 'Distribution URL', unset: 'Not set' },
    },
    basic: {
      id: {
        description: 'Save name in the plugin',
        confirmTitle: 'Change ID?',
        confirmText: 'Changing this regenerates the package ID.',
        confirm: 'Change',
        cancel: 'Cancel',
      },
      name: { label: 'Package name' },
      description: { label: 'Package description' },
      version: { label: 'Version' },
      author: { label: 'Author' },
      tags: { label: 'Tags' },
    },
  },
} as const
