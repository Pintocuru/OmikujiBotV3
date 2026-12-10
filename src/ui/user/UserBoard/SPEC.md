# UserBoard 仕様

UsersConsole で操作したユーザーの得点・チームを、配信画面（ジェネレーター）に表示する UI。
UI の種別（kind）は `userBoard`。置き場所は本体 `src/ui/user/UserBoard/`。
本体が基盤（standard セット）を持ち、Product が加算セット（teams / battle / motif）を足す形。

## 表記

- ****: 方針として決まっていること。
- ****: 仮に採用した案。異論があれば変える。
- ****: 実装時に改めて検討する。
- 定数の値や型の詳細はコードが正。この文書は決定と不変条件だけを持つ。

## 構成

- 本体：standard セット（`ranking` / `rankingPlain` / `podium` / `rankingStrip`）、レイアウト、エディター、共通部品。
- Product：加算セット teams（`teamBar` / `teamScore` / `teamRanking`）、battle（`battleBar` / `battleVersus`）、motif（`ekiden` / `zabuton`）。本体の runtime を土台に、registerComponents を差し替える variant レイアウトで足す。
- 配布パッケージ UserBoardRanking は本体の standard セットのみを使う。

## モジュールの所有と import 規則

同じフォルダ名（`scripts/`、`parts/`、`composables/`）が本体と Product の両方にある。**相対パスはリポジトリごとに違う場所を指す**ため、本体所有のモジュールを相対パスで参照してはいけない。

- 本体所有（Product からは `@/ui/user/UserBoard/...` で参照する）：
- `scripts/boardData.ts`、`scripts/battleData.ts`
- `parts/boardStyle.ts`、`parts/UserAvatar.vue`、`parts/WinnerBadge.vue`、`parts/TeamCharacter.vue`、`parts/teamIcons.ts`
- `composables/useUserStatsList.ts`、`useWinner.ts`、`useTeamNames.ts`、`useTeamScores.ts`、`teamCharacters.ts`
- `UserBoardRegistry.ts`、`definition.ts`、standard セット一式
- Product 所有（Product 内では相対パス可）：
- `scripts/laneData.ts`、`scripts/versusData.ts`、`scripts/teamBarData.ts`
- `parts/LaneCaption.vue`、`composables/useAutoScroll.ts`
- teams / battle / motif セット一式
- 本体側のコードも、フォルダをまたぐ import は `@/` エイリアスで書く（見本を相対パスにしない）。同じフォルダ内の `./` は可。
- Product が本体のモジュールを相対パスで参照すると、Product 側の同名フォルダを指して壊れる。tsc で検出できるが、書く前にこの表で確認すること。

## データの流れ

- 表示データはサーバーが正。ジェネレーターは `useUserStatsList`（名簿＋操作結果の合成ビュー）から読む。
- チーム数はサーバー支配。コンソールのチーム設定（サーバー `TeamSettings.teamCount`、0〜8）が正で、UI 側に二重の設定を持たない。
- 読み込み前は、実データのあるチームだけを出す（8チームの瞬間表示を防ぐ）。
- エディターのプレビュー用チーム数は保存しない表示専用の値で、`SettingItem` には入れない。
- 優勝はサーバーの優勝状態を読むだけ。UI 側で得点から優勝を計算しない。

## 決定事項

- **優勝は配信者の手動宣言**。得点による自動判定ではない。1位でなくても優勝にできる「目立たせる機能」で、名前は「優勝」のまま。
- 宣言の解除は同じボタンの再押し。自動解除は得点・チームのリセット時のみ。記録保存では結果表示として残る。
- チーム優勝と個人優勝は独立。
- **表示件数は固定値**。設定の `limit` は廃止し、表示タイプごとの定数（`boardData.ts`）で決める。
- **0点の扱いは表示タイプで違う**。
- `ranking` は0点も表示する（プレースホルダで件数を安定させる）。
- `rankingPlain` は0点を表示しない。得点のあるユーザーがいないときは、配置確認用のプレースホルダを5秒だけ出して消す。0点の優勝者は表示されない（許容済み）。
- **配布は rankingPlain のみ**。teams / battle / motif は開発版のみで、配布へ足さない。
- チームの識別画像は characters（登録済みキャラクター選択）を使う。未設定時は色ドット。
- 全コンポーネントは0点でも常時表示する方向（rankingPlain の5秒プレースホルダは例外として上記のとおり）。

## 非目標

- 優勝の全面演出（物理演算など）はこの UI の責務ではない。優勝状態はトリガーとして渡すだけ。
- 得点・チームの操作は UsersConsole の責務。この UI は表示専用で、サーバーへ書き込まない。

## 未決定

- teamClash（2チームの衝突演出）：詰め中。
- motif セットの配布可否：開発版のみのまま。
