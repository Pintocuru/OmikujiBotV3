// src/i18n/editor/ja/assets/PlaceholderMessages.ts
export const placeholderMessages = {
  placeholder: {
    inputFormat: '入力方法',
    lineFormat: '1行につき1つの項目を入力してください。',
    weightNote: '重みには1以上の整数を指定してください。',
    textInputLabel: 'テキスト入力',
    lineCount: '{count}行',
    hasErrorTitle: '入力エラーがあります',
    hasErrorBody: '{count}行にエラーがあります。修正してから保存',
    textMode: 'テキストモード',
    weightLabel: '重み',
    contentLabel: '内容',
    addValue: '+ 値を追加',
    emptyValues: '内容が空です',
    drawTest: '抽選テスト',
    drawResultTitle: '抽選結果',
    drawResultText: '内容:\n{content}\n重み: {weight}\n確率: {percent}%',
    drawFailed: '抽選できませんでした',
    previewTooltip: '現在の内容で抽選をテスト',
    weightFormat: '重みを指定する場合は「重み,内容」の形式で入力します（例：3,大吉）。省略すると重みは1になります。',
    textareaPlaceholder: '3,大吉\n1,小吉\n凶',
  },
} as const
