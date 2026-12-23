---
description: コーディングエージェント、ナレッジエージェント、生産性向上ツールを Datadog Agent Console に接続し、ツール間でユーザーの
  ID を対応付けます。
further_reading:
- link: /ai_agents_console/
  tag: ドキュメント
  text: Agent Console
- link: /integrations/anthropic-usage-and-costs/
  tag: ドキュメント
  text: Anthropic Usage and Costs インテグレーション
- link: /integrations/openai-codex/
  tag: ドキュメント
  text: OpenAI Codex インテグレーション
- link: /integrations/openai/
  tag: ドキュメント
  text: OpenAI インテグレーション
- link: /integrations/cursor/
  tag: ドキュメント
  text: Grok Build インテグレーション
- link: https://github.com/datadog-labs/trajectory
  tag: ソースコード
  text: Trajectory
title: Agent Consoleのセットアップ
---
{{< callout url="#" btn_hidden="true" header="プレビュー">}}
Agent Consoleは、Datadogのすべてのお客様にプレビュー版として提供されています。
{{< /callout >}}

[Agent Console][1] をセットアップするには、監視する AI(人工知能)ツールを接続し、必要に応じて生産性向上ツールを接続して、ツール間でユーザーの ID を対応付けます。Agent Consoleの{{< ui >}}Setup{{< /ui >}}ページでは、{{< ui >}}Settings{{< /ui >}}各ステップの進捗状況を確認できます。

{{< img src="/ai_agents_console/setup_agent_console_2.png" alt="Agent Console の [Settings Setup](設定のセットアップ) ページには、最初のエージェントの接続、データの検証、ユーザー ID の対応付け、生産性向上ツールの接続に関する進捗バーと手順が表示されます。" style="width:100%;" >}}

## 権限{#permissions}

Agent Consoleへのアクセスは、以下のロール権限によって制御されます。これらを[Organization Settings > Roles][2]でロールに割り当てます。

| 権限| 説明|
|------------|-------------|
| `agent_console_read` | [Overview](概要)、[My Usage](自分の使用状況)、[Usage](使用状況)、[Settings](設定) を含む Agent Console を表示します。この権限がないユーザーは、Agent Consoleを開くことができません。|
| `agent_console_write` | ユーザー ID の対応付けやインテグレーションのセットアップなど、Agent Console の設定を変更します。|

## AI ツールの接続 {#connect-ai-tools}

Agent Consoleを初めて開いたときに表示される{{< ui >}}Set up your AI tools{{< /ui >}}ページから、接続するAIツールを選択します。データを表示するには、少なくとも 1 つのツールを接続します。ツールは後から追加できます。

{{< img src="/ai_agents_console/agent_console_onboarding.png" alt="AI ツールのセットアップページ。Trajectory、Cursor、Anthropic Products、GitHub Copilot、Codex、Microsoft Copilot、ChatGPT Work、Another Integration のカードが表示されています" style="width:100%;" >}}

### Anthropic製品 {#anthropic-products}

Claude Code、Claude Chat、Claude Cowork、Claude Design を監視するには、[Anthropic Usage and Costs][3] インテグレーションをセットアップします。このインテグレーションは、各 Claude 製品の日次の利用料金とユーザー分析データを収集します。

Anthropic Usage and Costs インテグレーションは、Claude Team プランをサポートしていません。組織で Team プランを使用している場合は、代わりに [OpenTelemetry](#claude-code-with-opentelemetry) を使用して Claude Code のテレメトリを Datadog に送信します。

### OpenTelemetryを使用したClaude Code {#claude-code-with-opentelemetry}

OpenTelemetry (OTLP)を使用して、Claude CodeのテレメトリをDatadogに直接送信します。この方法で収集されたデータは、Agent Consoleの{{< ui >}}Claude Code (OTel){{< /ui >}}カードに表示されます。

組織全体で Claude Code 用の Agent Console をセットアップするには、IT チームがモバイルデバイス管理(MDM)システムまたは[サーバー管理設定][4]を使用して、管理対象のすべてのデバイスに Claude Code の設定ファイルを配布できます。

{{< tabs >}}
{{% tab "Datadog への直接送信" %}}

1. [ログ設定][1]にキャッチオール[インデックス][2]、または`service:claude-code`をカバーするインデックスが含まれていることを確認してください。
2. [Datadog APIキー][3]を生成します。
3. Claude Code設定ファイル（例: `~/.claude/settings.json`）に以下の環境変数を設定します。

   ```json
   {
     "env": {
       "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
       "OTEL_LOGS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_LOGS_PROTOCOL": "http/protobuf",
       "OTEL_EXPORTER_OTLP_LOGS_ENDPOINT": "{{< region-param key="otlp_logs_endpoint" >}}",
       "OTEL_METRICS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_METRICS_PROTOCOL": "http/protobuf",
       "OTEL_EXPORTER_OTLP_METRICS_ENDPOINT": "{{< region-param key="otlp_metrics_endpoint" >}}",
       "OTEL_EXPORTER_OTLP_HEADERS": "dd-api-key=<DATADOG_API_KEY>"
     }
   }
   ```

   Replace `<DATADOG_API_KEY>` with your Datadog API key.
4. Restart Claude Code.

[1]: /ja/logs/log_configuration/
[2]: /ja/logs/log_configuration/indexes/
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Datadog Agent 経由の転送" %}}

1. [ログ設定][1]にキャッチオール[インデックス][2]、または`service:claude-code`をカバーするインデックスが含まれていることを確認してください。
2. [Datadog Agent をインストール][3]します。
3. OpenTelemetry Collector を有効にするように Datadog Agent を設定します:
   ```yaml
   otlp_config:
     receiver:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
     logs:
       enabled: true
   otelCollector:
     enabled: true
   ```
4. Claude Code の設定ファイル(例: `~/.claude/settings.json`)に以下の環境変数を設定します:
   ```json
   {
     "env": {
       "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
       "OTEL_METRICS_EXPORTER": "otlp",
       "OTEL_LOGS_EXPORTER": "otlp",
       "OTEL_EXPORTER_OTLP_ENDPOINT": "http://127.0.0.1:4317",
       "OTEL_EXPORTER_OTLP_PROTOCOL": "grpc",
       "OTEL_METRIC_EXPORT_INTERVAL": "10000"
     }
   }
   ```
5. Claude Codeを再起動します。

[1]: /ja/logs/log_configuration/
[2]: /ja/logs/log_configuration/indexes/
[3]: /ja/agent/?tab=Host-based
{{% /tab %}}
{{< /tabs >}}

Claude Codeを再起動した後、数分以内にメトリクス（使用量、コスト、レイテンシー、エラー）がAgent Consoleに表示されます。

### Codex {#codex}

Codex を監視するには、[OpenAI Codex][5] インテグレーションをセットアップします。このインテグレーションは、日次の利用状況、クレジット、コードの帰属、およびレビュー分析を収集します。

### ChatGPT Work {#chatgpt-work}

ChatGPT Work を監視するには、[OpenAI][12] インテグレーションをセットアップします。このインテグレーションは、アクティビティ、トークン、および推定コストに関する分析データを収集します。

### Grok Build {#grok-build}

Grok Build を監視するには、Datadog で [Grok Build][6] インテグレーションをセットアップします。このインテグレーションは、1日1回、支出メトリクスとユーザーに関する分析データを収集します。

### GitHub Copilot {#github-copilot}

GitHub Copilot を監視するには、[GitHub Copilot][7] インテグレーションをセットアップします。このインテグレーションは、1日1回、支出メトリクスとユーザーに関する分析データを収集します。

### Microsoft Copilot 365 {#microsoft-copilot-365}

{{< callout url="#" btn_hidden="true" header="プレビュー">}}
Microsoft Copilot 365のサポートはプレビュー版です。アクセスをリクエストするには、Datadogアカウントチームにお問い合わせください。
{{< /callout >}}

Microsoft Copilotインテグレーションは、Microsoft 365 Copilotの日次の導入状況データと、メタデータのみを使用したインタラクション分析データを収集します。

### Trajectoryを使用するその他のコーディングエージェントおよびデスクトップエージェント {#other-coding-and-desktop-agents-with-trajectory}

[Trajectory][8]は、Claude Code、Claude Desktop、Codex CLI、Cursor、Cline、Windsurf、Zedなど、30以上のコーディングエージェントおよびデスクトップエージェントからセッションをキャプチャし、Datadogに送信するオープンソースツールです。完全なリストとバージョン要件については、[Supported Clients][9] を参照します。

Trajectoryのセッションデータは、有効化されている場合はCodexのターンとともに、{{< ui >}}Skills{{< /ui >}}、{{< ui >}}Tools{{< /ui >}}、{{< ui >}}Sessions{{< /ui >}}の各ビューを支えています。また、[セッションインテリジェンスの設定](#set-up-session-intelligence)セクションに記載されている他のソースとともに、{{< ui >}}Tasks{{< /ui >}}にもデータを供給します。

{{< tabs >}}
{{% tab "個々の開発者" %}}

インストーラーを実行して、現在のユーザー用にTrajectoryをインストールします。

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh)
```

インストーラーは、お使いのプラットフォーム用の最新のTrajectoryリリースをダウンロードし、`trajectory setup`を実行して、検出されたコーディングエージェントを接続します。プロンプトが表示されたら、[Datadog API key][1]を入力してDatadogにデータを送信します。

後でDatadogの送信先を設定するには、以下を実行します。

```bash
trajectory publish destination configure
```

Trajectory をアップグレードするには、インストーラーを再実行します。

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "管理対象フリート（MDM）" %}}

Jamf Pro や Microsoft Intune などの MDM または UEM 製品を使用して開発者のコンピューターに Trajectory をデプロイするには、[Managed Endpoint Administrator Guide][1] に従います。このガイドでは、パッケージの準備、ポリシーのデプロイ、コーディングエージェントの選択、および検証について説明しています。

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### インテグレーションのリクエスト {#request-an-integration}

監視するツールがリストにない場合は、{{< ui >}}Set up your AI tools{{< /ui >}} ページで {{< ui >}}Request an Integration{{< /ui >}} をクリックします。

## セッションインテリジェンスの設定 {#set-up-session-intelligence}

セッションインテリジェンスは、会話およびターンレベルのレコードを、{{< ui >}}Tasks{{< /ui >}}ビュー内のタスクタイプおよびサブタスクタイプに分類します。組織のタスク分類を有効にするには、以下のソースを 1 つ以上接続します:

| ソース | 対象製品 | セットアップ |
|--------|------------------|-------|
| ChatGPT Enterprise | ChatGPT Chat、ChatGPT Work、Codex | Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} に移動し、[OpenAI Compliance][15] インテグレーション([OpenAI][12] の使用状況インテグレーションとは別)をインストールします。ChatGPT Enterprise Workspace IDと`chatgpt.enterprise.compliance_logs_platform.conversation_message.read`スコープが付与されたAdmin APIキー（`sk-admin-...`）を使用してアカウントを追加し、{{< ui >}}Collect conversation messages in Agent Console{{< /ui >}}を有効にします。Codex のターンについては、{{< ui >}}Browse Integrations{{< /ui >}} で {{< ui >}}Codex turns API{{< /ui >}} を選択し、[OpenAI Codex][5] インテグレーションのアカウントに記載されている設定手順に従います。|
| Claude Enterprise | Claude Chat、Claude Cowork (Web)、Claude Design | Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} に移動し、[Claude Compliance Data][16] 統合 ([Anthropic Usage and Costs][3] 統合とは別) をインストールします。`read:compliance_user_data` スコープを持つ Compliance Access Key (`sk-ant-api01-...`) を使用してアカウントを追加します。claude.ai の {{< ui >}}Organization settings{{< /ui >}} > {{< ui >}}API{{< /ui >}} でキーを作成します。Admin API キー (`sk-ant-admin01-...`) は機能しません。次に、{{< ui >}}Collect Claude chats in Agent Console{{< /ui >}} を有効にします。|
| AI Gateway | AI Gateway 経由でルーティングされるモデルトラフィック | エージェントのトラフィックを [Datadog AI Gateway][14] 経由でルーティングします。|
| Claude Code (OTel) | Claude Code | [OpenTelemetry を使用した Claude Code](#claude-code-with-opentelemetry) セクションを参照します。|
| Trajectory | Claude Code、Codex、Cursor、OpenCode、Pi、およびその他のサポート対象エージェント | [Trajectory][8] をインストールします。[Trajectory を使用するその他のコーディングエージェントとデスクトップエージェント](#other-coding-and-desktop-agents-with-trajectory) セクションを参照します。|

ソースのステータスを確認するには、Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} に移動し、{{< ui >}}Session detail{{< /ui >}} と {{< ui >}}Gateways{{< /ui >}} を確認します。

{{< img src="/ai_agents_console/agent_console_data_sources_session_detail.png" alt="Agent Console の [Settings] (設定) > [Data Sources] (データソース) ページには、[Gateways] (ゲートウェイ) (AI Gateway) と、ChatGPT Enterprise、Claude Enterprise、Trajectory が展開された [Session detail] (セッションの詳細) が表示されます。" style="width:100%;" >}}

Agent Console は、コンプライアンスエクスポート、Codex のターン、AI Gateway、Claude Code (OTel) からのターンを統合します。Codex ターンのストリームがアクティブな場合、Agent Console は Codex に対して、OpenAI のコンプライアンスエクスポートや Trajectory ではなく、そのストリームを使用します。他のコーディングエージェントについては、Trajectory は、他の有効なソースでカバーされていないユーザーに対するユーザー単位のフォールバックとして機能します。Claude Code (OTel) と AI Gateway の両方が同じユーザーの Claude Code のターンを報告すると、Agent Console はそれらのターンを二重にカウントします。

## 生産性ツールの接続 {#connect-productivity-tools}

必要に応じて生産性ツールを接続すると、プルリクエストやマージリクエスト、マージまでの時間、プルリクエストまたはマージリクエストあたりのコスト、解決済みの課題を AI 関連の支出と併せて追跡できます。

- **GitHub**: [GitHub][10] 統合を設定して、プルリクエストのデータを収集します。
- **GitLab**: [GitLab Source Code][13] 統合を設定して、GitLab.com のグループまたはセルフマネージドの GitLab インスタンスからマージリクエストのデータを収集します。
- **Jira**: [Jira][11] 統合を設定して、課題データを収集します。

{{< img src="/ai_agents_console/agent_console_productivity_tools.png" alt="Agent Console の [Settings] > [Setup] (セットアップ) ページには、[Connect productivity tools] (生産性ツールの接続) ステップと、GitHub、Jira、GitLab を設定するためのボタンが表示されます。" style="width:100%;" >}}

## ID のマッピング {#map-identities}

各 AI ツールは、メールアドレス、GitHub のログイン名、GitLab のユーザー名、Microsoft のユーザープリンシパル名 (UPN) など、それぞれ異なる方法でユーザーを識別します。すべてのツールの利用状況と支出が適切な人物に帰属するように、ID マッピングテーブルをアップロードします。

1. Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Identity Mapping{{< /ui >}} に移動します。
2. 1 人につき 1 行で、次の列を含む CSV ファイルを作成します。

   | 列 | 要件 |
   |--------|-------------|
   | `email` | 必須 |
   | `github_login` | GitHub を使用する場合は必須 |
   | `gitlab_username` | GitLab を使用する場合は必須 |
   | `microsoft_upn` | 任意 |
   | `jira_account_id` | 任意 |
   | `datadog_handle` | 任意 |

   複数のメールエイリアス、GitHub のログイン名、GitLab のユーザー名、または Jira のアカウント ID は、セミコロンで区切ります。最初のメールアドレスが正規のメールアドレスとなります。

   GitLab のユーザー名は、インスタンスごとにスコープが設定されます。複数の GitLab インスタンスを接続する場合は、各ユーザー名がそのインスタンスのみに一致するように、`<HOST>/<USERNAME>` (例: `gitlab.example.com/alice`) と記述します。インスタンス名を付けないユーザー名は、接続されているすべてのインスタンスに一致します。

   `email` のように一意の値を持つ列を、プライマリ識別子として選択します。従業員 ID など、この目的のために独自の列を追加することもできます。
3. CSV ファイル (最大 10 MiB) をアップロードし、マッピングをプレビューして保存します。

{{< img src="/ai_agents_console/agent_console_identity_mapping.png" alt="必須および任意の CSV 列と CSV アップロード領域を示す [Set up identity mappings] (ID マッピングの設定) ダイアログ" style="width:100%;" >}}

## データの検証 {#validate-your-data}

ツールを接続した後、[Agent Console][1] を開き、接続された各統合が {{< ui >}}Overview{{< /ui >}} タブでアクティブと表示されていることを確認します。ほとんどの統合は 1 日に 1 回データを収集するため、データが表示されるまでに最大 24 時間かかる場合があります。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/ai-agents-console
[2]: https://app.datadoghq.com/organization-settings/roles
[3]: /ja/integrations/anthropic-usage-and-costs/
[4]: https://code.claude.com/docs/en/server-managed-settings
[5]: /ja/integrations/openai-codex/
[6]: /ja/integrations/cursor/?tab=cursorintegrationindatadog
[7]: /ja/integrations/github-copilot/
[8]: https://github.com/datadog-labs/trajectory
[9]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[10]: /ja/integrations/github/
[11]: /ja/integrations/jira/
[12]: /ja/integrations/openai/?tab=apikey
[13]: /ja/integrations/gitlab-source-code/
[14]: /ja/ai_gateway/
[15]: /ja/integrations/openai-compliance/
[16]: /ja/integrations/anthropic-compliance-data/