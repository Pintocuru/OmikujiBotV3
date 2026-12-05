# editor i18n 日本語のみ化・言語別フォルダ移行 実装依頼書 一覧

2026-12-06 作成。対象は本体 `Pintocuru/OmikujiBotV3` の editor・manager・ui と、Product `Pintocuru/OmikujiBotV3-Product` の editor maps・ui。

目的は、editor 系の文言を日本語のみにして `ja/` フォルダへ移し、既存の英語文言を削除すること。日本語の文章量を減らしたため既存の英語が現在の日本語と合っていない可能性があり、英語は後で現在の日本語を正として入れ直す。あわせて、Dev 限定の JsonMerge を非 i18n 化し、移行後に未使用キー候補を調査する。

前提として、console-i18n は本体・Product とも main に入っており、console の文言は `src/i18n/console/ja/` と `en/` に分かれている。この一式では console に触れない。

| 順 | 依頼書 | 担当 | 対象 | 依存 |
|---|---|---|---|---|
| 1 | editor-i18n-json-merge-request.md | ChatGPT | 本体：JsonMerge の非 i18n 化 | なし |
| 2 | editor-i18n-core-migration-request.md | Claude | 本体：editor・manager・ui の日本語のみ化と登録方式の移行 | 1 の後 |
| 3 | editor-i18n-core-unused-keys-request.md | Gemini（ローカル） | 本体：未使用キー候補の調査 | 2 の後 |
| 4 | editor-i18n-product-migration-request.md | ChatGPT | Product：editor maps・ui の日本語のみ化 | 本体 1〜3 が main に入り、Product 側の本体参照が追随した後 |
| 5 | editor-i18n-product-unused-keys-request.md | Gemini（ローカル） | Product：未使用キー候補の調査 | 4 の後 |

担当の考え方:

- 分割2は、変換スクリプト、登録方式、型、スナップショット検証が絡むため Claude。
- 分割1と4は、範囲が限られ、既存文言や分割2で決まった形に沿って機械的に進められるため ChatGPT。
- 分割3と5は、両リポジトリを横断して参照を追う調査のため、ローカルで検索できる Gemini。

共通事項:

- 本体の作業ブランチは一式で1本 `editor-i18n-language-split`。Product も作業ブランチは `editor-i18n-language-split` とする。どちらもベースは各リポジトリの main、PR は作らず、作業ブランチへプッシュまでとし、マージは依頼者（ユーザー）が行う。
- 同じブランチに積むため、分割同士を並行して進めない。前の分割のプッシュを確認してから次を始める。
- 経過は各リポジトリ直下の `AGENTS.md` に記録する（各依頼書の「経過の記録」節のとおり）。
- 日本語のキーと文言は変えない。英語文言は保存用ファイルへ退避せず削除する。削除した英語は Git 履歴にのみ残る。
- 未使用候補キーは削除しない。調査と報告までとし、削除は依頼者の確認後に別作業とする。
- console の i18n、console の英語文言、console の言語切替は変更しない。
- 韓国語・中文・タイ語の翻訳追加と、新しい対応ロケールの追加は対象外。editor 系の対応ロケールは `ja` のみにする。
- 未実行のテスト・ビルドを実行済みと報告しない。
