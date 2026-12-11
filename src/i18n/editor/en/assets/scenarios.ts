export const scenarioStepMessages = {
  scenarioStep: {
    common: { insert: 'Insert', none: '(none)', unselected: 'Not selected', character: 'Character' },
    inlinePh: {
      title: 'Inline placeholder', descPre: '', descMid: 'format inserts random text from a list.',
      descPost: 'Default placeholders are also available.', candidates: 'Candidates',
      candidatePlaceholder: 'Candidate {n} (e.g. Hello {ph}!)',
    },
    preview: {
      title: 'Preview', hasError: '⚠️ Some expressions cannot be evaluated', unresolvedMore: '{n} more',
      collapse: 'Collapse', showAll: 'Show all', clickRefresh: 'Click to refresh',
    },
    messageDialog: {
      inlinePlaceholder: 'Message... (e.g. Hello {ph}!)', detailEdit: 'Detailed edit',
      dialogTitle: 'Message detail editor', editTitle: 'Edit message', saveWith: ' to save',
      textareaPlaceholder: "Message...\n\ne.g.\nWelcome {userName}!\nToday's fortune is {r}!",
      charCount: '{n} chars', lineCount: ' / {n} lines', cheatSheet: 'Eval block cheat sheet',
    },
    placeholderPanel: {
      title: 'Placeholders', inlineTip: 'Insert inline placeholder', inline: 'Inline',
      newTitle: 'New placeholder', keyPlaceholder: 'Key name (e.g. myVar)', create: 'Create',
      defaults: 'Defaults', exampleTip: '{label} (e.g. {short})', userDefined: 'User-defined',
      none: 'No placeholders', inUse: 'In use', insertTip: 'Insert', insertKey: 'Insert {ph}',
    },
    messageSettings: {
      message: 'Message', slots: 'Display slots', noPost: 'This UI has no post message',
      messageInfo: 'Reserved words like <<user>>, defined placeholders, and inline random are available.\nShow variables with [[varName]]. See docs for details.',
    },
    stepsEditor: { empty: 'No steps', addFirst: 'Add first step' },
    sound: {
      label: 'Sound', desc: 'Sound when the bubble appears', customLabel: 'Custom sound',
      customDesc: 'Path relative to sounds/', customPlaceholder: 'e.g. MySounds/custom.mp3',
    },
    wordParty: {
      idDesc: 'WordParty ID', repeatLabel: 'Repeat count', repeatDesc: 'Times to run WordParty (max 20)',
      none: 'None (once)', fixed: 'Fixed', viewer: 'Viewers', upVote: 'Likes', count: 'Count', max: '(max 20)',
    },
    scenarioCall: {
      weight: 'Weight ({percent}%)', label: 'Scenario', choose: '-- Select --',
      circularShort: '(circular)', circular: '⚠️ Circular reference: {path}', empty: 'Scenario is empty',
    },
    gameScript: {
      gameLabel: 'Script', paramLabel: 'Parameters', paramDesc: 'String passed to the game',
      paramPlaceholder: 'Enter parameters', paramRawLabel: 'Advanced (manual)',
      paramRawDesc: 'To use [[varName]] or <<userId>>, write them here',
      outputsLabel: 'Available variables', outputsDesc: 'Written by the game. Use as-is in later step messages',
      optionNone: 'None',
    },
    stepItem: { typeLabel: 'Step type', delayLabel: 'Delay (sec)', delayDesc: 'Run the steps below after this many seconds' },
    stepPreview: {
      sound: 'Sound', scenarioCall: 'Scenario', none: 'No preview for this step',
      invalid: '(invalid)', noMessage: '(no message)',
    },
    unregisteredUi: {
      title: 'Unregistered UI', message: 'UI "{uiKey}" is not registered in this build',
      description: 'Open with a matching build or plugin',
    },
    tests: { sound: 'Test sound', wordParty: 'Test WordParty' },
    delay: { decreaseTip: 'Shorten all delays by 0.1s', label: 'Delay', increaseTip: 'Lengthen all delays by 0.1s' },
    toolbar: {
      testTip: 'Check posts while OneComme is running', test: 'Test post',
      copyTip: 'Copy steps as JSON', pasteTip: 'Load clipboard JSON as steps',
      pasteTitle: 'Paste JSON', pasteText: 'How to handle current data',
      pasteOverwrite: 'Pasted from clipboard (overwrite)', pasteMerge: 'Pasted from clipboard (merge)',
      pasteOverwriteButton: 'Overwrite', pasteMergeButton: 'Merge',
    },
    tabs: { add: '+ Add' },
    variable: {
      label: 'Eval block content',
      info: 'Assign and compute variables (write side). Display with [[varName]] in messages.\nWrite expressions as-is. Do not wrap in {{ }}.',
    },
  },
} as const
