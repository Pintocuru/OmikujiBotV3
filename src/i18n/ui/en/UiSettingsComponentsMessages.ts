// src/i18n/ui/en/UiSettingsComponentsMessages.ts
export const uiSettingsComponents = {
  uiSettings: {
    kujibikiPanel: {
      displaySeconds: {
        label: 'Display time (sec)',
        description: '0 keeps it always visible',
      },
      character: {
        title: 'Frame characters',
        label: 'Character {n}',
      },
      iconSize: { label: 'Icon size' },
      // Sample results shown in the editor preview (result = heading, body = text)
      preview: {
        samples: {
          s1: { result: 'Great Luck', body: 'Your fortune is on the rise. Bold moves will pay off.' },
          s2: { result: 'Good Luck', body: 'Steady, patient progress will open the way.' },
          s3: { result: 'Small Luck', body: 'Treasure the little joys. Happiness is hiding close by.' },
          s4: {
            result: 'Fair Luck',
            body: 'Now is the time to sow seeds. Careful effort will grow into great rewards.',
          },
          s5: { result: 'Future Luck', body: 'Do not rush. Prepare well and signs of improvement will surely come.' },
          s6: {
            result: 'Bad Luck',
            body: 'The calm before the storm. Do not force things; focus on getting yourself in order.',
          },
        },
      },
    },
    gameRanking: {
      sortOrder: {
        label: 'Rank sort',
        options: { new: 'Newest', high: 'Highest score', low: 'Lowest score' },
      },
      limit: {
        label: 'Display count',
        description: 'Ranking entries to show (max 20)',
      },
      uniqueUser: {
        label: 'One entry per user',
        description: 'Only the latest entry per user',
      },
      preview: {
        add: 'Add one dummy entry',
        clear: 'Clear data (check empty state)',
      },
    },
    counterSelector: {
      orderTitle: 'Display order (max {max}): {count} now',
      form: {
        variableName: 'Variable name',
        variablePlaceholder: 'e.g. point',
        displayName: 'Display name',
        displayPlaceholder: 'Points',
        add: 'Add',
        save: 'Save',
        cancel: 'Cancel',
      },
      default: {
        label: 'Standard counters',
        options: {
          syoken: 'First comments',
          commenter: 'Users who commented',
          lc: 'Stream comments',
          totalComments: 'Total comments',
          upVote: 'Likes',
          viewer: 'Concurrent viewers',
          totalPrice: 'Gift amount',
          follower: 'Subscribers',
          reaction: 'Reactions (YouTube only)',
        },
      },
      variable: {
        label: 'Eval-block counters',
        description: 'Enter eval-block name and label',
      },
    },
    cookieCounter: {
      incrementAll: '🎲 All +1',
      character: {
        title: 'Character settings',
        label: 'Character {n}',
      },
      color: {
        add: 'Add color',
        remove: 'Remove this color',
      },
    },
    fontFamily: {
      label: 'Font family',
      previewTitle: 'Preview title',
      previewText: 'Sample text for font check.',
      default: 'Default',
      categories: {
        all: 'All',
        gothic: 'Gothic',
        mincho: 'Mincho',
        rounded: 'Rounded',
        handwriting: 'Handwriting',
        display: 'Display',
      },
    },
    layout: {
      label: 'Layout',
      description: 'Layout used in the Generator',
      mismatch: 'Data mismatch: {details}',
    },
    unused: {
      label: 'Unused UI settings',
      description: 'Delete UI settings not used by the current config',
      empty: 'Nothing to delete',
      delete: 'Delete',
      deleteAll: 'Delete all unused',
      deleteOneConfirm: 'Delete settings for "{label}"?',
      deleteAllConfirm: {
        one: 'Delete {count} unused setting?',
        other: 'Delete {count} unused settings?',
      },
      deleteSuccess: 'Deleted',
    },
    editorSections: {
      layout: {
        label: 'Layout',
        description: 'Switch the layout used in the Generator',
      },
      common: {
        label: 'Font settings',
        description: 'Switch the font used overall',
      },
    },
  },
} as const
