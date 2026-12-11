---
description: コーディングエージェント、ナレッジエージェント、生産性向上ツールを Datadog Agent Console に接続し、ツール間でユーザー
  ID をマッピングします。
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
  text: Cursor インテグレーション
- link: https://github.com/datadog-labs/trajectory
  tag: ソースコード
  text: Trajectory
title: Agent Console のセットアップ
---
{{< callout url="#" btn_hidden="true" header="プレビュー">}}
Agent Console は、すべての Datadog のお客様にプレビュー版として提供されています。
{{< /callout >}}

[Agent Console][1] をセットアップするには、監視する AI ツールを接続し、必要に応じて生産性向上ツールも接続して、ツール間でユーザー ID をマッピングします。Agent Console の {{< ui >}}Setup{{< /ui >}} ページでは、{{< ui >}}Settings{{< /ui >}} 各ステップの進捗状況を追跡できます。

{{< img src="/ai_agents_console/setup_agent_console_2.png" alt="Agent Console の [Settings](設定) にある [Setup](セットアップ) ページには、進捗バーと、最初のエージェントの接続、データの検証、ID のマッピング、生産性向上ツールの接続を行うステップが表示されます。" style="width:100%;" >}}

## 権限{#permissions}

Agent Consoleへのアクセスは、以下のロール権限によって制御されます。[Organization Settings > Roles](組織設定 > ロール) で、これらをロールに割り当てます。

| 権限| 説明|
|------------|-------------|
| `agent_console_read` |  [Overview](概要)、[My Usage](自分の使用状況)、[Usage](使用状況)、[Settings](設定) を含む Agent Console を表示します。この権限がないユーザーは、Agent Console を開けません。|
| `agent_console_write` |  ID マッピングやインテグレーションのセットアップなど、Agent Console の設定を変更します。|

## AI ツールの接続 {#connect-ai-tools}

Agent Console を初めて開いたときに表示される {{< ui >}}Set up your AI tools{{< /ui >}} ページで、接続する AI ツールを選択します。データを表示するには、少なくとも 1 つのツールを接続します。ツールは後から追加できます。

{{< img src="/ai_agents_console/agent_console_onboarding.png" alt="Trajectory、Cursor、Anthropic Products、GitHub Copilot、Codex、Microsoft Copilot、ChatGPT Work、Another Integration のカードが並ぶ [Set up your AI tools](AI ツールのセットアップ) ページ" style="width:100%;" >}}

### Anthropic 製品 {#anthropic-products}

Claude Code、Claude Chat、Claude Cowork、Claude Design を監視するには、[Anthropic Usage and Costs][3] インテグレーションをセットアップします。このインテグレーションは、Claude の各製品の日次利用料金とユーザー分析データを収集します。

Anthropic Usage and Costs インテグレーションは、Claude Team プランをサポートしていません。組織で Team プランを使用している場合は、代わりに [OpenTelemetry](#claude-code-with-opentelemetry) を使用して Claude Code のテレメトリを Datadog に送信します。

### OpenTelemetry を使用した Claude Code {#claude-code-with-opentelemetry}

OpenTelemetry (OTLP) を使用して、Claude Code のテレメトリを Datadog に直接送信します。この方法で収集したデータは、Agent Console の {{< ui >}}Claude Code (OTel){{< /ui >}} カードに表示されます。

組織全体で Claude Code 用に Agent Console をセットアップするには、IT チームがモバイルデバイス管理 (MDM) システムまたは [サーバー管理設定][4] を使用して、管理対象のすべてのデバイスに Claude Code の設定ファイルを配布できます。

{{< tabs >}}
{{% tab "Datadog への直接送信" %}}

1. [ログ設定][1]にキャッチオール [インデックス][2]、または `service:claude-code` を対象とするインデックスが含まれていることを確認します。
2. [Datadog API キー][3]を生成します。
3. Claude Code の設定ファイル (例: `~/.claude/settings.json`) に、以下の環境変数を設定します:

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

1. [ログ設定][1]にキャッチオール [インデックス][2]、または `service:claude-code` を対象とするインデックスが含まれていることを確認します。
2. [Datadog Agent をインストール][3]します。
3. OpenTelemetry Collector を有効にするよう Datadog Agent を設定します:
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
4. Claude Code の設定ファイル (例: `~/.claude/settings.json`) に、以下の環境変数を設定します:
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
5. Claude Code を再起動します。

[1]: /ja/logs/log_configuration/
[2]: /ja/logs/log_configuration/indexes/
[3]: /ja/agent/?tab=Host-based
{{% /tab %}}
{{< /tabs >}}

Claude Code を再起動すると、数分以内にメトリクス (使用量、コスト、レイテンシー、エラー) が Agent Console に表示されます。

### Codex {#codex}

Codex を監視するには、[OpenAI Codex][5] インテグレーションをセットアップします。このインテグレーションは、日次使用量、クレジット、コードの帰属情報、およびレビュー分析を収集します。

### ChatGPT Work {#chatgpt-work}

ChatGPT Work を監視するには、[OpenAI][12] インテグレーションをセットアップします。このインテグレーションは、アクティビティ、トークン、および推定コストに関する分析データを収集します。

### Cursor {#cursor}

Cursor を監視するには、Datadog Extension for Cursor を使用して [Cursor][6] インテグレーションをセットアップします。このインテグレーションは、利用料金メトリクスとユーザー分析を1日1回収集します。

### GitHub Copilot {#github-copilot}

GitHub Copilot を監視するには、[GitHub Copilot][7] インテグレーションをセットアップします。このインテグレーションは、利用料金メトリクスとユーザー分析を1日1回収集します。

### Microsoft Copilot 365 {#microsoft-copilot-365}

{{< callout url="#" btn_hidden="true" header="プレビュー">}}
Microsoft Copilot 365 のサポートはプレビュー段階です。アクセスをリクエストするには、Datadogアカウントチームにお問い合わせください。
{{< /callout >}}

Microsoft Copilot インテグレーションは、Microsoft 365 Copilot の日次導入状況データと、メタデータのみを使用したインタラクション分析データを収集します。

### Trajectory を使用するその他のコーディングエージェントとデスクトップエージェント {#other-coding-and-desktop-agents-with-trajectory}

[Trajectory][8] は、Claude Code、Claude Desktop、Codex CLI、Cursor、Cline、Windsurf、Zed など、30 以上のコーディングエージェントとデスクトップエージェントからセッションをキャプチャして Datadog に送信するオープンソースツールです。全リストとバージョン要件については、[サポートされているクライアント][9]を参照してください。

Trajectory のセッションデータは、有効な場合の Codex のターンとともに、{{< ui >}}Skills{{< /ui >}}、{{< ui >}}Tools{{< /ui >}}、{{< ui >}}Sessions{{< /ui >}} の各ビューで使用されます。また、[セッションインテリジェンスのセットアップ](#set-up-session-intelligence) セクションに記載されている他のソースとともに、{{< ui >}}Tasks{{< /ui >}} にもデータを提供します。

{{< tabs >}}
{{% tab "個々の開発者" %}}

インストーラーを実行して、現在のユーザー用に Trajectory をインストールします:

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh)
```

インストーラーは、使用中のプラットフォーム向けの最新の Trajectory リリースをダウンロードし、`trajectory setup` を実行して、検出したコーディングエージェントを接続します。プロンプトが表示されたら、[Datadog API キー][1]を入力して Datadog にデータを送信します。

Datadog の送信先を後で設定するには、以下を実行します:

```bash
trajectory publish destination configure
```

Trajectory をアップグレードするには、インストーラーを再実行します。

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "管理対象フリート (MDM)" %}}

Jamf Pro や Microsoft Intune などの MDM または UEM 製品を使用して開発者のコンピューターに Trajectory をデプロイするには、[管理対象エンドポイント管理者ガイド][1]に従います。このガイドでは、パッケージの準備、ポリシーのデプロイ、コーディングエージェントの選択、および検証について説明しています。

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### インテグレーションのリクエスト {#request-an-integration}

監視するツールが一覧にない場合は、{{< ui >}}Set up your AI tools{{< /ui >}} ページの {{< ui >}}Request an Integration{{< /ui >}} をクリックします。

## セッションインテリジェンスのセットアップ {#set-up-session-intelligence}

セッションインテリジェンスは、会話レベルとターンレベルのレコードを {{< ui >}}Tasks{{< /ui >}} ビューでタスクタイプとサブタスクタイプに分類します。組織のタスク分類を有効にするには、以下のソースを 1 つ以上接続します:

| ソース | 対象製品 | セットアップ |
|--------|------------------|-------|
| ChatGPT Enterprise | ChatGPT Chat、ChatGPT Work、Codex | Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} に移動し、OpenAI コンプライアンスインテグレーションをインストールします。これは [OpenAI][12] の使用量インテグレーションとは別のものです。Codex のターンについては、そこで {{< ui >}}Codex turns API{{< /ui >}} を選択し、[OpenAI Codex][5] インテグレーションのアカウントに記載された設定手順に従います。|
| Claude Enterprise | Claude Chat、Claude Cowork (Web)、Claude Design | Agent Console で {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Browse Integrations{{< /ui >}} に移動し、Anthropic コンプライアンスデータインテグレーションをインストールします。これは [Anthropic Usage and Costs][3] 統合とは別のものです。|
| AI Gateway | AI Gateway 経由でルーティングされたモデルトラフィック | エージェントトラフィックを [Datadog AI Gateway][14] 経由でルーティングします。|
| Claude Code (OTel) | Claude Code | [Claude Code with OpenTelemetry](#claude-code-with-opentelemetry) セクションをご覧ください。|
| Trajectory | Claude Code、Codex、Cursor、OpenCode、Pi、およびその他のサポート対象エージェント | [Trajectory][8] をインストールします。[Other coding and desktop agents with Trajectory](#other-coding-and-desktop-agents-with-trajectory) セクションをご覧ください。|

ソースのステータスを確認するには、Agent Console で [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Data Sources{{< /ui >}}] に移動し、[{{< ui >}}Session detail{{< /ui >}}] と [{{< ui >}}Gateways{{< /ui >}}] を確認します。

{{< img src="/ai_agents_console/agent_console_data_sources_session_detail.png" alt="Agent Console の [Settings](設定) の [Data Sources](データソース) ページには、[Gateways](ゲートウェイ) (AI Gateway) と [Session detail](セッションの詳細) が表示され、ChatGPT Enterprise、Claude Enterprise、Trajectory の項目が展開されています。" style="width:100%;" >}}

Agent Console は、コンプライアンスエクスポート、Codex のターン、AI Gateway、Claude Code (OTel) からのターンを統合します。Codex のターンのストリームがアクティブな場合、Agent Console は Codex について、OpenAI のコンプライアンスエクスポートや Trajectory ではなく、そのストリームを使用します。他のコーディングエージェントの場合、Trajectory は、他の有効なソースの対象外であるユーザーに対して、ユーザーごとのフォールバックとして機能します。Claude Code (OTel) と AI Gateway の両方が同じユーザーの Claude Code のターンを報告した場合、Agent Console はそれらのターンを二重にカウントします。

## 生産性向上ツールを接続する {#connect-productivity-tools}

オプションで生産性向上ツールを接続すると、プルリクエストやマージリクエスト、マージまでの時間、リクエストごとのコスト、解決済みの課題を AI の支出と併せて追跡できます。

- **GitHub**: [GitHub][10] 統合を設定して、プルリクエストデータを収集します。
- **GitLab**: [GitLab Source Code][13] 統合を設定して、GitLab.com のグループまたはセルフマネージドの GitLab インスタンスからマージリクエストデータを収集します。
- **Jira**: [Jira][11] 統合を設定して、課題データを収集します。

{{< img src="/ai_agents_console/agent_console_productivity_tools.png" alt="Agent Console の [Settings] の [Setup](セットアップ) ページには、[Connect productivity tools](生産性向上ツールを接続) ステップと、GitHub、Jira、GitLab を設定するためのボタンが表示されます。" style="width:100%;" >}}

## IDのマッピング {#map-identities}

各 AI ツールは、メールアドレス、GitHub のログイン名、GitLab のユーザー名、Microsoft のユーザープリンシパル名 (UPN) など、異なる方法でユーザーを識別します。すべてのツールの使用状況と支出が適切な人に割り当てられるよう、ID マッピングテーブルをアップロードします。

1. Agent Console で [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Identity Mapping{{< /ui >}}] の順に移動します。
2. 1 人につき 1 行で、以下の列を含む CSV ファイルを作成します。

   | 列 | 要件 |
   |--------|-------------|
   | `email` | 必須 |
   | `github_login` | GitHub を使用する場合は必須 |
   | `gitlab_username` | GitLab を使用する場合は必須 |
   | `microsoft_upn` | 任意 |
   | `jira_account_id` | 任意 |
   | `datadog_handle` | 任意 |

   複数のメールエイリアス、GitHub のログイン名、GitLab のユーザー名、または Jira のアカウント ID は、セミコロンで区切ります。最初のメールアドレスが正規のメールアドレスとなります。

   GitLab のユーザー名の適用範囲は、インスタンスごとに限定されます。複数の GitLab インスタンスを接続する場合は、各ユーザー名がそのインスタンスでのみ一致するよう、`<HOST>/<USERNAME>` (例: `gitlab.example.com/alice`) と記述します。修飾子のないユーザー名は、接続されているすべてのインスタンスで一致します。

   `email` のように一意の値を持つ列を、プライマリ識別子として選択します。この目的のために、従業員 ID などの独自の列を追加することもできます。
3. CSV ファイル (最大 10 MiB) をアップロードし、マッピングをプレビューして保存します。

{{< img src="/ai_agents_console/agent_console_identity_mapping.png" alt="必須および任意の CSV 列と CSV アップロード領域が表示された [Set up identity mappings](ID マッピングの設定) ダイアログ" style="width:100%;" >}}

## データの検証 {#validate-your-data}

ツールを接続した後、[Agent Console][1] を開き、接続された各統合が [{{< ui >}}Overview{{< /ui >}}] タブにアクティブとして表示されていることを確認します。ほとんどの統合では 1 日に 1 回データを収集するため、データが表示されるまでに最大 24 時間かかる場合があります。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/ai-agents-console
[2]: https://app.datadoghq.com/organization-settings/roles
[3]: /ja/integrations/anthropic-usage-and-costs/
[4]: https://code.claude.com/docs/en/server-managed-settings
[5]: /ja/integrations/openai-codex/
[6]: /ja/integrations/cursor/?tab=datadogextensionforcursor
[7]: /ja/integrations/github-copilot/
[8]: https://github.com/datadog-labs/trajectory
[9]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[10]: /ja/integrations/github/
[11]: /ja/integrations/jira/
[12]: /ja/integrations/openai/?tab=apikey
[13]: /ja/integrations/gitlab-source-code/
[14]: /ja/ai_gateway/