// src/console/log/GameLog/maps/GameLogDevMessageMap.ts
// 開発サーバー専用の文言 (日本語)。isDev のときだけ表示し、本番では出ないので、i18n 化では翻訳しない。
export const gameLogDevMessages = {
  mock: '🧪 テスト用の記録を追加',
  mockTitle: '開発用: テスト用のゲームの記録を追加します(本番では表示されません)',
  mockError: (message: string) => `テスト用の記録を追加できませんでした: ${message}`,
} as const
