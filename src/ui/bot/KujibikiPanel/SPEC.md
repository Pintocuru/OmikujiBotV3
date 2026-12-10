# KujibikiPanel 仕様

おみくじ・くじ引きの結果を配信画面に表示する UI。
UI の種別（kind）は `kujibikiPanel`。置き場所は本体 `src/ui/bot/KujibikiPanel/`。
本体が standard セットを持ち、Product が special / fortune セットを足す。

## 表記

- ****: 方針として決まっていること。
- ****: 仮に採用した案。異論があれば変える。
- ****: 実装時に改めて検討する。
- 定数の値や型の詳細はコードが正。この文書は決定と不変条件だけを持つ。

## 構成

- 本体：standard セット（`omikuji` / `tarot`）、レイアウト、エディター、設定スキーマ。
- Product：special セット（`faceCutout`）、fortune セット（`flower` / `bigBang`）。本体の runtime を土台に、registerComponents を差し替える variant レイアウトで足す。
- セットの選択はパッケージの manifest（`componentSets`）で指定する。
- パッケージとの対応：MaidenOmikuji / GreedyChocolate は standard のみ（tarot を含む）、BigBangFortune は fortune のみ（flower を含む）。

## モジュールの所有と import 規則

同じフォルダ名（`components/`）が本体と Product の両方にある。**相対パスはリポジトリごとに違う場所を指す**ため、本体所有のモジュールを相対パスで参照してはいけない。

- 本体所有（Product からは `@/ui/bot/KujibikiPanel/...` で参照する）：
- `KujibikiPanelRegistry.ts`、`definition.ts`、`KujibikiPanel.vue`
- `components/standard/` 一式
- `composables/resolveKujibikiCharacter.ts`、エディター一式、設定スキーマ
- Product 所有（Product 内では相対パス可）：
- `components/special/` 一式、`components/fortune/` 一式
- 本体側のコードも、フォルダをまたぐ import は `@/` エイリアスで書く。同じフォルダ内の `./` は可。

## 決定事項

- **セット構成の最終形**：本体 standard = `omikuji` / `tarot` のみ。`flower` は fortune へ移し、fortune セットごと Product へ移した。
- **セット移行で保存データ互換を保つ**。セット名・コンポーネントID・labelKey・メタは変えていない。移行で本体配布から外れたセットは、既存保存データでは未登録通知・無表示になる（β未リリースのため許容）。
- **顔ハメ看板（faceCutout）のフレームは character 参照**。旧 `imagePath`（直接パス指定）は廃止し、character（`characterKey` / `iconKey`）経由で指定する。マイグレーションはしない（リリース前のため）。
- キャラクター参照スキーマは `CharacterSchema` 側へ共通化し、CookieCounter と共有する。
- 解決は外側で行う（ジェネレーターは `useAppCharacters`、プレビューは `useCharacterLookup`）。フレーム描画は `LayerImage`。
- エディターは `CharacterSlotsDialog` の1枠。`iconSize` は維持。
- Product の faceCutout が使うため、character 参照と `iconSize`、エディターの isVisual ブロックは本体に残す。
- Product セットの配布パッケージ化はまだしない（「まだ早い」）。

## 非目標

- くじ引きの抽選ロジックはこの UI の責務ではない。結果の表示専用。
- 画像パスの直接指定（旧 imagePath）には戻さない。

## 未決定

- special / fortune セットの配布パッケージ化の時期。
