# CommentBubble 仕様

コメントを吹き出しや掲示板の形で配信画面に表示する UI。
UI の種別（kind）は `commentBubble`。置き場所は本体 `src/ui/bot/CommentBubble/`。
kind は増やさず、内部の component セットを増やす設計。本体が bubble・mini セットを持ち、Product が messageBoard セットを足す。

## 表記

- ****: 方針として決まっていること。
- ****: 仮に採用した案。異論があれば変える。
- ****: 実装時に改めて検討する。
- 定数の値や型の詳細はコードが正。この文書は決定と不変条件だけを持つ。

## 構成

- 本体：bubble セット（`standard` / `left` / `right`）、mini セット（`miniLeft` / `miniRight`）、レイアウト、エディター、設定スキーマ。
- Product：messageBoard セット（`woodBoard` / `chalkBoard` / `rpgWindow`）。本体の runtime を土台に、registerComponents を差し替える variant レイアウトで足す。
- セットの選択はパッケージの manifest（`componentSets`）で指定する。`registerComponents` は select を受けて、選ばれたセットだけを登録する。
- 本体配布（OmikujiBot）には bubble セットのみが入り、messageBoard は入らない。mini セットは coreManifest には入れてあるが、配布パッケージの manifest にはまだ入れていない。

## モジュールの所有と import 規則

同じフォルダ名（`components/`、`parts/`）が本体と Product の両方にある。**相対パスはリポジトリごとに違う場所を指す**ため、本体所有のモジュールを相対パスで参照してはいけない。

- 本体所有（Product からは `@/ui/bot/CommentBubble/...` で参照する）：
- `CommentBubbleRegistry.ts`、`definition.ts`、`CommentBubble.vue`
- `components/bubble/` 一式、`components/mini/` 一式、`parts/ShownImage.vue`、`parts/previewColor.ts`
- エディター一式、設定スキーマ（`CommentBubbleSchema`）
- Product 所有（Product 内では相対パス可）：
- `components/messageBoard/` 一式
- 本体側のコードも、フォルダをまたぐ import は `@/` エイリアスで書く。同じフォルダ内の `./` は可。

## 決定事項

- **kind は増やさない**。表示のバリエーションは内部の component セットで増やす。
- **セット移行で保存データ互換を保つ**。messageBoard を Product へ移した際も、セット名・コンポーネントID・labelKey・メタは変えていない。移行で本体配布から外れたセットは、既存保存データでは未登録通知・無表示になる（β未リリースのため許容）。
- **専用設定が要るセットは本体側の変更が要る**。Product セット専用の設定項目は、本体の `CommentBubbleSchema` とエディターに足す必要がある。Product だけで設定は増やせない。
- Product セットの配布パッケージ化はまだしない（「まだ早い」）。
- **mini セット**：画面の左下・右下にキャラクターを常駐させ、その上に小さな吹き出しを縦配置する。吹き出しは最新の 1 件だけを表示し、新しいコメントで即座に置き換える。名前は表示せず本文のみ、最大 2 行とする。文字サイズは mini 専用の `text-xl`、幅は `max-w-xs`。キャラクターサイズは既存の `characterSize` 設定を使い、吹き出しの色はコメント元キャラクターの色を使う。矢印はキャラクターの中央を指す。登場・退場アニメーションは共通の `bubbleMotion` 設定に従う。
- **自動非表示は設定（`autoHide`、既定 ON）**：全セット共通で、Product のセットにも効く。OFF のときは表示秒数を無期限にし、次のコメントで置き換わるまで表示し続ける。設定は generator 読み込み時に一度だけ反映する（変更は再読み込み後）。
- **保持するコメントは 50 件まで**（`useBotDisplay`）。超えた古い分はタイマーを止めて破棄する。

## 非目標

- コメントの取得・加工はこの UI の責務ではない。表示専用。
- セットごとの kind 分割はしない（上記のとおり内部セットで増やす）。

## 未決定

- messageBoard セットの配布パッケージ化の時期。
