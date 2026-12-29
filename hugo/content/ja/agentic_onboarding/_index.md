---
aliases:
- /ja/agentic_onboarding/setup/
- /ja/product_analytics/agentic_onboarding/
- /ja/real_user_monitoring/application_monitoring/agentic_onboarding/
- /ja/security/application_security/agentic_onboarding/
description: Pup CLI、Datadog MCP Server、または AI コーディングエージェント向けのエージェントスキルを使用して、Datadog
  をセットアップします。
further_reading:
- link: https://github.com/datadog-labs/agent-skills
  tag: GitHub
  text: AI エージェント向けの Datadog スキル
- link: https://www.datadoghq.com/blog/serverless-agentic-onboarding/
  tag: ブログ
  text: エージェントによるオンボーディングでサーバーレスアプリをインスツルメント
- link: https://www.datadoghq.com/blog/agentic-onboarding/
  tag: ブログ
  text: AI エージェントに Agentic Onboarding で Datadog をセットアップさせる
title: Agentic Onboarding
---
## 概要 {#overview}

Agentic Onboarding は、アプリケーションとインフラストラクチャの Datadog インスツルメンテーションを自動化する、AI 駆動型のツールセットです: 

- [Pup CLI](#pup-cli): コーディングアシスタントを使わずに、`pup setup` を使用してターミナルから Datadog をセットアップします。
- [MCP server](#mcp-server): IDE からフレームワークの検出と構成を処理するコーディングアシスタント(Claude Code や Cursor など)を通じて、Datadog をセットアップします。
- [Agent skills](#agent-skills): コーディングエージェントに Datadog の指示を追加し、自然言語で示した目標に基づいて Datadog をセットアップし、その他の Datadog タスクも処理できるようにします。

これらの方法は補完的で、同じ Datadog アカウントを使用します。たとえば、IDE に Datadog MCP Server をインストールし、ターミナルで CLI を実行できます。

## Pup CLI {#pup-cli}

[Pup CLI][20] は、ターミナルから Datadog をセットアップします。自分のコーディングアシスタントや AI モデルは不要なため、セットアップで自分のモデルのトークンは消費されません。次の場合に CLI を使用します: 

- 自分のコーディングアシスタントや AI モデルにアクセスできない場合。
- セットアップにモデルトークンを消費したくない場合。
- MCP server をインストールしたくない場合。
- MCP によるセットアップではサポートされていない Datadog アカウントの作成が必要な場合。

Pup CLI でできること: 

- ターミナルから Datadog アカウントを一通り作成する
- 既存の Datadog アカウントをローカル環境にリンクする
- ファイルを直接編集し、ローカルの Infrastructure as Code (Terraform、Helm、Kustomize、Ansible、Pulumi、未加工の Kubernetes マニフェスト、Docker Compose ファイル)をインスツルメントする
- サポート対象のフロントエンドとバックエンドに SDK の初期化と構成を追加し、ローカルのアプリケーションコードをインスツルメントする

### 前提条件 {#prerequisites}

- Node.js 22 以降。`pup setup` は `npx` を使用して Datadog のセットアップパッケージを実行するため、Homebrew やビルド済みバイナリで Pup をインストールした場合も Node.js が必要です。

### サポートされている製品 {#supported-products}

Pup CLI では、以下の製品をセットアップできます。`--product` 列の値を `--product` フラグに渡します: 

| 製品 | `--product` |
|---------|------------|
| Agent Observability | `llm-obs` |
| Amazon ECS | `ecs` |
| App and API Protection | `app_and_api_protection` |
| Code Coverage | `ci_code_coverage` |
| Docker | `docker` |
| Error Tracking | `error-tracking` |
| Infrastructure Monitoring (Kubernetes) | `infra-monitoring` |
| Linux | `linux` |
| OpenTelemetry | `otel` |
| Product Analytics | `product-analytics` |
| Real User Monitoring (RUM) | `rum` |
| Serverless Monitoring | `serverless` |
| Studio | `studio` |
| Test Optimization | `test-optimization` |

#### 製品固有のフラグ {#product-specific-flags}

一部の製品では、`--product` に加えてオプションのフラグを指定できます。各フラグは値をとります。

| `--product` | フラグ |
|-------------|-------|
| `ci_code_coverage`、`llm-obs`、`serverless`、`test-optimization` | `--api-key`: Datadog API キー。|
| `docker` | `--products`: 有効にする製品をカンマで区切って指定します: `infra`、`apm`、`logs`。デフォルトでは 3 つすべてが有効になります。<br>`--library-versions`: トレーサーライブラリのバージョン(`java:v1,python:v4` など)。<br>`--env`: 環境タグ。`DD_ENV` を設定します。|
| `ecs` | `--ecs-launch-type`: `fargate` または `ec2`。<br>`--ecs-deployment-method`: `cli`、`terraform`、`cdk`、または `cloudformation`。|
| `error-tracking`、`product-analytics`、`rum`、`studio` | `--rum-application-id` (エイリアス: `--app-id`): RUM アプリケーション ID。|
| `infra-monitoring` | `--enabled-products` (エイリアス: `--k8s-products`): 有効にする製品をカンマで区切って指定します(`infrastructure,logs,apm,otel` など)。<br>`--k8s-distro`: Kubernetes ディストリビューション(`gke`、`eks`、`aks`、または `minikube` など)。<br>`--k8s-cluster-name`: クラスター名。<br>`--k8s-env-name`: 環境タグ。<br>`--k8s-library-versions`: トレーサーライブラリのバージョン(`java:v1,python:v4` など)。<br>`--k8s-target-namespaces`: 含める名前空間をカンマで区切って指定します。<br>`--k8s-disabled-namespaces`: 除外する名前空間をカンマで区切って指定します。<br>`--k8s-registry`: Datadog イメージのコンテナレジストリ(ミラーやプライベートレジストリなど)。|
| `linux` | `--products`: 有効にする製品をカンマで区切って指定します: `infra`、`apm`、`logs`、`otel`。デフォルトは `infra,apm,logs` です。<br>`--env`: 環境タグ。`DD_ENV` を設定します。|
| `llm-obs` | `--llm-obs-app`: LLM アプリケーション名。`DD_LLMOBS_ML_APP` を設定します。|
| `product-analytics`、`rum` | `--rum-client-token`: RUM クライアントトークン。|
| `rum` | `--rum-framework`: `react`、`vue`、`angular`、`nextjs`、`browser`、`react-native`、または `expo`。|
| `serverless` | `--serverless-compute-type`: `aws-lambda`、`gcp-cloud-run`、`gcp-cloud-run-functions`、または `azure-container-apps`。<br>`--serverless-runtime`: `nodejs`、`python`、`java`、`ruby`、`dotnet`、`go`、または `php` (`php` は Cloud Run と Container Apps のみでサポートされます)。<br>`--development-framework`: `aws-cdk`、`aws-sam`、`serverless-framework`、`terraform`、`ci`、または `other`。<br>`--use-otel true`: OpenTelemetry SDK を使用してインスツルメントし、Datadog OTLP インテークに直接送信します。|

たとえば: 

```shell
npx @datadog/pup setup --site datadoghq.com --product ecs --ecs-launch-type fargate --ecs-deployment-method terraform
```

### セットアップコマンドの実行 {#run-the-setup-command}

[Datadog サイト][16] を指定するために `--site` を渡し、`npx` で `pup setup` を実行します({{< region-param key=dd_site code="true" >}}).`npx` が Pup をダウンロードするため、Pup を事前にインストールする必要はありません。Pup がすでに[インストール][20]されている場合は、同じフラグを使い、`npx @datadog/pup setup` の代わりに `pup setup` を直接実行します。

[`pup auth login`][22] でログイン済みの場合、`pup setup` はそのログイン情報を使用します。

Datadog アカウントをすでにお持ちかどうかによって、2 つの選択肢があります: 

   {{< tabs >}}
   {{% tab "対話型セットアップ" %}}
1. Datadog アカウントがない場合、または CLI にコード分析に基づいて製品を推奨してもらいたい場合は、このオプションを使用します。CLI は、アカウントのセットアップ、リポジトリの分析、製品の推奨を順に案内します。

   ```shell
   npx @datadog/pup setup --site datadoghq.com
   ```
   `--site` の値を、アカウントの Datadog サイトに置き換えます: ({{< region-param key=dd_site code="true" >}}).

1. ウェルカム画面で <kbd>Enter</kbd> キーを押し、Datadog アカウントがあるかどうかを選択します。OAuth (アカウントがまだない場合はアカウント作成) のためにブラウザが開きます。フローを完了し、Datadog アカウントへのアクセスを許可します。
1. 計測するリポジトリへのパスを入力します。
1. 同意を得た上で、CLI は読み取り専用モードでリポジトリを分析し、スタックを検出します。
1. 検出されたスタックに基づいて、CLI はサポートされている Datadog 製品を最大 3 つ推奨します。推奨された製品はデフォルトで選択されています。個別の推奨事項の選択を解除して選択を確定するか、[**View all setup options**](すべてのセットアップオプションを表示) を選択して、セットアップオプションの全リストを使用します。
   
   {{% /tab %}}
   
   {{% tab "直接セットアップ" %}}
1. Datadog アカウントがあり、インストールする製品が決まっている場合は、このオプションを使用します。`--product`フラグを追加すると、リポジトリの分析と製品の推奨をスキップして、直接セットアップに進むことができます。

   ```shell
   npx @datadog/pup setup --site datadoghq.com --product <PRODUCT>
   ```

   - `--site` の値を、アカウントの Datadog サイトに置き換えます: ({{< region-param key=dd_site code="true" >}}).
   - `<PRODUCT>` を、[サポートされている製品](#supported-products) セクションに記載されている製品のいずれかに置き換えます。
   - 必要に応じて、その製品の [製品固有のフラグ](#product-specific-flags) を追加できます。

1. ウェルカム画面で <kbd>Enter</kbd> キーを押し、Datadog アカウントがあるかどうかを選択します。OAuth (アカウントがまだない場合はアカウント作成) のためにブラウザが開きます。フローを完了し、Datadog アカウントへのアクセスを許可します。

   {{% /tab %}}
   {{< /tabs >}}

#### セットアップを構成して検証します{#configure-and-verify-your-setup}

1. CLIが推奨事項を生成できない場合、またはリポジトリに十分適した候補が見つからない場合は、セットアップオプションの全リストが表示されます。
   {{< img src="agentic_onboarding/product-selection.png" alt="CLI メニュー [What would you like to set up?](何をセットアップしますか？)インフラストラクチャおよびバックエンドモニタリング、フロントエンドモニタリング、LLM ベースのアプリケーション、CI テストごとにグループ化されています。" style="width:80%;" >}}
1. CLIはプロジェクトのフレームワークを検出し、必要な構成を適用し、必要な環境変数をプロビジョニングします。進捗状況は段階ごとに報告されます。
   {{< img src="agentic_onboarding/setup-example.png" alt="進捗ステップとともに [Instrumenting your app, Stage 1 of 3: Datadog RUM (Real User Monitoring)](アプリの計測中、ステージ 1/3: Datadog RUM (リアルユーザーモニタリング)) と表示されている CLI。" style="width:80%;" >}}
1. セットアップが完了すると、CLIはインストルメンテーションを行った製品を一覧表示し、Datadog UIへのリンクを表示して、受信データを確認できるようにします。

1. 変更をリポジトリにコミットします。特定の環境に合わせて、Datadogの環境変数（APIキー、アプリケーションID）を編集できます。

CLI が完了したら、[次のステップ](#next-steps) セクションを参照して、データが送信されていることを確認します。

### ヘッドレスモード{#headless-mode}

ヘッドレスモードは、無人セットアップ用に設計されています。AIコーディングエージェント、CIジョブ、またはスクリプトは、リポジトリ内で直接CLIを実行し、Datadogのインストルメンテーションを自動的に完了できます。プロンプトの承認や対話的な選択を行うために、人が立ち会う必要はありません。

ヘッドレスモードは、[サポートされている AI コーディングエージェント][21] が `pup setup` を起動したとき、または CI ジョブのように対話型ターミナルがない場合に自動的に有効になります。手動で有効にするには、`--headless` を追加します: 

```shell
DD_API_KEY=<API_KEY> DD_APP_KEY=<APP_KEY> \
  npx @datadog/pup setup \
  --headless \
  --site datadoghq.com \
  --product rum
```

ヘッドレスモードでは: 

- `--site` はオプションです。省略した場合、`pup setup` はまず `DD_SITE` 環境変数を使用し、次に Pup のログイン情報または設定ファイルに指定されたサイトを使用し、最後に `datadoghq.com` を使用します。
- `--product`はオプションです。省略した場合、`pup setup` はリポジトリを分析し、最も推奨される製品をセットアップします。何も変更せずに推奨事項を確認するには、`--recommend-only` を追加すると、推奨事項が JSON 形式で出力され、終了します。

ヘッドレスモードでは、以下のうち最初に利用できる方法でサインインします: 

1. Pup のログイン情報、または `DD_ACCESS_TOKEN` 環境変数。いずれかが存在する場合、`pup setup` は `DD_API_KEY` と `DD_APP_KEY` を無視します。
1. `DD_API_KEY` と `DD_APP_KEY` の [環境変数][19]。両方の変数を指定します。
1. ブラウザ OAuth。セットアップコマンドを実行するとブラウザが開き、ログインできるようになります。これはヘッドレスモードでユーザー入力が必要な唯一のステップで、localhost コールバックが必要です。リモートマシンや完全に無人で実行する場合は、他のオプションのいずれかを使用します。

ヘッドレスモードで `pup setup` を実行することにより、対象プロジェクトでソースコードのアップロードとコマンドの自動実行が許可されていることを確認したことになります。これは、`--headless` を追加した場合でも、ヘッドレスモードが自動的に有効になった場合でも適用されます。

## MCP Server {#mcp-server}

Datadog MCP Server は、`onboarding` ツールセットを MCP 互換のあらゆるコーディングアシスタントに公開します。サーバーをインストールして認証した後、1行のプロンプトを入力してプロジェクトをインストルメント化します。エージェントがコードを読み取り、許可を得て MCP ツールを呼び出し、変更を適用して、結果を検証します。

### 前提条件 {#prerequisites-1}

- [Claude Code][17] や [Cursor][18] などの MCP 互換のコーディングアシスタント
- Datadogアカウント

### サポートされているフレームワーク {#supported-frameworks}

| 製品 | フレームワーク |
|---------|------------|
| Error Tracking、RUM、Product Analytics | Android、Angular、iOS、Next.js、React、Svelte、Vanilla JS、Vue |
| Kubernetes Observability | Helm、Kustomize、生のマニフェスト、Terraform、Pulumi、Ansible（GKE、EKS、AKS、minikube、kind、k3s、OpenShiftなどに対応） |
| Docker Observability | `docker-compose`およびサイドカー（`docker run`）デプロイメント；Terraform、Ansible、およびその他のIaC（Pulumi、CloudFormation、Puppet、Chef） |
| Linux Observability | Terraform、Ansible、その他のIaC（Pulumi、CloudFormation、Puppet、Chef）、およびシェルのみを使用したインストール |
| Serverless Monitoring (AWS Lambda) | AWS SAM、AWS CDK、Serverless Framework、Terraform、 `datadog-ci lambda instrument` |
| Serverless Monitoring (GCP Cloud Run and Cloud Run Functions) | Terraform、`gcloud run deploy`、Cloud Run YAML、Dockerfile、Gen 2 `gcloud functions deploy` |
| Serverless Monitoring (Azure Container Apps) | Terraform、Bicep、ARM テンプレート、`azure.yaml` (azd)、`az containerapp` CLI |
| Agent Observability | OpenAI、Anthropic、LangChain、Vercel AI SDK (プロジェクトの依存関係から自動検出) |
| OpenTelemetry | Node.js / サーバーサイド TS、ブラウザ JS / React / Vite、Python (Django、Flask、FastAPI)、Java、Go |
| App and API Protection | Linux、Windows、Kubernetes、Docker、GCP Cloud Run、AWS Lambda、AWS Fargate/ECS 向けの Python、Node.js、Java、Go、Ruby、.NET、PHP、プロキシ (Envoy、HAProxy) |
| コードカバレッジ、テスト最適化 | Jest、Vitest、Mocha、Playwright、Cypress、pytest、unittest、JUnit、TestNG、RSpec、minitest、xUnit、NUnit、MSTest v2、`go test`、XCTest / Swift Testing |

### ステップ 1: MCP Server のインストール {#step-1-install-the-mcp-server}

{{< tabs >}}
{{% tab "Claude Code" %}}
アクティブな Claude Code セッションで、以下を実行します:

   <pre><code>claude mcp add --transport http datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}} "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"</code></pre>
{{% /tab %}}

{{% tab "Cursor" %}}
**オプション 1: インストール用ディープリンク (推奨)**

お使いの [Datadog サイト][1] のインストール用ディープリンクをクリックし、`datadog-onboarding-` サーバーの {{< ui >}}Install{{< /ui >}} を確認します。対象の `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` サーバーが Cursor で開いたときに確認します。

   <pre><code>{{< region-param key="cursor_mcp_install_deeplink" >}}</code></pre>

**オプション 2: 手動設定**

`~/.cursor/mcp.json` にサーバーを追加します:

<pre><code>{
  "mcpServers": {
    "datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}": {
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"
    }
  }
}</code></pre>

[1]: /ja/getting_started/site/

{{% /tab %}}

{{% tab "その他の MCP クライアント" %}}

HTTP トランスポートをサポートするすべての MCP クライアントは、Datadog MCP サーバーに接続できます。お使いの [Datadog サイト][1] のエンドポイントを指定します:

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding</code></pre>

[1]: /ja/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

### ステップ 2: MCP Server の認証 {#step-2-authenticate-the-mcp-server}

1. MCP Server をインストールすると、コーディングアシスタントが認証を求めます。<kbd>Enter</kbd> キーを押して、ブラウザで Datadog OAuth 画面を開きます。
1. 認証が完了したら、{{< ui >}}Open{{< /ui >}} を選択して IDE に戻り、MCP Server に Datadog アカウントへのアクセス権を付与します。
1. MCP ツールが `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` サーバーの下に表示されることを確認します。

### ステップ 3: プロジェクトへの計装 {#step-3-instrument-your-project}

設定する製品に対応するプロンプトを送信します: 

{{< tabs >}}
{{% tab "Error Tracking" %}}
{{< code-block lang="text" >}}Add Datadog Error Tracking to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Real User Monitoring" %}}
{{< code-block lang="text" >}}Add Datadog Real User Monitoring to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Product Analytics" %}}
{{< code-block lang="text" >}}Add Datadog Product Analytics to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Infrastructure Monitoring" %}}

**Kubernetes**
{{< code-block lang="text" >}}Add Datadog for Kubernetes to my project{{< /code-block >}}

**Docker**
{{< code-block lang="text" >}}Add Datadog for Docker to my project{{< /code-block >}}

{{% /tab %}}

{{% tab "App and API Protection" %}}
{{< code-block lang="text" >}}Add Datadog App and API Protection to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Serverless Monitoring" %}}

**AWS Lambda**
{{< code-block lang="text" >}}Add Datadog for AWS Lambda to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda{{< /code-block >}}

**GCP Cloud Run コンテナ**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run containers to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run{{< /code-block >}}

**GCP Cloud Run 関数**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run functions to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run-functions{{< /code-block >}}

**Azure Container Apps**
{{< code-block lang="text" >}}Add Datadog for Azure Container Apps to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=azure-container-apps{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

エージェントはスタックを検出し、ツール呼び出しのたびに許可を求め、変更をローカルに適用 (コミットはしません) し、検証手順を表示します。

エージェントの処理が完了したら、変更をリポジトリにコミットし、新しい環境変数 (API キー、アプリケーション ID) を本番環境に設定します。次に、[次のステップ](#next-steps) セクションを参照し、データが流れていることを確認します。

## エージェントスキル{#agent-skills}

エージェントスキルとは、AI コーディングエージェントに Datadog のタスクを完了する方法を教えるための指示です。これらを使用して、「このアプリを監視する」といった平易な言葉による目標から Datadog をセットアップしたり、ログを検索したりモニターを作成したりできます。

`dd-orchestrator` スキルから始めます。このスキルはプロジェクトに適した Datadog 製品を推奨し、セットアップ計画を表示して、承認後に計画を実行します。

**注**: `dd-orchestrator` スキルはベータ版です。

### 前提条件{#prerequisites-2}

- Claude Code、Codex、Cursor、Gemini CLI など、スキルをサポートするコーディングエージェント
- Node.js 22.20 以降 (`npx` を使用してスキルをインストールするため)
- Python 3 (`dd-orchestrator` スキル用)

一部のセットアップ手順では、Kubernetes 向けの `kubectl` や Helm、クラウドインテグレーション向けの Terraform、または [Pup CLI][20] など、環境に応じたツールも使用します。

### オーケストレーターのインストール{#install-the-orchestrator}

プロジェクトディレクトリから次のコマンドを実行します。

```shell
npx skills add datadog-labs/agent-skills --skill dd-orchestrator --full-depth
```

プロンプトが表示されたら、エージェントを選択し、スキルのインストール先をこのプロジェクトまたはすべてのプロジェクトから選択します。他のスキルをインストールする必要はありません。オーケストレーターは、セットアップ中に必要なスキルを取得します。

インストールを確認するには、`npx skills list` を実行し、出力に `dd-orchestrator` が表示されることを確認します。

### オーケストレーターによる Datadog のセットアップ {#set-up-datadog-with-the-orchestrator}

1. コーディングエージェントでプロジェクトを開きます。
1. エージェントに Datadog のセットアップを依頼します: 

   ```text
   Use the dd-orchestrator skill to set up Datadog for this project.
   ```

   製品を自分で選ぶ場合は、プロンプトで製品名を指定します。例: 「dd-orchestrator スキルを使用して APM と RUM をセットアップします。」
1. プロンプトが表示されたら、Datadog にサインインするか、アカウントを作成します。`DD_API_KEY`、`DD_APP_KEY`、`DD_SITE` がすでに設定されている場合、オーケストレーターはそれらの使用を提案します。
1. 計画を確認します。セットアップする製品、実行する手順、選択が必要な項目、およびオーケストレーターがセットアップできない製品が一覧表示されます。計画を承認してセットアップを開始します。
1. セットアップが完了したら、概要を確認します。変更内容、ユーザーが行う必要のある残りの手順、およびデータがDatadogに到達していることを確認するためのリンクが一覧表示されます。
1. 変更内容を確認し、リポジトリにコミットします。オーケストレーターが API キーを `.env` ファイルに保存した場合、`.env` も `.gitignore` ファイルに追加しました。

リモートマシンなどでブラウザを使わずにサインインするには、開始前に `DD_API_KEY`、`DD_APP_KEY`、`DD_SITE` を設定し、プロンプトで非対話型のセットアップを依頼します。その場合でも、オーケストレーターは計画の承認を求めます。

一部の製品ページには、[RUM Browser Monitoring][24] や [Single Step APM Instrumentation][25] のように、すぐに使用できるプロンプトやインストールコマンドが記載されています。

次に、[次のステップ](#next-steps) セクションを参照し、データが流れていることを確認します。

### 他のスキルを使用する{#use-other-skills}

オーケストレーターは必要に応じて他のスキルを使用します。特定のタスクのために、スキルを単体でインストールすることも可能です。スキルは、Agent のインストール、APM、RUM とモバイル SDK、Agent Observability、クラウドインテグレーション、Cloud Cost Management、ログ、モニター、Audit Trail、Test Optimization などに対応しています。

すべてのスキル名を確認するには、次を実行します: 

```shell
npx skills add datadog-labs/agent-skills --list --full-depth
```

スキルをインストールするには、その名前を指定して次のコマンドを実行し、プロンプトでそのスキルを参照します: 

```shell
npx skills add datadog-labs/agent-skills --skill <SKILL_NAME> --full-depth
```

スキルのソースコードを読んだり貢献したりするには、[agent skills repository][23] を参照します。

### スキルの更新または削除 {#update-or-remove-skills}

インストール済みのスキルを更新するには、次を実行します: 

```shell
npx skills update
```

スキルを削除するには、次を実行します: 

```shell
npx skills remove <SKILL_NAME>
```

## 次のステップ {#next-steps}

設定した製品について、Datadog UI でデータが流れていることを確認します: 

- [Error Tracking][6]
- [App and API Protection][11]
- [RUM > Applications][7]
- [APM > Services][12]
- [Infrastructure > Hosts][8]
- [Serverless > Functions][9]
- [Logs > Live Tail][10]


## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://app.datadoghq.com/error-tracking
[7]: https://app.datadoghq.com/rum/list
[8]: https://app.datadoghq.com/infrastructure
[9]: https://app.datadoghq.com/functions
[10]: https://app.datadoghq.com/logs/livetail
[11]: https://app.datadoghq.com/security/appsec
[12]: https://app.datadoghq.com/apm/services
[16]: /ja/getting_started/site/
[17]: https://claude.com/product/claude-code
[18]: https://cursor.com/
[19]: /ja/account_management/api-app-keys/
[20]: /ja/cli/
[21]: /ja/cli/#agent-mode
[22]: /ja/cli/#authentication
[23]: https://github.com/datadog-labs/agent-skills
[24]: /ja/real_user_monitoring/application_monitoring/browser/
[25]: /ja/tracing/trace_collection/single-step-apm/