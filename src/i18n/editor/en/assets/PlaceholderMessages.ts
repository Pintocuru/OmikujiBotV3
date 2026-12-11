// src/i18n/editor/en/assets/PlaceholderMessages.ts
export const placeholderMessages = {
  placeholder: {
    inputFormat: 'Input format',
    lineFormat: 'Enter one item per line.',
    weightNote: 'Weight must be an integer >= 1.',
    textInputLabel: 'Text input',
    lineCount: '{count} lines',
    hasErrorTitle: 'Input errors',
    hasErrorBody: '{count} lines have errors. Fix them before saving',
    textMode: 'Text mode',
    weightLabel: 'Weight',
    contentLabel: 'Content',
    emptyValues: 'Content is empty',
    drawResultTitle: 'Draw result',
    drawResultText: 'Content:\n{content}\nWeight: {weight}\nChance: {percent}%',
    drawFailed: 'Could not draw',
    previewTooltip: 'Test draw with current content',
    weightFormat: 'To set weight use "weight,content" (e.g. 3,Great luck). Default weight is 1.',
    textareaPlaceholder: '3,Great luck\n1,Small luck\nBad luck',
  },
} as const
