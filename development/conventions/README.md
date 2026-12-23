# 開発ドキュメントの使い分け

## 配置

- `docs/conventions/`: 長く有効な設計上の制約・共通方針。
- `docs/architecture/`: 現在の構造や処理の説明。
- `docs/work/`: 一時的な作業計画・引き継ぎ。完了後は不要なら削除する。

規約は必要最小限にする。細かな作業手順、チェックリスト、作業履歴を恒久規約に含めない。

## 規約の読み方

- 「必須」と明記したものは、互換性・安全性・プロジェクト全体の整合性に関わる制約に限る。
- それ以外は原則・推奨であり、状況に応じて変更してよい。
- 規約への適合自体を目的にした変更は行わない。
- 既存実装と規約が異なる場合、直ちに違反とせず、意図・影響・変更の必要性を確認する。
- より適切な方法があれば、理由を説明したうえで規約にない方法を採用してよい。
- 作業依頼に関係する文書だけを読む。無関係な規約や work 文書を一律に読み込まない。

## 文書一覧

- [naming.md](./naming.md): 命名とドメイン用語
- [japanese-ui-writing.md](./japanese-ui-writing.md): 日本語 UI 文言
- [editor-i18n.md](./editor-i18n.md): エディター表示の多言語化（`isDev` 限定は対象外）
- [editor-ui-style.md](./editor-ui-style.md): UI 表現の基本方針
- [ui-component-registry.md](./ui-component-registry.md): UI 内コンポーネント登録の設計
- [root-readme.md](./root-readme.md): README・構成ドキュメント
- [package-development.md](./package-development.md): Product パッケージの作成・開発方針
- [readme-template-rules.md](./readme-template-rules.md): Obsidian の README テンプレート・部品の編集ルール
- [obs-server-access.md](./obs-server-access.md): OBS 側（UI・ゲーム）のサーバーアクセス。ユーザー情報の書き込みは LiveConsole の手動操作と Generator のエンジン／スクリプト層から、リセットは LiveConsole の手動操作だけ

## src/ への配置

開発規約や作業指示書は `src/` に置かない。プラグイン固有の利用者向け説明は、そのプラグインのディレクトリに置いてよい。
