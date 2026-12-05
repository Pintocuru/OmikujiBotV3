# 本体 editor i18n 未使用キー候補調査報告（分割3）

- 調査日: 2026-12-06
- 対象: 本体の `src/i18n/editor/ja/**`, `src/i18n/manager/ja.ts`, `src/i18n/ui/ja/**` の日本語末端キー（計 1,541 キー）
- 検索範囲: 本体 `src/` 配下（`.ts`, `.tsx`, `.vue`, `.js`, `.jsx`、テストコード含む）
- 備考: Product リポジトリ（`product/` サブモジュールおよび隣接リポジトリ）はローカルに未取得のため、Product 側の参照は未検索。

## サマリー

| 区分 | 件数 | 備考 |
| --- | ---: | --- |
| 未使用の可能性が高い | 110 | 静的参照がなく、動的参照・データ駆動参照の経路も見つからない |
| 動的参照の可能性あり | 498 | テンプレートリテラルや `i18n-prefix` 等の動的組み立てパターンに接頭辞が一致 |
| 判断保留 | 0 | Product 側未検索の前提を除き、本体内ではすべて上記2区分に分類 |
| **未一致キー合計** | **608** | 全 1,541 末端キーのうち完全一致参照がなかったもの |

---

## 1. 未使用の可能性が高い（110 件）

本体 `src/` 内で完全一致の文字列参照がなく、テンプレートリテラルやデータ駆動参照の接頭辞にも一致しなかったキー一覧です。

| キー | 文言ファイル | 日本語文言 | 判定理由 |
| --- | --- | --- | --- |
| `appInfoEditor.settings.editor.initialCategory.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 起動時に開くカテゴリ | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appInfoEditor.settings.editor.initialCategory.label` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 起動時に開くカテゴリ | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.base.disabled` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 無効 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.base.enabled` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 有効 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.base.noDescription` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 説明なし | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.color.background` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 背景: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.color.custom` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | カスタム | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.color.text` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | テキスト: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.color.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | フキダシカラー | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.count` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}件 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.image.empty` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 画像未設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.image.layers` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}レイヤー | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.image.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 画像設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.mode` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | モード: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.more` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | …ほか {n} 件 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.omikuji.empty` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | おみくじ未設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.omikuji.hasCriteria` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 追加発動条件あり | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.omikuji.priority` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 優先 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.omikuji.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | おみくじ設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.placeholder.empty` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 値未設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.placeholder.emptyValue` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | （空） | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.placeholder.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | プレースホルダー | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.scenario.empty` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | シナリオ未設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.scenario.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | シナリオ | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.access` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | アクセス ×{n} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.access` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | アクセス | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.comment` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | キーワード | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.count` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | カウント | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.expression` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 判定式 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.gift` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | ギフト | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.syoken` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 初見 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.conditions.userName` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | ユーザー指定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.criteriaTitle` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 追加発動条件 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.gift` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | ギフト ×{n} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.none` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 条件なし（すべて発動） | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 発動条件 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.threshold.user` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | ユーザー: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.baseZero` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 0時基準 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.hour` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}時間 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.interval` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 間隔 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.intervalLabel` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 間隔: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.min` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}分 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.onStart` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 起動時 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.sec` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}秒 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.timer.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | タイマー設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.trigger.condition` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 条件: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.trigger.elapsed` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 経過: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.trigger.kind` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 種別: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.trigger.minutes` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | {n}分 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.trigger.threshold` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 閾値: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.voice.comment` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | コメント | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.voice.frameId` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 枠ID: | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.voice.noFrame` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 枠なし | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.voice.title` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | BOTコメント表現 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `appPreview.voice.voice` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 音声 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `baseSettings.key.label` | `src/i18n/editor/ja/apps/BaseSettingsEditor.ts` | キー名 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `baseSettings.tags.suggestions` | `src/i18n/editor/ja/apps/BaseSettingsEditor.ts` | 候補（クリックで追加） | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `categorySections.baseSettings.description` | `src/i18n/editor/ja/category/CategorySectionMessagesMap.ts` | データの名前や説明などを設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterImage.item.unset` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 未設定 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterImage.layer.status.loaded` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 読み込めました | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterService.cards.editVoice` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | コメント表現を編集 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterService.cards.voiceFrame` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 枠: {id} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterService.cards.voiceFrameDefault` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 枠: 一番上 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterService.cards.voiceImage` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 表示用画像あり | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `characterService.cards.voiceNoImage` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 表示用画像なし | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `commentEditor.mikujiKeyMissing` | `src/i18n/editor/ja/events/CommentEditor.ts` | 指定したみくじ箱が見つかりません。設定を確認してください。 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `commentEditor.mikujiKeyUnselected` | `src/i18n/editor/ja/events/CommentEditor.ts` | みくじ箱を選択 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `connections.editLink` | `src/i18n/editor/ja/content/ConnectionMessages.ts` | 編集に移動 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `connections.usedPlaceholders` | `src/i18n/editor/ja/content/ConnectionMessages.ts` | プレースホルダー | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `editorPreview.testPost.noSelectedEvent` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | テスト投稿するイベントを選択 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `editorPreview.testPost.noSelectedEventTitle` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | イベントが選択されていません | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `editorUi.colorPicker.preset` | `src/i18n/ui/ja/EditorUiMessages.ts` | プリセット {number} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `keyEditor.buttonTip` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | Keyを変更。参照先の設定にも影響する可能性があります。 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `manager.files.version2` | `src/i18n/manager/ja.ts` | Ver2 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `mapText.scope.category` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | {category}全体 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `mapText.scope.single` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | このイベント | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `navigation.presetManager` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | プリセット管理 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `omikujiItem.list.columns` | `src/i18n/editor/ja/assets/OmikujiItemMessages.ts` | おみくじ / シナリオ / クールダウン | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `omikujiItem.scenario.change` | `src/i18n/editor/ja/assets/OmikujiItemMessages.ts` | 変更 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `omikujiItem.scenario.controlShort` | `src/i18n/editor/ja/assets/OmikujiItemMessages.ts` | 制御 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `padTrigger.preview` | `src/i18n/editor/ja/events/PadEditor.ts` | ボタン | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `placeholder.contentPlaceholder` | `src/i18n/editor/ja/assets/PlaceholderMessages.ts` | 内容を入力 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.gameScript.gameDesc` | `src/i18n/editor/ja/assets/scenarios.ts` | 実行するスクリプト | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.iconSelector.tip` | `src/i18n/editor/ja/assets/scenarios.ts` | アイコンの一覧を表示します | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.iconSelector.title` | `src/i18n/editor/ja/assets/scenarios.ts` | {name} - アイコン選択 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.messageSettings.icon` | `src/i18n/editor/ja/assets/scenarios.ts` | アイコン | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.preview.empty` | `src/i18n/editor/ja/assets/scenarios.ts` | (未記入) | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.preview.expansion` | `src/i18n/editor/ja/assets/scenarios.ts` | 展開例 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.preview.hint` | `src/i18n/editor/ja/assets/scenarios.ts` | テキスト入力でプレビューを表示 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `scenarioStep.stepItem.typeDesc` | `src/i18n/editor/ja/assets/scenarios.ts` | 種類 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.generatorView.hideTools` | `src/i18n/editor/ja/shell/ShellMessages.ts` | ツールを隠す | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.generatorView.showTools` | `src/i18n/editor/ja/shell/ShellMessages.ts` | ツールを表示 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.open` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 開く | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.openGenerator` | `src/i18n/editor/ja/shell/ShellMessages.ts` | ジェネレーター用を読み込み | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.openGeneratorTip` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 「ジェネレーター用に保存」した現在のIDのデータを開く | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.openLocal` | `src/i18n/editor/ja/shell/ShellMessages.ts` | omikujiData.js を開く | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.openLocalTip` | `src/i18n/editor/ja/shell/ShellMessages.ts` | ブラウザが読み込んだ omikujiData.js を編集 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.openTip` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 保存済みファイルを選択して開く | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.tabPackages` | `src/i18n/editor/ja/shell/ShellMessages.ts` | パッケージ(ジェネレーター用) | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `shell.topBar.tabPresets` | `src/i18n/editor/ja/shell/ShellMessages.ts` | プリセット | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.commentBubble.persistentCharacter.none` | `src/i18n/ui/ja/UiSettingsDisplayMessages.ts` | なし | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.buildMismatch.message` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | このデータは、このビルドで未対応の機能({details})を含んでいます。対応するビルドで開いてください | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.buildMismatch.separator` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 、 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.buildMismatch.types.gameScript` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ゲームスクリプト: {key} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.buildMismatch.types.layout` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | レイアウト: {key} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.buildMismatch.types.ui` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | UI: {key} | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.emptyMessage` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | (未記入) | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.common.unregisteredDescription` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | このバージョンには含まれていません | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.editorSections.unused.description` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | リリース前に不要な UI 設定を削除 | 本体 `src/` に静的参照・動的接頭辞一致なし |
| `uiSettings.editorSections.unused.label` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 未使用UIの整理 | 本体 `src/` に静的参照・動的接頭辞一致なし |

---

## 2. 動的参照の可能性あり（498 件）

テンプレートリテラル（`` `prefix.${var}` ``）や `i18n-prefix` props 等の動的組み立てパターンに接頭辞が一致したキー一覧です。実際に全キーへ到達するかは実行時のデータに依存するため、この区分としています。

| キー | 文言ファイル | 日本語文言 | 判定理由 |
| --- | --- | --- | --- |
| `appInfoEditor.features.gameScript.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 複雑な処理でミニゲーム等を実現します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.gameScript.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なスクリプトはありません | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.gameScript.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | スクリプト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.layout.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | UIの配置プリセット | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.layout.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なレイアウトはありません | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.layout.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | レイアウト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.ui.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | ジェネレーターで表示できるUI | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.ui.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なUIはありません | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.features.ui.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | UI(アイテム) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `appInfoEditor.settings.generator.commentType.options.OneComme` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | わんコメ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.appInfo.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ジェネレーターとエディターの機能と制御 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.appInfo.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 設定 / アプリ情報 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.comments.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | チャット内容やユーザー情報を基に発動 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.comments.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | コメントイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.cooldown.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | すべてのおみくじのクールダウンを一覧・調整 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.cooldown.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | クールダウン一覧 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.dataPacks.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 配布データパックを読み込む | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.dataPacks.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | データパック | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.jsonMerge.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ビルド時にJSONファイルをマージして出力 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.jsonMerge.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | JSONマージ(Dev) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.mikuji.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | おみくじの内容を設定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.orphans.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | イベントから辿れないアイテムを検索・削除 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.orphans.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 使われていないアイテム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.pads.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | LiveConsoleのポン出しボタンで発動 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.pads.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ポン出しイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.placeholders.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | コメントやタイマーで使うプレースホルダーを設定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.placeholders.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | プレースホルダー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.reactions.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 視聴者のリアクションで発動 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.reactions.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | リアクションイベント(Youtube) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.scenarios.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | BOTコメントやWordPartyのプリセットを作成 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.scenarios.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | シナリオ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.services.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 視聴者数や高評価数の変化で発動 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.services.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 配信数値イベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.timers.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 指定時間の経過後に自動発動 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `categories.timers.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | タイマーイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `characterService.cards.colorNames.accent` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | アクセント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `characterService.cards.colorNames.background` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 背景 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `characterService.cards.colorNames.name` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 名前 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `characterService.cards.colorNames.text` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 本文 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.access.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信者・モデレーターなどを判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.access.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザーの役職 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.comment.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャット内のキーワードで判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.comment.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャットワード | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.count.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信枠・ユーザーごとのコメント数で判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.count.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャット数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.expression.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 式の評価結果で判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.expression.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 判定式 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.gift.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ギフトの種類や金額で判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.gift.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.service.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信サイトで判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.service.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信プラットフォーム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.syoken.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 初見ユーザーと配信中の初回コメントを判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.syoken.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 初見判定ちゃん | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.timeRange.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定した時間帯で判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.timeRange.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 時間帯 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.userId.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定したユーザーIDで判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.userId.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザーID | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.username.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定したユーザー名で判定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `commentTrigger.conditions.username.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザー名 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.pickMode.even` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 均等 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.pickMode.regular` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 常連あり | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.themes.chat` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 雑談 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.themes.cooking` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 料理 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.themes.craft` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | お絵描き・作業 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.themes.game` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | ゲーム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorPreview.testComment.themes.music` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 歌・音楽 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.fields.accent` | `src/i18n/ui/ja/EditorUiMessages.ts` | アクセント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.fields.background` | `src/i18n/ui/ja/EditorUiMessages.ts` | 背景色 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.fields.name` | `src/i18n/ui/ja/EditorUiMessages.ts` | 名前の色 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.fields.text` | `src/i18n/ui/ja/EditorUiMessages.ts` | テキストの色 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.cool` | `src/i18n/ui/ja/EditorUiMessages.ts` | クール | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.cozy` | `src/i18n/ui/ja/EditorUiMessages.ts` | ほのぼの | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.cute` | `src/i18n/ui/ja/EditorUiMessages.ts` | キュート | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.cyber` | `src/i18n/ui/ja/EditorUiMessages.ts` | サイバー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.dark` | `src/i18n/ui/ja/EditorUiMessages.ts` | ダーク | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `editorUi.colorPicker.tabs.retro` | `src/i18n/ui/ja/EditorUiMessages.ts` | レトロ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.usage.events.comments` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | コメントイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.usage.events.pads` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | ポン出しイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.usage.events.reactions` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | リアクションイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.usage.events.services` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | 配信数値イベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.usage.events.timers` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | タイマーイベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.warning.notes.characters` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このキャラクターを使っているステップ(みくじ箱・シナリオ)が自動的に更新されます。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.warning.notes.mikuji` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このみくじ箱を指定しているイベントの設定が自動的に更新されます。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.warning.notes.placeholders` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このプレースホルダーを使っているメッセージや他のプレースホルダーの内容が自動的に更新されます。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `keyEditor.warning.notes.scenarios` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このシナリオを呼び出しているステップが自動的に更新されます。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapping.usageCount.one` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapping.usageCount.other` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapping.usageInUse.one` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所で使用中 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapping.usageInUse.other` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所で使用中 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.angry.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 怒りの表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.angry.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 怒り | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.default.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 標準の表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.default.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | デフォルト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.happy.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 喜びの表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.happy.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 嬉しい | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.sad.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 悲しみの表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.sad.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 悲しみ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.surprised.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 驚きの表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.surprised.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 驚き | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.thinking.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 考え込む表情 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.characterEmotion.thinking.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 考え中 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countComparison.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 等しい | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countComparison.loop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ループ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countComparison.lowerBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countComparison.upperBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countUnit.lc.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 配信枠のコメント数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.countUnit.tc.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 個人コメント数（総数） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.commenter.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントをしたユーザー数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.commenter.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【コメント数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.follower.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | チャンネルの登録者数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.follower.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【登録数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.giftCount.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | ギフトの個数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.giftCount.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【メンバーギフト数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.lc.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 配信枠のコメント数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.lc.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【配信コメント数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.price.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | ギフト金額 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.price.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ギフト金額】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.syoken.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 初見さんの数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.syoken.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【初見数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.tc.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 個人コメント数(総数) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.tc.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【個人総コメント数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.upVote.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 現在の枠の高評価数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.upVote.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【高評価数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.user.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントしたユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.user.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ユーザー名】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.userId.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントしたユーザーID | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.userId.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ユーザーID】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.viewer.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 現在の枠の視聴ユーザー数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.defaultPlaceholder.viewer.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【同時接続数】 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.comment.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | わんコメへの投稿と音声読み上げ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.comment.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | わんコメ投稿 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.none.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | コメント投稿・音声読み上げを行わない | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 読み上げしない | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.voice.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | コメントを投稿せず、音声読み上げのみ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.displayMode.voice.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 読み上げのみ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.backInDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から弾むように登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.backInUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から弾むように登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.bounce.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | バウンスして登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.fade.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | フェード | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.flipInY.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | Y軸フリップ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.flipX.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | X軸フリップ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | なし | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.rotateIn.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 回転して登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.slideDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から下へ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.slideLeft.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 右から左へ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.slideRight.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左から右へ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.slideUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から上へ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.zoomIn.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 拡大して登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.zoomInDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から拡大して登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.enterMotion.zoomInUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から拡大して登場 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.bizUdGothic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | BIZ UDGothic | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.delaGothicOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Dela Gothic One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.dotGothic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | DotGothic16 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.hachiMaruPop` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Hachi Maru Pop | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.kaiseiDecol` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kaisei Decol | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.kiwiMaru` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kiwi Maru | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.kleeOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Klee One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.kosugiMaru` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kosugi Maru | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.lineSeedJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | LINE Seed JP | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.mochiyPop` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Mochiy Pop One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.mplus1p` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS 1p | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.mplus2` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS 2 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.mplusRounded1c` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS Rounded 1c | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.newTegomin` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | New Tegomin | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.notoSansJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Noto Sans JP | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.notoSerifJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Noto Serif JP | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.pottaOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Potta One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.rampartOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Rampart One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.reggaeOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Reggae One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.rocknrollOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | RocknRoll One | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.shipporiMincho` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Shippori Mincho | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.stick` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Stick | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.wdxlLubrifont` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | WDXL Lubrifont JP N | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.yujiMai` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Yuji Mai | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.yuseiMagic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Yusei Magic | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.zenAntique` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Antique | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.zenKurenaido` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Kurenaido | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.fontFamily.zenOldMincho` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Old Mincho | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.CommentBot.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | BOTとしてわんコメにコメントを自動投稿する拡張スクリプト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.CommentBot.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントBOT | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.GouseiSuika.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 米兜科技 - 合成大西瓜風のおみくじ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.GouseiSuika.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スイカジェネレーター | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.UserTagRegister.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントをきっかけに、ユーザーのタグ（属性）を自動登録する拡張スクリプト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameMeta.UserTagRegister.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ユーザータグ登録 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameOutputs.GouseiSuika.gouseisuika_points` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 得点 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.comments.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | カンマ区切りで指定。空欄ならテーマから選びます | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.comments.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.name.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 空欄ならランダム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.name.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿者名 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.theme.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿するコメントの種類 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.theme.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | テーマ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.users.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿者の人数 (範囲外は自動で丸めます) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.CommentBot.users.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 人数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.GouseiSuika.life.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ゲームのライフ (1〜99)。空欄なら 3 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.GouseiSuika.life.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ライフ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.GouseiSuika.mode.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 遊ぶ果物の種類 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.GouseiSuika.mode.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | モード | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.key.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 登録先の分類名 (例: 都道府県、誕生日) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.key.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | タグのキー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.mode.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値を登録するか、コメントから正規表現で抽出するか | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.mode.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 値の決め方 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.mode.options.fixed` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.mode.options.regex` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 正規表現で抽出 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.pattern.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントから値を抽出する正規表現。キャプチャグループ1が登録値になります | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.pattern.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 正規表現 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.value.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 値の決め方が「固定値」のときに登録する値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.gameParams.UserTagRegister.value.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.bounce.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上下に跳ね続ける | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.bounce.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | バウンド | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.combo.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 喜びを表現する複合ループアニメーション | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.combo.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | よろこび | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.flash.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 素早く点滅を繰り返す | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.flash.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 高速明滅 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.gentle.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 深呼吸のようにゆったり拡大縮小する | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.gentle.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゆったり（呼吸） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.headShake.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 首を横に振るような動き | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.headShake.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 首振り | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.jello.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゼリーのようにぷるぷる揺れる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.jello.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゼリー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.joyful.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 楽しそうにぴょこぴょこ動く | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.joyful.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ぴょこぴょこ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.none.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ループアニメーションなし | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | なし | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.pulse.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゆっくり拡大縮小・明滅を繰り返す | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.pulse.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 点滅 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rotate.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 時計回りに回転し続ける | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rotate.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 回転（時計回り） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rotateR.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 反時計回りに回転し続ける | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rotateR.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 逆回転 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rubberBand.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゴムのように伸び縮みする | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.rubberBand.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゴムバンド | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.shake.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右に小刻みに揺れる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.shake.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 小刻みシェイク | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.swing.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ブランコのように左右に揺れる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.swing.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右揺れ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.tada.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 強調するように揺れる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.tada.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | タダ！ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.tilt.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右に少し傾き続ける | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.tilt.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 傾き | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.wobble.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 全体が大きくゆがみながら揺れる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.loopMotion.wobble.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 大きく揺れ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiControlCommand.continue.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、次のイベントへ進む | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiControlCommand.continue.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 次のイベントへ進む(continue) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiControlCommand.return.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、このイベントの処理を終了 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiControlCommand.return.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 処理を終了する(return) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiItemKind.control.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、処理の流れを制御 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiItemKind.control.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 処理を制御する | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiItemKind.scenario.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 下記の内容をわんコメやジェネレーターに表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.omikujiItemKind.scenario.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ実行 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstDrop.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベル以下になった瞬間に1回だけ発火 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstDrop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | レベルダウン時 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstReach.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベルに達した瞬間に1回だけ発火 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstReach.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | レベルアップ時 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstSustain.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベル以上で、n回押されるたびに発火 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.burstSustain.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増加した(レベル参照) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.equal.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 累計が指定値に一致したとき1回だけ発火 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と等しい | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.milestone.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 累計がnの倍数に達するたびに発火（例：100回ごと） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.reactionCondition.milestone.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増加した | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.gameScript.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スクリプトやミニゲームを呼び出す | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.gameScript.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スクリプト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.message.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | おみくじBOTに表示するテキスト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.message.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | メッセージ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.scenarioCall.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 登録済みのシナリオを呼び出す | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.scenarioCall.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.sound.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ実行時に再生する効果音 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.sound.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | サウンド | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.variable.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 変数の代入・計算・スクリプト評価を実行 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.variable.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 評価ブロック | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.wordParty.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | わんコメの WordParty 演出を呼び出します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.scenarioStepKind.wordParty.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | WordParty | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.changed.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値と異なる場合に成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.changed.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 変化した | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.decreased.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値より減少した場合に成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.decreased.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 減った | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.equal.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と一致した場合に成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と等しい | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.greaterThanPeak.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 過去最高値を超えた場合に成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.greaterThanPeak.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ピーク値を超えた | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.increased.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値より増加した場合に成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.increased.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増えた | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.loop.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値の倍数で成立（例：10増えるごと） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.loop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ループ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.lowerBound.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上で成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.lowerBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.upperBound.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下で成立 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.serviceCondition.upperBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.baseball` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | レベルアップ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.bounce` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ボヨン | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.bubble` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ポコン | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.cancel` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | キャンセル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.carnival` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | カーニバル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.cash` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | お金チャリン | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.collect` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 取得音 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.congrats` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | お祝い | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.cute` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ぽよん | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.decision` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 決定音 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.explosion` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 爆発 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.fail` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 失敗 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.fanfare` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ファンファーレ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.jingle` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ジングル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.negative` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ざんねん | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.news` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ニュース風 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.notification` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 通知音 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.transition` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | トランジション | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.twinkle` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | キラキラ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.sound.warn` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ブレーキ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.syokenCondition.again.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 7日以上経過 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.syokenCondition.firstVisit.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 配信枠での初回 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.syokenCondition.syoken.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 初見 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.characterStage.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | 画像を指定位置・秒数で表示する演出 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.characterStage.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | 画像演出 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.commentBubble.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | BOTの発言をパネル形式で表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.commentBubble.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | コメントパネル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.gameRanking.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | スイカゲームなどの結果をランキング形式で表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.gameRanking.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲームランキング | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.kujibikiPanel.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | おみくじ・占いの結果をパネル形式で表示します。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiKind.kujibikiPanel.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | くじ引きパネル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.commentBubble.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | シンプルなフキダシでおみくじ結果を表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.commentBubble.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | フキダシ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.gameRanking.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲーム結果をランキング形式で表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.gameRanking.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲームランキング | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.kujibikiPanel.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | おみくじ・占いの結果をパネル形式で表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `mapText.uiLayout.kujibikiPanel.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | くじ引きパネル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `navigation.groups.assets` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | アセット | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `navigation.groups.check` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | チェック | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `navigation.groups.events` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | イベント | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `navigation.groups.other` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | その他 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `navigation.groups.ui` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | UI | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.conflicts.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 競合項目 ({count}件): | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.conflicts.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 競合項目 ({count}件): | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.itemCount.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}項目 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.itemCount.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}項目 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.totalItems.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 総項目数: {count} | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presetImport.totalItems.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 総項目数: {count} | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.basic.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 表情6種の枠つき。画像は作成後に設定します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.basic.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | サンプル(オレンジ) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.cool.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 青系の配色。画像は作成後に設定します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.cool.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | クール(青) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.dark.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 暗い背景向けの配色。画像は作成後に設定します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.characters.dark.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ダーク | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.dice.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 「ダイス」コメントに1〜6の出目を返信 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.dice.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ダイス | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.excludeUser.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 指定ユーザー（配信者など）をおみくじから除外。追加後にユーザー名を設定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.excludeUser.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ユーザー除外 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.fortune.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 「占い」コメントに運勢とラッキーカラー・アイテムを返信 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.fortune.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 占い | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.greeting.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 「こんにちは」などにランダムに返信 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.greeting.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 挨拶返し | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.omikuji.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 「おみくじ」コメントにランダムな運勢を返信 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.comments.omikuji.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | おみくじ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.coinToss.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 表・裏をランダムに返します | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.coinToss.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | コイントス | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.fortune.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 運勢とラッキーカラー/アイテム付きの占いです。プレースホルダーも一緒に追加されます | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.fortune.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 占い(運勢+ラッキー) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.omikuji5.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 大吉〜凶の5段階のおみくじ箱です | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.mikuji.omikuji5.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | おみくじ(5段階) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.cheerWord.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 短い応援の言葉を4件 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.cheerWord.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 応援メッセージ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.luckyColor.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 色の候補を9件 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.luckyColor.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ラッキーカラー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.luckyItem.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 身近なアイテムを7件 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.placeholders.luckyItem.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ラッキーアイテム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.reactions.heartBurst.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ハートが盛り上がったらお礼を伝える | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.reactions.heartBurst.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | ハート盛り上がり | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.reactions.maxLevel.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 最大レベル達成時に「盛り上がってる～」と表示 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.reactions.maxLevel.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 最大レベル達成 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.scenarios.cheer.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 盛り上げメッセージを1件投稿 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.scenarios.cheer.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 応援 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.scenarios.thanks.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | お礼の2秒後にもう一言続ける | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.scenarios.thanks.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | お礼 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.elapsed60.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 配信開始から60分後に通知 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.elapsed60.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 配信1時間 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.followerUp.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | フォロワーが増えたらお礼を伝える | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.followerUp.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | フォロー感謝 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.upVotePeak.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 高評価数が過去最高を更新するたびに通知 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.upVotePeak.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 高評価 過去最大 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.viewerEvery10.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 同時接続数が10の倍数を超えるたびに祝福 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.services.viewerEvery10.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 同時接続 10ごと | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.hourlyChime.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 毎正時に通知 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.hourlyChime.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 時報 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.reminder.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 10分ごとにコメントを促す | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.reminder.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 定期告知 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.viewerWordParty.description` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 30秒ごとに同時接続数と同じ回数だけWordPartyを再生。追加後にIDを設定 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `presets.timers.viewerWordParty.label` | `src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts` | 同時接続数 WordParty | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `saveIssues.count.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}件 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `saveIssues.count.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}件 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `saveIssues.title.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 読み込み時に{count}件を除外しています | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `saveIssues.title.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 読み込み時に{count}件を除外しています | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `scenarioStep.wordParty.fixed` | `src/i18n/editor/ja/assets/scenarios.ts` | 固定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `scenarioStep.wordParty.none` | `src/i18n/editor/ja/assets/scenarios.ts` | なし（1回） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `scenarioStep.wordParty.upVote` | `src/i18n/editor/ja/assets/scenarios.ts` | 高評価数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `scenarioStep.wordParty.viewer` | `src/i18n/editor/ja/assets/scenarios.ts` | 視聴者数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `serviceTrigger.conditions.follower` | `src/i18n/editor/ja/events/EventTriggers.ts` | ⭐登録者数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `serviceTrigger.conditions.upVote` | `src/i18n/editor/ja/events/EventTriggers.ts` | 👍高評価 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `serviceTrigger.conditions.viewer` | `src/i18n/editor/ja/events/EventTriggers.ts` | 👀視聴者数 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `shell.generator.background.checker` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 透過 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `shell.generator.background.dark` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 黒 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `shell.generator.background.light` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 白 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s120` | `src/i18n/editor/ja/events/EventTriggers.ts` | 2分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s180` | `src/i18n/editor/ja/events/EventTriggers.ts` | 3分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s1800` | `src/i18n/editor/ja/events/EventTriggers.ts` | 30分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s30` | `src/i18n/editor/ja/events/EventTriggers.ts` | 30秒 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s300` | `src/i18n/editor/ja/events/EventTriggers.ts` | 5分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s3600` | `src/i18n/editor/ja/events/EventTriggers.ts` | 1時間 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s60` | `src/i18n/editor/ja/events/EventTriggers.ts` | 1分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s600` | `src/i18n/editor/ja/events/EventTriggers.ts` | 10分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `timerInterval.presets.s900` | `src/i18n/editor/ja/events/EventTriggers.ts` | 15分 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.anonymous.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 匿名ユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.anonymous.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 匿名ユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.basic.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 以下のどれにも該当しないユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.basic.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 一般ユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.member.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | YouTubeなどのメンバーシップ | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.member.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 有料メンバー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.moderator.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | モデレーター権限を持つユーザー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.moderator.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | モデレーター | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.owner.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 配信者本人 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerAccess.conditions.owner.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 配信者 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.all.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 金額を問わないすべてのギフト（無料・メンバー／サブスクを含む） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.all.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 全て | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.blue.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円未満の小額ギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.blue.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円未満 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.green.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 500円以上1000円未満のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.green.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 500-999円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.lightBlue.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円以上500円未満のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.lightBlue.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200-499円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.orange.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 2000円以上5000円未満のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.orange.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 2000-4999円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.pink.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 5000円以上10000円未満のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.pink.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 5000-9999円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.purple.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 20000円以上の超高額ギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.purple.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 20000円以上 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.red.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 10000円以上20000円未満の高額ギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.red.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 10000円-19999円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.yellow.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 1000円以上2000円未満のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.conditions.yellow.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 1000-1999円 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.free.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | お茶など、無料のギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.free.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 無料 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.member.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | メンバーシップ・サブスクの加入やギフト | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.member.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | メンバー/サブスク | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.paid.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 収益になるギフト（スパチャ・ジュエル・ビッツなど） | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `triggerGift.kinds.paid.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 有料 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.bottom` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 下中央 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.bottomLeft` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左下 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.bottomRight` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右下 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.center` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 中央 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.left` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左中央 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.right` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右中央 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.top` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 上中央 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.topLeft` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左上 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.anchors.topRight` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右上 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.axisX.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。左端が 0。違う値ならランダム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.axisX.label` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.axisY.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。上端が 0。違う値ならランダム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.characterStage.slots.axisY.label` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.commentBubble.preview.sample1` | `src/i18n/ui/ja/UiSettingsDisplayMessages.ts` | これはプレビュー表示です。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.commentBubble.preview.sample2` | `src/i18n/ui/ja/UiSettingsDisplayMessages.ts` | 実際の表示タイプと同じ配置で確認できます。 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.all` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | すべて | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.display` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 装飾 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.gothic` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | ゴシック | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.handwriting` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 手書き | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.mincho` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 明朝 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.fontFamily.categories.rounded` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 丸ゴシック | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.gameRanking.sortOrder.options.high` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | スコア高い順 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.gameRanking.sortOrder.options.low` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | スコア低い順 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.gameRanking.sortOrder.options.new` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 新着順 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.anchor.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X・Yが、キャラ画像のどの点か(例: bottomRight)。空なら既定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.clearPrevious.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | true なら、これまでの表示を消してから表示する | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.motion.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | モーションのキー(例: fade, slideUp)。空なら既定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.motionDuration.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 登場・退場のモーションの秒数。0.4〜5(小さいほど速い)。空なら 1 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.scale.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 1 が標準。空なら 1 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.seconds.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0 は無期限。空なら既定値 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.xMax.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.xMax.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X 最大 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.xMin.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。最小と最大が同じなら固定、違えば範囲内でランダム | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.xMin.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X 最小 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.yMax.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.yMax.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y 最大 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.yMin.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。画面上端が 0 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.characterStage.yMin.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y 最小 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.gameKey.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ゲームの認識キー(任意) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.gameKey.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ゲームキー | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.listName.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 表示名。空なら user.userName を使う | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.listName.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ユーザー名 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.score.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 並び順を決める(表示しない) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.score.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 得点(数値) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.scoreText.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 表示用の得点 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.scoreText.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 得点(文字) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.symbol.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ユーザー名の右側につく記号 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.gameRanking.symbol.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | シンボル | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.detail.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 結果の解説文 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.detail.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 解説 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.result.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 運勢などの見出し(例: 大吉) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.result.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 結果 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.subDetail.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 例: 神様の後押しで愛が深まる | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.subDetail.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | サブ解説 | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.subResult.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 例: 恋愛(空ならサブ全体を表示しない) | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
| `uiSettings.slots.kujibikiPanel.subResult.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | サブ見出し | 動的参照プレフィックス（テンプレートリテラル / `i18n-prefix`）に一致 |
