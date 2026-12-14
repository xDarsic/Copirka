<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="README.ES.md">Español</a>&ensp;&bull;&ensp;<a href="README.PT.md">Português</a>&ensp;&bull;&ensp;<a href="README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<a href="README.FR.md">Français</a>&ensp;&bull;&ensp;<a href="README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<font size="5"><b>日本語</b></font></p>

---


**Copirka2** は、NW.js (Node.js) で構築されたオープンソースのオフライン向けデスクトップパスワードマネージャーです。クラウドサーバーやトラッキング、テレメトリーを一切排除し、見やすく整理されたサービスカード形式で認証情報を安全にローカル保存できます。


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 スクリーンショット

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ 主な機能

* **カードベースのレイアウト：** サービス名、ユーザー名、パスワード、任意のメモをすっきりと整理されたカードに保存できます。
* **即時検索とカスタム並び替え：** 入力と同時に目的の項目を素早く検索したり、カードをドラッグして好みの順序に手動でグループ化したりできます。
* **100% オフライン：** ネットワーク通信、アクセス解析、クラウド同期は一切なし。データが端末の外に出ることはありません。
* **インストーラー版とポータブル版：** 通常のインストール形式（Windows のみ）のほか、ポータブル版を USB メモリに入れてどこへでも持ち運べます。
* **ポータブルバックアップ (`.cpk`)：** 環境に依存しない暗号化バックアップをエクスポート・インポートでき、別端末へのデータ移行も簡単です。
* **スマートクリップボードとゴミ箱：** コピーした機密情報は 15 秒後にクリップボードから自動消去され、削除した項目は完全消去されるまで 2 日間ゴミ箱に安全に保管されます。


## 🛡️ セキュリティとストレージ設計

**Copirka2** は、ディスク上とメモリ上の両方でデータを堅牢に保護するようゼロから設計されています：

* **認証付き暗号化：** サービス名、ログイン ID、パスワード、メモはすべて **AES-256-GCM** で暗号化され、エントリごとに固有の初期化ベクトル（IV）が使用されます。
* **鍵導出：** マスターキーは、マスターパスワード・プロファイル固有のソルト・ローカルのインストールキー（`machine.key`）を組み合わせて **scrypt** によりメモリ上のみで導出されます。マスターパスワード自体が保存されることは一切ありません。
* **Windows Hello / DPAPI 連携：** Windows インストーラー版では、Windows DPAPI を介して OS のユーザーアカウントに鍵保護を直接紐付けることで、クイックロック解除に対応しています。
* **ブルートフォース対策：** ログインに連続して失敗すると、段階的に時間が増加する一時ロックが作動します。
* **セッションタイムアウト：**
  * **3 分間** 操作がない場合、再認証を行うまで機密操作がロックされます。
  * **5 分間** アイドル状態が続くとセッションが自動的に終了し、暗号化キーはメモリから消去されます。
* **分離された SQLite ストレージ：** 各プロファイルはそれぞれ独立した SQLite データベースとして保存されます：
  * *インストール版：* OS のユーザーデータディレクトリ（`AppData` / `Application Support` / `~/.config`）に保存。
  * *ポータブル版：* 実行ファイルと同じ階層の `appdata` フォルダ内にローカル保存。


## 🧪 セキュリティ監査に関する免責事項

本プロジェクトは「現状有姿（AS IS）」で提供されるフリーのオープンソースソフトウェアであり、第三者機関による公式なセキュリティ監査や暗号監査は**受けていません**。標準的な暗号ライブラリを通じて実績ある暗号プリミティブ（**AES-256-GCM**、**scrypt**）を採用していますが、アプリケーション自体は個人開発者によって保守されています。

正式な監査済みのソフトウェアが求められる脅威モデルの場合は、この点をご留意ください。

セキュリティに関する報告や脆弱性の情報提供はいつでも歓迎しています。**[Issues](https://github.com/xDarsic/Copirka/issues)** よりお知らせください。


## 💻 対応プラットフォームとインストール

| OS | 配布形式 | サポート状況 |
| :--- | :--- | :--- |
| **Windows (x64)** | インストーラー (`.exe`) & ポータブル (`.zip`) | ✅ 完全サポート（Windows DPAPI はセットアップ版のみ対応） |
| **Linux (x64)** | 実験的 | 🚧 開発中 |
| **macOS** | 実験的 | 🚧 開発中 |

### ビルド済みリリースのダウンロード
1. **[Releases](https://github.com/xDarsic/Copirka/releases/latest)** ページにアクセスします。
2. お使いの OS 向けのインストーラーまたはポータブル版アーカイブをダウンロードします。
3. アプリを起動し、強力なマスターパスワードを設定して新しいプロファイルを作成します。


## 🛠️ ソースからのビルド

ビルドには、あらかじめ **Node.js** と **npm** がインストールされている必要があります。

```bash
# 1. リポジトリをクローン
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. 依存関係をインストール（NW.js も自動的にダウンロードされます）
npm install

# 3. 開発モードで実行
npm run dev

# 4. アプリをビルド
npm run build
```


## ⚠️ 重要な注意事項

マスターパスワードを紛失した場合、データベースを復号する手段は**一切ありません**。設計上、パスワードのリカバリー機能は意図的に省かれています。マスターパスワードは安全な場所に保管し、`.cpk` プロファイルのバックアップを定期的に取得してください。


## 🐛 バグ報告とフィードバック

バグの発見や機能のリクエストがある場合は、**[Issue](https://github.com/xDarsic/Copirka/issues)** を作成してください！

投稿前に既存の Issue を確認し、すでに同じ内容が報告されていないかチェックをお願いします。未報告の場合は、行った操作・期待していた動作・実際に起きた現象、およびお使いの OS とアプリのバージョンを添えて新規作成してください。


## 📄 ライセンス

本プロジェクトは **MIT ライセンス** のもとで公開されているオープンソースソフトウェアです。詳細は [LICENSE](LICENSE) ファイルをご確認ください。
