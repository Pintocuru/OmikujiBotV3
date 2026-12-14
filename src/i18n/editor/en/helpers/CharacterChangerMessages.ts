// src/i18n/editor/en/helpers/CharacterChangerMessages.ts
export const characterChangerMessages = {
  mapping: {
    before: 'Before',
    after: 'After',
    emptyKey: 'Blank',
    noChange: 'No change',
    undefinedKey: 'Undefined: {key}',
    usageCount: '{count} places',
    usageInUse: 'Used in {count} places',
    review: 'Review changes',
    caution: '⚠️ This affects related scenarios and cannot be undone.',
    itemChange: '"{before}" → "{after}" ({usageCount})',
  },
  characterChanger: {
    tooltip: {
      invalid: 'Undefined characters are in use!',
      unset: 'Some messages have no character selected',
      normal: 'Review characters in use',
    },
    buttonLabel: 'Characters used',
    invalidCount: '{count} undefined',
    unsetCount: '{count} unset',
    unsetAlert: {
      title: '{count} step(s) have no character selected.',
      description:
        'They will be shown without a character. If that is not intended, pick a character in each scenario step.',
    },
    title: 'Characters in use',
    changeAll: 'Change all characters',
    change: 'Change character',
    execute: 'Apply changes',
    mappingTitle: 'Character mapping',
    currentListTitle: 'Characters in use',
    invalidAlert: {
      title: 'Undefined characters are in use.',
      description: 'These will not work correctly. Change them to valid characters.',
    },
  },
  iconKeyChanger: {
    tooltip: { invalid: 'Invalid icon keys are in use!', normal: 'Review icons in use' },
    buttonLabel: 'Icons used',
    invalidCount: '{count} invalid',
    title: 'Icons in use',
    currentListTitle: 'Icons in use',
    emptyList: 'No icons in use',
    invalidStatistics: 'Invalid icon keys',
    invalidAlert: {
      title: 'Undefined icon keys are in use.',
      description: 'Images will not display. Change to valid keys.',
    },
    validAlert: 'All icon keys are valid.',
    execute: 'Apply changes',
    mappingTitle: 'Icon mapping',
    mappingBeforeValue: '{character} / {iconKey}',
    characterUndefinedHint: 'Character is undefined; cannot choose icons. Change the character first.',
    noSelectableIcon: 'This character has no selectable icons with images.',
  },
} as const
