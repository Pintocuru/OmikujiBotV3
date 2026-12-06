# AGENTS.md

## JsonMerge の非 i18n 化（分割1） — editor-i18n-language-split

- 状態: 完了
- 開始日: 2026-12-06
- やったこと:
  - `main` の最新状態（`145bce968e9d7f6899e4f5a2cde24b94bafb7dd3`）をベースに、作業ブランチ `editor-i18n-language-split` を作成した。
  - `src/editor/apps/JsonMerge/` 内の JsonMerge 専用キー参照を日本語直書きへ変更した。
  - `JsonMergeSourceFileSelector.vue` のスコープ表示も日本語辞書の値に合わせて直書きへ変更した。
  - `useI18n` / `t` の不要な import・取得を除去した。
  - `JsonMergeIconRemap.vue` は共有マップ `mapText.characterEmotion.*.label` の表示に必要なため `useI18n` / `t` を維持した。
  - `src/i18n/editor/apps/JsonMergeMessages.ts` を削除し、`src/i18n/editor/apps/index.ts` の export を除去した。
  - 画面内の件数表示など、プレースホルダーを使っていた文言は同じ情報・表記になるようテンプレートリテラルへ置き換えた。
- 決めたこと:
  - `categories.jsonMerge.label` / `description` は変更しない。
  - 共有マップ文言は i18n のまま残す。
- 残っていること:
  - `npm run tsc` と `npm run test` は未実行。依頼者側で実行する。
- 詰まっている点: なし

## 本体 editor i18n の日本語のみ化と言語別フォルダ移行（分割2） — editor-i18n-language-split

- 状態: 完了（patch 提出。GitHub への push は権限の都合で未実施）
- 開始日: 2026-12-06
- やったこと:
  - 変換前の日本語メッセージ（editor・manager・ui）をキー順正規化 JSON として保存した（一時ファイル、コミットしない）。
  - TypeScript AST による変換スクリプト（一時、コミットしない）で、文言ファイル47件を `ja/` へ移した。`en` は出力していない。
  - 手書きで整えたもの: `ja/OmikujiDataMaps.ts`、`ja/category/NavigationSidebarMessagesMap.ts`（`.ja` 参照を外した）、`manager/ja.ts`。
  - 共有のマージ処理 `src/i18n/mergeLocaleMessages.ts`（`mergeMessages` / `mergeMessageModules` / `LocaleMessages`）を追加し、`editorI18n.ts`（`addMessages` は `LocaleMessages[]` 受け取り）と各ルート index を新形式へ変更した。
  - `SettingsSchema.ts` の `locales` を `[{ value: 'ja', label: '日本語' }]` にし、`localeLabels` を削除。`EditorSettingsEditor.vue` を追随した。
  - テストを追随（`validateAgainstBuild.test.ts`、`ScenarioMapMessages.test.ts` を `ja/maps/` へ移動）し、`src/i18n/editorMessages.test.ts` と `SettingsSchema.test.ts` を追加した。
- 決めたこと:
  - 変換スクリプトはコミットしない。
  - `ja/` の index は `export *` だけにし、ルート index が `{ ja: {...} }` へ束ねる。
- 検証結果:
  - 変換前後の日本語メッセージの正規化 JSON はバイト一致（日本語キー・文言の変更なし）。
  - 英語だけに存在した末端キーは22件（例: `categorySections.colorSettings.label`、`commentVoice`、`commonStyle`、`commentBubble`、`appSettings`）。日本語側へは移していない。
  - `vitest run` は 54 ファイル・460 テスト成功。`vue-tsc` は Product サブモジュール未取得による3件（`@product/register/registerPrivate` ほか）のみ。
  - `npm run test:product` は Product 未取得のため未実行。
- 残っていること:
  - 依頼者側での patch 適用、`npm run tsc` / `npm run test:product` の実行。
- 詰まっている点: GitHub ツール経由の push（403 の見込み）。

## 本体 editor i18n 未使用キー候補の調査（分割3） — editor-i18n-language-split

- 状態: 完了（ローカル `main` 上で報告ファイルと `AGENTS.md` を更新。ブランチ作成・push は権限の都合で未実施）
- 開始日: 2026-12-06
- やったこと:
  - `src/i18n/editor/ja/**`, `src/i18n/manager/ja.ts`, `src/i18n/ui/ja/**` から日本語末端キー計 1,541 件を抽出し、本体 `src/` 配下（テストコード含む）で静的参照・動的参照（テンプレートリテラル、`i18n-prefix` 等）を調査した。
  - 調査結果を [editor-i18n-unused-keys.md](file:///c:/_root/_nodejs/OmikujiBotV3/development/work/editor-i18n-unused-keys.md) に出力した。
    - 未使用の可能性が高い: 110 件
    - 動的参照の可能性あり: 498 件
    - 判断保留: 0 件
  - コード変更およびキー削除は行っていない。
- 決めたこと:
  - 動的参照プレフィックス（テンプレートリテラル、`i18n-prefix` 等）に一致するキーは「動的参照の可能性あり」として分離し、一致しない 110 件を「未使用の可能性が高い」として報告した。
- 残っていること:
  - Product リポジトリがローカルに未取得のため、Product 側からの参照有無の確認。
  - `editor-i18n-language-split` ブランチへのコミット・プッシュ（依頼者側で実施）。
- 詰まっている点:
  - サンドボックス環境では `.git/refs/heads/` への書き込み権限がなく、`git checkout -b editor-i18n-language-split` が失敗した。

## 本体 editor i18n 未使用キー110件の削除（分割6） — editor-i18n-language-split

- 状態: 完了（実装・検証・プッシュ済み）
- 開始日: 2026-12-06
- やったこと:
  - 作業記録を追加した。
  - 現在の本体ブランチが `main` であることと、Product サブモジュールに既存変更があることを確認した。
  - 本体・Product のリモート追跡ブランチを更新して、分割4・5の反映先を確認した。
  - 分割3の報告 `development/work/editor-i18n-unused-keys.md` が本体 `main` に存在し、110件の候補一覧を含むことを確認した。
  - 依頼者の確認に基づき、Product は参照検索のみとし、本体だけを変更する方針で進める。
  - 本体の `main` を起点に `editor-i18n-language-split` ブランチを作成した（既存の変更は保持）。
  - 110件を本体・Product のコードおよびテストで完全一致検索し、動的なキー組み立ても候補名前空間ごとに確認した。本体では5件の動的参照を確認し、Product の現在のチェックアウトと分割4・5の各リモートブランチでは `uiSettings.common.emptyMessage` の2参照のみを確認した。
  - Product 参照の1件と、本体の `formatBuildMismatchMessage` が接頭辞変数から動的生成する5件を保持し、残り104件を本体の日本語文言から削除した。
  - TypeScript AST で基準時の110件がすべて存在し、削除後は保持対象6件のみが残ることを確認した。
  - `development/work/editor-i18n-unused-keys-deleted.md` に削除キー、保持キーと参照先、検証結果を記録した。
  - `npm run tsc` 成功、`npm run test` 成功（55ファイル・476テスト）、`npm run test:product` 成功（30ファイル・159テスト）。
  - 実装コミット `6c882b4c` を `origin/editor-i18n-language-split` へプッシュした。
- 決めたこと:
  - 既存の Product サブモジュール変更は保持し、Product 側のファイルは変更しない。
  - 「未使用の可能性が高い」110件だけを両リポジトリで再検索し、参照が確認できない本体の日本語キーのみ削除する。
  - 「動的参照の可能性あり」498件は削除しない。
- 残っていること:
  - なし。
- 詰まっている点:
  - なし。

## 本体 editor i18n 動的参照498件の確定調査と未使用キー削除（分割7） — editor-i18n-language-split

- 状態: 完了（実装・検証・プッシュ済み）
- 開始日: 2026-12-06
- やったこと:
  - 作業ブランチ `editor-i18n-language-split` が origin と同期し、分割6の実装・完了記録がプッシュ済みであることを確認した。
  - Product サブモジュールに既存変更があることを確認した。Product 側は調査のみとし、変更しない。
  - 分割3報告の候補498件を、分割6後の日本語文言ファイルに対してTypeScript ASTで照合し、全件が残っていることを確認した。
  - 本体・Productのソースとテストで候補キーの完全一致参照を検索した。完全一致の参照はなく、動的参照パターンと各入力値の範囲を調査中。
  - 動的パターンと実データ範囲を照合し、未到達と確定した67件を本体の日本語文言から削除した。残る431件は到達を確認し、判断保留は0件とした。
  - TypeScript ASTで分割3の498候補と変更後の辞書を照合し、欠落は未到達と判定した67件だけ、残存は431件であることを確認した。
  - `development/work/editor-i18n-dynamic-keys.md` に498件全件の分類・日本語文言・値域・参照根拠とProduct確認を記録した。プリセットの現行定義にない `presets.services.elapsed60.*` も未使用として特定し、削除対象に含めた。
  - コミット `b4ec2dbe` を `origin/editor-i18n-language-split` へプッシュした。
  - `npm run tsc` 成功。`npm run test` は初回に既存の `useTeamSettings.test.ts` でtimeoutしたが、単独実行で6件成功し、全体再実行では55ファイル・476件すべて成功。`npm run test:product` は30ファイル・159件すべて成功。
- 決めたこと:
  - 分割3報告の「動的参照の可能性あり」498件を起点に、分割6後の状態で到達範囲を再調査する。
  - 到達範囲を列挙でき、両リポジトリで到達しないと確定したキーだけを本体の日本語文言から削除する。
- 現在の記録:
  - 調査・削除・報告・必須検証・コミット・プッシュまで完了。
- 残っていること:
  - なし。
- 詰まっている点: なし。
- 詰まっている点:
  - なし。
