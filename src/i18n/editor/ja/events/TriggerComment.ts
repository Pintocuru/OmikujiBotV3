// src/i18n/editor/ja/events/TriggerComment.ts
export const triggerCommentMessages = {
  triggerComment: {
    label: '適用するチャットワード',
    description: '正規表現に対応。複数指定は改行で区切る',
    placeholder: `例:\n^こんにちは|おはよう$\nテスト.*\n^ありがとう`,
    info: 'コメント内容を正規表現で判定します。\nNFKC 正規化・大小無視・連続空白の圧縮あり。先頭 ^ で前方一致。',
  },
} as const
