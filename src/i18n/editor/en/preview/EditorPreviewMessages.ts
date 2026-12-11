export const editorPreviewMessages = {
  editorPreview: {
    testPost: {
      resultTitle: 'Fortune draw result', unnamedItem: 'Unnamed item',
      resultDetails: 'Fortune: {name}\nWeight: {weight}',
      noMatchingItem: 'No matching fortune (priority-only draws may yield none)',
      missingScenarioTitle: 'Scenario not found', missingScenario: 'Scenario "{key}" not found',
      missingScenarioKey: 'Scenario not set', postError: 'Error while posting message:',
      postErrorTitle: 'Error while showing test post',
    },
    evaluationBlock: {
      title: 'Eval block', paused: 'Paused', search: 'Search (aggregate with anygame_*)',
      pauseTip: 'Pause updates to inspect values', resume: 'Resume', matchedCount: '{count} items',
      average: 'Avg {value}', sum: 'Sum {value}', max: 'Max {value}', min: 'Min {value}',
      stringOccurrences: 'String occurrences', variables: 'Variables', value: 'Value',
      numberType: 'Number', stringType: 'String', edit: 'Load into the field below to edit',
      delete: 'Delete this variable', noVariables: 'No variables yet', noMatches: 'No matching variables',
      keyPlaceholder: 'Name e.g. anygame_user1', valuePlaceholder: "Value e.g. 1000 / 'suika'", set: 'Set',
      errors: {
        invalidKey: 'Name must be alphanumeric/_ and not start with a digit',
        missingValue: 'Enter a value',
      },
    },
    testComment: {
      title: 'Test comment', expectedUsers: 'Expected users (1–{max})', people: '{count} people',
      rebuildPool: 'Rebuild names and IDs', rebuild: 'Regenerate',
      pickMode: { even: 'Even', regular: 'With regulars' }, theme: 'Stream theme',
      themes: { chat: 'Chat', cooking: 'Cooking', game: 'Game', music: 'Music', craft: 'Drawing / work' },
      customTheme: 'Custom (free text)', customPlaceholder: 'One comment per line (blank uses chat theme)',
      interval: 'Send interval (sec)', send: 'Send', sentCount: '{count} sent',
      initialComment: '(test comment goes here)', unavailableService: 'Cannot get post target (check OneComme)',
    },
    virtualStream: {
      title: 'Virtual stream panel', unavailableLive: 'Virtual stream panel unavailable while live',
      releaseTitle: 'Return to live data on next fetch', release: 'Use live data',
    },
  },
} as const
