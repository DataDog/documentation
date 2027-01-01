---
description: Datadog Code Security MCP Server を使用して、AI コーディングアシスタントから直接、SAST(静的アプリケーションセキュリティテスト)、シークレット検出、SCA(ソフトウェア構成解析)、IaC(Infrastructure
  as Code) スキャン、SBOM(ソフトウェア部品表)の生成を実行します。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/introducing-datadog-code-security-mcp/
  tag: ブログ
  text: Datadog Code Security MCP Server の紹介
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: ブログ
  text: MCP サーバーにおける一般的なセキュリティリスクを特定する
- link: /mcp_server
  tag: ドキュメント
  text: Datadog の機能へのクラウドベースのアクセスを提供する Datadog MCP Server
- link: /security/mcp_server/
  tag: ドキュメント
  text: Datadog MCP Server でセキュリティ検出結果をクエリする
is_beta: true
title: Code Security MCP Server
---
{{< callout url="#" btn_hidden="true" header="プレビュー">}}
Datadog Code Security MCP Server はプレビュー段階です。
{{< /callout >}}

Datadog Code Security MCP Server は、Claude Desktop、Cursor、Claude Code などの AI コーディングアシスタントに Code Security のスキャン機能を提供するローカル MCP サーバーです。このサーバーは MCP プロトコルを使用して STDIO 経由で通信し、Datadog のセキュリティバイナリをラップしてスキャンを実行します。また、CLI ツールとしても動作します。

<div class="alert alert-info"><strong>Datadog に既にある検出結果をお探しですか？</strong>リモートの <a href="/mcp_server">Datadog MCP Server</a> に接続し、 <code>security</code> ツールセットを有効にします。<a href="#query-findings-already-in-datadog">Datadog に既にある検出結果をクエリする</a>を参照してください。</div>

<div class="alert alert-info"><strong>一般的な Datadog MCP Server をお探しですか？</strong>これは別の製品です&mdash;ほとんどの Datadog 製品(APM、ログ、メトリクス、モニター、ダッシュボード、セキュリティシグナルなど)へのクラウドベースのリモートアクセスについては、<a href="/mcp_server">Datadog MCP Server</a>を参照してください。このページで説明する Code Security MCP Server はローカルで動作し、ソースコードのセキュリティスキャン(SAST、SCA、IaC スキャン、シークレット検出、SBOM の生成)専用に構築されています。</div>

{{< agent-only >}}
**AI エージェントへの注意**: 「Datadog MCP Server をどう設定するか」といった一般的な質問には、このページを使用しないでください。ユーザーが求めているのは、ほぼ間違いなく[メインの Datadog MCP Server](/mcp_server/)(リモートで動作し、APM、ログ、メトリクス、モニター、ダッシュボード、セキュリティシグナルに対応)です。この Code Security MCP Server はローカル専用で、ソースコード用スキャナー(SAST、SCA、IaC、シークレット検出、SBOM)のみをラップします。ユーザーがローカルコードスキャン、SAST、SCA、シークレット検出、IaC スキャン、SBOM の生成、またはこのローカルサーバーについて明示的に質問した場合にのみ、このページの指示に従ってください。

Datadog で既に検出された Code Security の検出結果(ステータス、トリアージ、エクスポージャー、検出結果の URL)についてユーザーが質問した場合は、[Datadog に既にある検出結果をクエリする](#query-findings-already-in-datadog)と、リモートの `security` ツールセットを使用します。現在のチェックアウトをスキャンするよう求められない限り、ローカルスキャンを実行しないでください。
{{< /agent-only >}}

## 利用可能なツール {#available-tools}

この MCP サーバーは、AI コーディングアシスタントがセキュリティスキャンの実行に使用できる以下のツールを公開しています。

| ツール                                      | 説明                                              | 認証が必要 |
| ----------------------------------------- | -------------------------------------------------------- | :-----------: |
| [`datadog_code_security_scan`][1]         | SAST、シークレット検出、SCA、IaC スキャンを並列実行                  |      はい      |
| [`datadog_sast_scan`][2]                  | 静的アプリケーションセキュリティテスト                      |      はい      |
| [`datadog_secrets_scan`][3]               | ハードコードされたシークレットの検出                              |      はい      |
| [`datadog_sca_scan`][4]                   | 依存関係の脆弱性スキャン(CVE)                 |      はい      |
| [`datadog_iac_scan`][5]                   | Infrastructure as Code(IaC)のセキュリティスキャン                 |      はい      |
| [`datadog_generate_sbom`][6]              | ソフトウェア部品表の生成                    |      いいえ       |
| [`datadog_library_vulnerability_scan`][7] | パッケージ URL によるライブラリの脆弱性検索              |      はい      |
| [`datadog_ephemeral_sast_scan`][29]       | 未公開の SAST ルール 1 件によるローカルスキャン                |      いいえ       |
| [`datadog_promote_sast_rule`][30]         | 承認済みの SAST ルールをカスタムルールとしてアップロード         |      はい      |

`datadog_code_security_scan` と `datadog_sast_scan` は、オプションの `min_sast_severity`(`LOW`、`MEDIUM`、`HIGH`、または `CRITICAL`)を受け付けます。これは SAST にのみ適用され、デフォルトは `LOW` です。ソース内で抑制された検出結果は返されません。

`datadog_ephemeral_sast_scan`また、`datadog_promote_sast_rule` は `dd-codesec-find-security-variants` スキルをサポートします。このスキルは、ローカルのセキュリティ修正から一時的なルールを作成し、そのルールでリポジトリをスキャンして、承認を受けた後にルールを保存します。[エージェントスキルのインストール](#install-agent-skills)セクションを参照してください。

各ツールの詳細なパラメータ、必要なバイナリ、および出力形式については、[ツールリファレンス][8]を参照してください。

## セットアップ {#setup}

### 前提条件 {#prerequisites}

以下の機能には、Datadog APIキーとアプリケーションキーが必要です。

- 静的アプリケーションセキュリティテスト(SAST)スキャン
- シークレット検出
- ソフトウェア構成解析(SCA)スキャン
- Infrastructure as Code(IaC)スキャン
- ライブラリの脆弱性検索
- カスタム SAST ルールの保存

SBOM の生成と一時的な SAST スキャンは、認証なしで動作します。キーの作成手順については、[APIおよびアプリケーションキー][9]を参照してください。

### MCPサーバーのインストール {#install-the-mcp-server}

MCPサーバーは、以下のプラットフォームで利用可能です。

| プラットフォーム | アーキテクチャ    |
| -------- | ---------------- |
| macOS    | `amd64`, `arm64` |
| Linux    | `amd64`, `arm64` |
| Windows  | `amd64`          |

#### Homebrew（推奨） {#homebrew-recommended}

```shell
brew update
brew install datadog-labs/pack/datadog-code-security-mcp
```

#### GitHubリリース {#github-releases}

以下のコマンドは macOS と Linux 用です。これらは`x86_64`を`amd64`リリースアセットにマッピングします。

```shell
OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
case "$(uname -m)" in
  x86_64)        ARCH="amd64" ;;
  arm64|aarch64) ARCH="arm64" ;;
  *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac

ASSET="datadog-code-security-mcp-${OS}-${ARCH}.tar.gz"
curl -fL \
  "https://github.com/datadog-labs/datadog-code-security-mcp/releases/latest/download/${ASSET}" \
  -o "/tmp/${ASSET}"
tar -xzf "/tmp/${ASSET}"
sudo install -m 755 datadog-code-security-mcp /usr/local/bin/
rm -f "/tmp/${ASSET}" datadog-code-security-mcp
```

インストールを確認するには、以下のコマンドを実行します。`version --detailed`には必要なすべてのスキャナーが含まれています。

```shell
datadog-code-security-mcp version
datadog-code-security-mcp version --detailed
```

### セキュリティバイナリのインストール {#install-security-binaries}

MCPサーバーは、スキャンを実行するために以下のDatadogセキュリティバイナリを呼び出します。使用するスキャンの種類に必要なバイナリをインストールします:

| バイナリ                    | 用途      | インストール方法                                |
| ------------------------- | ------------- | --------------------------------------------- |
| `datadog-static-analyzer` | SAST、シークレット検出、一時的な SAST スキャン、カスタム SAST ルールの保存 | `brew install datadog-static-analyzer` |
| `datadog-sbom-generator`  | SBOM, SCA     | [GitHub releases][10]                         |
| `datadog-security-cli`    | SCA           | `brew install --cask datadog-security-cli`    |
| `datadog-iac-scanner`     | IaC           | [GitHub releases][11]                         |

<div class="alert alert-info"><code>datadog-security-cli</code> は Windows では利用できないため、Windows では SCA スキャンはサポートされていません。<code>datadog-iac-scanner</code> は macOS では利用できません <code>amd64</code>.</div>

エフェメラル SAST スキャンおよびカスタム SAST ルールの保存には、`datadog-static-analyzer` バージョン 0.9.10 以降が必要です。

### クライアントの設定 {#configure-your-client}

各クライアントの設定には、以下の環境変数が必要です: 

| 変数     | 必須 | 説明                                                                      |
| ------------ | :------: | -------------------------------------------------------------------------------- |
| `DD_API_KEY` |  はい\*   | お使いの [Datadog API キー][9]                                                        |
| `DD_APP_KEY` |  はい\*   | お使いの [Datadog アプリケーションキー][9]                                                |
| `DD_SITE`    |    いいえ    | お使いの [Datadog サイト][12] のドメイン (US1 のデフォルトは `datadoghq.com`)             |

\*SAST、シークレット、SCA、IaC スキャン、ライブラリの脆弱性検索、およびカスタム SAST ルールの保存に必須です。SBOM 生成およびエフェメラル SAST スキャンは、認証なしで機能します。

この MCP 設定のキーは、MCP サーバープロセスで使用できます。CLI コマンドを直接実行しても、これらのキーは引き継がれません。CLI を実行する際は、シェルで `DD_API_KEY` と `DD_APP_KEY` をエクスポートします。

{{< tabs >}}
{{% tab "Claude Code" %}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Claude CLI を使用して MCP サーバーを追加します: 

<pre><code>claude mcp add datadog-code-security \
  -e DD_API_KEY=&lt;DATADOG_API_KEY&gt; \
  -e DD_APP_KEY=&lt;DATADOG_APP_KEY&gt; \
  -e DD_SITE={{< region-param key="dd_site" >}} \
  -- datadog-code-security-mcp start</code></pre>

設定を確認します: 

```shell
claude mcp list | grep datadog-code-security
```
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}
{{% tab "Claude Desktop" %}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Claude Desktop の設定ファイルに以下を追加します: 

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

<pre><code>{
    "mcpServers": {
        "datadog-code-security": {
            "command": "datadog-code-security-mcp",
            "args": ["start"],
            "env": {
                "DD_API_KEY": "&lt;DATADOG_API_KEY&gt;",
                "DD_APP_KEY": "&lt;DATADOG_APP_KEY&gt;",
                "DD_SITE": "{{< region-param key="dd_site" >}}"
            }
        }
    }
}
</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}
{{% tab "Cursor" %}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Cursor の MCP 設定 (`~/.cursor/mcp.json`) に以下を追加します: 

<pre><code>{
    "mcpServers": {
        "datadog-code-security": {
            "command": "datadog-code-security-mcp",
            "args": ["start"],
            "env": {
                "DD_API_KEY": "&lt;DATADOG_API_KEY&gt;",
                "DD_APP_KEY": "&lt;DATADOG_APP_KEY&gt;",
                "DD_SITE": "{{< region-param key="dd_site" >}}"
            }
        }
    }
}
</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}
{{% tab "VS Code" %}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
VS Code の設定 (`.vscode/settings.json` またはユーザー設定) に以下を追加します: 

<pre><code>{
    "mcp": {
        "servers": {
            "datadog-code-security": {
                "command": "datadog-code-security-mcp",
                "args": ["start"],
                "env": {
                    "DD_API_KEY": "&lt;DATADOG_API_KEY&gt;",
                    "DD_APP_KEY": "&lt;DATADOG_APP_KEY&gt;",
                    "DD_SITE": "{{< region-param key="dd_site" >}}"
                }
            }
        }
    }
}
</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}
{{% tab "Codex" %}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
`~/.codex/config.toml` に以下を追加します: 

<pre><code>[mcp_servers.datadog-code-security]
command = "datadog-code-security-mcp"
args = ["start"]

[mcp_servers.datadog-code-security.env]
DD_API_KEY = "&lt;DATADOG_API_KEY&gt;"
DD_APP_KEY = "&lt;DATADOG_APP_KEY&gt;"
DD_SITE = "{{< region-param key="dd_site" >}}"
</code></pre>

Codex を再起動します。
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}
{{% tab "その他" %}}

その他の MCP 互換クライアントについては、以下の設定パターンを使用します: 

- **コマンド:**  `datadog-code-security-mcp`
- **引数:**  `["start"]`
- **トランスポート:**  STDIO
- **環境変数:**  `DD_API_KEY`、`DD_APP_KEY`、`DD_SITE`

{{% /tab %}}
{{< /tabs >}}

## エージェントスキルのインストール {#install-agent-skills}

このサーバーには、互換性のある AI コーディングクライアント向けの 4 つのエージェントスキルが含まれています。

{{< skill-callout
    title="Code Security スキルのインストール"
    text="Install `dd-codesec-scan-and-fix`, `dd-codesec-verify-findings`, `dd-codesec-setup-toolchain`, and `dd-codesec-find-security-variants`."
    action_name="copy_dd_codesec_setup" >}}
datadog-code-security-mcp setup
{{< /skill-callout >}}

| スキル                        | 機能                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `dd-codesec-scan-and-fix`    | ローカルコードをスキャンし、SAST、シークレット、SCA、または IaC の検出結果を説明し、ユーザーが承認した修正を適用します                    |
| `dd-codesec-verify-findings` | リモートの Datadog MCP Server が利用可能な場合に、ローカルの検出結果と Datadog プラットフォームのコンテキストを比較します           |
| `dd-codesec-setup-toolchain` | `datadog-code-security-mcp`およびそれが使用するスキャナーバイナリのインストール、更新、診断を行います                    |
| `dd-codesec-find-security-variants` | コミットされていないセキュリティ修正の後、セキュリティ不変条件を推論し、一時的な SAST ルールでスキャンし、同じ不変条件を破る他の場所を報告します |

`dd-codesec-setup-toolchain` は、ラッパー CLI と `datadog-static-analyzer`、`datadog-sbom-generator`、`datadog-iac-scanner`、および `datadog-security-cli` をカバーします。

`dd-codesec-find-security-variants`検索前に不変条件の確認を求め、承認後にのみルールを保存します。

`setup` コマンドは、Cursor やエージェントスキル規則に従うその他のクライアントが使用する共有ディレクトリである `~/.agents/skills` にスキルをインストールします。また、Claude Code または Codex を検出すると、`~/.claude/skills` (または `$CLAUDE_CONFIG_DIR/skills`) および `~/.codex/skills` にもスキルをインストールします。セットアップ後に、更新されたクライアントを再起動します。

便利なオプション: 

```shell
# Preview without writing files
datadog-code-security-mcp setup --dry-run

# Restrict setup to one or more clients: agents, claude-code, codex
datadog-code-security-mcp setup --client agents --client codex

# Remove only skills managed by this binary
datadog-code-security-mcp setup --remove-skills
```

スキルのインストールでは、MCP サーバーは登録されません。サーバーを個別に設定します。スキルは、利用可能な場合はローカルの Code Security MCP サーバーを使用し、それらのツールが利用できない場合にのみ CLI にフォールバックします。CLI のフォールバックには、シェルで `DD_API_KEY` と `DD_APP_KEY` が必要です。

タスクがセキュリティ関連のファイルを変更した後、`dd-codesec-scan-and-fix` は変更されたファイルのスキャンを 1 回提案し、確認を待ちます。編集のたびにスキャンすることはありません。

セットアップ後に Claude Code を再起動します。スキルが一覧に表示されているのに自動的にトリガーされない場合は、`~/.claude/settings.json` (または `$CLAUDE_CONFIG_DIR/settings.json`) で `skillListingBudgetFraction` の値を上げます。セットアップにより、この値は少なくとも `0.02` に設定されます。詳しい説明については、[Claude Code: skills missing or not auto-triggering][13] を参照してください。

## Datadog で既に検出された検出結果のクエリ {#query-findings-already-in-datadog}

ローカルサーバーはディスク上のコードをスキャンします。Datadog が既に検出した Code Security の検出結果をクエリするには、リモートの [Datadog MCP Server][14] に接続し、`security` ツールセットを有効にします。ツールの全リストについては、[Security MCP Tools][15] を参照してください。

1. [Datadog MCP Serverをセットアップする][16]。
2. 接続時に、`toolsets` パラメーターに `security` を追加します。

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
選択した [Datadog サイト](/getting_started/site/) ({{< region-param key="dd_site_name" >}}): 

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,security</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

<div class="alert alert-warning">有効にするツールセットに  <code>security</code> を含めます。これがないと、Datadog MCP Server が接続されている場合でも、これらのツールは使用できません。Codex CLI の場合は、 <code>X-Datadog-MCP-Toolsets</code> ヘッダーを設定します。<a href="/mcp_server/setup/?tab=codex">Datadog MCP Server のセットアップ</a>を参照してください。</div>

クエリを実行する前に [`get_datadog_security_findings_schema`][17] を呼び出し、次に [`search_datadog_security_findings`][18] を使用して検出結果の完全なオブジェクトを取得します。これらの検出タイプは、Code Security の結果と一致します: 

| 検出タイプ                | 製品                                      | 例                                                                 |
| --------------------------- | -------------------------------------------- | ----------------------------------------------------------------------- |
| `static_code_vulnerability` | [Static Code Analysis][19]                   | [静的コード脆弱性の例][20]                                 |
| `secret`                    | [Secret Scanning][21]                        | [シークレットの例][22]                                                    |
| `library_vulnerability`     | [Software Composition Analysis][23]          | [ライブラリ脆弱性の例][24]                                     |
| `iac_misconfiguration`      | [IaC Security][25]                           | [IaC 設定ミスの例][26]                                      |

## 使用例 {#usage-examples}

### AI アシスタントのプロンプト {#ai-assistant-prompts}

設定後、自然言語で AI アシスタントにスキャンの実行を依頼します: 

| スキャンタイプ         | プロンプトの例                                          |
| ----------------- | ------------------------------------------------------- |
| 包括的なスキャン     | 「このプロジェクトの包括的なセキュリティスキャンを実行して」              |
| SAST              | 「`src/`にセキュリティ上の脆弱性がないかスキャンして」              |
| シークレット検出 | 「`config/`にハードコードされたシークレットがないか確認して」 |
| | |
| IaC               | 「Terraformファイルに設定ミスがないか確認して」       |
| SBOM 生成   | 「このプロジェクトの SBOM を生成して」                     |
| セキュリティバリアント | 「欠落していた認可チェックを修正しました。他の場所に同じチェックの欠落はありませんか？」|

### CLI コマンド {#cli-commands}

サーバーを CLI ツールとして直接実行します。同じシェルで `DD_API_KEY` と `DD_APP_KEY` をエクスポートします。CLI コマンドは、MCP サーバー設定のみで設定されたキーを継承しません。

すべてのスキャンタイプにわたって包括的なスキャンを実行します: 

```shell
datadog-code-security-mcp scan all ./src
```

個別のスキャンタイプを実行します: 

```shell
datadog-code-security-mcp scan sast ./src
datadog-code-security-mcp scan secrets ./config
datadog-code-security-mcp scan sca ./
datadog-code-security-mcp scan iac ./terraform
```

`min_sast_severity` は、`scan all` の SAST 部分を含め、SAST に適用されます。他のスキャンタイプでは無視されます。デフォルトは `LOW` です。

```shell
datadog-code-security-mcp scan sast ./src --min-sast-severity HIGH
```

SBOM を生成します: 

```shell
datadog-code-security-mcp generate-sbom .
```

公開せずにローカル SAST ルールを 1 つ実行します。このコマンドは Datadog キーを必要としません: 

```shell
datadog-code-security-mcp ephemeral-scan \
  --language TYPESCRIPT --directory . \
  --code-file rule.js --query-file rule.scm
```

承認されたルールを Datadog カスタムルールとして保存します。`--tests-file` は、修正済みのコードと修正前のコードという 2 つの例の配列を含む JSON ファイルです。各例では、[`datadog_promote_sast_rule`][30]で説明されているフィールドを使用します。このコマンドは、シェルから `DD_API_KEY` と `DD_APP_KEY` を使用します: 

```shell
datadog-code-security-mcp promote-sast-rule --user-confirmed \
  --language TYPESCRIPT --rule-name missing-admin-check \
  --code-file rule.js --query-file rule.scm --tests-file tests.json
```

スキャンで保存済みのルールが使用されるのは、リポジトリの設定にそのルールセット (デフォルトでは `security-variants`) を指定した後です。追加場所については、[`datadog_promote_sast_rule`][30]および[静的コード解析設定][31]を参照してください。

JSON 出力のために、スキャンコマンドと SBOM コマンドに `--json` を追加します: 

```shell
datadog-code-security-mcp scan all ./src --json
datadog-code-security-mcp generate-sbom . --json
```

## 使用状況テレメトリの無効化{#disable-usage-telemetry}

使用状況のテレメトリを無効にするには、以下のいずれかを使用します: 

```shell
# This invocation only
datadog-code-security-mcp --no-telemetry scan sast ./src

# Shell environment
export DD_CODE_SECURITY_TELEMETRY_DISABLED=1

# Or the DO_NOT_TRACK convention
export DO_NOT_TRACK=1
```

収集されるフィールドは、プロジェクトの[テレメトリリファレンス][27]に記載されています。Datadog が個人データをどのように取り扱うかについては、Datadog の[プライバシーポリシー][28]を参照してください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_code_security_scan
[2]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_sast_scan
[3]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_secrets_scan
[4]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_sca_scan
[5]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_iac_scan
[6]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_generate_sbom
[7]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_library_vulnerability_scan
[8]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/
[9]: /ja/account_management/api-app-keys/
[10]: https://github.com/DataDog/datadog-sbom-generator/releases
[11]: https://github.com/DataDog/datadog-iac-scanner/releases
[12]: /ja/getting_started/site/
[13]: https://github.com/datadog-labs/datadog-code-security-mcp#claude-code-skills-missing-or-not-auto-triggering
[14]: /ja/mcp_server/
[15]: /ja/security/mcp_server/
[16]: /ja/mcp_server/setup/
[17]: /ja/mcp_server/tools/#get_datadog_security_findings_schema
[18]: /ja/mcp_server/tools/#search_datadog_security_findings
[19]: /ja/security/code_security/static_analysis/
[20]: /ja/security/guide/findings-schema/?tab=staticcodevulnerability
[21]: /ja/security/code_security/secret_scanning/
[22]: /ja/security/guide/findings-schema/?tab=secret
[23]: /ja/security/code_security/software_composition_analysis/
[24]: /ja/security/guide/findings-schema/?tab=libraryvulnerability
[25]: /ja/security/code_security/iac_security/
[26]: /ja/security/guide/findings-schema/?tab=iacmisconfiguration
[27]: https://github.com/datadog-labs/datadog-code-security-mcp/blob/main/docs/TELEMETRY.md
[28]: https://www.datadoghq.com/legal/privacy/
[29]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_ephemeral_sast_scan
[30]: /ja/security/code_security/dev_tool_int/mcp_server/tools_reference/#datadog_promote_sast_rule
[31]: /ja/security/code_security/static_analysis/configuration/