# console i18n 実装依頼書 一覧

2026-12-05 作成。対象は本体 `Pintocuru/OmikujiBotV3` の console と、Product `Pintocuru/OmikujiBotV3-Product` の OshikuraChain のみ。

目的は、console の文言を `src/i18n/editor` と同じ形に統一すること。分野ごとのフォルダに文言ファイルを置き、各ファイルが `{ ja: {...}, en: {...} }` の形で日英を持ち、分野の `index.ts` が再エクスポートし、ルートの `index.ts` が `messageModules` にまとめる。コンポーネントは `useI18n()` の `t()` で意味ベースのキーを引く。画面ローカルの MessageMap、Proxy による言語切り替え、日本語直書きは対象範囲からなくす。言語別フォルダ（`ja/`、`en/`）は作らない。

| 順 | 依頼書 | 対象 | 依存 |
|---|---|---|---|
| 1 | console-i18n-foundation-request.md | 本体：基盤、シェル、EventPads | なし |
| 2 | console-i18n-users-console-request.md | 本体：UsersConsole | 1 の後 |
| 3 | console-i18n-score-records-request.md | 本体：ScoreRecords、共通部品 | 2 の後 |
| 4 | console-i18n-game-log-request.md | 本体：GameLog、残りの直書き | 3 の後 |
| 5 | console-i18n-oshikura-chain-request.md | Product：OshikuraChain のみ | 本体 1〜4 が main に入り、Product 側の本体参照が追随した後 |

共通事項:

- 本体の作業ブランチは一式で1本 `console-i18n`。Product も作業ブランチは `console-i18n` とする。どちらもベースは各リポジトリの main、PR は作らず、作業ブランチへプッシュまでとし、マージは依頼者（ユーザー）が行う。
- 同じブランチに積むため、分割同士を並行して進めない。前の分割のプッシュを確認してから次を始める。
- 経過は各リポジトリ直下の `AGENTS.md` に記録する（各依頼書の「経過の記録」節のとおり）。
- Product は OshikuraChain のみ対象。Bingo、Amidakuji、WordAlchemy、RollPlay など他の Product 画面は今回変更しない。
- API エラーメッセージの英訳は対象外。`src/manager/services` の日本語エラー文言は変更しない。
- 数値・日時の整形方式の変更は対象外。既存の formatter は維持する。
- 開発専用文言は対象外。UsersConsole の開発用 MessageMap と GameLog の開発用テスト記録追加は日本語のままでよい。
- 未実行のテスト・ビルドを実行済みと報告しない。
