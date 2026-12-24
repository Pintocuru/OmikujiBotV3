// src/i18n/editor/en/helpers/keyEditorMessages.ts
export const keyEditorMessages = {
  keyEditor: {
    buttonLabel: 'Edit key',
    title: 'Edit {category} key',
    currentKey: 'Current key',
    newKey: 'New key',
    newKeyPlaceholder: 'New key',
    validation: {
      required: 'Enter a key',
      format: 'Key may only contain letters, numbers, underscore (_), and hyphen (-)',
      duplicate: 'This key is already in use',
    },
    errors: {
      unsupported: 'Unsupported category',
      failed: 'Could not update key',
      exception: 'Error while updating key',
    },
    usage: {
      title: 'Usage of this character',
      unused: 'Not used',
      count: '{count} places',
      events: {
        comments: 'Comment events',
        timers: 'Timer events',
        services: 'Stream metric events',
        reactions: 'Reaction events',
        surveys: 'Poll events',
        platformEvents: 'Platform events',
        waitingList: 'Waiting list events',
        setList: 'Setlist events',
        spreadsheets: 'Spreadsheet events',
        pads: 'Soundboard events',
      },
    },
    warning: {
      base: 'Changing the key may affect other settings that reference this {target}.',
      notes: {
        mikuji: 'Events that point to this mikuji box are updated automatically.',
        scenarios: 'Steps that call this scenario are updated automatically.',
        placeholders: 'Messages and other placeholders using this one are updated automatically.',
        characters: 'Steps (mikuji boxes / scenarios) using this character are updated automatically.',
      },
    },
  },
} as const
