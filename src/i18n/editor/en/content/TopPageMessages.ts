// src/i18n/editor/en/content/TopPageMessages.ts
export const topPageMessages = {
  topPage: {
    label: 'Top page',
    count: '{count} items',
    bulkTag: {
      select: 'Select',
      exit: 'Done',
      selected: '{count} selected',
      selectAll: 'Select all',
      clearAll: 'Clear',
      selectUntagged: 'Select untagged',
      selectUntaggedTip: 'Select {count} untagged',
      add: 'Add tag',
      remove: 'Remove tag',
      addTip: 'Add to {count}',
      removeTip: 'Remove from {count}',
    },
    itemMenu: {
      open: 'Open item menu',
      edit: 'Edit basic settings',
    },
    intro: {
      title: 'What this editor does',
      summary: 'Set up effects and comments that react to what happens on your stream.',
      flow: 'Event (when) → Mikuji box (draw) → Scenario (what happens)',
      direct: 'Without a draw, an event can run a scenario directly.',
    },
    guide: {
      comments:
        'Respond to viewer comments. Set words such as “omikuji” or conditions such as first-time viewers and gifts.',
      timers: 'Run automatically on a timer. Use for regular announcements or a greeting when the stream starts.',
      services: 'Respond to changes in viewer or like counts, e.g. to celebrate a goal.',
      reactions: 'Respond to YouTube reactions with effects that match the excitement.',
      surveys: 'Guide viewers or announce results as a OneComme poll starts, runs and ends.',
      platformEvents: 'Respond to raids, subs, ads and more, e.g. to say thank you.',
      waitingList: 'Respond to waiting list changes. Use to accept and call participants.',
      setList: 'Respond to song requests and finished songs, e.g. during karaoke streams.',
      spreadsheets: 'Respond to new rows in Google Sheets, e.g. to introduce form submissions.',
      pads: 'Run when you press a button in LiveConsole, so you can trigger effects anytime.',
      mikuji: 'A lottery box. Set the odds of each entry; the drawn entry runs its scenario.',
      scenarios: 'A sequence of actions, such as showing messages, playing sounds and posting comments.',
      placeholders: 'Word lists that fill in parts of a message. One is picked each time to add variety.',
      characters: 'The BOT’s speakers. Set names, images for each expression and bubble colors.',
      ui: 'Parts shown on the stream screen (OBS), such as speech bubbles and rankings.',
    },
    help: {
      overview:
        'This editor sets what happens when something happens on your stream.\n\n1. Events: when it runs (comments, time, viewer counts, etc.)\n2. Mikuji box: what gets drawn (weighted lottery)\n3. Scenarios: what it does (messages, sounds, etc.)\n\nExample: a viewer comments “omikuji” → a fortune is drawn → the result appears on screen with a sound.\n\nWithout a draw, an event can run a scenario directly.\nPlaceholders, characters and items are parts that shape the text and the look.',
      comments:
        'Reply or play effects in response to viewer comments.\n\nConditions include words, user names, roles (member, moderator, etc.), first-time viewers, gifts, comment counts and time of day. With several conditions, all must be met.\n\nExample: draw from a Mikuji box when a comment contains “omikuji”.',
      timers:
        'Run automatically, even without comments.\n\nChoose a fixed interval (30 seconds to 60 minutes), once at start, or a random interval each time (1 to 60 seconds).\n\nExample: ask viewers to subscribe every 10 minutes.',
      services:
        'Respond to changes in viewers, likes or followers.\n\nConditions include “increased”, “reached a number” and “every N”.\n\nExample: celebrate every 100 likes.',
      reactions:
        'Respond to YouTube reactions such as hearts, for example by the number within a period.\n\nExample: play an effect when reactions surge.',
      surveys:
        'Respond when a OneComme poll starts, runs or ends.\n\nExample: ask for answers at the start and announce the result at the end.',
      platformEvents:
        'Respond to events from the streaming service, such as raids, subscriptions and ads.\n\nExample: welcome a raid.',
      waitingList:
        'Respond to changes in the OneComme waiting list.\n\nExample: announce a new participant and how many are waiting.',
      setList:
        'Respond when the OneComme setlist receives a request or a song finishes.\n\nExample: read out the requested song title.',
      spreadsheets:
        'Respond when a new row is added to a Google Sheet.\n\nExample: show a question submitted through a form.',
      pads: 'Run when you press a soundboard button in LiveConsole, so you can play effects whenever you like.\n\nExample: play applause and show a message.',
      mikuji:
        'A lottery box called by events.\n\n・Weight: higher means more likely. 0 never appears\n・Priority: a matching priority item is chosen without a draw (the topmost if several)\n・Conditions: each item can have its own\n・Each item runs a scenario, or stops processing / moves to the next event\n\nExample: great luck (1), good luck (5), bad luck (2)',
      scenarios:
        'What actually happens, in order.\n\nCombine messages, sounds, OneComme posts, WordParty, variables, extension scripts and calls to other scenarios. Each step can have a delay.\n\nExample: play a sound → show “And the result is…” → 3 seconds later show “Great luck!”',
      placeholders:
        'Replace part of a text with a word picked from a list, so replies do not repeat.\n\nWrite {ph} in a text to have it replaced ({user} is the commenter’s name).\nEach word can have a weight and a condition.\n\nExample: “Today’s lucky item is {ph}”',
      characters:
        'The characters that speak as the BOT.\n\nSet names, images and motion for each expression, and bubble colors. Each scenario message picks who speaks and with which expression.\n\nExample: smile for great luck, look sad for bad luck.',
      ui: 'Parts shown on the stream screen (OBS), such as comment bubbles, fortune panels and rankings.\n\nThe layout you use decides which parts appear. Adjust their position and look here.',
    },
    orderHelp: {
      title: 'Trigger (evaluation) order',
      summary: 'Trigger conditions are evaluated in number order. Drag to reorder.',
      comments:
        'For comments, evaluation stops at the first matching event; later events are not checked. Place events that exclude the streamer near the top.',
    },
  },
} as const
