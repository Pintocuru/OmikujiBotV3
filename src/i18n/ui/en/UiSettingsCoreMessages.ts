// src/i18n/ui/en/UiSettingsCoreMessages.ts
export const uiSettingsCore = {
  uiSettings: {
    common: {
      characterSlots: { summary: 'Configured {count} / {total}', edit: 'Edit', close: 'Close' },
      color: { label: 'Color settings' },
      enterMotion: { label: 'Enter motion' },
      leaveMotion: { label: 'Leave motion' },
      displayStyle: { label: 'Display style' },
      unregistered: 'Unregistered: {id}',
      resetToDefault: 'Reset to default',
      defaultOption: '(Default: {value})',
      defaultOnly: '(Default)',
      sameAsEnterMotion: 'Same as enter',
      motionCategories: {
        slide: 'Slide',
        flip: 'Flip & rotate',
        zoom: 'Zoom',
        bounce: 'Bounce',
        sway: 'Sway',
        rotate: 'Rotate',
        effect: 'Effects',
        other: 'Other',
      },
      loadError: {
        unregistered: 'Unregistered display type: {id}',
        loadFailed: 'Failed to load display type "{id}"',
      },
      buildMismatch: {
        title: 'Data mismatch',
        message: 'This data uses features not supported in this build ({details}). Open with a matching build',
        missing: 'This build could not load features required to display this data',
        types: {
          ui: 'UI: {key}',
          layout: 'Layout: {key}',
          gameScript: 'Game script: {key}',
        },
        separator: ', ',
        from: {
          settings: 'UI settings',
          layout: 'Layout setting',
          messageStep: 'Messages in scenario "{scenario}"',
          gameScriptStep: 'Game script in scenario "{scenario}"',
          more: '{count} more',
          wrap: ' ({details})',
        },
        devOpenTitle: 'Opened unsupported data in dev build',
        layoutRepairedTitle: 'Layout reset to default',
        layoutRepaired: 'Opened with "{to}" instead of unsupported layout "{from}". Choose a layout and save',
      },
    },
    userBoard: {
      previewTeamCount: {
        label: 'Preview team count',
        zeroNote: 'Console team count is 0 (no teams), so team UI will not show live',
      },
      character: {
        title: 'Team character settings',
        label: 'Team {n} character',
      },
    },
    characterStage: {
      noSettings: {
        line1: 'Edited per scenario.',
        line2: 'No settings available here.',
      },
      preview: {
        noImageCharacter: 'No character with an image',
        spawn: 'Spawn',
        hideAll: 'Hide all',
      },
      slots: {
        hint: 'Blank fields use defaults',
        secondsUnit: 'sec (0 = unlimited)',
        anchorHint: 'Point on the character image placed at X/Y',
        scaleUnit: 'x (actual {px}px)',
        durationUnit: 'sec (smaller is faster)',
        clearYes: 'Clear',
        clearNo: 'Keep',
        axisX: {
          label: 'Position X',
          description: '0–100(%). Left is 0. Different values = random',
        },
        axisY: {
          label: 'Position Y',
          description: '0–100(%). Top is 0. Different values = random',
        },
        anchors: {
          topLeft: 'Top left',
          top: 'Top center',
          topRight: 'Top right',
          left: 'Middle left',
          center: 'Center',
          right: 'Middle right',
          bottomLeft: 'Bottom left',
          bottom: 'Bottom center',
          bottomRight: 'Bottom right',
        },
      },
    },
    slots: {
      userComment: {
        reply: {
          title: 'Reply',
          description: "The bot's reply to the original comment",
        },
      },
      gameRanking: {
        gameKey: { title: 'Game key', description: 'Recognition key for the game (optional)' },
        listName: { title: 'Username', description: 'Display name. Blank uses user.userName' },
        symbol: { title: 'Symbol', description: 'Symbol after the username' },
        scoreText: { title: 'Score (text)', description: 'Score text to display' },
        score: { title: 'Score (number)', description: 'Used for sort order (not displayed)' },
      },
      kujibikiPanel: {
        result: { title: 'Result', description: 'Heading such as fortune (e.g. Great luck)' },
        detail: { title: 'Detail', description: 'Explanation of the result' },
        subResult: { title: 'Sub heading', description: 'e.g. Romance (blank hides the whole sub block)' },
        subDetail: { title: 'Sub detail', description: 'e.g. Love deepens with a divine push' },
        score: {
          title: 'Score',
          description: 'Number saved to the game log (e.g. 8). Higher is better. Blank or non-numeric counts as 0',
        },
      },
      characterStage: {
        seconds: { title: 'Display seconds' },
        scale: { title: 'Scale' },
        enterMotion: { title: 'Enter motion' },
        leaveMotion: { title: 'Leave motion' },
        clearPrevious: { title: 'Clear previous' },
        motionDuration: { title: 'Animation speed' },
        anchor: { title: 'Anchor' },
      },
    },
  },
} as const
