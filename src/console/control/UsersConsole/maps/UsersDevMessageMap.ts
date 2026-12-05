// src/console/control/UsersConsole/maps/UsersDevMessageMap.ts
// 開発サーバー専用の文言 (日本語)。isDev のときだけ表示し、本番では出ないので、i18n 化では翻訳しない。
export const usersDevMessages = {
  mock: '🧪 テストユーザーを追加',
  mockTitle: '開発用: コメントしたユーザーとして、テスト用のユーザーを追加します(本番では表示されません)',
  mockError: (message: string) => `テスト用ユーザーを追加できませんでした: ${message}`,
} as const
