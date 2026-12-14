// src/i18n/editor/en/assets/OmikujiItemMessages.ts
export const omikujiItemMessages = {
  omikujiItem: {
    cooldownHelp: {
      title: 'About cooldown (seconds)',
      summary:
        'After running, blocks fortunes with a lower value for the specified seconds. Same or higher values are not blocked.',
      basis: 'Only the most recently run item is used for the check.',
      zero: '0 / unset does not block others, but can itself be blocked.',
      negative: 'Negative values allowed. -3 blocks fortunes <= -4 for 3 seconds.',
      blocked: 'Blocked runs do not post and are not retried.',
      examplesTitle: 'Examples',
      example1: 'Set first-timer greeting to 5 → not overwritten by 0 periodic notices for 5s',
      example2: 'Set rare fortune to 10 → normal fortunes cannot interrupt for 10s (protect effect time)',
    },
    list: { testTooltip: 'Check posts while OneComme is running', add: 'Add fortune', headerOmikuji: 'Fortune' },
    summary: { unnamed: 'Item', editNameDescription: 'Edit name and description', criteriaBadge: 'Conditions' },
    priority: {
      criteria: { label: 'Extra trigger conditions', description: 'Priority when conditions match' },
      priority: {
        label: 'Priority',
        badge: 'Priority',
        description: 'Prefer this fortune when extra conditions match',
      },
      sectionTitle: 'Extra conditions',
      sectionDescription: 'Extra conditions for this fortune',
      enable: 'Configure',
      priorityEnabledMessage: 'Apply this fortune when conditions match',
      priorityDisabledMessage: 'Draw with the same rules as other fortunes',
    },
    scenario: {
      label: 'Scenario',
      description: 'Runs when this fortune is drawn',
      none: 'No scenario selected…',
      noneShort: 'No scenario',
      missing: '"{key}" does not exist',
      missingShort: 'Scenario not found',
      pick: 'Choose scenario',
      edit: 'Edit scenario',
      create: 'Create new scenario',
      shared: 'Also used by {count} other fortunes',
      controlNote: 'Control flow without running a scenario',
      dialog: {
        title: 'Select scenario',
        search: 'Filter by name, description, or key',
        empty: 'No matching scenarios…',
        steps: '{count} steps',
      },
    },
    header: {
      name: { label: 'Fortune type', description: 'Easy-to-identify name' },
      cooldown: {
        label: 'Cooldown',
        description: 'After running, block lower-value fortunes for this many seconds',
        inputTitle: 'Cooldown (sec)',
        unit: 'sec',
      },
    },
    dialogs: { baseTitle: 'Name & description' },
    editor: { kind: { label: 'Action' }, command: { label: 'Control type' } },
    control: {
      label: 'Eval block',
      description: 'Evaluated when this control runs',
      info: "Assign and compute variables. Display with [[varName]] in messages.\nWrite expressions as-is. Do not wrap in {'{{ }}'}.",
      notice: {
        label: 'On-stream notice',
        titlePlaceholder: 'Title (empty = no notice)',
        textPlaceholder: 'Details (optional)',
        kind: {
          info: 'Info',
          warning: 'Warning',
          error: 'Error',
          success: 'Success',
        },
      },
    },
    criteria: {
      label: 'Trigger conditions',
      help: {
        conditionDescription: 'Extra trigger conditions control firing based on comment content, chat count, etc.',
        allRequired: 'When multiple conditions exist, all must match',
        nonCommentEvents:
          'For non-comment events, comment, user, and expression conditions are ignored. Only time range and server connection are applied.',
        adminCommands: 'Also useful for admin-only commands',
        empty: 'No trigger conditions set',
      },
    },
  },
} as const
