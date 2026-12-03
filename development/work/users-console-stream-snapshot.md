# UsersConsole の1配信単位の記録 検討メモ

状態: 廃止（2026-12-03、実装の差し戻しにより方針転換）
対象: OmikujiBotV3 本体（LiveConsole の UsersConsole / GameLog、サーバー API）

このメモの内容（ユーザーの得点・チームのスナップショットを GameLog の配信ファイルに相乗りさせる方針）は廃止された。他エージェントによる実装が「どうも違う」となり差し戻され、再相談の結果、対象を得点・チームではなくユーザー活動履歴（コメント数・ギフト金額の自動集計）に変更したためである。

現行の方針は `development/work/users-console-stream-activity.md` を正とする。本ファイルは経緯の記録としてのみ残す。
