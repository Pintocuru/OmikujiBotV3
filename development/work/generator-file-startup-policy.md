# Generator の file:// 起動対応 方針書

状態: 方針確定 / 2026-12-02
対象: OmikujiBotV3 の generator（OBS ブラウザソースとして投入される本体）
範囲: 方針のみ（実装は `generator-file-startup-instructions.md` の指示書に従う）
対象外: editor / console（既にわんコメ未起動でも開ける設計になっている）

## 1. 目的

generator を file:// で開いても「起動はできる」状態にする。

- 起動（表示系）は axios（HTTP）に依存しない
- WebSocket で賄える機能（コメント受信・メタ・枠一覧の読み取り）は file:// でも動作させる
- axios でないと使えない機能は、アプリ全体を止めず、機能単位で「利用不可」を表示する
- 接続失敗が全画面エラーに直結しない

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-02 時点の調査）。

1. **配布物の入口は `assets/entry/index.html` ＋ `assets/entry/script.js`（OmikujiLoader）である。** Vue / onesdk.js / `omikujiData.js` / 本体バンドルはすべて classic script 読み込みであり、CORS の対象外。file:// でも読み込み自体は成立する。
2. **`src/generator/index.html` は現役ではない**（所有者確認済み）。そちらの `type="module"` 読み込みや `#file-warning` は配布物の挙動とは無関係。
3. **致命点は2箇所に絞られる。**
   - `src/sdk/connection/OneSDKHub.ts` の `connect()` が、冒頭の `PingOneSDK()`（axios の HTTP ping）を gate にしている。コメント受信の実体である WebSocket 接続を試す前に、file:// では CORS で落ちる HTTP で失敗する。
   - `src/generator/composables/useAppInitializer.ts` が、`GetOmikenComments` の失敗を `status = 'error'` の全画面表示に倒す。受信だけの失敗で表示系まで巻き添えになる。
4. **WebSocket は file:// でも通る。** わんコメ公式テンプレートが file:// で動作している（所有者確認済み）。OneSDK の `connect()` は `ws://localhost:11180/sub?p=<権限リスト>` へ接続する。
5. **meta / services は WebSocket で購読できる**（OneSDK 9.2.0-beta.2 の型と実装で確認済み）。
   - 配信アクションに `meta`（`{ type, service, data: ServiceMeta }`）と `services`（`Service[]`）がある。接続時の `connected` ペイロードには初期の services 一式が含まれる。
   - `subscribe()` にアクション名のホワイトリストはなく、受信処理は `connected / comments / deleted / clear` 以外を同名アクションの購読者へそのまま流す。
   - 権限は接続時に ws URL の `?p=` でサーバーへ渡す。`PERM.META = ['meta', 'meta.clear']`、`PERM.SERVICE = ['services']`。
   - 現行の OneSDKHub は `usePermission([COMMENT, REACTION])` で権限を組み立てており、DEFAULT なら含まれる meta が要求から落ちている。「送れない」のではなく「要求していない」状態。
   - サーバー側（わんコメ本体）の実装は SDK に含まれないため、最終確定は実機確認を要する（指示書フェーズ0）。
6. **editor / console には前例がある。** `assets/entry/editor.html` / `console.html` は `requireOneComme: false` ＋ `window.OneSDK` スタブで「わんコメ未起動でも開ける」。generator の `requireOneComme: true` が例外的な扱いになっている。
7. `syncWithServer()`（プラグインからのデータ読み込み）は、失敗しても静かに続行する作りになっており、劣化時の扱いの手本になる。

## 3. 方針

### 3.1 起動を3層に分ける

| 層 | 内容 | file:// での扱い |
| --- | --- | --- |
| L0 表示 | Vue と omikujiData が読めれば表示する | 必ず成立させる。axios にも ws にも依存しない |
| L1 受信（WebSocket） | コメント購読、meta 購読、枠一覧の読み取り（services 購読＋ connected の初期値） | 動作させる。失敗しても画面は止めず、状態表示＋裏で再接続 |
| L2 HTTP（axios） | 投稿、枠の作成・削除、プラグイン同期、UserStats ポーリング、読み上げ（postSystemMessage） | 機能単位で利用不可を表示する。アプリは止めない |

### 3.2 状態は単一 status でなく層ごとに持つ

- 現行の `status: 'initializing' | 'ready' | 'error'` 一本化をやめ、「データあり / 受信可否 / HTTP 可否」を独立した状態にする。
- 全画面の `ErrorInfo` は本当の致命的失敗（マウントできない等）だけに残す。`NoDataInfo` はデータなし専用のまま。

### 3.3 エラー表示は既存コンポーネントで成立させる

新規の表示部品は作らない。

- `ConnectionStatusIndicator`（常時マウント済み）: 受信・HTTP の劣化状態をここに出す
- `NoticeWidget` / `showNotice`: 投稿失敗など一回性の警告。連打防止は既存の throttle の仕組みを使う
- `DataMismatchNotice`: 「画面は出すが一部が合っていない」帯表示の前例。劣化の帯表示はこの型を使う
- `ErrorInfo` / `NoDataInfo`: 上記 3.2 の通り役割を限定する

### 3.4 Ping の扱い

- `PingOneSDK()` を接続の gate から外す。接続の成否は `OneSDK.connect()` 自体の結果を真実とする。
- Ping は「わんコメが起動しているか」の診断用途としては残してよいが、起動可否を決める場所には置かない。同様に `GetServiceMeta` 側の Ping gate も、ws 化に合わせて外す。

### 3.5 meta の受け取り方を作り替える

- 現行は `GetServiceMeta.ts` が 0.5 秒間隔で `fetchServices()`（GET /services、axios）をポーリングし、「取得失敗 ≠ 非配信」の区別と「連続 N 回非配信で配信終了」判定をポーリング前提で組んでいる。
- ws は push 型（変わったサービスの meta が1件ずつ届く）なので、サービスごとの最新 meta を保持する形に変える。`meta.clear` の処理と、配信終了判定の組み直しが要る。
- 枠一覧の読み取り（`Service.id` の取得など）も、services 購読と connected の初期値で賄う。枠の作成・削除など書き込みは HTTP のまま（L2）。

### 3.6 パッケージごとの影響はケースバイケースとする

一律に「file:// 不可」とはしない。前提として所有者が確認している見立て:

- 受信＋表示で完結するパッケージは、file:// で通常起動できるのが目標
- meta が完全取得できない場合、カウンターの一部は壊れるが全部ではない（meta の ws 化で多くは復活する見込み）
- BOT の読み上げはできないが、表示自体は可能
- 投稿が要る箇所も、表示と受信は生かし、投稿だけを利用不可にする

## 4. やらないこと

- editor / console の起動仕様の変更
- 新規のエラー表示コンポーネントの作成
- わんコメ側（サーバー）の変更、CORS を回避する裏技的な手段
- データ形式（omikujiData）の変更
- 本番ビルドの `dropConsole: true`（`tools/viteBuild/buildOptions/viteConfig.ts`）の変更判断はこの方針に含めない。file:// で失敗理由が追えない問題は認識するが、別途判断する

## 5. 未確定事項

- meta / services が実機のわんコメから実際に届くか（フェーズ0で確認。届かない場合は 3.5 を見送り、meta はポーリング＋劣化表示に留める分岐を指示書に用意する）
- `assets/entry/index.html` の `requireOneComme: true` を最終的にどうするか（editor / console と揃えて false にするか、onesdk.js が読めない場合の案内文面を file:// 前提に直すか）
- `src/generator/index.html`（現役ではない）の削除・放置の判断は所有者が行う

## 6. 関連ファイル

- `assets/entry/index.html` / `assets/entry/script.js` — 配布物の入口と共通ローダー
- `src/generator/App.vue` — status による全画面分岐
- `src/generator/composables/useAppInitializer.ts` — 初期化の直列前提
- `src/generator/stores/useAppStore.ts` / `useAppStatus.ts` — hasData / status 管理
- `src/sdk/connection/PingOneSDK.ts` / `OneSDKHub.ts` — Ping gate と接続・購読の集約
- `src/sdk/subscribe/GetComments.ts` / `OmikenComment/GetOmikenComments.ts` — コメント購読
- `src/sdk/subscribe/GetServiceMeta.ts` — メタのポーリング
- `src/sdk/service/fetchServices.ts` / `ServiceAPI.ts` — 枠の読み取り / 書き込み
- `src/sdk/client.ts` / `src/sdk/PostSettings.ts` — axios クライアントと `http://localhost:11180/api` の定義
- `src/engine/PostOmikuji/PostOmikujiService.ts` — 投稿導線
- `src/common/ErrorInfo/ConnectionStatusIndicator.vue` / `ErrorInfo.vue` / `NoDataInfo.vue`、`src/generator/scripts/Notice/showNotice.ts` — 既存の表示部品
