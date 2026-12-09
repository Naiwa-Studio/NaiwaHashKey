<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**自分のZIP / RAR / 7zファイルのパスワードを忘れてしまった？この無料ツールが取り返すお手伝いをします。**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/naiwahashkey-mcp.svg?label=naiwahashkey-mcp)](https://www.npmjs.com/package/naiwahashkey-mcp)

[English](README.md) · [简体中文](README.zh-CN.md) · [Português](README.pt.md) · 日本語 · [Русский](README.ru.md) · [Español](README.es.md)

</div>

---

## これは何？

NaiwaHashKeyは、暗号化された**ZIP**、**RAR**、**7z**ファイルのパスワードを復元（「解析」）しようとする、無料のオープンソースツールです。自分のファイルなのに、パスワードを忘れてしまった場合に使います。

- すべての処理は**あなた自身のパソコン上**で行われます。どこにもアップロードされません。
- アカウント登録、サインアップ、サブスクリプション、広告は一切なし。
- 100％無料、永久に。

⚠️ 自分のファイル、または開く許可を持っているファイルにのみ使用してください。

## インストール方法（3ステップ）

1. **[Releasesページ](https://github.com/Naiwa-Studio/NaiwaHashKey/releases)** にアクセスします。
2. お使いのパソコンに合ったファイルをダウンロードします（下の表を参照）。
3. ダウンロードしたファイルを開いて、他のアプリと同じようにインストールします。

| お使いのパソコン | ダウンロードするもの | 備考 |
|---|---|---|
| **Windows**（ほとんどの方） | `NaiwaHashKey_*_x64-setup.exe` | そのまま実行するだけ — 必要なものはすべて中に入っています |
| Mac（Apple Silicon: M1/M2/M3/M4） | `*_aarch64.dmg` | 動作しますが、下記の「Macユーザーの方へ」をご覧ください |
| Mac（Intel） | `*_x64.dmg` | 動作しますが、下記の「Macユーザーの方へ」をご覧ください |
| Linux（Ubuntu / Debian） | `*_amd64.deb` | ダブルクリックでインストール、または `sudo apt install ./NaiwaHashKey_*_amd64.deb` |

どれを選べばいいか分からない場合は？**Windowsをお使いなら、表の一番上のものを選べば大丈夫です。** これで完了です — 追加の設定は不要です。

### 使い方

1. NaiwaHashKeyを開きます。
2. ロックされたZIP / RAR / 7zファイルをウィンドウにドラッグします。
3. パスワードの探し方を選びます。例えば自分で候補を試したいなら「辞書（Dictionary）」、組み合わせを自動で試してほしいなら「マスク（Mask）」や「総当たり（Brute-force）」を選びます。
4. **開始（Start）** をクリックして待ちます。パスワードが見つかれば画面に表示されます。データが外部に送られることは一切ありません。

### Macユーザーの方へ

このアプリが使っているパスワード解析エンジン（Hashcat）には、Mac版がありません。そのため、Mac上でもNaiwaHashKeyでアーカイブを開いて内容を確認することはできますが、本来の（GPUを使った）速度でパスワードを探すには、**グラフィックカードを搭載したLinuxパソコン**を指定する必要があります。これは自分のPC、友人のPC、あるいは安価なクラウドGPUでも構いません。設定用の一行コマンドについては、下の「詳細設定」をご覧ください。

## AIに任せる（コマンド1つだけ）

**Claude Code**や**Codex CLI**のようなAIコーディングアシスタントを使っているなら、ターミナル上で直接アーカイブを開かせ、パスワードを復元させることができます。アプリを開く必要すらありません。以下のどちらかの行を貼り付けてEnterを押すだけです。

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest
```

`/path/to/your/files` の部分を、ロックされたアーカイブが入っているフォルダに置き換えてください。これで設定は完了です — 手動でダウンロードするものも、ビルドするものもありません。あとはAIアシスタントに次のように頼むだけです。

> 「Downloadsフォルダにある `backup.zip` のパスワードを復元してみて」

デフォルトでは、CPU上で安全かつ制限された範囲の試行のみを行います。実際のGPU（自分のものでもリモートのものでも）を使ってもっと高速に解析したい場合は、下の「詳細設定」をご覧ください。

<details>
<summary><b>詳細設定: 全機能一覧、GPUの詳細、リモートワーカーのセットアップ、ソースからのビルド、MCPオプション</b></summary>

### 機能一覧

- **対応アーカイブ形式**: ZIP（ZipCrypto、WinZip AES-128/192/256、ZIP64）、RAR5（Hashcatモード `13000`）、7z（Hashcatモード `11600`、暗号化ヘッダーを含む）。アーカイブはファイル全体をメモリに読み込むのではなく、範囲を限定したバイト列として検査されます。
- **攻撃モード**: 辞書攻撃、マスク攻撃（`?d`、`?l`、`?u`、`?s`、`?a`、カスタム文字集合）、総当たり攻撃、ルール攻撃（大文字小文字変換、反転、重複、数字/年号/記号の接尾辞、leet変換）。
- **復元エンジン**:
  - **ローカルGPU / CPU（デスクトップ）**: Tauriデスクトップアプリは、システムの `PATH`、実行ファイルの隣にある `hashcat/` フォルダ、または同梱されたサイドカーから自動的に `hashcat` を検出します（デフォルトはGPU `-D 2 -w 3`、CPUへのフォールバックやワークロードレベル `1–4` も設定可能）。
  - **オフラインブラウザワーカー**: 内蔵のWeb Workerエンジンが、追加の依存なしでブラウザ上で直接動作します。
  - **セルフホスト型Linux GPUワーカー（SSH）**: 依存ゼロのNode.jsワーカー（`remote-worker/start.sh`）を任意で利用でき、SSHポートフォワーディング経由で `127.0.0.1` にバインドし、ランダムなBearerトークンで認証します。送信されるのは抽出されたハッシュ文字列と攻撃パラメータのみで、元のアーカイブはローカルに留まります。
- **ハッシュ・コマンドの書き出し**: `.hash` ファイルや、そのまま実行できる `hashcat`（`17200`、`17210`、`13600`、`13000`、`11600`）/ `john` コマンドをコピーまたはダウンロードできます。
- **ワードリストと履歴の管理**: `.txt` ワードリストの読み込み、候補の貼り付け、内蔵の一般的なワードリストの利用、ヒントからの組み合わせ生成が可能です。ローカル履歴は平文保存の無効化やワンクリック消去にも対応しています。
- **AIエージェント向けMCPサーバー**: `stdio` 専用のMCPサーバーで、npmパッケージ [`naiwahashkey-mcp`](https://www.npmjs.com/package/naiwahashkey-mcp) としてコマンド1つ（`claude mcp add` / `codex mcp add`）でインストールできます。デフォルトではサンドボックス化されたCPUエンジンを使用し、オプションでローカルの `hashcat` や接続されたリモートワーカー経由で実際のGPUジョブを実行できます（`detect_engine`、`engine: "cpu" | "gpu-local" | "gpu-remote"`）。サーバー側で厳格な `--limit` の上限が適用されます。
- **オプションの更新チェック**: 公開されているGitHub Releasesに対する読み取り専用のチェック（設定で無効化できます）。

### デスクトップ版ダウンロード表（完全版）

| お使いのシステム | ダウンロード | Hashcat |
|---|---|---|
| **Windows（推奨）** | `NaiwaHashKey_*_x64-setup.exe` | 同梱済み、そのまま動作します |
| Windows（MSI） | `NaiwaHashKey_*_x64_en-US.msi` | 同梱済み |
| Windows（ポータブル版 `.zip`） | `NaiwaHashKey_*_x64-portable.zip` | 同梱なし（インストール不要・展開して同階層の `hashcat/` に配置） |
| macOS Apple Silicon / Intel | `*_aarch64.dmg` / `*_x64.dmg` | 利用不可（リモートGPUワーカーを使ってください） |
| Linux（Debian / Ubuntu） | `*_amd64.deb` | 同梱済み、そのまま動作します* |
| Linux GPUサーバー | `naiwahashkey-remote-worker-*.tar.gz` | サーバーにインストールします |

NaiwaHashKeyが利用する外部プログラムは**[Hashcat](https://hashcat.net/hashcat/)**だけです（アーカイブの解析は内蔵されているため、7-ZipやJohnは不要です）。GPUによる高速化には、動作するOpenCL/CUDA対応のGPUドライバも必要です。起動時には、同梱のサイドカー → アプリの隣にある `hashcat/` フォルダ（`hashcat.exe` / `hashcat` を含む） → システムの `PATH` 上の `hashcat`、という順でHashcatを探します。

\* Linux版には公式のHashcatバイナリが同梱されていますが、GPUによる高速化にはお使いのディストリビューション向けのOpenCL/CUDAランタイムライブラリがお使いのグラフィックカード用にインストールされている必要があります（アプリにはGPUドライバは同梱されていません）。`hashcat -I` で確認できます。

**macOS**: Hashcatの公式リリースにはmacOS用バイナリが含まれていないため、デスクトップアプリはローカルでGPU解析を実行できません。代わりに**セルフホスト型Linux GPUワーカー**を使ってください（**設定 → リモートLinux GPUノード**からセットアップします）。すでに自分で（例えば自前でビルドした）Hashcatバイナリを `PATH` に用意している場合は、アプリがそれを自動的に検出して使用します。

**Hashcatを自分で用意する場合**（`-portable.zip` ポータブル版）:

- **Windows**: hashcat.netから公式リリースをダウンロードし、7-Zipで展開して、フォルダ**全体**を `hashcat` という名前にリネームし、`NaiwaHashKey.exe` の隣に置きます（`hashcat\hashcat.exe` が存在する状態にする）。または、そのフォルダを `PATH` に追加します。`.exe` だけをコピーしないでください。隣に `OpenCL` と `modules` フォルダが必要です。

アプリを再起動すると、検出されたHashcatのバージョンがエンジンのステータスに表示されます。インストーラーはコード署名されていないため、Windows SmartScreenが警告を表示することがあります（詳細情報 → 実行）。

### セルフホスト型Linux GPUワーカー（SSH）

Linux GPUマシンで以下のワンコマンドインストーラーを実行します（Node.js、SHA-256検証済みの固定版 Hashcat v8.1.0、リモートワーカーを自動導入して起動します）：

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

すでに `hashcat` と **Node.js 18+** およびリポジトリがある場合は直接起動も可能です：

```bash
bash remote-worker/start.sh --port 8787
```

ローカルのパソコンからSSH経由でポートをフォワードします:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

**設定 → リモートLinux GPUノード**で、`8787`（または `127.0.0.1:8787`）と生成されたBearerトークンを入力します。ループバック以外のエンドポイントを使う場合は `https://` が必要です。設定ページには、そのリモートノードのGPU温度/使用率/システムメモリもリアルタイムで表示されます。

### ソースからビルドする

Webビルドには**Node.js 20+**が必要です（テスト、`worker`、`mcp` をTypeScriptから直接実行する場合は**Node.js 22+**）。デスクトップビルドには**Rust >= 1.92**が必要です。

```bash
npm install
npm run dev           # Web app (http://localhost:1420)
npm test              # Run test suite
npm run build         # Production web build
npm run build:worker  # Bundle zero-dependency remote worker
npm run mcp           # Start offline stdio MCP server
```

デスクトップ版のビルド:

```bash
npx @tauri-apps/cli@2 build
```

### MCP: 手動設定とGPUオプション

`claude mcp add` / `codex mcp add` を使いたくない場合の、手動でのJSON設定:

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "npx",
      "args": ["-y", "naiwahashkey-mcp@latest"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

`crack` ツールはデフォルトでサンドボックス化されたCPUエンジン（`engine: "cpu"`）を使用します。実際のGPUジョブを使うには、`engine` を `"gpu-local"`（このマシン上で `hashcat` を実行します。`PATH` にない場合は `NAIWAHASHKEY_MCP_HASHCAT_BIN` も設定してください）または `"gpu-remote"`（`NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` / `NAIWAHASHKEY_MCP_REMOTE_TOKEN` 経由で[セルフホスト型Linux GPUワーカー](#self-hosted-linux-gpu-worker-ssh)にプロキシします）に設定してください。GPUエンジンを使うには `max_attempts` または範囲を限定したキースペースの指定が必要です。まず `detect_engine` ツールで利用可能かどうかを確認してください。

**開発者モード** — 公開パッケージではなくソースから実行する場合:

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "node",
      "args": ["src/mcp/server.ts"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

</details>

## プライバシーと免責事項

- アーカイブはローカルで処理され、アップロードされることは一切ありません。
- セルフホスト型Linux GPUワーカーを使用する場合、送信されるのは抽出されたハッシュ文字列と攻撃パラメータのみで、送信先はあなた自身のマシンです。
- オプションの更新チェックは、公開GitHub Releases APIへの読み取り専用のGETリクエストのみを行い、ローカルの識別情報やファイルデータは送信されません。
- **免責事項**: NaiwaHashKeyは、**あなたが所有している、またはアクセスする許可を得ている**暗号化アーカイブのパスワードを復元する目的にのみ使用してください。許可のないアクセスには使用しないでください。関連する法律の遵守については、利用者が単独で責任を負います。

## 支援・寄付

NaiwaHashKeyは完全に無料でオープンソースです。寄付は任意であり、寄付をしても機能が追加されたり制限が解除されたりすることはありません。

- Ko-fi: [ko-fi.com/naiwalol](https://ko-fi.com/naiwalol)
- Afdian: [ifdian.net/a/naiwalol](https://ifdian.net/a/naiwalol)

## ライセンス

[Apache-2.0](LICENSE)
