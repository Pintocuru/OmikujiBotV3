# 本体 editor i18n 未使用キー削除報告（分割6）

- 調査・削除日: 2026-12-06
- 作業ブランチ: `editor-i18n-language-split`
- 対象: 分割3報告の「未使用の可能性が高い」110件のみ
- 結果: 104件を削除、6件を参照確認のため保持

## 再検索方法

- 分割3報告から候補キー110件を再抽出し、本体・Productのコードおよびテスト（TypeScript、Vue、JavaScript、JSON、HTML）で完全一致検索した。文言定義ファイルとドキュメントは参照検索から除外した。
- 候補名前空間の動的翻訳呼び出し、テンプレートリテラル、キー接頭辞の変数化、labelKey / descriptionKey 等のデータ定義も検索した。完全一致だけでは見つからないビルド不一致文言の動的参照を確認し、該当キーを保持した。
- Productの現在のチェックアウト（`42ebd5943f857d2f8f79c15d637472d8ab5c5bd1`）とProductの `origin/editor-i18n-language-split` / `origin/i18n-console-locale-split` の両方を検索した。いずれも `uiSettings.common.emptyMessage` の参照が2か所見つかった。Productのファイルは変更していない。

## 削除したキー（104件）

### `src/i18n/editor/ja/apps/AppInfoEditor.ts`
- `appInfoEditor.settings.editor.initialCategory.description`
- `appInfoEditor.settings.editor.initialCategory.label`

### `src/i18n/editor/ja/apps/AppItemsCharacters.ts`
- `appPreview.base.disabled`
- `appPreview.base.enabled`
- `appPreview.base.noDescription`
- `appPreview.color.background`
- `appPreview.color.custom`
- `appPreview.color.text`
- `appPreview.color.title`
- `appPreview.count`
- `appPreview.image.empty`
- `appPreview.image.layers`
- `appPreview.image.title`
- `appPreview.mode`
- `appPreview.more`
- `appPreview.omikuji.empty`
- `appPreview.omikuji.hasCriteria`
- `appPreview.omikuji.priority`
- `appPreview.omikuji.title`
- `appPreview.placeholder.empty`
- `appPreview.placeholder.emptyValue`
- `appPreview.placeholder.title`
- `appPreview.scenario.empty`
- `appPreview.scenario.title`
- `appPreview.threshold.access`
- `appPreview.threshold.conditions.access`
- `appPreview.threshold.conditions.comment`
- `appPreview.threshold.conditions.count`
- `appPreview.threshold.conditions.expression`
- `appPreview.threshold.conditions.gift`
- `appPreview.threshold.conditions.syoken`
- `appPreview.threshold.conditions.userName`
- `appPreview.threshold.criteriaTitle`
- `appPreview.threshold.gift`
- `appPreview.threshold.none`
- `appPreview.threshold.title`
- `appPreview.threshold.user`
- `appPreview.timer.baseZero`
- `appPreview.timer.hour`
- `appPreview.timer.interval`
- `appPreview.timer.intervalLabel`
- `appPreview.timer.min`
- `appPreview.timer.onStart`
- `appPreview.timer.sec`
- `appPreview.timer.title`
- `appPreview.trigger.condition`
- `appPreview.trigger.elapsed`
- `appPreview.trigger.kind`
- `appPreview.trigger.minutes`
- `appPreview.trigger.threshold`
- `appPreview.voice.comment`
- `appPreview.voice.frameId`
- `appPreview.voice.noFrame`
- `appPreview.voice.title`
- `appPreview.voice.voice`
- `characterImage.item.unset`
- `characterImage.layer.status.loaded`
- `characterService.cards.editVoice`
- `characterService.cards.voiceFrame`
- `characterService.cards.voiceFrameDefault`
- `characterService.cards.voiceImage`
- `characterService.cards.voiceNoImage`

### `src/i18n/editor/ja/apps/BaseSettingsEditor.ts`
- `baseSettings.key.label`
- `baseSettings.tags.suggestions`

### `src/i18n/editor/ja/assets/OmikujiItemMessages.ts`
- `omikujiItem.list.columns`
- `omikujiItem.scenario.change`
- `omikujiItem.scenario.controlShort`

### `src/i18n/editor/ja/assets/PlaceholderMessages.ts`
- `placeholder.contentPlaceholder`

### `src/i18n/editor/ja/assets/scenarios.ts`
- `scenarioStep.gameScript.gameDesc`
- `scenarioStep.iconSelector.tip`
- `scenarioStep.iconSelector.title`
- `scenarioStep.messageSettings.icon`
- `scenarioStep.preview.empty`
- `scenarioStep.preview.expansion`
- `scenarioStep.preview.hint`
- `scenarioStep.stepItem.typeDesc`

### `src/i18n/editor/ja/category/CategorySectionMessagesMap.ts`
- `categorySections.baseSettings.description`

### `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts`
- `navigation.presetManager`

### `src/i18n/editor/ja/content/ConnectionMessages.ts`
- `connections.editLink`
- `connections.usedPlaceholders`

### `src/i18n/editor/ja/events/CommentEditor.ts`
- `commentEditor.mikujiKeyMissing`
- `commentEditor.mikujiKeyUnselected`

### `src/i18n/editor/ja/events/PadEditor.ts`
- `padTrigger.preview`

### `src/i18n/editor/ja/helpers/keyEditorMessages.ts`
- `keyEditor.buttonTip`

### `src/i18n/editor/ja/maps/CommonMapMessages.ts`
- `mapText.scope.category`
- `mapText.scope.single`

### `src/i18n/editor/ja/preview/EditorPreviewMessages.ts`
- `editorPreview.testPost.noSelectedEvent`
- `editorPreview.testPost.noSelectedEventTitle`

### `src/i18n/editor/ja/shell/ShellMessages.ts`
- `shell.generatorView.hideTools`
- `shell.generatorView.showTools`
- `shell.topBar.open`
- `shell.topBar.openGenerator`
- `shell.topBar.openGeneratorTip`
- `shell.topBar.openLocal`
- `shell.topBar.openLocalTip`
- `shell.topBar.openTip`
- `shell.topBar.tabPackages`
- `shell.topBar.tabPresets`

### `src/i18n/manager/ja.ts`
- `manager.files.version2`

### `src/i18n/ui/ja/EditorUiMessages.ts`
- `editorUi.colorPicker.preset`

### `src/i18n/ui/ja/UiSettingsComponentsMessages.ts`
- `uiSettings.editorSections.unused.description`
- `uiSettings.editorSections.unused.label`

### `src/i18n/ui/ja/UiSettingsCoreMessages.ts`
- `uiSettings.common.unregisteredDescription`

### `src/i18n/ui/ja/UiSettingsDisplayMessages.ts`
- `uiSettings.commentBubble.persistentCharacter.none`

## 参照が見つかったため保持したキー（6件）

### 本体の動的参照

- `uiSettings.common.buildMismatch.message` — `src/common/buildValidation/validateAgainstBuild.ts:40`。ベースキー変数から `.message` を組み立てて翻訳する。
- `uiSettings.common.buildMismatch.separator` — `src/common/buildValidation/validateAgainstBuild.ts:39`。ベースキー変数から `.separator` を組み立てて翻訳する。
- `uiSettings.common.buildMismatch.types.ui`
- `uiSettings.common.buildMismatch.types.layout`
- `uiSettings.common.buildMismatch.types.gameScript` — 上記3件は `src/common/buildValidation/validateAgainstBuild.ts:38` の `.types.${type}` で動的に選択される。`type` は `ui` / `layout` / `gameScript` の union。

### Productの静的参照

- `uiSettings.common.emptyMessage`
  - `products/src/ui/bot/ToastWidgets/editor/ToastWidgetsMessagePreview.vue:10` — `$t` による参照
  - `products/src/ui/bot/FlashBanner/editor/FlashBannerMessagePreview.vue:53` — `t` による参照

## 補足

- 分割3報告では `navigation.presetManager` の文言ファイルを `NavigationSidebarMessagesMap.ts` と記載しているが、キーの実体は `NavigationSidebarNavigationMessages.ts` にあったため、実体側から削除した。
- 「動的参照の可能性あり」498件は削除対象外であり、変更していない。
- TypeScript ASTで候補110件の基準時の存在を確認し、削除後に残った候補が上記6件のみであることを確認した。

## 検証結果

- `npm run tsc`: 成功
- `npm run test`: 成功（55ファイル、476テスト）
- `npm run test:product`: 成功（30ファイル、159テスト）
- 各テスト実行でViteの `configLoader: 'native'` に関する既存警告が表示されたが、テスト結果に影響なし。
