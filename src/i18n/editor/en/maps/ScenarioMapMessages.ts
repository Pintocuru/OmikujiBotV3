// src/i18n/editor/en/maps/ScenarioMapMessages.ts
export const scenarioMapMessages = {
  mapText: {
    gameMeta: {
      GouseiSuika: {
        label: 'Suika Generator',
        description: 'Fortune in the style of Suika Game (synthesis watermelon)',
      },
      CommentBot: {
        label: 'Comment BOT',
        description: 'Extension script that auto-posts comments to OneComme as a BOT',
      },
      UserTagRegister: {
        label: 'User tag register',
        description: 'Extension script that auto-registers user tags from comments',
      },
    },
    gameParams: {
      GouseiSuika: {
        mode: {
          label: 'Mode',
          description: 'Fruit types to play with',
          options: { watermelon: 'Watermelon', pumpkin: 'Pumpkin', whale: 'Whale' },
        },
        life: { label: 'Life', description: 'Game lives (1–99). Blank defaults to 3' },
      },
      CommentBot: {
        locale: { label: 'Language', description: 'Language for comments and poster name. Blank defaults to Japanese' },
        theme: { label: 'Theme', description: 'Type of comments to post' },
        name: { label: 'Poster name', description: 'Blank picks a random name' },
        comments: { label: 'Comments', description: 'Comma-separated list. Blank picks from the theme' },
        users: { label: 'Users', description: 'Number of posters (out-of-range values are clamped)' },
      },
      UserTagRegister: {
        key: { label: 'Tag key', description: 'Category name to register under (e.g. prefecture, birthday)' },
        mode: {
          label: 'Value mode',
          description: 'Register a fixed value or extract from the comment via regex',
          options: { fixed: 'Fixed value', regex: 'Extract with regex' },
        },
        value: { label: 'Fixed value', description: 'Value to register when mode is Fixed value' },
        pattern: {
          label: 'Regex',
          description: 'Regex to extract the value. Capture group 1 becomes the registered value',
        },
      },
    },
    gameOutputs: {
      GouseiSuika: {
        gouseisuika_points: 'Score',
        gouseisuika_symbol: 'Mode name (ranking symbol)',
        gouseisuika_message: 'Result message',
      },
    },
    scenarioStepKind: {
      message: { label: 'Message', description: 'Text shown by OmikujiBot' },
      post: { label: 'OneComme post', description: 'Post or speak via OneComme without displaying anything' },
      sound: { label: 'Sound', description: 'Sound effect played when the scenario runs' },
      wordParty: { label: 'WordParty', description: 'Triggers a OneComme WordParty effect' },
      variable: { label: 'Eval block', description: 'Assign variables, compute, or evaluate scripts' },
      gameScript: { label: 'Script', description: 'Call a script or mini-game' },
      scenarioCall: { label: 'Scenario', description: 'Call a registered scenario' },
    },
    omikujiItemKind: { scenario: { label: 'Run scenario' }, control: { label: 'Control flow' } },
    omikujiControlCommand: {
      return: { label: 'End processing (return)', description: 'End this event without running a scenario' },
      continue: { label: 'Go to next event (continue)', description: 'Skip scenario and proceed to the next event' },
    },
    sound: {
      cute: 'Poyon',
      bubble: 'Pop',
      twinkle: 'Twinkle',
      bounce: 'Boyon',
      jingle: 'Jingle',
      collect: 'Collect',
      cash: 'Cash register',
      notification: 'Notification',
      news: 'News sting',
      decision: 'Confirm',
      transition: 'Transition',
      congrats: 'Congrats',
      fanfare: 'Fanfare',
      carnival: 'Carnival',
      baseball: 'Level up',
      warn: 'Brake',
      cancel: 'Cancel',
      negative: 'Too bad',
      fail: 'Fail',
      explosion: 'Explosion',
    },
  },
} as const
