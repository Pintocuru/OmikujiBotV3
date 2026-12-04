# わんコメ由来バッジの取り込み（分割 3/6）

状態: 方針決定済み（未実装） / 2026-12-04
対象: OmikujiBotV3 本体
全体方針: `development/work/user-stats-redesign-overview.md`（必ず先に読むこと）
作業ブランチ: `user-stats-platform-badges`（ベース main、PR なし、プッシュまで）
依存: 分割 1（user-stats-layer-separation）がマージ済みであること。分割 2 とは触るファイル（UserListItemSchema 等）が重なるため、並行作業にせず逐次に行う。

## 1. 目的

わんコメ由来のバッジ (a)（モデレーター／メンバー等の、プラットフォームがコメントに付けるバッジ）を取り込み、UsersConsole で表示できるようにする。

- 「誰がメンバーか、どんなアイコンか」は配信運営上の重要な情報である（メンバーアイコンは YouTube 側で既に決まっている）。
- あわせて `accessLevel`（メンバー／モデレーター等の判定結果）もユーザー情報として保持し、表示に使えるようにする。

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-04 時点の調査）。

- コメント変換の入口は `OmikenCommentProcessor`（`src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.ts`）の1箇所で、plugin（サーバー側名簿）と generator の両方が通る。現状 `buildCommentPayload` は `data.badges` を OmikenComment に載せていない。
- `accessLevel` は変換時に `accessLevel.ts` で判定される（優先度: 配信者 > モデレーター > メンバー > 匿名 > 一般）が、Manager のレコードには保持されていない。
- プラットフォームごとに有無や型が異なるフィールドは `platformFields.ts` の任意項目として読む流儀が既にある。
- バッジの形は `CommentBadgeSchema`（`src/types/subscribe/SendCommentSchema.ts`）の `{ url, label }` が基準。
- (a) は観測値であり、操作結果（Control）には入れない。永続化もしない（コメントのたびに最新化される。サーバー再起動後は次のコメントで戻る）。

## 3. 決まったこと

- (a) は**コメントのたびに最新で上書き**する（YouTube のメンバーバッジは継続月数でアイコンが変わるため、最後のコメントのバッジをその人の現在のバッジとする）。
- 置き場所は、分割 1 で小型化した Manager の小さいレコード（コメント由来）側とする。
- 表示側では、アプリ付与バッジ (b) と**別フィールド**で扱い、混ぜない。
- UsersConsole での表示が本分割のゴールとする。Product の UserComment 等での表示は別件とする。

## 4. やること

1. **OmikenComment への取り込み**：OmikenCommentSchema にバッジ（`{ url, label }[]`）を追加し、OmikenCommentProcessor でコメントデータから取り込む。プラットフォームによってバッジが無い場合は空配列とする。コメントテスター等の既存の分岐を壊さないこと。
2. **accessLevel の保持**：OmikenComment の accessLevel を、小さいレコードに保持する対象に加える（分割 1 のレコード形に追随）。
3. **Manager の追随**：recordComment で、バッジと accessLevel を最新コメントの値で更新する。
4. **API の追随**：UserListItemSchema に (a) 用の別フィールド（バッジと accessLevel）を追加し、buildUserList で小さいレコードから合成する。手動ユーザーは空とする。
5. **UsersConsole の表示**：ユーザー一覧で、メンバーバッジ等のアイコンと、メンバー／モデレーターであることが分かる表示を行う。既存の一覧の構成・スタイル規約（development/conventions/editor-ui-style.md 等）に合わせる。

## 5. やらないこと

- (a) の編集・削除（プラットフォーム側が決めるものであり、console からは変更できない）。
- (a) の永続化（StreamActivity や userStats.json へは入れない）。
- アプリ付与バッジ (b) の変更（分割 2 の担当）。

## 6. 残っていること（実装時の確認事項）

- **OneSDK のコメントデータにバッジが実際にどういう形で入っているか**を、実装時に実物（型定義・実コメント）で確認する。`Comment['data']` の共通型に無い場合は platformFields の流儀で任意項目として読む。
- (a) 用フィールドの正式名は既存の命名規則に合わせて決める（候補: `platformBadges`）。OmikenComment 側のフィールド名も、(b) との混同が起きないよう全体で整合させる。
- バッジが複数付く場合の表示個数（全て出す／上限を設ける）は、UsersConsole の既存表示に合わせて決める。

## 受け入れ条件

- [ ] メンバーがコメントすると、UsersConsole の一覧でその人のメンバーバッジ（アイコン）が表示される。
- [ ] モデレーターについても同様に判別できる表示になる。
- [ ] バッジを持たないユーザーの表示が従来と変わらない。
- [ ] バッジの形が変わるケース（継続月数でアイコンが変わる等）で、最新コメントのバッジに更新される。
- [ ] (a) が操作結果（userStats.json）に混入していない。
- [ ] 関連するテスト（変換・Manager・buildUserList）が追加・更新され、既存テストが通る。
