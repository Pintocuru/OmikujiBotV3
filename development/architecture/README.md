# アーキテクチャ・構成資料

OmikujiBotV3 の開発者向け構成・設計資料です。

[ルートREADME](../../README.ja.md) はプロジェクトの概要と入口を示し、このディレクトリでは各機能の責務や内部構造を説明します。

## ドキュメント一覧

| 項目                        | 内容                                       |
| --------------------------- | ------------------------------------------ |
| [Generator](./Generator.md) | BOT本体の起動、イベント処理、トリガー判定  |
| [Editor](./Editor.md)       | 設定エディターの構成とデータ編集           |
| [UI](./UI.md)               | 配信画面UIとコンポーネント登録             |
| [Manager](./Manager.md)     | Editor側のAPI利用・状態管理                |
| [Games](./Games.md)         | ゲームスクリプトの登録・実行               |
| [Plugin](./Plugin.md)       | わんコメプラグインとAPI連携                |
| [Console](./Console.md)     | LiveConsoleの構成と機能                    |
| [Server](./Server.md)       | 共通API処理と開発用Expressサーバー         |
| [Packages](./Packages.md)   | 配布パッケージ、エントリーポイント、ビルド |
| [Registration](./Registration.md) | UI・ゲームスクリプト・コンソール画面の登録と追加手順 |
