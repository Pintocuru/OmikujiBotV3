// src/i18n/editor/ja/helpers/clipboardMessages.ts
// useJsonClipboard が出す通知。呼び出し側で上書きしない限り、これを使う

export const clipboardMessages = {
  clipboard: {
    copySuccess: 'JSONをクリップボードにコピー',
    copyError: 'コピーに失敗しました: {error}',
    pasteReadError: 'クリップボードを読み取れませんでした',
    pasteInvalidJson: 'クリップボードの内容がJSON形式ではありません',
    pasteInvalidFormat: 'JSONの形式が一致しません',
  },
} as const
