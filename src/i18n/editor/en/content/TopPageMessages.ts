// src/i18n/editor/en/content/TopPageMessages.ts
export const topPageMessages = {
  topPage: {
    label: 'Top page',
    count: '{count} items',
    untaggedCount: '{count} untagged',
    itemMenu: {
      open: 'Open item menu',
      edit: 'Edit basic settings',
    },
    orderHelp: {
      title: 'Trigger (evaluation) order',
      summary: 'Trigger conditions are evaluated in number order. Drag to reorder.',
      comments:
        'For comments, evaluation stops at the first matching event; later events are not checked. Place events that exclude the streamer near the top.',
    },
  },
} as const
