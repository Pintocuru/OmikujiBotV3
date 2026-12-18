// src/i18n/editor/en/assets/PlaceholderMessages.ts
export const placeholderMessages = {
  placeholder: {
    inputFormat: 'Input format',
    textInputLabel: 'Text input',
    lineCount: '{count} lines',
    dataCount: '{count} items',
    textModeHint: 'Enter one item per line.',
    hasErrorTitle: 'Input errors',
    hasErrorBody: '{count} lines have errors. Fix them before saving',
    textMode: 'Text mode',
    weightLabel: 'Weight',
    weightTooltip: 'Weight (higher is more likely)',
    percentTooltip: 'Chance',
    errorLines: 'Lines: {lines}',
    contentLabel: 'Content',
    emptyValues: 'Content is empty',
    drawResultTitle: 'Draw result',
    drawResultText: 'Content:\n{content}\nWeight: {weight}\nChance: {percent}%',
    drawFailed: 'Could not draw',
    previewTooltip: 'Test draw with current content (conditions ignored)',
    weightFormat: 'To set weight use "weight,content" (e.g. 3,Great luck). Default weight is 1.',
    // Note: in vue-i18n " | " separates plural forms, so write {'|'}
    conditionFormat: `To add a condition, append " {'|'} condition" to the end of the line (e.g. 3,Wishes {'|'} index == 1). The condition is an evaluation block expression; only values whose condition matches are drawn. Use "and" / "or" in expressions.`,
    conditionHint: `To add a condition, append " {'|'} condition" to the line (e.g. Wishes {'|'} index == 1). Press ? at the top right for details.`,
    conditionRule:
      'A value with a condition is drawn only when the evaluation block variables match it. If any conditional value matches, values without a condition are not drawn; they are used only when nothing matches (if there are none, the placeholder is left as is).',
    conditionTooltip: 'Condition for entering the draw',
    conditionLabel: 'Condition',
    addCondition: 'Add condition',
    conditionPlaceholder: 'e.g. index == 1',
    conditionSyntaxError:
      'The expression has an error. Use == for comparison and and / or for logic (=== and && are not supported).',
    textareaPlaceholder: '3,Great luck\n1,Small luck\nBad luck',
  },
} as const
