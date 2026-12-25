// src/i18n/editor/en/assets/OmikujiItemMessages.ts
export const omikujiItemMessages = {
  omikujiItem: {
    lotteryHelp: {
      title: 'About fortune selection',
      summary:
        'The candidate list is filtered by extra conditions, then one item is selected using priority and weight.',
      candidates:
        'A fortune without extra conditions is always a candidate. If conditions are configured, all of them must match for the fortune to become a candidate.',
      priority:
        'A fortune with “Priority” enabled takes precedence over regular fortunes when its conditions match. If multiple priority fortunes match, the first one in the list is selected.',
      weight:
        'If no priority fortune matches, a regular candidate is selected by weighted random draw. Weight is not used for priority fortunes.',
      cooldown: 'If the selected fortune is blocked by cooldown, no other fortune is drawn as a replacement.',
      order:
        'Drag items to change their order. The order affects which priority fortune is selected when multiple ones match.',
    },
    cooldownHelp: {
      title: 'About cooldown (seconds)',
      summary:
        'After running, blocks fortunes with a lower value for the specified seconds. Same or higher values are not blocked.',
      basis: 'Only the most recently run item is used for the check.',
      zero: '0 / unset blocks negative values, and is blocked by positive values.',
      negative: 'Negative values allowed. A -8 fortune does not appear until 8 seconds after the previous one.',
      blocked: 'Blocked runs do not post and are not retried.',
      examplesTitle: 'Examples',
      example1: 'Set first-timer greeting to 5 → not overwritten by 0 periodic notices for 5s',
      example2: 'Set rare fortune to 10 → normal fortunes cannot interrupt for 10s (protect effect time)',
    },
    list: {
      testTooltip: 'Check posts while OneComme is running',
      add: 'Add fortune',
      empty: 'No fortunes yet',
      headerOmikuji: 'Fortune',
    },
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
      dialog: {
        title: 'Select scenario',
        search: 'Filter by name, description, or key',
        empty: 'No matching scenarios…',
        steps: '{count} steps',
      },
    },
    header: {
      cooldown: {
        label: 'Cooldown',
        inputTitle: 'Cooldown (sec)',
        unit: 'sec',
      },
    },
    dialogs: { baseTitle: 'Name & description' },
    editor: {
      kind: { label: 'Action', description: 'What happens when a fortune is drawn' },
      command: { label: 'Control type', description: 'Choose whether to run the next fortune box' },
    },
    control: {
      label: 'Eval block',
      description: 'Evaluated when this control runs',
      info: "Assign and compute variables. Display with [[varName]] in messages.\nWrite expressions as-is. Do not wrap in {'{{ }}'}.",
      notice: {
        label: 'On-stream notice',
        description: 'Show a toast in the lower-right corner of the generator',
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
      description: 'Extra conditions applied to this fortune',
      info: 'Extra trigger conditions control firing based on comment content, chat count, etc.\nWhen multiple conditions exist, all must match\nFor non-comment events, comment, user, and expression conditions are ignored. Only time range and server connection are applied.\nAlso useful for admin-only commands',
      help: {
        ignoredOutsideComment:
          'This box is also used by non-comment events. Those events ignore comment, user and expression conditions (treated as met).',
        empty: 'No trigger conditions set',
      },
    },
  },
} as const
