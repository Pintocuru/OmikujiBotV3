# 開発ドキュメントの使い分け

## 配置

- `development/conventions/`: 長く有効な設計上の制約・共通方針。
- `development/architecture/`: 現在の構造や処理の説明。
- `development/work/`: 一時的な作業計画・引き継ぎ。完了後は不要なら削除する。

規約は必要最小限にする。細かな作業手順、チェックリスト、作業履歴を恒久規約に含めない。

## 規約の読み方

- 「必須」と明記したものは、互換性・安全性・プロジェクト全体の整合性に関わる制約に限る。
- それ以外は原則・推奨であり、状況に応じて変更してよい。
- 規約への適合自体を目的にした変更は行わない。
- 既存実装と規約が異なる場合、直ちに違反とせず、意図・影響・変更の必要性を確認する。
- より適切な方法があれば、理由を説明したうえで規約にない方法を採用してよい。
- 作業依頼に関係する文書だけを読む。無関係な規約や work 文書を一律に読み込まない。

## 優先順位と確認

- 依頼で明示された指示は推奨より優先する。「必須」に反する場合は、実行前に確認する。
- 文書と実装が食い違う場合は、実装を確認して食い違いを報告する。
- 変更内容に応じて `npm run tsc`、`npm run test`、`npm run depcruise` を実行し、未実施の確認は報告する。

## 文書一覧

- [naming.md](./naming.md): 命名とドメイン用語
- [japanese-ui-writing.md](./japanese-ui-writing.md): 日本語 UI 文言
- [editor-i18n.md](./editor-i18n.md): エディター表示の多言語化（`isDev` 限定は対象外）
- [editor-ui-style.md](./editor-ui-style.md): UI 表現の基本方針
- [ui-component-registry.md](./ui-component-registry.md): UI 内コンポーネント登録の設計
- [root-readme.md](./root-readme.md): README・構成ドキュメント
- [obs-server-access.md](./obs-server-access.md): OBS 側のサーバー通信(必須の制約を含む)
- [character-spec-rules.md](./character-spec-rules.md): キャラクター設定資料の作成

## Product との責務分担

このリポジトリの規約は、本体が提供する共通基盤の制約を扱う。Product 固有の開発方針・実装例外は Product リポジトリの `development/conventions/` で管理する。共通規約を Product 側へ複製せず、Product 固有の記述を本体側へ追加しない。

## src/ への配置

開発規約や作業指示書は `src/` に置かない。プラグイン固有の利用者向け説明は、そのプラグインのディレクトリに置いてよい。
