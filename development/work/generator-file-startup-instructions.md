# Generator の file:// 起動対応 作業指示書

状態: 指示書 / 2026-12-02
方針: `generator-file-startup-policy.md`（同じ `development/work/` にある）を正とする。本書はその段階的な実装指示。
前提: 着手前に、現行分をリリースノートで区切っておくこと（大きな作り変えになるため）。
進め方: フェーズ順に進める。各フェーズは「完了条件」を満たしてから次へ進む。フェーズ0の結果によっては分岐がある。

## 全体ルール

- 対象は generator のみ。editor / console の起動仕様は変更しない。
- エラー表示は既存コンポーネント（`ConnectionStatusIndicator` / `NoticeWidget` / `DataMismatchNotice` / `ErrorInfo` / `NoDataInfo`）で成立させる。新規の表示部品は作らない。
- http://localhost:11180 経由の通常起動で、従来の全機能が従来通り動くことを常に保つ（file:// 対応のために通常経路を壊さない）。
- わんコメ側の変更、CORS 回避の裏技は使わない。
- 各フェーズの終わりに、型チェックと既存テストを通し、通常起動（http）での回帰がないことを確認する。

## フェーズ0: 実機検証（本実装の前に必ず行う）

目的: 方針の前提が実機で成り立つかを確認する。検証用の最小変更に留め、本実装には含めない。

作業:

1. `OneSDKHub` の権限に `PERM.META` と `PERM.SERVICE` を一時的に追加し、`meta` と `services` を subscribe して、コールバックに実データが届くかを実機のわんコメで確認する。接続直後の `connected` ペイロードに services が入っているかも確認する。
2. `PingOneSDK()` の gate を一時的に外し、file:// で開いた generator で `OneSDK.connect()` が成功し、コメントが受信できるかを確認する（OBS のブラウザソースと、通常ブラウザの両方）。
3. file:// で axios が想定通り失敗すること（投稿・枠書き込み・プラグイン同期）を確認し、失敗の出方を記録する。

完了条件: 1と2が成功すること。

分岐: 1で meta / services が届かない場合、フェーズ2は実施しない。meta は現行ポーリングのまま「file:// では取得不可として劣化表示」に留め、その旨を本書と方針書に追記して所有者に報告する。2が失敗する場合は作業を止めて所有者に報告する（方針の根幹が崩れるため）。

## フェーズ1: OneSDKHub の拡張（購読基盤と Ping gate の撤廃）

対象: `src/sdk/connection/OneSDKHub.ts`、`src/sdk/connection/PingOneSDK.ts`

作業:

1. `buildConfig` の権限に `OneSDK.PERM.META` と `OneSDK.PERM.SERVICE` を追加する（COMMENT / REACTION と一緒に最初から要求する。後付けの setup で権限が上書きされる既存の注意を守る）。
2. `connect()` から Ping gate を外し、`OneSDK.connect()` 自体の成否を接続結果とする。Ping は診断用として残す場合も、接続可否の判定には使わない。
3. comments / reactions と同じ方式で、meta と services のリスナー登録 API を Hub に用意する。接続直後に届く分の「預かり」（リスナーが付くまで保持する既存の仕組み）も、初期状態の取りこぼしがないよう必要に応じて揃える。`connected` ペイロードの services を初期値としてリスナーへ渡せるようにする。
4. `GetComments` / `GetReactions` の既存の呼び出し側は無変更で動くことを保つ。

完了条件: 通常起動でコメント・リアクションが従来通り届く。meta / services のリスナーを登録すると実データが届く（フェーズ0と同じ内容が恒常コードで再現できる）。

## フェーズ2: meta 取得の WebSocket 化

対象: `src/sdk/subscribe/GetServiceMeta.ts`、`src/sdk/service/fetchServices.ts`、`src/generator/stores/MetaState/MetaStateService.ts`、meta の利用側（`useAppInitializer` のフィルタ等）

作業:

1. `ServiceMetaWatcher` のポーリング（0.5秒間隔、`PingOneSDK` gate 付き）を、フェーズ1の meta / services 購読へ置き換える。サービスごとの最新 meta を保持し、`meta.clear` で該当分を消す。
2. 配信終了の判定を作り替える。現行は「ポーリングが連続 N 回（`META_OFFLINE_CONFIRM_COUNT`）非配信を返したら終了」という前提。push 型では meta イベントの isLive 変化を根拠にする形にし、一時的な未着でリセットが走らないようにする。
3. 利用側のインターフェース（現在の meta を返す `getCurrentMeta` 相当、コールバック形式）はなるべく維持し、利用側の変更を最小にする。「取得できていない」と「配信していない」を区別できる状態表現を残すこと。
4. 枠一覧の読み取り（`fetchServices` の GET /services）は、services 購読＋ connected 初期値で代替する。枠の作成・削除など書き込み（`ServiceAPI`）は HTTP のまま変更しない。キャッシュと inflight 共有の既存の振る舞いが、購読方式でどう相当するかは実装時に明記する。

完了条件: 通常起動で、配信開始・終了の検出、外部コメントの遮断判定、カウンター類（viewer / 高評価など meta 由来のもの）が従来通り動く。file:// でも meta が届き、カウンターが動作する。

## フェーズ3: 起動の劣化対応（全画面エラーの廃止）

対象: `src/generator/composables/useAppInitializer.ts`、`src/generator/App.vue`、`src/generator/stores/useAppStore.ts` / `useAppStatus.ts`、`src/common/ErrorInfo/ConnectionStatusIndicator.vue`

作業:

1. 初期化の流れを「データ読み込み → 表示 ready → 受信は独立に接続」に組み替える。`GetOmikenComments` が失敗しても `status = 'error'` に倒さず、表示は ready に進める。受信は裏で再試行する（OneSDK 側の再接続と二重にならないよう役割を整理する）。
2. 状態を層ごとに分ける: データあり / 受信可否 / HTTP 可否。App.vue の全画面分岐は「データなし（NoDataInfo）」と「本当の致命的失敗（ErrorInfo）」だけに限定する。
3. 劣化状態の表示は `ConnectionStatusIndicator` に集約する。必要なら `DataMismatchNotice` 型の帯表示を使う。表示言い回しは、原因の区別（わんコメ未起動 / file:// のため HTTP 不可 / その他）が利用者に伝わるものにする。
4. 初期化の catch で `postSystemMessage` を投げる箇所は、HTTP 不可の環境では通知自体が失敗する前提で見直す（失敗が連鎖しないこと、unhandled rejection を生まないこと）。

完了条件: file:// で開いて表示が出る。わんコメ未起動でも表示が出て、起動後に再読み込みなしで受信が回復する（または回復手段が表示される）。通常起動の初期化時間と挙動に回帰がない。

## フェーズ4: HTTP 機能の機能単位の劣化

対象: `src/engine/PostOmikuji/PostOmikujiService.ts`、`src/sdk/service/ServiceAPI.ts`（書き込み）、`src/sdk/PostSettings.ts` / `src/sdk/client.ts` の利用側、`src/manager/services/generatorApi.ts` の利用側（`syncWithServer`）、`startUserStatsPolling`、WordParty 実行箇所、`postSystemMessage` 利用箇所

作業:

1. HTTP 依存機能を洗い出し、各機能について「file://（HTTP 不可）時の振る舞い」を決めて一覧にする。対象は少なくとも: おみくじ投稿、枠の作成・削除、WordParty 投稿、プラグイン同期、UserStats ポーリング、読み上げを含むシステムメッセージ投稿。
2. 各機能は、失敗時にアプリを止めず、その機能だけを利用不可として扱う。利用者への通知は `NoticeWidget` / `showNotice` で行い、既存の throttle で連打を防ぐ。警告が繰り返し出続ける実装にしない。
3. パッケージごとに影響を確認し、一覧に記録する（受信＋表示で完結するもの / 投稿が要るもの / meta 由来カウンターの依存度）。一律に file:// 不可とはしない。

完了条件: file:// で各機能が「黙って失敗」せず、利用不可であることが分かり、他の機能が動き続ける。通常起動では全機能が従来通り。

## フェーズ5: 入口の整理

対象: `assets/entry/index.html`、`assets/entry/script.js`、`src/generator/index.html`

作業:

1. generator の `requireOneComme: true` の扱いを決める。editor / console と揃える（false 化）か、onesdk.js が読めない場合の `showConnectionError` の文面を file:// 前提に直すか。フェーズ3までの実装と矛盾しない形にする。
2. `src/generator/index.html` は現役ではない（所有者確認済み）。削除するか残すかは所有者の判断を仰ぎ、勝手に消さない。残す場合は現役でないことが分かる一文を冒頭に足す提案までを行う。

完了条件: file:// / わんコメ未起動 / 通常起動の3ケースで、入口の表示が実態と一致する（動くのに注意画面だけ出る、等がない）。

## フェーズ6: 検証と記録

作業:

1. 検証マトリクスで確認する: ①通常起動（http）× 全機能、②file:// 起動 × 表示・受信・meta・各 HTTP 機能の劣化、③わんコメ未起動 × 表示と案内、④OBS ブラウザソースでの file:// / ローカルファイル指定。
2. 型チェックと既存テスト（登録まわりのテストを含む）を通す。
3. 結果を本書に追記する（実施したフェーズ、フェーズ0の実機結果、分岐の有無）。恒久的な方針として残す内容は `development/conventions/` へ、構成の説明は `development/architecture/` へ移すことを完了時に提案する（work の使い方に従う）。

## 対象ファイル一覧

- `assets/entry/index.html` / `assets/entry/script.js`
- `src/generator/App.vue` / `src/generator/composables/useAppInitializer.ts` / `src/generator/stores/useAppStore.ts` / `useAppStatus.ts`
- `src/sdk/connection/OneSDKHub.ts` / `PingOneSDK.ts`
- `src/sdk/subscribe/GetComments.ts` / `OmikenComment/GetOmikenComments.ts` / `GetServiceMeta.ts`
- `src/sdk/service/fetchServices.ts` / `ServiceAPI.ts`
- `src/sdk/client.ts` / `src/sdk/PostSettings.ts`
- `src/engine/PostOmikuji/PostOmikujiService.ts`
- `src/common/ErrorInfo/ConnectionStatusIndicator.vue` / `ErrorInfo.vue` / `NoDataInfo.vue`
- `src/generator/scripts/Notice/showNotice.ts`

## 実施記録: フェーズ4(HTTP 機能の機能単位の劣化)

HTTP が使えない環境は file:// と定義する(`src/sdk/http/httpAvailability.ts` の `isHttpUnavailable()`)。通常起動で、わんコメ未起動などにより HTTP が失敗する場合は従来どおり(各所のエラー通知)。

### file:// 時の振る舞い一覧

| 機能 | file:// 時の振る舞い | 通知 |
| --- | --- | --- |
| おみくじ投稿(コメント・読み上げ) | `PostOmikujiService.post` が投稿せずに戻る。画面の表示(BotMessage)は別経路で動く | 右下に1回(機能名つき) |
| WordParty | `executeWordParty` が何も送らない | 右下に1回 |
| 枠の作成 | `ServiceAPI.createService` が null を返す(枠一覧の読み取りは WebSocket で動く) | 右下に1回 |
| CommentBot(ゲーム) | 投稿せずに戻る | 右下に1回 |
| システムメッセージ投稿・読み上げ | `postSystemMessage` が何もせず戻る。スクリプトエラーは画面にも出す | 右下に1回 |
| プラグイン同期 | 行わない(omikujiData.js のデータで動く) | コンソール |
| UserStats ポーリング | 始めない(LiveConsole の操作の取り込みだけが使えない) | コンソール |
| `api`(`src/sdk/client.ts`) | 送信せず `HttpUnavailableError` で失敗。コンソールにエラーを出さない | 呼び出し側による |

通知は機能ごとに1回だけ(`reportHttpUnavailable`)。繰り返し警告を出し続けない。

### パッケージごとの影響

- OmikujiBot(commentBubble / gameRanking / kujibikiPanel、ゲーム: GouseiSuika・CommentBot): 受信＋表示は動く。CommentBot と、キャラクターの表示方法がコメント・読み上げのおみくじ投稿は使えない。
- StrawberryChocolate / HondaJanken(commentBubble のみ): 受信＋表示で完結する。投稿が要るのは、データ側でコメント・読み上げ・WordParty を使っている場合だけ。
- GouseiSuika(gameRanking + ゲーム): 受信＋表示で完結する。LiveConsole の操作の取り込みだけが使えない。
- meta 由来のカウンター・プレースホルダー・`repeat: viewer/upVote`: WebSocket(フェーズ2)で届くので、file:// でも動く。

## 実施記録: フェーズ5(入口の整理)

- `requireOneComme: true` は維持する。generator は Vue / OneSDK(どちらも わんコメから classic script で読み、バンドルがグローバル参照する)なしでは起動できないため。false 化するとロード失敗が実行時エラーに化けるだけで、案内が出なくなる。
- `showConnectionError`(`assets/entry/script.js`)の文面を file:// 前提に直した。「②『ここをドラッグしてOBSに入れる』を使った → 入れ直し」の案内を削除した。classic script は CORS の対象外で file:// でも読み込めるため、読み込めない原因は わんコメの未起動。ローカルファイルで開いている場合は「わんコメが起動していれば動作する(一部の機能を除く)」と補足する。この変更は共通ローダーのため、editor / console の入口で Vue が読めないときの文面にも及ぶ(起動仕様は変更していない)。
- 3ケースの入口の表示:
  - 通常起動(http): 従来どおり。
  - file:// で わんコメ起動中: 起動し、右上に「一部の機能が使えません」(約10秒)。
  - わんコメ未起動で開く: Vue が読めないため「わんコメが起動していません」の画面(再読み込みが必要)。起動後に再読み込みなしで回復するのは、ページを開いたあとに わんコメが停止・再起動した場合(受信の状態表示と再接続)。
- `src/generator/index.html` は変更していない(削除は所有者判断)。
