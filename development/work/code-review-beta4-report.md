# コードレビュー進捗・初回調査結果

## 対象

- リポジトリ: `Pintocuru/OmikujiBotV3`
- ブランチ: `main`
- 確認時点: 2026-11-29
- 基準バージョン: `3.0.0-beta4`

## 1. 現状把握

### 主要な構成

| パス | 現在確認できた役割・内容 |
|---|---|
| `src/common` | 共通機能、EntryCore、ダイアログ、通知、データ移行、プリセット関連など |
| `src/console` | 配信コンソール |
| `src/editor` | エディター |
| `src/engine` | おみくじ結果生成、変数・プレースホルダー、ゲームスクリプト実行など |
| `src/games` | ゲーム機能 |
| `src/generator` | ジェネレーター画面 |
| `src/i18n` | 共通・Editor・Console・Manager・UI・Game の翻訳 |
| `src/layout` | レイアウト機能 |
| `src/manager` | Manager 画面、コンポーネント、サービス、ストア |
| `src/maps` | 各種マップ定義 |
| `src/plugin` | わんコメ用プラグイン入口 |
| `src/register` | UI、レイアウト、ゲームスクリプト、Console View などの登録 |
| `src/sdk` | OneSDK との接続、投稿、制御、購読関連 |
| `src/types` | OmikujiData、Engine、Generator、UI、Console などの型 |
| `src/ui` | Bot、Comment、Common、Game の UI |
| `server` | 開発サーバー、API、プリセット、アダプター |
| `packages` | 配布パッケージのビルド定義 |
| `tools` | Vite 設定、ビルド、型、ファイル名、依存関係確認など |
| `products` | `OmikujiBotV3-Product` の Git サブモジュール |

### 分離構成の確認

- `.gitmodules` で `products` が `Pintocuru/OmikujiBotV3-Product` を参照していることを確認。
- `src/main.ts` は開発時に Product 側の `registerAllPrivate` を呼び、本番時は本家の `registerAll` を呼ぶ構成。
- `package.json` の `build:private` は Product 側のパッケージビルドを参照。
- `AGENTS.md` は見出しのみで、追加の作業ルールは記載されていない。

## 2. 直近の変更履歴から分かったこと

2026-11-29 の履歴では、次の整理・変更が行われている。

- Editor の DataPacks 機能を複数コミットに分けて削除。
- `fullBuild` フラグと関連する `fullBuild.ts` を削除。
- OmikujiBot / GouseiSuika / HondaJanken / StrawberryChocolate のパッケージ定義を追加・整理。
- パッケージの配置を `packages/OmikujiBot` などの直下構成へ移動。
- その後、JSON マージ機能と Editor UI を追加。
- 認証フローの null pointer 対応を追加。

特にパッケージ配置変更後の参照更新に、確認すべき不整合が見つかった。

## 3. 指摘事項

### CR-001: パッケージビルドの import 先が現行ディレクトリ構成と一致しない

<badge color="danger">High</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `packages/index.ts`
- `packages/build.ts`

**確認した内容**

`packages/index.ts` は、次の旧パスからビルド定義を import している。

- `./common/OmikujiBot/build`
- `./common/StrawberryChocolate/build`
- `./2026-Q4/GouseiSuika/build`

しかし、現在の GitHub 上の配置は次のとおり。

- `packages/OmikujiBot/build.ts`
- `packages/StrawberryChocolate/build.ts`
- `packages/GouseiSuika/build.ts`

旧パスの `packages/common` と `packages/2026-Q4` は GitHub Contents API で 404 となり、現行配置には存在しないことを確認した。

さらに、`packages/build.ts` は `packages/index.ts` を import している。コメントアウトされている StrawberryChocolate と GouseiSuika も静的 import 自体は残っているため、配列から除外されていても解決対象になる。

**影響**

`npm run build` の実行時に `packages/index.ts` のモジュール解決が失敗する可能性が高い。静的 import の参照先が存在しないため、ビルド開始前に失敗する構成になっている。

**根拠**

- `package.json` の `build` は `tsx packages/build.ts`。
- `packages/build.ts` は `./index` を import。
- `packages/index.ts` の import 先が現行ディレクトリと不一致。
- 2026-11-29 のコミット `be3d8740` でパッケージ定義の配置が直下構成に変更されている一方、`packages/index.ts` はその後の現行状態でも旧パスを参照している。

**対応案**

`packages/index.ts` の import パスを現行配置に合わせる。

**未実施事項**

このレビューではコード修正および `npm run build` の実行は行っていない。GitHub 上のファイル配置と import 経路に基づく静的確認である。


### CR-002: パッケージ配置変更後、category の自動判定結果が変わる

<badge color="warning">Medium</badge> <badge color="success">コード上の事実を確認</badge>

**対象ファイル**

- `tools/viteBuild/definePackage.ts`
- `tools/viteBuild/core/ConfigResolver.ts`
- `packages/*/build.ts`

**確認した内容**

`definePackage()` は `build.ts` の配置から `key` と `category` を取得している。

```ts
return {
  key: path.basename(dir),
  category: path.basename(path.dirname(dir)),
  // ...
}
```

この処理は従来の `packages/<category>/<key>/build.ts` という階層を前提にしている。一方、現在の本家リポジトリのパッケージ定義は `packages/OmikujiBot/build.ts` など、`packages/<key>/build.ts` の直下配置になっている。

そのため、現在の配置で得られる値は次のようになる。

| 項目 | 現在の値 |
|---|---|
| `key` | 製品フォルダ名（例: `OmikujiBot`） |
| `category` | `packages` |

**影響する処理**

`ConfigResolver.ts` は `category` と `project.series ?? key` から `docsBase` を作り、バナーURLとREADME URLに使用している。

現在の配置では、各製品の `series` が未指定の場合、URLの基点は `.../packages/<key>/` になる。従来の `common` や `2026-Q4` といったカテゴリ名を引き継ぐ処理は確認できなかった。

**評価**

ディレクトリ配置変更後も `definePackage()` の階層前提が残っていることは確認できた。生成されるREADME・バナーURLが意図した配置先と一致するかは、Docs側の現在の配置・運用方針との照合が必要なため、URLが実際に壊れているとはまだ断定しない。

**対応検討**

- category をフォルダ階層から取得する方式を維持するなら、旧カテゴリ階層を戻す。
- 直下配置を維持するなら、category / series を明示的に指定できる形にするなど、定義方法を見直す。

現時点では修正していない。


### CR-003: UI アーキテクチャ資料が現在の本家リポジトリ構成と一致しない

<badge color="secondary">Low</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `development/architecture/UI.md`
- `src/ui/`

**確認した内容**

現在の本家 `src/ui/` 直下にあるのは、`bot`、`comment`、`common`、`game` である。一方、UI アーキテクチャ資料には `counter`、`user` の各フォルダと、LifeHourglass / UserComment など、現在の本家ソースツリーでは確認できない UI が記載されている。

LifeHourglass などが Product 側へ移されたことを踏まえると、資料が本家だけを説明するものなのか、Product を含む構成を説明するものなのかが曖昧になっている。

**影響**

新しくコードを読む人が、存在しない本家側のパスや UI を探す可能性がある。実行時の不具合ではない。

**対応検討**

資料の対象を本家リポジトリに限定するか、Product 側の機能を含む説明であることを明記する。

現時点では修正していない。

## 追加の観察（指摘扱いにはしない）

- `src/ui/comment/index.ts` は「さくせいちゅう」とだけ書かれた空に近いファイルで、本家リポジトリ内からの参照は確認できなかった。将来用の置き場であれば維持でよいが、現時点の機能コードではない。
- UI コンポーネントの型定義と登録内容は、CommentBubble / GameRanking / KujibikiPanel の各セットで一致していた。
- `GameScriptKey` と `UiKind` は未知キーを許容する拡張可能な型で、Product 側からの追加を考慮した構成と読み取れる。現時点では不整合と判断しない。


### CR-004: AI リクエストのプロンプト本文を console に出力している

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `server/core/services/aiService.ts`
- `tools/viteConfig/vite.botPlugin.build.ts`

**確認した内容**

`aiService.ts` のファイル冒頭には「キーとプロンプトは、ログに出さない」と記載されている。しかし `AiRelay.send()` 内で、リクエストの `body` 全体を `console.dir({ url, body })` で出力している。

`body.messages[0].content` には利用者から渡されたプロンプトが入るため、プロンプト本文がログに出る。

さらに、わんコメプラグインのビルド設定は Terser の `drop_console: false` であり、製品ビルドでも console 出力を残す設定になっている。

**影響**

AI に渡した文章が、開発時だけでなくプラグイン実行時のログにも出力される。ファイル冒頭に書かれた情報取扱い方針と矛盾する。

**対応案**

リクエスト本文そのものは出力せず、必要なら provider・HTTP status・レスポンス形状など、本文を含まない診断情報だけを残す。

現時点では修正していない。

### CR-005: Bingo Pattern API のアクション定義が実装・利用箇所と切り離されている

<badge color="secondary">Low</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `server/api/actions.ts`
- `server/core/router.ts`
- `server/core/handlers/`
- `development/architecture/Manager.md`
- `development/architecture/Server.md`

**確認した内容**

`API_ACTION` には次のアクションが定義されている。

- `list-bingo-patterns`
- `load-bingo-pattern`
- `save-bingo-pattern`
- `delete-bingo-pattern`

しかし、現行の `router.ts` にこれらのルートはなく、対応する `bingoPatternHandler` も `server/core/handlers/` に存在しない。また、本家リポジトリ内でこれらのアクションを利用するコードも検索で確認できなかった。

一方、アーキテクチャ資料には `bingoPatternHandler` と `bingoApi.ts` の記載が残っている。

**影響**

現状の実行経路には影響しないが、未実装のアクションが有効なAPI定義として残り、資料も現行実装と一致していない。将来これらの定義を使うと、ルーターで未知アクションとして扱われる。

**対応検討**

機能を再導入する予定がなければ、アクション定義と資料の記述を整理する。将来実装予定なら、その旨を明記する。

**対応済み(2026-11-29)**

Bingo関連のAPI(同期・保存パターン)は Product 側に移し、`registerApiRoutes()` で登録する形にした。アクション定義(`BINGO_ACTION`)・ハンドラー・型・クライアント(`bingoApi.ts`)もProduct側にあり、Engineには残っていない。本番プラグインでも登録される(`products/` がなくてもEngine単体でビルド可能)。資料は `Server.md` ほかを更新した。

現時点では修正していない。

## 追加の観察（指摘扱いにはしない）

- `axios` は `src/sdk`、`src/manager`、`server` から直接 import されているが、`package.json` の直接依存には含まれていない。現在は `@onecomme.com/onesdk` の依存として lockfile に存在する。直接利用している依存として明示するのが安全だが、現状のビルドが失敗するという確認ではない。
- APIレスポンス形式は、Plugin Adapter と Express Adapter の両方が `{ code, response: JSON文字列 }` を返し、Manager 側の `normalizeApiResponse` と整合している。
- OBS側のユーザー得点書き込み禁止は、依存関係チェック `ui-no-user-stats-api` とコード上のコメントの両方で扱われている。GameRanking のログ保存は `gameStateApi` 経由で、得点更新APIとは分離されている。


### CR-006: JSON マージ元のパスにディレクトリ外への参照を許している

<badge color="danger">High</badge> <badge color="success">コード上の経路を確認</badge>

**対象ファイル**

- `src/types/OmikujiData/common/JsonMergeType.ts`
- `tools/viteBuild/projectFactory/findJsonPath.ts`
- `tools/JsonMerge/fileLoader.ts`

**確認した内容**

`JsonMergeItemSchema` の `sourceFile` は単なる `z.string()` で、相対パスの `..` などを拒否していない。

ビルド時の `findJsonPath()` は、まず次の形でパスを結合し、存在すればそのまま採用する。

```ts
const directPath = path.join(presetsRoot, templateName)
if (fs.existsSync(directPath)) {
  return path.relative(presetsRoot, directPath).replace(/\\/g, '/')
}
```

このため、`sourceFile` に `../` を含めてプリセット置き場の外に出るパスを指定し、対象ファイルが存在すれば、置き場外のファイルが読み込み対象になり得る。`loadSourceFile()` は返された相対パスを `path.resolve(jsonPathRoot, sourceFile)` で解決して読み込むため、読み込み先がプリセット置き場内に限定されていない。

一方、エディター側の `resolveSource()` は取得済みファイル一覧から名前を解決するため、通常の選択 UI では置き場外のパスを選べない。ビルド側とエディター側で許可範囲が一致していない。

**影響**

第三者から入手した JSON をビルドする場合などに、細工された `jsonMerge.sourceFile` によって、プリセット置き場外の JSON ファイルを読み込ませる余地がある。特に本家パッケージの `jsonSearchRoots` は本家プリセットだけを対象にしているが、この経路なら `../products/server/presets/` 側の JSON も参照でき、意図せず Product 側のデータを本家の配布物へ含める危険がある。これは本家 / Product の置き場分離も迂回する。

実際にどのファイルを読み込めるかは、実行ユーザーの権限とファイル内容に依存する。

**対応案**

- `sourceFile` をプリセット置き場内の相対パスに限定する。
- 解決後の絶対パスが許可された root 配下にあることを、`path.relative` 等で検証する。
- ビルド側とエディター側で同じパス解決ルールを共有する。

現時点では修正していない。

### CR-007: JSON マージの再帰処理に循環参照の検出がない

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `src/common/JsonMerge/pipeline.ts`
- `src/editor/apps/JsonMerge/useJsonMergeSources.ts`
- `tools/JsonMerge/fileLoader.ts`

**確認した内容**

`processMerge()` は、マージ元データにも `jsonMerge` がある場合、同じ `processMerge()` を再帰呼び出しする。しかし、現在の処理経路に読み込み済みファイルの追跡や循環検出はない。

エディター側の `useJsonMergeSources` は、現在編集中のメインファイルを直接選ぶことは防ぐが、A → B → C → B のような複数ファイルを経由する循環は検出しない。ビルド側の `createFsSourceLoader` にも循環検出はない。

**影響**

マージ元同士が相互参照する設定では、再帰処理が終了せず、プレビューやパッケージビルドが完了しない可能性がある。

**対応案**

再帰呼び出しに現在の読み込み経路（または訪問済みファイル集合）を渡し、同じファイルが経路上に再登場した時点で、循環経路を示すエラーにする。単純なグローバル visited では、同じソースを別の枝から再利用する正当なケースまで拒否するため、再帰経路単位の検出が適切。

現時点では修正していない。


### CR-008: 未知のレイアウトを、全 UI 設定が未使用として扱ってしまう

<badge color="danger">High</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `src/common/UnusedUiSettings.ts`
- `src/ui/uiLayoutMap.ts`
- `tools/JsonMerge/JsonMergeProcessor.ts`

**確認した内容**

`findUnusedUiKinds()` には「未知のレイアウトでは何も消さない」というコメントがあるが、実装は次のとおり。

```ts
const used = uiLayoutMap[ui.layout] ?? []
if (!used) return []
```

未知のレイアウトでは `used` が空配列になる。JavaScript では空配列は truthy のため、`if (!used)` には入らず、その後の判定で設定済み UI がすべて未使用扱いになる。

`UiLayoutSchema` は `z.string()` であり、未知のレイアウトキーを許容している。また、`registerUiLayoutMap()` で拡張する設計にもなっている。

**影響**

この関数は Editor の `UnusedUiSettingsEditor.vue` と、ビルド時の `pruneUnusedUiSettings()` の両方から使われる。

そのため、現在のビルドに登録されていないレイアウトを含むデータでは、Editor 上で全 UI 設定が削除候補として表示され、ビルド時には UI 設定が自動的に削除される可能性がある。

**対応案**

空配列を既定値にせず、レイアウトキーの存在を先に判定する。マップに存在しない場合は、コメントどおり空配列を返して何も削除しない。

現時点では修正していない。


### CR-009: AI のエラー診断ログで API キーをマスクできない場合がある

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `server/core/services/aiService.ts`

**確認した内容**

API エラー時のログでは、`errorDetails(response.data)` と `safeErrorBody(response.data)` の両方を出力している。

- `errorDetails()` は provider のエラーメッセージを最大 1000 文字、そのまま返す。API キーを含むエラーメッセージが返った場合、ここからキーがログに出る可能性がある。
- `safeErrorBody()` は Bearer 形式の文字列をマスクする意図だが、正規表現が `\s` ではなく `\\s` になっており、通常の空白を含む `Bearer <token>` に一致しないことを確認した。

**影響**

認証エラーなどで provider の応答本文にキーが含まれた場合、診断ログから API キーが漏れる可能性がある。ファイル冒頭および `server/core/constants.ts` には、API キーをログに出さない方針が明記されている。

**対応案**

- `errorDetails()` の message も、必ずマスク処理を通してからログに出す。
- Bearer / API key のマスキングを専用関数に集約し、テストで実際の文字列を使って確認する。
- 必要なら、エラー message 自体をログに出さず code / status のみに限定する。

現時点では修正していない。


### CR-010: 変数式のコメント除去が文字列リテラル内にも適用される

<badge color="warning">Medium</badge> <badge color="success">コード上の挙動を確認</badge>

**対象ファイル**

- `src/engine/VariablePlaceholder/VariableProcessor.ts`
- `src/engine/VariablePlaceholder/ExpressionEngine.ts`

**確認した内容**

`VariablePlaceholderProcessor.preprocess()` は、式を評価する前に次の正規表現でコメントを削除する。

```ts
.replace(/\/\*[\s\S]*?\*\//g, '')
.replace(/\/\/.*$/gm, '')
```

この処理は引用符の状態を考慮しないため、文字列リテラル内の `//` や `/* ... */` もコメントとして削除する。

一方、`ExpressionEngine` は文字列代入をサポートしており、テストでも `b = 'x'` の評価を確認している。

**影響**

例えば `url = 'https://example.com'` のような式は、コメント除去時に `//example.com'` 以降が削除され、文字列が壊れて評価エラーになる。文字列中に `/*` が含まれる場合も同様。

**対応案**

コメント除去を引用符の状態を追跡する処理に変更し、文字列リテラル内の文字は保持する。文字列のエスケープにも対応する必要がある。

現時点では修正していない。


### CR-011: コメント枠の作成失敗後も、その枠 ID で投稿を続ける

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `src/engine/PostOmikuji/PostOmikujiService.ts`
- `src/sdk/service/ServiceAPI.ts`

**確認した内容**

`PostOmikujiService.resolveFrameId()` は、指定された `frameId` が既存サービスにない場合、`createService()` を呼び出してから、そのまま `frameId` を返す。

しかし `ServiceAPI.createService()` は、入力検証や API 呼び出しに失敗した場合、例外ではなく `null` を返す。呼び出し側の `PostOmikujiService.createService()` は戻り値を確認せず、失敗しても `resolveFrameId()` に失敗を伝えない。

**影響**

枠の作成に失敗した場合でも、存在しない可能性のある `frameId` を使ってコメント投稿を試みる。結果として投稿失敗の追加通知が発生し、ユーザーが設定したコメント表示が機能しない可能性がある。

**対応案**

サービス作成結果を呼び出し元へ返し、作成失敗時は `null` を返すなど、投稿へ進まない経路を明示する。音声投稿へフォールバックするかどうかは、現在の仕様に合わせて判断する。

現時点では修正していない。


### CR-012: コメントイベント間で共有変数の評価が並行し、ステップ順序が崩れる可能性

<badge color="warning">Medium</badge> <badge color="success">コード上の経路を確認</badge>

**対象ファイル**

- `src/generator/scripts/EventProcess/CommentProcessor.ts`
- `src/engine/OmikujiResult/OmikujiResultProcessor.ts`
- `src/generator/stores/createAppServices.ts`
- `src/engine/types/VariablePlaceholder.ts`

**確認した内容**

`EventCommentProcessor.respondToComments()` は受信した複数コメントを `Promise.all()` で並行処理する。

一方、すべての `OmikujiProcessor` は `createAppServices()` が生成した同一の `PlaceholderVariable` を参照する。これはセッション単位の共有状態として実装されている。

各コメントの `processTimeline()` はステップごとに `await this.process(step)` を行うため、変数ステップの同期的な評価後にも処理が一度 yield する。この間に別コメントの変数ステップが実行され得る。

**影響**

例えば、コメントAとBが同時に `count = count + 1` と、その直後の `[[count]]` を含むシナリオを実行すると、Aの変数更新後にBが更新し、AのメッセージがBの更新後の値を読む可能性がある。

セッション共有変数を使う仕様自体は維持できるが、コメント単位のステップ順序は保証されない。

**対応検討**

- コメントイベントの処理を受信順に直列化する。
- 直列化が性能上難しい場合は、変数ブロックの評価と、その値を使うステップの準備を一つの同期区間として扱うなど、共有状態へのアクセス方法を設計する。

どの挙動が望ましいかは、変数を複数コメント間で共有する現在の仕様を前提に判断する。現時点では修正していない。


## 追加の観察（不要コード・テスト運用）

- `vitest` と複数の `*.test.ts` は存在するが、`package.json` に test script がなく、`CheckRunner` も `vue-tsc` と Dependency Cruiser の実行に限られる。本家リポジトリには `.github/workflows` も確認できなかったため、現状の標準ビルド経路ではユニットテストが自動実行されない。
- `src/common/migrations/v3/stepsArrayToRecord.ts` のコメントには「まだ接続していない」とあるが、現行の `migrations/index.ts` から呼び出されている。実装状態とコメントが不一致。
- `src/ui/comment/index.ts` は空に近い作成中ファイルで、本家内からの参照がない。
- `createAppOneSDK`、`getUiComponent`、`uiLayouts` など、本家内では参照を確認できない公開関数・定数がある。ただし Product 側からの利用可能性があるため、今回の対象外リポジトリを確認せずに削除対象とはしない。


### CR-013: キャラクターキー変更時に CommentBubble の常時表示キャラクターを更新しない

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `src/editor/helpers/KeyEditor/keyUpdateReferences.ts`
- `src/types/ui/bot/CommentBubbleSchema.ts`
- `src/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue`

**確認した内容**

キャラクターキーの変更戦略 `updateCharacterReferences()` は、シナリオ内の `message` / `gameScript` ステップの `characterKey` だけを更新する。

一方、CommentBubble の設定には `ui.settings.commentBubble.persistentCharacter` があり、常時表示キャラクターのキーを保持している。CommentBubble Editor から選択・保存でき、表示側もこのキーを参照する。

しかし、キャラクターキー変更時にこの設定は更新されない。また、KeyEditor の `getCharacterUsage()` もシナリオ内の参照だけを調べているため、常時表示キャラクターとして使われていることを表示しない。

**影響**

常時表示キャラクターのキーを変更すると、CommentBubble の設定には旧キーが残る。表示側で該当キャラクターを解決できなくなり、常時表示が消える可能性がある。

**対応案**

キャラクターキー変更時に `ui.settings.commentBubble.persistentCharacter` も更新する。KeyEditor の使用箇所表示にも、この参照を含める。

現時点では修正していない。

### CR-014: プレースホルダーキー変更時に一部の式・クエリ内の参照を更新しない

<badge color="warning">Medium</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `src/editor/helpers/KeyEditor/keyUpdateReferences.ts`
- `src/editor/helpers/referenceGraph/useReferenceGraph.ts`
- `src/types/OmikujiData/assets/ScenarioStepSchema.ts`
- `src/types/OmikujiData/assets/OmikujiItemSchema.ts`
- `src/types/OmikujiData/events/EventSchema.ts`

**確認した内容**

`updatePlaceholderReferences()` が置換するのは、プレースホルダー自身の `values` と、シナリオの `message` / `variable` ステップの `message` だけ。

しかし、参照グラフ側のコメントでは、プレースホルダーが使われる場所として、少なくとも次を挙げている。

- おみくじ制御アイテムの `variable`
- `gameScript` ステップの `queryString`
- イベントの条件式（タイマーの `expression` など）

これらは `updatePlaceholderReferences()` の置換対象に含まれていない。

**影響**

プレースホルダーキーを変更すると、一部の式・クエリには旧キーが残り、評価時に新しいキーの値を参照できなくなる。KeyEditor 上ではキー変更が成功したように見えるため、後から原因を特定しにくい。

**対応案**

プレースホルダー参照の更新対象を、参照グラフが認識している実際の利用箇所と一致させる。文字列全体の置換ではなく、式・クエリの構文上安全な方法で置換する必要がある。

現時点では修正していない。

### CR-015: Generator の初期化完了前に新着コメントのイベント処理を開始する

<badge color="warning">Medium</badge> <badge color="success">コード上の経路を確認</badge>

**対象ファイル**

- `src/generator/composables/useAppInitializer.ts`
- `src/sdk/subscribe/OmikenComment/GetOmikenComments.ts`
- `src/generator/scripts/EventProcess/CommentProcessor.ts`

**確認した内容**

`useAppInitializer.initialize()` は、先に `GetOmikenComments()` を開始し、そのコールバック内で初回履歴以外のコメントを受け取ると、すぐに `commentProcessor.respondToComments()` を呼び出す。

一方、サーバーから Generator 設定を読み込む `syncWithServer()` は、`GetOmikenComments()` が接続成功を返した後に実行される。コメントコールバック側には `appStore.status === 'ready'` などの初期化完了チェックや、処理を保留するキューがない。

そのため、OneSDK 接続後から `syncWithServer()` 完了までの間に新着コメントが届くと、サーバー設定が反映される前のデータでイベント処理される。

**影響**

サーバー側の設定を使う環境で、初期化中に届いたコメントは、旧データまたは初期データで判定される可能性がある。該当コメントのイベントが発火しない、または意図しない設定で実行される可能性がある。

**対応案**

初期化完了までは新着コメントを保留し、サーバー設定の読み込みと状態同期が完了してから順に処理する。初回履歴の除外・コメント応答期限の判定は維持する。

現時点では修正していない。

## 4. 確認範囲

以下の範囲を GitHub 上のソース・設定・ドキュメントから静的に確認した。

- リポジトリ構成、分離方式、直近の変更履歴、パッケージビルドの入口
- `src/register`、`src/types`、`src/engine` の接続
- `src/ui`、`src/games` の登録・構成
- `src/common`、`src/sdk`、`src/manager`、Server API の主要経路
- JSON マージ、AI 中継、ユーザー統計、ゲームログの実装
- Editor の Store / CRUD / データ入出力
- Editor のキー変更・参照更新
- Generator の初期化、イベント処理、共有状態、メッセージ表示
- Server のファイル操作、統計、ゲームログ、AI API
- 不使用候補、依存パッケージ、テスト実行経路

## 5. 指摘の集計と対応方針

| 優先度 | 件数 | 指摘 |
|---|---:|---|
| High | 3 | CR-001、CR-006、CR-008 |
| Medium | 10 | CR-002、CR-004、CR-007、CR-009〜CR-015 |
| Low | 2 | CR-003、CR-005 |
| **合計** | **15** | |

### High

- **CR-001**: パッケージビルドの import 先不整合。ユーザー側で修正予定。修正後のビルド確認は未実施。
- **CR-006**: JSON マージ元のパス検証不足。許可 root 外のファイルを読み込める経路があるため、正式版前の対応を推奨。
- **CR-008**: 未知のレイアウトで UI 設定を全削除候補として扱う。設定消失につながるため、正式版前の対応を推奨。

### Medium

- **CR-002**: パッケージ配置変更後の category / Docs URL の整合性。Docs 側の配置・運用方針との照合が必要。
- **CR-004、CR-009**: AI リクエスト本文・エラー応答のログ出力。プロンプトや API キーの情報露出を避ける観点で対応を推奨。
- **CR-007**: JSON マージの循環参照検出。
- **CR-010〜CR-015**: 式のコメント除去、サービス作成失敗時の投稿、コメント間の共有変数競合、キー変更時の参照更新漏れ、Generator 初期化中のコメント処理。再現条件と望ましい仕様を確認したうえで、個別に対応を判断する。

### Low

- **CR-003、CR-005**: アーキテクチャ資料と未使用 API 定義の整理。実行時の不具合ではないため、他の修正に合わせて扱う。

## 6. 制約・未実施事項

- このレビューではソースコードの修正を行っていない。
- ローカル環境での `npm run build`、型チェック、ユニットテストは実行していない。したがって、ビルド・実行時の再現確認を伴う指摘は静的解析に基づく評価である。
- Product リポジトリはレビュー対象外。Product 側から参照される可能性がある公開 API・関数については、不使用と断定していない。
- CR-001 はユーザー側で修正予定。CR-002 は Docs 側の配置方針との照合待ち。
- CR-001 はユーザー側で修正予定で、修正後の確認待ち。CR-006 / CR-008 は未修正。Medium / Low も未修正。
