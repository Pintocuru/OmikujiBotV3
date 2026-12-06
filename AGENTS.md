# AGENTS.md

## GameLog / ScoreRecords へのカレンダー追加 (log-calendar)

- 状態: 完了 (patch 提出。ブランチのプッシュはしていない)
- 開始日: 2026-12-06
- やったこと:
  - `src/console/common/scripts/recordDate.ts` (+ `recordDate.test.ts`): `toDateKey` / `dateKeyFromRecordedAt` / `dateKeyFromStreamId`。いずれもローカル日付 `YYYY-MM-DD` を返す
  - `src/console/common/components/RecordCalendar.vue`: cally を使った共通カレンダー。`isDateDisallowed` で記録のない日を押せなくし、`getDayParts` の part `has-record` にドットを描く
  - `useScoreRecords.ts` / `useGameLog.ts` に選択中の日付 (`selectedDate`) と、日付ごとの絞り込み (`visibleRecords` / `visibleStreams`) を追加
  - GameLog の eventKey のボタン群を、本体上部から左 aside (配信リストの下) へ移動
  - i18n: `common.calendar.previous` / `common.calendar.next` を ja・en に追加
- 決めたこと:
  - `streamId` が日付形式でない (存在しない日付を含む) ときは、`updatedAt` のローカル日付へフォールバックする。`updatedAt` も読めなければ日付なし (どの日にも出ない)
  - `<calendar-date>` / `<calendar-month>` は `<component is="...">` で描画した。`isCustomElement` の設定 (vite.config.ts・viteConfig.ts の3か所) は変えていない
  - 週の始まり・locale は cally の既定のまま (変更なし)
  - `import 'cally'` は `RecordCalendar.vue` だけで行う (他に cally の入口はなかった)
  - 前後の月の矢印は、DaisyUI の cally の書き方に合わせて `slot="previous"` / `slot="next"` の svg を置いた
- 残っていること: 実機 (ブラウザ) での見た目の確認 (aside 18rem に収まるか、ドットが DaisyUI の見た目と合うか)、`npm run tsc` とテストの実行
- 詰まっている点: なし
