// src/i18n/editor/en/events/PadEditor.ts
export const padEditorMessages = {
  padEditor: { notice: 'Fires when a soundboard button is pressed. Requires the OmikujiBot plugin.' },
  padTrigger: {
    padLabel: 'Button',
    padDescription: 'Select the target soundboard button',
    padName: 'Button {n}',
    styleLabel: 'Button name and color',
    styleDescription: 'Shared by all events using this button. If the name is empty, the event name is shown',
    colorLabel: 'Button color',
    colorDefault: 'Default color',
    inUse: 'In use',
    gridSizeLabel: 'Grid size',
  },
} as const
