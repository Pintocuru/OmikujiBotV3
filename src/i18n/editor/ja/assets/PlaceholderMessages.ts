// src/i18n/editor/ja/assets/PlaceholderMessages.ts
export const placeholderMessages = {
  placeholder: {
    inputFormat: '入力方法',
    textInputLabel: 'テキスト入力',
    lineCount: '{count}行',
    dataCount: '{count}件',
    textModeHint: '1行につき1項目を入力します。',
    hasErrorTitle: '入力エラーがあります',
    hasErrorBody: '{count}行にエラーがあります。修正してから保存',
    textMode: 'テキストモード',
    weightLabel: '重み',
    weightTooltip: '重み(大きいほど選ばれやすい)',
    percentTooltip: '出現確率',
    errorLines: '対象: {lines}行目',
    contentLabel: '内容',
    emptyValues: '内容が空です',
    drawResultTitle: '抽選結果',
    drawResultText: '内容:\n{content}\n重み: {weight}\n確率: {percent}%',
    drawFailed: '抽選できませんでした',
    previewTooltip: '条件は無視して、現在の内容で抽選をテスト',
    weightFormat: '重みを指定する場合は「重み,内容」の形式で入力します（例：3,大吉）。省略すると重みは1になります。',
    // 注意: vue-i18n では「|」が複数形の区切りになるので、{'|'} と書く
    conditionFormat: `条件を付ける場合は、行末に「 {'|'} 条件式」を付けます（例：3,願事 {'|'} index == 1）。条件は評価ブロックの式で、条件に合う値だけが抽選の対象になります。式では「and」「or」を使います。`,
    conditionHint: `条件付きの値は、行末に「 {'|'} 条件式」を付けます（例：願事 {'|'} index == 1）。詳しくは右上の ? を押してください。`,
    conditionRule:
      '条件のある値は、評価ブロックの変数が条件に合うときだけ抽選されます。合う値があるときは条件なしの値は抽選されず、1つも合わないときだけ条件なしの値が使われます（条件なしの値も無ければ、プレースホルダーはそのまま残ります）。',
    conditionTooltip: '抽選に入る条件',
    conditionLabel: '条件',
    addCondition: '条件を付ける',
    conditionPlaceholder: '例：index == 1',
    conditionSyntaxError:
      '式に誤りがあります。比較は ==、「かつ」「または」は and / or を使います（=== や && は使えません）。',
    textareaPlaceholder: '3,大吉\n1,小吉\n凶',
  },
} as const
