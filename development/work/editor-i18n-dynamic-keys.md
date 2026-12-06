# 本体 editor i18n 動的参照キー調査・未使用分削除報告（分割7）

- 対象: 分割3報告の「動的参照の可能性あり」498件（分割6後の本体）
- 調査対象: 本体 `src/` および Product `products/src/` のソース・テスト。文書中のキー名だけの記載は参照に数えない
- Productのチェックアウト: `42ebd594`。参照調査のみで、Productのファイルは変更していない
- 分類・削除: 使用中 431件、未使用の可能性が高い 67件、判断保留 0件。67件だけ本体の日本語文言から削除

## 結果

| 区分 | 件数 | 処置 |
| --- | ---: | --- |
| 使用中 | 431 | 本体の日本語文言を保持 |
| 未使用の可能性が高い | 67 | 本体の日本語文言から削除 |
| 判断保留 | 0 | なし |
| **合計** | **498** | **分割3の動的候補全件を分類** |

## 1. 調査方法

- 分割3報告の498行を抽出し、分割6後の日本語辞書に対してTypeScript ASTで照合した。削除前は全498件が存在した。
- 本体・Productのソースとテストを全候補キーで完全一致検索し、完全一致参照は見つからなかった。動的参照は下表の呼び出し元と値の供給元を追跡した。
- Productの動的参照は `mapText.enterMotion.${key}.label` の3箇所（ToastWidgets、AmidakujiUi、SnipeTimerエディター）だけだった。値は共有 `enterMotions` 列挙に限定される。
- `使用中` は、動的な値の供給元が有限の配列・型・定義データに拘束され、その候補値が対象キーに到達するもの。`未使用の可能性が高い` は、値域から外れるか、該当suffix / 描画経路が存在しないもの。値域はすべて列挙可能で、判断保留はない。
- 各コードの値域根拠は次節、コードが付いた全候補キーと日本語文言は「使用中」「未使用の可能性が高い」の各表に列挙した。
- 元報告の統合exportパスを実際の定義に補正した: `navigation.*` は `NavigationSidebarNavigationMessages.ts`、`presets.*` は `NavigationSidebarPresetsMessages.ts`。

## 2. 動的参照パターンと値域・判定根拠

| ID | 動的参照・呼び出し元 | 値域と判定根拠 |
| --- | --- | --- |
| E01 | `appInfoEditor.features.<section>.{title,description}` — `AvailableFeaturesInfo.vue:7-8,80`; `section.id` は `layout`、`ui`、`gameScript` の固定値。 | 本体とProductの開発用manifestにレイアウト・UI・ゲームが登録され、3セクションの配列はいずれも空にならない。 |
| U01 | `appInfoEditor.features.<section>.empty` — `AvailableFeaturesInfo.vue:21-23,80`; 本体manifestは `coreManifest.ts:20-24`、Productは `devManifest.ts:8,88-96`。 | 0件のときだけ表示される。本体は3レイアウト・3ゲームを持ち、レイアウトはUIを登録する。Product開発用manifestも本体定義を含み追加するため、3セクションとも空にならない。 |
| E02 | `appInfoEditor.settings.generator.commentType.options.OneComme` — `GeneratorSettingsEditor.vue:24`; 選択値は `SettingsSchema.ts:7` の `commentModeTypes`。 | 選択値は `OneComme` のみで、候補キーに一致する。 |
| E03 | `categories.<category>.{label,description}` — `CategoryButton.vue:7-11`; `TopEventSection.vue:7-8`; `CategoryContentMap.ts:67`; `CategoryType.ts:7-20`。 | 値はイベント・アセット・設定カテゴリの有限定義から来る。対象候補値はE03のキー表に全列挙した。`dataPacks` は定義外（U02）。 |
| U02 | `categories.dataPacks.{label,description}` — `CategoryType.ts:7-20`; カテゴリUIの引数は `CategoryType`。 | `settingsCategoryLabel` は `jsonMerge`、`ui`、`orphans`、`cooldown`、`appInfo` のみで、イベント・アセットカテゴリにも `dataPacks` はない。残るコード内出現はコメントのみ。 |
| E04 | `characterService.cards.colorNames.<field>` — `CharacterColorCard.vue:23,59`; `colorFields` は `name`、`text`、`background`、`accent`。 | コンポーネントが4項目すべてを反復表示する。 |
| E05 | `commentTrigger.conditions.<condition>` — `CommentTriggerEditor.vue:19,50`; `OmikujiItemCriteria.vue:23`; 範囲は `CommentTriggerSchema.ts:17-24` と `CommentCriteriaSchema.ts:11-20`。 | コメント条件の値は `comment`、`access`、`gift`、`username`、`expression`。みくじ箱criteriaは `username`、`access`、`gift`、`syoken`、`count`、`comment`、`expression`。 |
| U03 | `commentTrigger.conditions.{service,timeRange,userId}.{label,description}` — E05と同じ `i18n-prefix` 呼び出しだが、渡す配列は `commentTriggerConditions` または `criteriaThresholdConditions` のみ。 | いずれの許容値にも `service`、`timeRange`、`userId` は含まれず、未知の保存値は表示前に除外される。 |
| E06 | `editorPreview.testComment.pickMode.<mode>` と `.themes.<theme>` — `TestComment.vue:59,69,156`; `COMMENT_THEME_KEYS` は `common/MockUser/comments/commentThemes.ts`。 | モードは `MOCK_USER_PICK_MODE_LABELS` のキー、テーマは有限の `COMMENT_THEME_KEYS`。候補の値はこれらの定義に含まれる。 |
| E07 | `editorUi.colorPicker.tabs.<key>` と `.fields.<field>` — `ColorPicker.vue:34,107`; タブIDは `ColorPicker/presets/index.ts`、フィールドは `editor/maps/parts/ColorPicker`。 | タブは `cute`、`cool`、`cyber`、`retro`、`dark`、`cozy`。フィールドは `accent`、`background`、`name`、`text`。 |
| E08 | `keyEditor.usage.events.<category>` — `KeyEditorUsage.vue:7`; 行は有限の `eventCategory` から生成。 | 値はイベントカテゴリ定数であり、候補にある各カテゴリ行をusage表が描画する。 |
| E09 | `keyEditor.warning.notes.<category>` — `KeyEditorWarning.vue:7`; prop型は `AssetCategoryType`。 | 動的キーに入る値は有限のアセットカテゴリのみ。 |
| E10 | `mapping.{usageCount,usageInUse}.{one,other}` — `IconKeyMappingPreview.vue:42`; `IconKeyMappingEditor.vue:70`; `CurrentIconList.vue:52`; `CharacterMappingEditor.vue:75`。 | 分岐は `count === 1 ? one : other` で、両値が到達可能。 |
| E11 | `mapText.characterEmotion.<emotion>.label` — `EmotionPresetButtons.vue:12,14`; `JsonMergeIconRemap.vue:23,34`; `CharacterEmotionSchema.ts:7` の `characterEmotions`。 | 有限値は `default`、`happy`、`surprised`、`sad`、`angry`、`thinking`。description候補はU04。 |
| U04 | `mapText.characterEmotion.<emotion>.description` — 表情の呼び出し箇所はすべて `.label` を使用（E11参照）。 | 表情の値域は6件と有限だが、`.description` suffixを読むソース・テストはない。 |
| E12 | `mapText.countComparison.<condition>` — `TriggerCount.vue:25`; 値は `CountCondition.ts:7` の `countComparisonConditions`。 | 有限値は `lowerBound`、`upperBound`、`equal`、`loop`。 |
| E13 | `mapText.countUnit.<unit>` — `TriggerCount.vue:13`; 値は `CountCondition.ts:18` の `countUnitConditions`。 | 有限値は `lc`、`tc`。 |
| E14 | `mapText.defaultPlaceholder.<key>.{label,short}` — `usePlaceholderEditor.ts:26-33`; short labelは `getDefaultPlaceholdersShortLabels.ts:12`; 元リストは `DefaultPlaceholders.ts:8-20`。 | 有限値は `viewer`、`upVote`、`follower`、`lc`、`commenter`、`syoken`、`user`、`userId`、`price`、`giftCount`、`tc`。 |
| E15 | `mapText.displayMode.<mode>.{label,description}` — `CommentVoiceSettings.vue:10-15`; `CommentVoiceCard.vue:17`; `DisplayModeSchema.ts:7` の `displayModes`。 | 有限値は `comment`、`voice`、`none`。label・descriptionの両方を読む。 |
| E16 | `mapText.enterMotion.<key>.label` — `CharacterStageSlotsEditor.vue:119`; `CommentBubbleEditor.vue:65`; `KujibikiPanelEditor.vue:24`; Productの `ToastWidgetsEditor.vue:61`、`AmidakujiUiEditor.vue:46`、`SnipeTimerEditor.vue:41`。 | 本体・Productの6エディターが共有 `EnterMotionSchema.ts:18-34` の `enterMotions` を使う。Product側に別の値域はない。 |
| E17 | `mapText.fontFamily.<key>` — `FontFamilyEditor.vue:65,108`; 元マップは `FontFamilyMap.ts`。 | エディターが有限の `fontFamilyMap` キーを反復し、`default` のみ除外する。候補値はすべてマップのキー。 |
| E18 | `mapText.gameMeta.<game>.{label,description}` — `AvailableFeaturesInfo.vue:72,74`; `GameScriptSettings.vue` の `i18n-prefix="mapText.gameMeta"`; `coreManifest.ts:20-24`。 | 本体ゲームIDは `GouseiSuika`、`CommentBot`、`UserTagRegister`。Product開発用manifestも本体ゲーム定義を含む。 |
| E19 | `mapText.gameOutputs.<game>.<name>` — `GameScriptParamFields.vue:66`; 出力名 `gouseisuika_points` は `GouseiSuika/meta.ts:5-13`。 | 出力にリテラルlabelがないため、有限の出力名に対して翻訳fallbackが実行される。 |
| E20 | `mapText.gameParams.<game>.<input>.{label,description,options}` — `GameScriptParamFields.vue:8-9,112`; metadataは `CommentBot/meta.ts`、`GouseiSuika/meta.ts`、`UserTagRegister/meta.ts`。 | 登録済み本体metadataのgame/input組が候補をすべて列挙する。`UserTagRegister.mode` optionsは `fixed`、`regex`。 |
| E21 | `mapText.loopMotion.<motion>.label` — `EmotionAnimationEditor.vue:16`; `LoopMotionMap.ts`; 値集合は `LoopMotionSchema.ts:9-27`。 | 17種類すべてを選択肢として描画する。description候補はU05。 |
| U05 | `mapText.loopMotion.<motion>.description` — ループモーションの呼び出し箇所はすべて `.label` を使用（E21参照）。 | 値域は17種類と有限だが、`.description` suffixを読むソース・テストはない。 |
| E22 | `mapText.omikujiControlCommand.<command>.{label,description}` — `OmikujiItemEditor.vue:35,83`; `OmikujiItemSchema.ts:57` の `omikujiControlCommands`。 | 有限値は `return` と `continue`。label・descriptionともに読まれる。 |
| E23 | `mapText.omikujiItemKind.<kind>.{label,description}` — `OmikujiItemEditor.vue:15,84`; `OmikujiItemSchema.ts:12` の `omikujiItemKinds`。 | 有限値は `scenario` と `control`。label・descriptionともに読まれる。 |
| E24 | `mapText.reactionCondition.<condition>.{label,description}` — `ReactionTriggerEditor.vue:27,33`; `ReactionTriggerSchema.ts:23` の `reactionConditions`。 | 有限値は `milestone`、`burstSustain`、`equal`、`burstReach`、`burstDrop`。選択肢と選択中conditionの説明を読む。 |
| E25 | `mapText.scenarioStepKind.<kind>.{label,description}` — `ScenarioStepItem.vue:16`; `stepChoiceI18nBase()` は `stepChoice.ts:27-28`。 | 値は固定シナリオステップ種別。`commentBubble` は `message` baseへ、他の選択肢は自身のkindへ変換する。候補行に到達値を列挙した。 |
| E26 | `mapText.serviceCondition.<comparison>.{label,description}` — `ServiceTriggerCondition.vue:12,96-97`; `ServiceTriggerSchema.ts:11` の `serviceConditions`。 | 有限値は `changed`、`increased`、`decreased`、`greaterThanPeak`、`lowerBound`、`upperBound`、`equal`、`loop`。`greaterThanPeak` は `hasPeak` がtrueのUIで到達する。 |
| E27 | `mapText.sound.<key>` — `SoundSettings.vue:7`; `SoundMap.ts` の `soundMap`。 | sound selectorが反復する `soundMap` の20キーが有限値域。 |
| E28 | `mapText.syokenCondition.<condition>.label` — `TriggerSyoken.vue:12`; `SyokenCondition.ts:7` の `syokenConditions`。 | 有限値は `syoken`、`again`、`firstVisit`。 |
| E29 | `mapText.uiKind.<kind>.{label,description}` — `UiEditor.vue:61-62`; `TopUiSection.vue:22,24`; UI kind mapとmanifest登録。 | 本体候補の値は `characterStage`、`commentBubble`、`gameRanking`、`kujibikiPanel`。Product固有UI名はこれらの本体キーを参照しない。 |
| E30 | `mapText.uiLayout.<layout>.{label,description}` — `LayoutEditor.vue:13,17,21`; `uiRegistry.ts:16`; `coreManifest.ts:20-24`。 | 本体候補のlayout値は `commentBubble`、`gameRanking`、`kujibikiPanel`。Product開発用manifestにも本体layoutsが含まれる。 |
| E31 | `navigation.groups.<group>` — `DataCategories.vue:11`; `SettingsCategories.vue:8`; `useCategoryUtils.ts:57-72`。 | 有限group IDは `assets`、`check`、`events`、`other`、`ui`。 |
| E32 | `presetImport.{conflicts,itemCount,totalItems}.{one,other}` — `ConflictsList.vue:5`; `CategoryConfigSection.vue:14`; `ConfigImportModal.vue:14`。 | いずれも1件なら `one`、それ以外は `other` を選ぶ。 |
| E33 | `presets.<category>.<id>.{label,description}` — `useSidebarPreset.ts:20-25`; resolverは `editor/presets/index.ts:15-26` と各preset定義。 | 閉じたcategory/ID組: characters=`basic,cool,dark`; comments=`omikuji,excludeUser,fortune,greeting,dice`; mikuji=`omikuji5,fortune,coinToss`; placeholders=`luckyColor,luckyItem,cheerWord`; reactions=`maxLevel,heartBurst`; scenarios=`thanks,cheer`; services=`upVotePeak,viewerEvery10,followerUp`; timers=`hourlyChime,reminder,viewerWordParty`。`services.elapsed60`はU09。 |
| U09 | `presets.services.elapsed60.{label,description}` — `useSidebarPreset.ts:20-25` は `getPresets(category)` の結果だけからkeyを組み立てる。現行定義は `editor/presets/services.ts`。 | 現行service preset IDは `upVotePeak`、`viewerEvery10`、`followerUp`。`elapsed60` は `servicePresets` にもProduct codeにも存在しない。 |
| E34 | `saveIssues.{count,title}.{one,other}` — `confirmSaveWithIssues.ts:20,25`。 | 分岐は `count === 1 ? one : other`。 |
| E35 | `scenarioStep.wordParty.<mode>` — `WordPartySettings.vue:23,78`; `REPEAT_MODES`。 | 有限値は `none`、`fixed`、`viewer`、`upVote`。 |
| E36 | `serviceTrigger.conditions.<condition>` — `ServiceTrigger.vue:10-13`; `ServiceTriggerSchema.ts:38` の `serviceTriggerConditions`。 | 有限値は `upVote`、`viewer`、`follower`。 |
| E37 | `shell.generator.background.<key>` — `GeneratorStage.vue:53,87`。 | ボタンは `checker`、`dark`、`light` のみ。`green` はstyle定義のみで選択肢にない。 |
| E38 | `timerInterval.presets.s<seconds>` — `TimerIntervalEditor.vue:154`; `intervalPresets` は153行。 | 有限値は秒数 `30`、`60`、`120`、`180`、`300`、`600`、`900`、`1800`、`3600`。 |
| E39 | `triggerAccess.conditions.<condition>.label` — `TriggerAccess.vue:16`; `AccessCondition.ts:7` の `accessConditions`。 | 有限値は `basic`、`member`、`moderator`、`owner`、`anonymous`。読むのは `.label` のみ。descriptionはU06。 |
| U06 | `triggerAccess.conditions.<condition>.description` — アクセス条件の参照箇所はすべて `.label`（E39参照）。 | 5条件の値域は有限だが、`.description` suffixを読むソース・テストはない。 |
| E40 | `triggerGift.{kinds,conditions}.<value>.label` — `TriggerGift.vue:13,32`; `GiftCondition.ts:7-29` の `giftKinds` と `giftConditions`。 | kindsは `paid`、`free`、`member`。conditionsは `all`、`blue`、`lightBlue`、`green`、`yellow`、`orange`、`pink`、`red`、`purple`。読むのは `.label` のみ。descriptionはU07。 |
| U07 | `triggerGift.{kinds,conditions}.<value>.description` — gift kind・conditionの参照箇所はすべて `.label`（E40参照）。 | 合計12値の値域は有限だが、`.description` suffixを読むソース・テストはない。 |
| E41 | `uiSettings.characterStage.slots.<axis|anchor>` — `CharacterStageSlotsEditor.vue:29-30,77,82`。 | 軸は `axisX`、`axisY`。anchorは `bottom`、`bottomLeft`、`bottomRight`、`center`、`left`、`right`、`top`、`topLeft`、`topRight`。 |
| E42 | `uiSettings.commentBubble.preview.<sample>` — `CommentBubblePreview.vue:63-64`。 | 有限の `sampleKeys` は `sample1`、`sample2`。 |
| E43 | `uiSettings.fontFamily.categories.<category>` — `FontFamilyEditor.vue:29`; 固定カテゴリタブ。 | 候補行が示す6つのcategory keyをタブが列挙し、ユーザー入力由来の値はない。 |
| E44 | `uiSettings.gameRanking.sortOrder.options.<key>` — `GameRankingEditor.vue:50,56`; `GameRankingSchema.ts` の `rankingSortOrders`。 | 有限値は `high`、`low`、`new`。 |
| E45 | `uiSettings.slots.<uiKey>.<slot>.{title,description}` — `MessageSettings.vue:35-37,91-94`; `BotMessageSlotMap.ts` の `UiMessageSpecs` とslot maps。 | 到達する候補は `gameRanking` または `kujibikiPanel`。slot名は `RankingSlotMap` / `KujibikiSlotMap` のkey。characterStageのgeneric候補はU08。 |
| U08 | `uiSettings.slots.characterStage.<slot>.{title,description}` — `MessageSettings.vue:26-28,91`; `uiEditorAttachments.ts:13-17`; `CharacterStageSlotsEditor.vue`。 | CharacterStageには常に専用 `slotsEditor` が登録されるため、MessageSettingsのgeneric `slotMetas` 分岐を通らない。Productも本体attachmentを使う。専用editorが静的参照する6つの`.title`キーは今回の候補外で、保持している。 |

### Product側の確認

- `products/src` のソース・テストで全候補名前空間を再検索した。候補キーの静的な完全一致と、`i18n-prefix` 経由の候補参照は見つからなかった。
- 共有 `mapText.enterMotion` のみ3つのProductエディターから参照されている（`products/src/ui/bot/ToastWidgets/editor/ToastWidgetsEditor.vue:60-61`、`products/src/ui/user/AmidakujiUi/editor/AmidakujiUiEditor.vue:46`、`products/src/ui/counter/SnipeTimer/editor/SnipeTimerEditor.vue:41`）。各エディターの選択肢は `enterMotions` を使用し、候補の対象値に到達するため保持した。
- Product側の翻訳ファイルやソースは変更していない。

## 3. 未使用の可能性が高い（67件・削除済み）

| 区分 | キー | 文言ファイル | 日本語文言 | 根拠 |
| --- | --- | --- | --- | --- |
| 未使用の可能性が高い | `appInfoEditor.features.gameScript.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なスクリプトはありません | U01 |
| 未使用の可能性が高い | `appInfoEditor.features.layout.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なレイアウトはありません | U01 |
| 未使用の可能性が高い | `appInfoEditor.features.ui.empty` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 利用可能なUIはありません | U01 |
| 未使用の可能性が高い | `categories.dataPacks.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 配布データパックを読み込む | U02 |
| 未使用の可能性が高い | `categories.dataPacks.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | データパック | U02 |
| 未使用の可能性が高い | `commentTrigger.conditions.service.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信サイトで判定 | U03 |
| 未使用の可能性が高い | `commentTrigger.conditions.service.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信プラットフォーム | U03 |
| 未使用の可能性が高い | `commentTrigger.conditions.timeRange.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定した時間帯で判定 | U03 |
| 未使用の可能性が高い | `commentTrigger.conditions.timeRange.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 時間帯 | U03 |
| 未使用の可能性が高い | `commentTrigger.conditions.userId.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定したユーザーIDで判定 | U03 |
| 未使用の可能性が高い | `commentTrigger.conditions.userId.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザーID | U03 |
| 未使用の可能性が高い | `mapText.characterEmotion.angry.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 怒りの表情 | U04 |
| 未使用の可能性が高い | `mapText.characterEmotion.default.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 標準の表情 | U04 |
| 未使用の可能性が高い | `mapText.characterEmotion.happy.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 喜びの表情 | U04 |
| 未使用の可能性が高い | `mapText.characterEmotion.sad.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 悲しみの表情 | U04 |
| 未使用の可能性が高い | `mapText.characterEmotion.surprised.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 驚きの表情 | U04 |
| 未使用の可能性が高い | `mapText.characterEmotion.thinking.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 考え込む表情 | U04 |
| 未使用の可能性が高い | `mapText.loopMotion.bounce.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上下に跳ね続ける | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.combo.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 喜びを表現する複合ループアニメーション | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.flash.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 素早く点滅を繰り返す | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.gentle.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 深呼吸のようにゆったり拡大縮小する | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.headShake.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 首を横に振るような動き | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.jello.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゼリーのようにぷるぷる揺れる | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.joyful.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 楽しそうにぴょこぴょこ動く | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.none.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ループアニメーションなし | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.pulse.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゆっくり拡大縮小・明滅を繰り返す | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.rotate.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 時計回りに回転し続ける | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.rotateR.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 反時計回りに回転し続ける | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.rubberBand.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゴムのように伸び縮みする | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.shake.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右に小刻みに揺れる | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.swing.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ブランコのように左右に揺れる | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.tada.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 強調するように揺れる | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.tilt.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右に少し傾き続ける | U05 |
| 未使用の可能性が高い | `mapText.loopMotion.wobble.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 全体が大きくゆがみながら揺れる | U05 |
| 未使用の可能性が高い | `presets.services.elapsed60.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 配信開始から60分後に通知 | U09 |
| 未使用の可能性が高い | `presets.services.elapsed60.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 配信1時間 | U09 |
| 未使用の可能性が高い | `triggerAccess.conditions.anonymous.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 匿名ユーザー | U06 |
| 未使用の可能性が高い | `triggerAccess.conditions.basic.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 以下のどれにも該当しないユーザー | U06 |
| 未使用の可能性が高い | `triggerAccess.conditions.member.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | YouTubeなどのメンバーシップ | U06 |
| 未使用の可能性が高い | `triggerAccess.conditions.moderator.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | モデレーター権限を持つユーザー | U06 |
| 未使用の可能性が高い | `triggerAccess.conditions.owner.description` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 配信者本人 | U06 |
| 未使用の可能性が高い | `triggerGift.conditions.all.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 金額を問わないすべてのギフト（無料・メンバー／サブスクを含む） | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.blue.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円未満の小額ギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.green.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 500円以上1000円未満のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.lightBlue.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円以上500円未満のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.orange.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 2000円以上5000円未満のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.pink.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 5000円以上10000円未満のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.purple.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 20000円以上の超高額ギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.red.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 10000円以上20000円未満の高額ギフト | U07 |
| 未使用の可能性が高い | `triggerGift.conditions.yellow.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 1000円以上2000円未満のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.kinds.free.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | お茶など、無料のギフト | U07 |
| 未使用の可能性が高い | `triggerGift.kinds.member.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | メンバーシップ・サブスクの加入やギフト | U07 |
| 未使用の可能性が高い | `triggerGift.kinds.paid.description` | `src/i18n/editor/ja/events/TriggerGift.ts` | 収益になるギフト（スパチャ・ジュエル・ビッツなど） | U07 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.anchor.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X・Yが、キャラ画像のどの点か(例: bottomRight)。空なら既定値 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.clearPrevious.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | true なら、これまでの表示を消してから表示する | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.motion.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | モーションのキー(例: fade, slideUp)。空なら既定値 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.motionDuration.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 登場・退場のモーションの秒数。0.4〜5(小さいほど速い)。空なら 1 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.scale.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 1 が標準。空なら 1 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.seconds.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0 は無期限。空なら既定値 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.xMax.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%) | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.xMax.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X 最大 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.xMin.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。最小と最大が同じなら固定、違えば範囲内でランダム | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.xMin.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X 最小 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.yMax.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%) | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.yMax.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y 最大 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.yMin.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。画面上端が 0 | U08 |
| 未使用の可能性が高い | `uiSettings.slots.characterStage.yMin.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y 最小 | U08 |

## 4. 使用中（431件・保持）

| 区分 | キー | 文言ファイル | 日本語文言 | 根拠 |
| --- | --- | --- | --- | --- |
| 使用中 | `appInfoEditor.features.gameScript.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | 複雑な処理でミニゲーム等を実現します | E01 |
| 使用中 | `appInfoEditor.features.gameScript.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | スクリプト | E01 |
| 使用中 | `appInfoEditor.features.layout.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | UIの配置プリセット | E01 |
| 使用中 | `appInfoEditor.features.layout.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | レイアウト | E01 |
| 使用中 | `appInfoEditor.features.ui.description` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | ジェネレーターで表示できるUI | E01 |
| 使用中 | `appInfoEditor.features.ui.title` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | UI(アイテム) | E01 |
| 使用中 | `appInfoEditor.settings.generator.commentType.options.OneComme` | `src/i18n/editor/ja/apps/AppInfoEditor.ts` | わんコメ | E02 |
| 使用中 | `categories.appInfo.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ジェネレーターとエディターの機能と制御 | E03 |
| 使用中 | `categories.appInfo.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 設定 / アプリ情報 | E03 |
| 使用中 | `categories.comments.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | チャット内容やユーザー情報を基に発動 | E03 |
| 使用中 | `categories.comments.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | コメントイベント | E03 |
| 使用中 | `categories.cooldown.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | すべてのおみくじのクールダウンを一覧・調整 | E03 |
| 使用中 | `categories.cooldown.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | クールダウン一覧 | E03 |
| 使用中 | `categories.jsonMerge.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ビルド時にJSONファイルをマージして出力 | E03 |
| 使用中 | `categories.jsonMerge.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | JSONマージ(Dev) | E03 |
| 使用中 | `categories.mikuji.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | おみくじの内容を設定 | E03 |
| 使用中 | `categories.orphans.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | イベントから辿れないアイテムを検索・削除 | E03 |
| 使用中 | `categories.orphans.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 使われていないアイテム | E03 |
| 使用中 | `categories.pads.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | LiveConsoleのポン出しボタンで発動 | E03 |
| 使用中 | `categories.pads.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | ポン出しイベント | E03 |
| 使用中 | `categories.placeholders.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | コメントやタイマーで使うプレースホルダーを設定 | E03 |
| 使用中 | `categories.placeholders.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | プレースホルダー | E03 |
| 使用中 | `categories.reactions.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 視聴者のリアクションで発動 | E03 |
| 使用中 | `categories.reactions.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | リアクションイベント(Youtube) | E03 |
| 使用中 | `categories.scenarios.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | BOTコメントやWordPartyのプリセットを作成 | E03 |
| 使用中 | `categories.scenarios.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | シナリオ | E03 |
| 使用中 | `categories.services.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 視聴者数や高評価数の変化で発動 | E03 |
| 使用中 | `categories.services.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 配信数値イベント | E03 |
| 使用中 | `categories.timers.description` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | 指定時間の経過後に自動発動 | E03 |
| 使用中 | `categories.timers.label` | `src/i18n/editor/ja/category/NavigationSidebarCategoriesMessages.ts` | タイマーイベント | E03 |
| 使用中 | `characterService.cards.colorNames.accent` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | アクセント | E04 |
| 使用中 | `characterService.cards.colorNames.background` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 背景 | E04 |
| 使用中 | `characterService.cards.colorNames.name` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 名前 | E04 |
| 使用中 | `characterService.cards.colorNames.text` | `src/i18n/editor/ja/apps/AppItemsCharacters.ts` | 本文 | E04 |
| 使用中 | `commentTrigger.conditions.access.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信者・モデレーターなどを判定 | E05 |
| 使用中 | `commentTrigger.conditions.access.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザーの役職 | E05 |
| 使用中 | `commentTrigger.conditions.comment.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャット内のキーワードで判定 | E05 |
| 使用中 | `commentTrigger.conditions.comment.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャットワード | E05 |
| 使用中 | `commentTrigger.conditions.count.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 配信枠・ユーザーごとのコメント数で判定 | E05 |
| 使用中 | `commentTrigger.conditions.count.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | チャット数 | E05 |
| 使用中 | `commentTrigger.conditions.expression.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 式の評価結果で判定 | E05 |
| 使用中 | `commentTrigger.conditions.expression.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 判定式 | E05 |
| 使用中 | `commentTrigger.conditions.gift.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ギフトの種類や金額で判定 | E05 |
| 使用中 | `commentTrigger.conditions.gift.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ギフト | E05 |
| 使用中 | `commentTrigger.conditions.syoken.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 初見ユーザーと配信中の初回コメントを判定 | E05 |
| 使用中 | `commentTrigger.conditions.syoken.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 初見判定ちゃん | E05 |
| 使用中 | `commentTrigger.conditions.username.description` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | 指定したユーザー名で判定 | E05 |
| 使用中 | `commentTrigger.conditions.username.label` | `src/i18n/editor/ja/events/CommentTriggerEditor.ts` | ユーザー名 | E05 |
| 使用中 | `editorPreview.testComment.pickMode.even` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 均等 | E06 |
| 使用中 | `editorPreview.testComment.pickMode.regular` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 常連あり | E06 |
| 使用中 | `editorPreview.testComment.themes.chat` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 雑談 | E06 |
| 使用中 | `editorPreview.testComment.themes.cooking` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 料理 | E06 |
| 使用中 | `editorPreview.testComment.themes.craft` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | お絵描き・作業 | E06 |
| 使用中 | `editorPreview.testComment.themes.game` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | ゲーム | E06 |
| 使用中 | `editorPreview.testComment.themes.music` | `src/i18n/editor/ja/preview/EditorPreviewMessages.ts` | 歌・音楽 | E06 |
| 使用中 | `editorUi.colorPicker.fields.accent` | `src/i18n/ui/ja/EditorUiMessages.ts` | アクセント | E07 |
| 使用中 | `editorUi.colorPicker.fields.background` | `src/i18n/ui/ja/EditorUiMessages.ts` | 背景色 | E07 |
| 使用中 | `editorUi.colorPicker.fields.name` | `src/i18n/ui/ja/EditorUiMessages.ts` | 名前の色 | E07 |
| 使用中 | `editorUi.colorPicker.fields.text` | `src/i18n/ui/ja/EditorUiMessages.ts` | テキストの色 | E07 |
| 使用中 | `editorUi.colorPicker.tabs.cool` | `src/i18n/ui/ja/EditorUiMessages.ts` | クール | E07 |
| 使用中 | `editorUi.colorPicker.tabs.cozy` | `src/i18n/ui/ja/EditorUiMessages.ts` | ほのぼの | E07 |
| 使用中 | `editorUi.colorPicker.tabs.cute` | `src/i18n/ui/ja/EditorUiMessages.ts` | キュート | E07 |
| 使用中 | `editorUi.colorPicker.tabs.cyber` | `src/i18n/ui/ja/EditorUiMessages.ts` | サイバー | E07 |
| 使用中 | `editorUi.colorPicker.tabs.dark` | `src/i18n/ui/ja/EditorUiMessages.ts` | ダーク | E07 |
| 使用中 | `editorUi.colorPicker.tabs.retro` | `src/i18n/ui/ja/EditorUiMessages.ts` | レトロ | E07 |
| 使用中 | `keyEditor.usage.events.comments` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | コメントイベント | E08 |
| 使用中 | `keyEditor.usage.events.pads` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | ポン出しイベント | E08 |
| 使用中 | `keyEditor.usage.events.reactions` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | リアクションイベント | E08 |
| 使用中 | `keyEditor.usage.events.services` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | 配信数値イベント | E08 |
| 使用中 | `keyEditor.usage.events.timers` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | タイマーイベント | E08 |
| 使用中 | `keyEditor.warning.notes.characters` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このキャラクターを使っているステップ(みくじ箱・シナリオ)が自動的に更新されます。 | E09 |
| 使用中 | `keyEditor.warning.notes.mikuji` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このみくじ箱を指定しているイベントの設定が自動的に更新されます。 | E09 |
| 使用中 | `keyEditor.warning.notes.placeholders` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このプレースホルダーを使っているメッセージや他のプレースホルダーの内容が自動的に更新されます。 | E09 |
| 使用中 | `keyEditor.warning.notes.scenarios` | `src/i18n/editor/ja/helpers/keyEditorMessages.ts` | このシナリオを呼び出しているステップが自動的に更新されます。 | E09 |
| 使用中 | `mapping.usageCount.one` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所 | E10 |
| 使用中 | `mapping.usageCount.other` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所 | E10 |
| 使用中 | `mapping.usageInUse.one` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所で使用中 | E10 |
| 使用中 | `mapping.usageInUse.other` | `src/i18n/editor/ja/helpers/CharacterChangerMessages.ts` | {count}箇所で使用中 | E10 |
| 使用中 | `mapText.characterEmotion.angry.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 怒り | E11 |
| 使用中 | `mapText.characterEmotion.default.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | デフォルト | E11 |
| 使用中 | `mapText.characterEmotion.happy.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 嬉しい | E11 |
| 使用中 | `mapText.characterEmotion.sad.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 悲しみ | E11 |
| 使用中 | `mapText.characterEmotion.surprised.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 驚き | E11 |
| 使用中 | `mapText.characterEmotion.thinking.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 考え中 | E11 |
| 使用中 | `mapText.countComparison.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 等しい | E12 |
| 使用中 | `mapText.countComparison.loop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ループ | E12 |
| 使用中 | `mapText.countComparison.lowerBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上 | E12 |
| 使用中 | `mapText.countComparison.upperBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下 | E12 |
| 使用中 | `mapText.countUnit.lc.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 配信枠のコメント数 | E13 |
| 使用中 | `mapText.countUnit.tc.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 個人コメント数（総数） | E13 |
| 使用中 | `mapText.defaultPlaceholder.commenter.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントをしたユーザー数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.commenter.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【コメント数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.follower.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | チャンネルの登録者数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.follower.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【登録数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.giftCount.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | ギフトの個数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.giftCount.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【メンバーギフト数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.lc.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 配信枠のコメント数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.lc.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【配信コメント数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.price.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | ギフト金額 | E14 |
| 使用中 | `mapText.defaultPlaceholder.price.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ギフト金額】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.syoken.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 初見さんの数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.syoken.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【初見数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.tc.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 個人コメント数(総数) | E14 |
| 使用中 | `mapText.defaultPlaceholder.tc.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【個人総コメント数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.upVote.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 現在の枠の高評価数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.upVote.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【高評価数】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.user.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントしたユーザー | E14 |
| 使用中 | `mapText.defaultPlaceholder.user.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ユーザー名】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.userId.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | コメントしたユーザーID | E14 |
| 使用中 | `mapText.defaultPlaceholder.userId.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【ユーザーID】 | E14 |
| 使用中 | `mapText.defaultPlaceholder.viewer.label` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 現在の枠の視聴ユーザー数 | E14 |
| 使用中 | `mapText.defaultPlaceholder.viewer.short` | `src/i18n/editor/ja/maps/EngineMapMessages.ts` | 【同時接続数】 | E14 |
| 使用中 | `mapText.displayMode.comment.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | わんコメへの投稿と音声読み上げ | E15 |
| 使用中 | `mapText.displayMode.comment.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | わんコメ投稿 | E15 |
| 使用中 | `mapText.displayMode.none.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | コメント投稿・音声読み上げを行わない | E15 |
| 使用中 | `mapText.displayMode.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 読み上げしない | E15 |
| 使用中 | `mapText.displayMode.voice.description` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | コメントを投稿せず、音声読み上げのみ | E15 |
| 使用中 | `mapText.displayMode.voice.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 読み上げのみ | E15 |
| 使用中 | `mapText.enterMotion.backInDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から弾むように登場 | E16 |
| 使用中 | `mapText.enterMotion.backInUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から弾むように登場 | E16 |
| 使用中 | `mapText.enterMotion.bounce.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | バウンスして登場 | E16 |
| 使用中 | `mapText.enterMotion.fade.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | フェード | E16 |
| 使用中 | `mapText.enterMotion.flipInY.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | Y軸フリップ | E16 |
| 使用中 | `mapText.enterMotion.flipX.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | X軸フリップ | E16 |
| 使用中 | `mapText.enterMotion.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | なし | E16 |
| 使用中 | `mapText.enterMotion.rotateIn.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 回転して登場 | E16 |
| 使用中 | `mapText.enterMotion.slideDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から下へ | E16 |
| 使用中 | `mapText.enterMotion.slideLeft.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 右から左へ | E16 |
| 使用中 | `mapText.enterMotion.slideRight.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左から右へ | E16 |
| 使用中 | `mapText.enterMotion.slideUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から上へ | E16 |
| 使用中 | `mapText.enterMotion.zoomIn.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 拡大して登場 | E16 |
| 使用中 | `mapText.enterMotion.zoomInDown.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 上から拡大して登場 | E16 |
| 使用中 | `mapText.enterMotion.zoomInUp.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 下から拡大して登場 | E16 |
| 使用中 | `mapText.fontFamily.bizUdGothic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | BIZ UDGothic | E17 |
| 使用中 | `mapText.fontFamily.delaGothicOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Dela Gothic One | E17 |
| 使用中 | `mapText.fontFamily.dotGothic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | DotGothic16 | E17 |
| 使用中 | `mapText.fontFamily.hachiMaruPop` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Hachi Maru Pop | E17 |
| 使用中 | `mapText.fontFamily.kaiseiDecol` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kaisei Decol | E17 |
| 使用中 | `mapText.fontFamily.kiwiMaru` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kiwi Maru | E17 |
| 使用中 | `mapText.fontFamily.kleeOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Klee One | E17 |
| 使用中 | `mapText.fontFamily.kosugiMaru` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Kosugi Maru | E17 |
| 使用中 | `mapText.fontFamily.lineSeedJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | LINE Seed JP | E17 |
| 使用中 | `mapText.fontFamily.mochiyPop` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Mochiy Pop One | E17 |
| 使用中 | `mapText.fontFamily.mplus1p` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS 1p | E17 |
| 使用中 | `mapText.fontFamily.mplus2` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS 2 | E17 |
| 使用中 | `mapText.fontFamily.mplusRounded1c` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | M PLUS Rounded 1c | E17 |
| 使用中 | `mapText.fontFamily.newTegomin` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | New Tegomin | E17 |
| 使用中 | `mapText.fontFamily.notoSansJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Noto Sans JP | E17 |
| 使用中 | `mapText.fontFamily.notoSerifJp` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Noto Serif JP | E17 |
| 使用中 | `mapText.fontFamily.pottaOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Potta One | E17 |
| 使用中 | `mapText.fontFamily.rampartOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Rampart One | E17 |
| 使用中 | `mapText.fontFamily.reggaeOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Reggae One | E17 |
| 使用中 | `mapText.fontFamily.rocknrollOne` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | RocknRoll One | E17 |
| 使用中 | `mapText.fontFamily.shipporiMincho` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Shippori Mincho | E17 |
| 使用中 | `mapText.fontFamily.stick` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Stick | E17 |
| 使用中 | `mapText.fontFamily.wdxlLubrifont` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | WDXL Lubrifont JP N | E17 |
| 使用中 | `mapText.fontFamily.yujiMai` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Yuji Mai | E17 |
| 使用中 | `mapText.fontFamily.yuseiMagic` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Yusei Magic | E17 |
| 使用中 | `mapText.fontFamily.zenAntique` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Antique | E17 |
| 使用中 | `mapText.fontFamily.zenKurenaido` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Kurenaido | E17 |
| 使用中 | `mapText.fontFamily.zenOldMincho` | `src/i18n/editor/ja/maps/CommonMapMessages.ts` | Zen Old Mincho | E17 |
| 使用中 | `mapText.gameMeta.CommentBot.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | BOTとしてわんコメにコメントを自動投稿する拡張スクリプト | E18 |
| 使用中 | `mapText.gameMeta.CommentBot.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントBOT | E18 |
| 使用中 | `mapText.gameMeta.GouseiSuika.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 米兜科技 - 合成大西瓜風のおみくじ | E18 |
| 使用中 | `mapText.gameMeta.GouseiSuika.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スイカジェネレーター | E18 |
| 使用中 | `mapText.gameMeta.UserTagRegister.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントをきっかけに、ユーザーのタグ（属性）を自動登録する拡張スクリプト | E18 |
| 使用中 | `mapText.gameMeta.UserTagRegister.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ユーザータグ登録 | E18 |
| 使用中 | `mapText.gameOutputs.GouseiSuika.gouseisuika_points` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 得点 | E19 |
| 使用中 | `mapText.gameParams.CommentBot.comments.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | カンマ区切りで指定。空欄ならテーマから選びます | E20 |
| 使用中 | `mapText.gameParams.CommentBot.comments.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメント | E20 |
| 使用中 | `mapText.gameParams.CommentBot.name.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 空欄ならランダム | E20 |
| 使用中 | `mapText.gameParams.CommentBot.name.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿者名 | E20 |
| 使用中 | `mapText.gameParams.CommentBot.theme.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿するコメントの種類 | E20 |
| 使用中 | `mapText.gameParams.CommentBot.theme.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | テーマ | E20 |
| 使用中 | `mapText.gameParams.CommentBot.users.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 投稿者の人数 (範囲外は自動で丸めます) | E20 |
| 使用中 | `mapText.gameParams.CommentBot.users.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 人数 | E20 |
| 使用中 | `mapText.gameParams.GouseiSuika.life.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ゲームのライフ (1〜99)。空欄なら 3 | E20 |
| 使用中 | `mapText.gameParams.GouseiSuika.life.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ライフ | E20 |
| 使用中 | `mapText.gameParams.GouseiSuika.mode.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 遊ぶ果物の種類 | E20 |
| 使用中 | `mapText.gameParams.GouseiSuika.mode.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | モード | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.key.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 登録先の分類名 (例: 都道府県、誕生日) | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.key.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | タグのキー | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.mode.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値を登録するか、コメントから正規表現で抽出するか | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.mode.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 値の決め方 | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.mode.options.fixed` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値 | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.mode.options.regex` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 正規表現で抽出 | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.pattern.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | コメントから値を抽出する正規表現。キャプチャグループ1が登録値になります | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.pattern.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 正規表現 | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.value.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 値の決め方が「固定値」のときに登録する値 | E20 |
| 使用中 | `mapText.gameParams.UserTagRegister.value.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 固定値 | E20 |
| 使用中 | `mapText.loopMotion.bounce.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | バウンド | E21 |
| 使用中 | `mapText.loopMotion.combo.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | よろこび | E21 |
| 使用中 | `mapText.loopMotion.flash.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 高速明滅 | E21 |
| 使用中 | `mapText.loopMotion.gentle.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゆったり（呼吸） | E21 |
| 使用中 | `mapText.loopMotion.headShake.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 首振り | E21 |
| 使用中 | `mapText.loopMotion.jello.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゼリー | E21 |
| 使用中 | `mapText.loopMotion.joyful.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ぴょこぴょこ | E21 |
| 使用中 | `mapText.loopMotion.none.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | なし | E21 |
| 使用中 | `mapText.loopMotion.pulse.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 点滅 | E21 |
| 使用中 | `mapText.loopMotion.rotate.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 回転（時計回り） | E21 |
| 使用中 | `mapText.loopMotion.rotateR.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 逆回転 | E21 |
| 使用中 | `mapText.loopMotion.rubberBand.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | ゴムバンド | E21 |
| 使用中 | `mapText.loopMotion.shake.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 小刻みシェイク | E21 |
| 使用中 | `mapText.loopMotion.swing.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 左右揺れ | E21 |
| 使用中 | `mapText.loopMotion.tada.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | タダ！ | E21 |
| 使用中 | `mapText.loopMotion.tilt.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 傾き | E21 |
| 使用中 | `mapText.loopMotion.wobble.label` | `src/i18n/editor/ja/maps/CharacterMapMessages.ts` | 大きく揺れ | E21 |
| 使用中 | `mapText.omikujiControlCommand.continue.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、次のイベントへ進む | E22 |
| 使用中 | `mapText.omikujiControlCommand.continue.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 次のイベントへ進む(continue) | E22 |
| 使用中 | `mapText.omikujiControlCommand.return.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、このイベントの処理を終了 | E22 |
| 使用中 | `mapText.omikujiControlCommand.return.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 処理を終了する(return) | E22 |
| 使用中 | `mapText.omikujiItemKind.control.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオを実行せず、処理の流れを制御 | E23 |
| 使用中 | `mapText.omikujiItemKind.control.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 処理を制御する | E23 |
| 使用中 | `mapText.omikujiItemKind.scenario.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 下記の内容をわんコメやジェネレーターに表示 | E23 |
| 使用中 | `mapText.omikujiItemKind.scenario.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ実行 | E23 |
| 使用中 | `mapText.reactionCondition.burstDrop.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベル以下になった瞬間に1回だけ発火 | E24 |
| 使用中 | `mapText.reactionCondition.burstDrop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | レベルダウン時 | E24 |
| 使用中 | `mapText.reactionCondition.burstReach.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベルに達した瞬間に1回だけ発火 | E24 |
| 使用中 | `mapText.reactionCondition.burstReach.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | レベルアップ時 | E24 |
| 使用中 | `mapText.reactionCondition.burstSustain.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定レベル以上で、n回押されるたびに発火 | E24 |
| 使用中 | `mapText.reactionCondition.burstSustain.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増加した(レベル参照) | E24 |
| 使用中 | `mapText.reactionCondition.equal.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 累計が指定値に一致したとき1回だけ発火 | E24 |
| 使用中 | `mapText.reactionCondition.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と等しい | E24 |
| 使用中 | `mapText.reactionCondition.milestone.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 累計がnの倍数に達するたびに発火（例：100回ごと） | E24 |
| 使用中 | `mapText.reactionCondition.milestone.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増加した | E24 |
| 使用中 | `mapText.scenarioStepKind.gameScript.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スクリプトやミニゲームを呼び出す | E25 |
| 使用中 | `mapText.scenarioStepKind.gameScript.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | スクリプト | E25 |
| 使用中 | `mapText.scenarioStepKind.message.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | おみくじBOTに表示するテキスト | E25 |
| 使用中 | `mapText.scenarioStepKind.message.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | メッセージ | E25 |
| 使用中 | `mapText.scenarioStepKind.scenarioCall.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 登録済みのシナリオを呼び出す | E25 |
| 使用中 | `mapText.scenarioStepKind.scenarioCall.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ | E25 |
| 使用中 | `mapText.scenarioStepKind.sound.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | シナリオ実行時に再生する効果音 | E25 |
| 使用中 | `mapText.scenarioStepKind.sound.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | サウンド | E25 |
| 使用中 | `mapText.scenarioStepKind.variable.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 変数の代入・計算・スクリプト評価を実行 | E25 |
| 使用中 | `mapText.scenarioStepKind.variable.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 評価ブロック | E25 |
| 使用中 | `mapText.scenarioStepKind.wordParty.description` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | わんコメの WordParty 演出を呼び出します | E25 |
| 使用中 | `mapText.scenarioStepKind.wordParty.label` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | WordParty | E25 |
| 使用中 | `mapText.serviceCondition.changed.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値と異なる場合に成立 | E26 |
| 使用中 | `mapText.serviceCondition.changed.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 変化した | E26 |
| 使用中 | `mapText.serviceCondition.decreased.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値より減少した場合に成立 | E26 |
| 使用中 | `mapText.serviceCondition.decreased.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 減った | E26 |
| 使用中 | `mapText.serviceCondition.equal.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と一致した場合に成立 | E26 |
| 使用中 | `mapText.serviceCondition.equal.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値と等しい | E26 |
| 使用中 | `mapText.serviceCondition.greaterThanPeak.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 過去最高値を超えた場合に成立 | E26 |
| 使用中 | `mapText.serviceCondition.greaterThanPeak.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ピーク値を超えた | E26 |
| 使用中 | `mapText.serviceCondition.increased.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 前回値より増加した場合に成立 | E26 |
| 使用中 | `mapText.serviceCondition.increased.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 増えた | E26 |
| 使用中 | `mapText.serviceCondition.loop.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値の倍数で成立（例：10増えるごと） | E26 |
| 使用中 | `mapText.serviceCondition.loop.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | ループ | E26 |
| 使用中 | `mapText.serviceCondition.lowerBound.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上で成立 | E26 |
| 使用中 | `mapText.serviceCondition.lowerBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以上 | E26 |
| 使用中 | `mapText.serviceCondition.upperBound.description` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下で成立 | E26 |
| 使用中 | `mapText.serviceCondition.upperBound.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 指定値以下 | E26 |
| 使用中 | `mapText.sound.baseball` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | レベルアップ | E27 |
| 使用中 | `mapText.sound.bounce` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ボヨン | E27 |
| 使用中 | `mapText.sound.bubble` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ポコン | E27 |
| 使用中 | `mapText.sound.cancel` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | キャンセル | E27 |
| 使用中 | `mapText.sound.carnival` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | カーニバル | E27 |
| 使用中 | `mapText.sound.cash` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | お金チャリン | E27 |
| 使用中 | `mapText.sound.collect` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 取得音 | E27 |
| 使用中 | `mapText.sound.congrats` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | お祝い | E27 |
| 使用中 | `mapText.sound.cute` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ぽよん | E27 |
| 使用中 | `mapText.sound.decision` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 決定音 | E27 |
| 使用中 | `mapText.sound.explosion` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 爆発 | E27 |
| 使用中 | `mapText.sound.fail` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 失敗 | E27 |
| 使用中 | `mapText.sound.fanfare` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ファンファーレ | E27 |
| 使用中 | `mapText.sound.jingle` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ジングル | E27 |
| 使用中 | `mapText.sound.negative` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ざんねん | E27 |
| 使用中 | `mapText.sound.news` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ニュース風 | E27 |
| 使用中 | `mapText.sound.notification` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | 通知音 | E27 |
| 使用中 | `mapText.sound.transition` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | トランジション | E27 |
| 使用中 | `mapText.sound.twinkle` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | キラキラ | E27 |
| 使用中 | `mapText.sound.warn` | `src/i18n/editor/ja/maps/ScenarioMapMessages.ts` | ブレーキ | E27 |
| 使用中 | `mapText.syokenCondition.again.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 7日以上経過 | E28 |
| 使用中 | `mapText.syokenCondition.firstVisit.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 配信枠での初回 | E28 |
| 使用中 | `mapText.syokenCondition.syoken.label` | `src/i18n/editor/ja/maps/EventMapMessages.ts` | 初見 | E28 |
| 使用中 | `mapText.uiKind.characterStage.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | 画像を指定位置・秒数で表示する演出 | E29 |
| 使用中 | `mapText.uiKind.characterStage.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | 画像演出 | E29 |
| 使用中 | `mapText.uiKind.commentBubble.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | BOTの発言をパネル形式で表示 | E29 |
| 使用中 | `mapText.uiKind.commentBubble.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | コメントパネル | E29 |
| 使用中 | `mapText.uiKind.gameRanking.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | スイカゲームなどの結果をランキング形式で表示 | E29 |
| 使用中 | `mapText.uiKind.gameRanking.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲームランキング | E29 |
| 使用中 | `mapText.uiKind.kujibikiPanel.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | おみくじ・占いの結果をパネル形式で表示します。 | E29 |
| 使用中 | `mapText.uiKind.kujibikiPanel.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | くじ引きパネル | E29 |
| 使用中 | `mapText.uiLayout.commentBubble.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | シンプルなフキダシでおみくじ結果を表示 | E30 |
| 使用中 | `mapText.uiLayout.commentBubble.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | フキダシ | E30 |
| 使用中 | `mapText.uiLayout.gameRanking.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲーム結果をランキング形式で表示 | E30 |
| 使用中 | `mapText.uiLayout.gameRanking.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | ゲームランキング | E30 |
| 使用中 | `mapText.uiLayout.kujibikiPanel.description` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | おみくじ・占いの結果をパネル形式で表示 | E30 |
| 使用中 | `mapText.uiLayout.kujibikiPanel.label` | `src/i18n/editor/ja/maps/UiMapMessages.ts` | くじ引きパネル | E30 |
| 使用中 | `navigation.groups.assets` | `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts` | アセット | E31 |
| 使用中 | `navigation.groups.check` | `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts` | チェック | E31 |
| 使用中 | `navigation.groups.events` | `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts` | イベント | E31 |
| 使用中 | `navigation.groups.other` | `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts` | その他 | E31 |
| 使用中 | `navigation.groups.ui` | `src/i18n/editor/ja/category/NavigationSidebarNavigationMessages.ts` | UI | E31 |
| 使用中 | `presetImport.conflicts.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 競合項目 ({count}件): | E32 |
| 使用中 | `presetImport.conflicts.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 競合項目 ({count}件): | E32 |
| 使用中 | `presetImport.itemCount.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}項目 | E32 |
| 使用中 | `presetImport.itemCount.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}項目 | E32 |
| 使用中 | `presetImport.totalItems.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 総項目数: {count} | E32 |
| 使用中 | `presetImport.totalItems.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 総項目数: {count} | E32 |
| 使用中 | `presets.characters.basic.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 表情6種の枠つき。画像は作成後に設定します | E33 |
| 使用中 | `presets.characters.basic.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | サンプル(オレンジ) | E33 |
| 使用中 | `presets.characters.cool.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 青系の配色。画像は作成後に設定します | E33 |
| 使用中 | `presets.characters.cool.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | クール(青) | E33 |
| 使用中 | `presets.characters.dark.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 暗い背景向けの配色。画像は作成後に設定します | E33 |
| 使用中 | `presets.characters.dark.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ダーク | E33 |
| 使用中 | `presets.comments.dice.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 「ダイス」コメントに1〜6の出目を返信 | E33 |
| 使用中 | `presets.comments.dice.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ダイス | E33 |
| 使用中 | `presets.comments.excludeUser.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 指定ユーザー（配信者など）をおみくじから除外。追加後にユーザー名を設定 | E33 |
| 使用中 | `presets.comments.excludeUser.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ユーザー除外 | E33 |
| 使用中 | `presets.comments.fortune.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 「占い」コメントに運勢とラッキーカラー・アイテムを返信 | E33 |
| 使用中 | `presets.comments.fortune.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 占い | E33 |
| 使用中 | `presets.comments.greeting.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 「こんにちは」などにランダムに返信 | E33 |
| 使用中 | `presets.comments.greeting.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 挨拶返し | E33 |
| 使用中 | `presets.comments.omikuji.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 「おみくじ」コメントにランダムな運勢を返信 | E33 |
| 使用中 | `presets.comments.omikuji.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | おみくじ | E33 |
| 使用中 | `presets.mikuji.coinToss.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 表・裏をランダムに返します | E33 |
| 使用中 | `presets.mikuji.coinToss.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | コイントス | E33 |
| 使用中 | `presets.mikuji.fortune.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 運勢とラッキーカラー/アイテム付きの占いです。プレースホルダーも一緒に追加されます | E33 |
| 使用中 | `presets.mikuji.fortune.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 占い(運勢+ラッキー) | E33 |
| 使用中 | `presets.mikuji.omikuji5.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 大吉〜凶の5段階のおみくじ箱です | E33 |
| 使用中 | `presets.mikuji.omikuji5.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | おみくじ(5段階) | E33 |
| 使用中 | `presets.placeholders.cheerWord.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 短い応援の言葉を4件 | E33 |
| 使用中 | `presets.placeholders.cheerWord.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 応援メッセージ | E33 |
| 使用中 | `presets.placeholders.luckyColor.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 色の候補を9件 | E33 |
| 使用中 | `presets.placeholders.luckyColor.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ラッキーカラー | E33 |
| 使用中 | `presets.placeholders.luckyItem.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 身近なアイテムを7件 | E33 |
| 使用中 | `presets.placeholders.luckyItem.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ラッキーアイテム | E33 |
| 使用中 | `presets.reactions.heartBurst.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ハートが盛り上がったらお礼を伝える | E33 |
| 使用中 | `presets.reactions.heartBurst.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | ハート盛り上がり | E33 |
| 使用中 | `presets.reactions.maxLevel.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 最大レベル達成時に「盛り上がってる～」と表示 | E33 |
| 使用中 | `presets.reactions.maxLevel.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 最大レベル達成 | E33 |
| 使用中 | `presets.scenarios.cheer.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 盛り上げメッセージを1件投稿 | E33 |
| 使用中 | `presets.scenarios.cheer.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 応援 | E33 |
| 使用中 | `presets.scenarios.thanks.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | お礼の2秒後にもう一言続ける | E33 |
| 使用中 | `presets.scenarios.thanks.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | お礼 | E33 |
| 使用中 | `presets.services.followerUp.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | フォロワーが増えたらお礼を伝える | E33 |
| 使用中 | `presets.services.followerUp.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | フォロー感謝 | E33 |
| 使用中 | `presets.services.upVotePeak.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 高評価数が過去最高を更新するたびに通知 | E33 |
| 使用中 | `presets.services.upVotePeak.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 高評価 過去最大 | E33 |
| 使用中 | `presets.services.viewerEvery10.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 同時接続数が10の倍数を超えるたびに祝福 | E33 |
| 使用中 | `presets.services.viewerEvery10.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 同時接続 10ごと | E33 |
| 使用中 | `presets.timers.hourlyChime.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 毎正時に通知 | E33 |
| 使用中 | `presets.timers.hourlyChime.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 時報 | E33 |
| 使用中 | `presets.timers.reminder.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 10分ごとにコメントを促す | E33 |
| 使用中 | `presets.timers.reminder.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 定期告知 | E33 |
| 使用中 | `presets.timers.viewerWordParty.description` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 30秒ごとに同時接続数と同じ回数だけWordPartyを再生。追加後にIDを設定 | E33 |
| 使用中 | `presets.timers.viewerWordParty.label` | `src/i18n/editor/ja/category/NavigationSidebarPresetsMessages.ts` | 同時接続数 WordParty | E33 |
| 使用中 | `saveIssues.count.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}件 | E34 |
| 使用中 | `saveIssues.count.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | {count}件 | E34 |
| 使用中 | `saveIssues.title.one` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 読み込み時に{count}件を除外しています | E34 |
| 使用中 | `saveIssues.title.other` | `src/i18n/editor/ja/helpers/PresetMessages.ts` | 読み込み時に{count}件を除外しています | E34 |
| 使用中 | `scenarioStep.wordParty.fixed` | `src/i18n/editor/ja/assets/scenarios.ts` | 固定値 | E35 |
| 使用中 | `scenarioStep.wordParty.none` | `src/i18n/editor/ja/assets/scenarios.ts` | なし（1回） | E35 |
| 使用中 | `scenarioStep.wordParty.upVote` | `src/i18n/editor/ja/assets/scenarios.ts` | 高評価数 | E35 |
| 使用中 | `scenarioStep.wordParty.viewer` | `src/i18n/editor/ja/assets/scenarios.ts` | 視聴者数 | E35 |
| 使用中 | `serviceTrigger.conditions.follower` | `src/i18n/editor/ja/events/EventTriggers.ts` | ⭐登録者数 | E36 |
| 使用中 | `serviceTrigger.conditions.upVote` | `src/i18n/editor/ja/events/EventTriggers.ts` | 👍高評価 | E36 |
| 使用中 | `serviceTrigger.conditions.viewer` | `src/i18n/editor/ja/events/EventTriggers.ts` | 👀視聴者数 | E36 |
| 使用中 | `shell.generator.background.checker` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 透過 | E37 |
| 使用中 | `shell.generator.background.dark` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 黒 | E37 |
| 使用中 | `shell.generator.background.light` | `src/i18n/editor/ja/shell/ShellMessages.ts` | 白 | E37 |
| 使用中 | `timerInterval.presets.s120` | `src/i18n/editor/ja/events/EventTriggers.ts` | 2分 | E38 |
| 使用中 | `timerInterval.presets.s180` | `src/i18n/editor/ja/events/EventTriggers.ts` | 3分 | E38 |
| 使用中 | `timerInterval.presets.s1800` | `src/i18n/editor/ja/events/EventTriggers.ts` | 30分 | E38 |
| 使用中 | `timerInterval.presets.s30` | `src/i18n/editor/ja/events/EventTriggers.ts` | 30秒 | E38 |
| 使用中 | `timerInterval.presets.s300` | `src/i18n/editor/ja/events/EventTriggers.ts` | 5分 | E38 |
| 使用中 | `timerInterval.presets.s3600` | `src/i18n/editor/ja/events/EventTriggers.ts` | 1時間 | E38 |
| 使用中 | `timerInterval.presets.s60` | `src/i18n/editor/ja/events/EventTriggers.ts` | 1分 | E38 |
| 使用中 | `timerInterval.presets.s600` | `src/i18n/editor/ja/events/EventTriggers.ts` | 10分 | E38 |
| 使用中 | `timerInterval.presets.s900` | `src/i18n/editor/ja/events/EventTriggers.ts` | 15分 | E38 |
| 使用中 | `triggerAccess.conditions.anonymous.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 匿名ユーザー | E39 |
| 使用中 | `triggerAccess.conditions.basic.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 一般ユーザー | E39 |
| 使用中 | `triggerAccess.conditions.member.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 有料メンバー | E39 |
| 使用中 | `triggerAccess.conditions.moderator.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | モデレーター | E39 |
| 使用中 | `triggerAccess.conditions.owner.label` | `src/i18n/editor/ja/events/TriggerAccess.ts` | 配信者 | E39 |
| 使用中 | `triggerGift.conditions.all.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 全て | E40 |
| 使用中 | `triggerGift.conditions.blue.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200円未満 | E40 |
| 使用中 | `triggerGift.conditions.green.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 500-999円 | E40 |
| 使用中 | `triggerGift.conditions.lightBlue.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 200-499円 | E40 |
| 使用中 | `triggerGift.conditions.orange.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 2000-4999円 | E40 |
| 使用中 | `triggerGift.conditions.pink.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 5000-9999円 | E40 |
| 使用中 | `triggerGift.conditions.purple.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 20000円以上 | E40 |
| 使用中 | `triggerGift.conditions.red.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 10000円-19999円 | E40 |
| 使用中 | `triggerGift.conditions.yellow.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 1000-1999円 | E40 |
| 使用中 | `triggerGift.kinds.free.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 無料 | E40 |
| 使用中 | `triggerGift.kinds.member.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | メンバー/サブスク | E40 |
| 使用中 | `triggerGift.kinds.paid.label` | `src/i18n/editor/ja/events/TriggerGift.ts` | 有料 | E40 |
| 使用中 | `uiSettings.characterStage.slots.anchors.bottom` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 下中央 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.bottomLeft` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左下 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.bottomRight` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右下 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.center` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 中央 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.left` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左中央 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.right` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右中央 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.top` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 上中央 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.topLeft` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 左上 | E41 |
| 使用中 | `uiSettings.characterStage.slots.anchors.topRight` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 右上 | E41 |
| 使用中 | `uiSettings.characterStage.slots.axisX.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。左端が 0。違う値ならランダム | E41 |
| 使用中 | `uiSettings.characterStage.slots.axisX.label` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置X | E41 |
| 使用中 | `uiSettings.characterStage.slots.axisY.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 0〜100(%)。上端が 0。違う値ならランダム | E41 |
| 使用中 | `uiSettings.characterStage.slots.axisY.label` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 位置Y | E41 |
| 使用中 | `uiSettings.commentBubble.preview.sample1` | `src/i18n/ui/ja/UiSettingsDisplayMessages.ts` | これはプレビュー表示です。 | E42 |
| 使用中 | `uiSettings.commentBubble.preview.sample2` | `src/i18n/ui/ja/UiSettingsDisplayMessages.ts` | 実際の表示タイプと同じ配置で確認できます。 | E42 |
| 使用中 | `uiSettings.fontFamily.categories.all` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | すべて | E43 |
| 使用中 | `uiSettings.fontFamily.categories.display` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 装飾 | E43 |
| 使用中 | `uiSettings.fontFamily.categories.gothic` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | ゴシック | E43 |
| 使用中 | `uiSettings.fontFamily.categories.handwriting` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 手書き | E43 |
| 使用中 | `uiSettings.fontFamily.categories.mincho` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 明朝 | E43 |
| 使用中 | `uiSettings.fontFamily.categories.rounded` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 丸ゴシック | E43 |
| 使用中 | `uiSettings.gameRanking.sortOrder.options.high` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | スコア高い順 | E44 |
| 使用中 | `uiSettings.gameRanking.sortOrder.options.low` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | スコア低い順 | E44 |
| 使用中 | `uiSettings.gameRanking.sortOrder.options.new` | `src/i18n/ui/ja/UiSettingsComponentsMessages.ts` | 新着順 | E44 |
| 使用中 | `uiSettings.slots.gameRanking.gameKey.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ゲームの認識キー(任意) | E45 |
| 使用中 | `uiSettings.slots.gameRanking.gameKey.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ゲームキー | E45 |
| 使用中 | `uiSettings.slots.gameRanking.listName.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 表示名。空なら user.userName を使う | E45 |
| 使用中 | `uiSettings.slots.gameRanking.listName.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ユーザー名 | E45 |
| 使用中 | `uiSettings.slots.gameRanking.score.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 並び順を決める(表示しない) | E45 |
| 使用中 | `uiSettings.slots.gameRanking.score.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 得点(数値) | E45 |
| 使用中 | `uiSettings.slots.gameRanking.scoreText.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 表示用の得点 | E45 |
| 使用中 | `uiSettings.slots.gameRanking.scoreText.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 得点(文字) | E45 |
| 使用中 | `uiSettings.slots.gameRanking.symbol.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | ユーザー名の右側につく記号 | E45 |
| 使用中 | `uiSettings.slots.gameRanking.symbol.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | シンボル | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.detail.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 結果の解説文 | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.detail.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 解説 | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.result.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 運勢などの見出し(例: 大吉) | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.result.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 結果 | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.subDetail.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 例: 神様の後押しで愛が深まる | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.subDetail.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | サブ解説 | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.subResult.description` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | 例: 恋愛(空ならサブ全体を表示しない) | E45 |
| 使用中 | `uiSettings.slots.kujibikiPanel.subResult.title` | `src/i18n/ui/ja/UiSettingsCoreMessages.ts` | サブ見出し | E45 |

## 5. 削除後の確認

- TypeScript AST照合: 分割3の498候補のうち、辞書から消えたものは上表の67件と完全一致。残る431件はすべて本体の日本語辞書に存在する。
- `git diff --check`: 成功。
- `npm run tsc`: 成功。
- `npm run test`: 初回は既存の `useTeamSettings.test.ts` が5秒timeout（475件成功、1件失敗）。当該ファイル単独では6件成功し、全体再実行では55ファイル・476件すべて成功。
- `npm run test:product`: 30ファイル・159件すべて成功。
- Viteの `configLoader: 'native'` 互換性警告は出たが、成功した検証に影響なし。
