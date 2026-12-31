---
description: DatadogがプルリクエストをAI支援ありとして分類できるように、AI検出ソースとAI Impactの設定を構成します。
further_reading:
- link: /delivery_performance/ai_impact/
  tag: ドキュメント
  text: AI Impactについて学ぶ
- link: /delivery_performance/dora_metrics/setup/
  tag: ドキュメント
  text: DORA Metrics の設定
- link: /ai_agents_console/setup/
  tag: ドキュメント
  text: コーディングエージェント向け Agent Console の設定
title: AI Impactの設定
---
{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
AI Impactは、すべてのDatadogのお客様にプレビュー版として提供されています。
{{< /callout >}}

[AI Impact][1]は、AIコーディングツールについて検出したソースに基づいて、各プルリクエストを{{< ui >}}AI-assisted{{< /ui >}}または{{< ui >}}non-AI{{< /ui >}}として分類します。ソースとは、AIコーディングツールがコミットまたはPRに貢献したことを示すシグナルです。

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Delivery Performance{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}AI Impact{{< /ui >}}][2]で、AIコーディングツールとソースを構成します。Datadogは、各コーディングアシスタントの最も正確な分類のための推奨ソースを提示します。また、プリセットのマッピングルールにより、一般的なレビューエージェントや自律型エージェントからのアクティビティを検出できます。

## 前提条件 {#prerequisites}

AI Impact を使用するには、デプロイメント、コミット、プルリクエストのデータを使用して [DORA Metrics][3] を設定する必要があります。

AIが共同作成したコミットや、AIレビューおよび自律型エージェントに起因する一部のアクティビティなど、初期データを表示するためにAI固有の設定は必要ありません。より完全に測定するには、以下の説明に従って AI コーディングツールとソースを構成します。

## AI検出の仕組み {#how-ai-detection-works}

Datadogは、以下の種類のAIツールからのAIアクティビティを分類します。

| AIツール | 検出の仕組み |
|---|---|
| [コーディングアシスタント](#set-up-coding-assistants) | 共同作成者のパターン、構成された統合、プルリクエストのラベル、またはAIツールからの貢献を示すその他のデータによって検出されます。AIへの帰属は、ツールのソースに応じて[直接的または推定によるもの](#ai-attribution-modes-for-coding-assistants)になります。|
| [レビューエージェント](#set-up-review-agents) | プルリクエストのコメントおよびGitHubのリアクションに対するマッピングルールを使用して検出されます。ルールによってレビューの作成者が特定の名前を持つエージェントに一致した場合、そのレビューエージェントがプルリクエストに関連付けられます。|
| [自律型エージェント](#set-up-autonomous-agents) | 作成者のログイン名、作成者のメールアドレス、またはコミットトレーラーに対するマッピングルールを使用して検出されます。自律型エージェントが PR で最初のコミットを作成した場合、そのエージェントはプルリクエストに帰属します。|

### コーディングアシスタントのAI帰属モード {#ai-attribution-modes-for-coding-assistants}

AI Impact は各プルリクエストを AI 支援ありまたは AI なしに分類し、すべてのメトリクスはその分類に基づいています。PR は、そのコミットの少なくとも 1 つが AI 支援ありの場合、AI 支援ありとなります。

各ソースは、**直接帰属**、**ユーザーアクティビティから推定される帰属**、またはその両方を示すシグナルを出します。

| | 直接帰属 | ユーザーアクティビティから推定される帰属 |
|---|---|---|
| コミットが AI 支援ありとなる条件 | ツールがそのコミットへの AI の貢献を報告する場合。例えば、Cursor インテグレーションが AI により生成されたコード行を報告する場合 | コミットの作成者が、コミットの作成日に AI ツールを使用してコード行を作成した場合 |
| 根拠となる情報は以下に紐付けられます。| コミット| 作成者および暦日|
| メトリクスが示す内容| AI支援型コードがAIなしで書かれたコードと比較してどのようなパフォーマンスを示すか、また、あるツールのユーザーと別のツールのユーザーの間にどのような違いがあるか| AIを使用して作業する開発者がAIなしで作業する開発者と比較してどのようなパフォーマンスを示すか、また、あるツールのユーザーと別のツールのユーザーの間にどのような違いがあるか|

直接帰属の方が、シグナルが変更そのものに付随するため、より正確です。ユーザーアクティビティから推定される帰属は、コミットごとの詳細を含まずに使用状況を報告するツールを対象とし、アクティブな作成者がその日に作成したすべてのコミットを AI 支援ありとして分類します。ユーザーがアクティブとみなされるのは、ツールがそのユーザーによって作成されたコード行を報告した日のみです。

デフォルトでは、[AI Impactダッシュボード][1]は、すべての[統合ツール](#supported-ai-coding-assistants-and-sources)に共通する最も正確な帰属モードを使用してメトリクスを表示するため、ツール間でメトリクスを同じ条件で比較できます。例えば、Cursorのみを使用している場合、利用可能な最も正確な方法であるため、メトリクスには直接帰属が使用されます。CursorとClaude Codeの両方を使用している場合、Claude Codeでは直接帰属が利用できないため、メトリクスはユーザーアクティビティから推定されます。

[AI Impact ダッシュボード][1]でメトリクスに使用する帰属モードを選択するには、AI Impact の設定で {{< ui >}}Default AI attribution UI filter{{< /ui >}} を設定します。この設定は、AI Impact UIでのデータの表示方法にのみ影響し、Datadogが取り込むデータには影響しません。どちらのモードを選択しても、両方のモードでデータ収集が継続されます。

## コーディングアシスタントの設定 {#set-up-coding-assistants}

[{{< ui >}}AI Impact Settings{{< /ui >}}][2] には、Datadog が検出するコーディングアシスタントとソースが表示されます。一部のコーディングアシスタントは、生成するコミットに[共同作成者](#co-author-signatures)として自身を追加すると、自動的に検出されます。AI コーディングアシスタントのアクティビティをより完全に把握するには、そのアシスタントのソースを設定します。

### サポートされているAIコーディングアシスタントとソース{#supported-ai-coding-assistants-and-sources}

サポートされている各コーディングアシスタントには、コンテキストごとに推奨されるソースが1つあり、次の表に記載されています。推奨ソースは、プルリクエストごとに手作業を行うことなくほとんどのユーザーが設定でき、セットアップ後に自動的にデータを取り込むことができる、最も正確なソースです。

| コーディングアシスタント| 推奨ソース| 帰属モード|
|------------------|--------|-------------|
| Claude Code (API または Platform) | [Anthropic Usage and Costs integration][4] | 推定 |
| Claude Code (Enterprise plan) | [Claude Enterprise User Analytics integration][5] | 推定 |
| Claude Code (Teamsプラン)| [OpenTelemetry](#opentelemetry) | 推定|
| Claude Code (Amazon BedrockまたはGoogle Vertex AI)| [OpenTelemetry](#opentelemetry) | 推定|
| Codex | [OpenAI Codex integration][6] | 推定 |
| Cursor | [Cursor integration][7] | 直接 |
| GitHub Copilot | [GitHub Copilot integration][8] | 推定 |

他のコーディングアシスタントを追跡する場合や、サポートされているコーディングアシスタントに別のソースを使用する場合は、すべてのコーディングアシスタントで以下のソースを利用できます。

- [PR ラベル](#pr-label-detection): (直接帰属) 指定されたラベルが付いた PR は、AI 支援ありとしてマークされます。
- [Public API](#datadog-public-api): (ユーザーアクティビティから推定される帰属) [Datadog Public API][11] を通じて独自のイベントデータを送信すると、Datadog はそのデータから AI による貢献を推定します。

### コーディングアシスタントのソースを設定{#configure-a-source-for-a-coding-assistant}

1. [{{< ui >}}AI Impact Settings{{< /ui >}}][2] で、[{{< ui >}}Coding assistants{{< /ui >}}] タブを開きます。このタブには、共著者検出によって自動的に検出された AI ツールと、その他の設定済みアシスタントが一覧表示されます。
1. 追跡したいコーディングアシスタントがすでに一覧にある場合は、そのアシスタントを選択してソースを設定します。一覧にない場合は、[{{< ui >}}Add a coding assistant{{< /ui >}}] をクリックしてコーディングアシスタントを選択します。
1. Claude Code の場合は、使用しているプランまたは経由するゲートウェイを選択します。[推奨されるソース](#supported-ai-coding-assistants-and-sources)は、それぞれ異なります。
1. UI の案内に従ってソースを設定します。各ソースタイプの詳細を確認するには、以下のセクションを展開します: 

{{% collapse-content title="Datadog インテグレーション" level="h4" id="datadog-integrations" %}}
多くの場合、推奨されるソースはコーディングツール用の Datadog インテグレーションで、AI の使用状況を Datadog に直接報告します。これらのうち、Cursor インテグレーションだけが、コミットごとの AI 貢献度を直接報告します。その他のインテグレーションはユーザーアクティビティを報告します。Datadog はそのデータから、その日にアクティブだった作成者が作成したコミットへの AI 支援を推定します。

{{< ui >}}AI Impact Settings{{< /ui >}}でコーディングアシスタントを設定する際は、[{{< ui >}}Integration{{< /ui >}}] セクションの該当するボタンをクリックして Datadog のインテグレーションタイルを開き、設定を完了します。
{{% /collapse-content %}}

{{% collapse-content title="OpenTelemetry" level="h4" id="opentelemetry" %}}
OpenTelemetry を使用して、Claude Code の Teams プランなど、特定のコーディングアシスタントのデプロイメントから AI の使用状況データを報告します。Amazon Bedrock や Google Vertex AI などの外部ゲートウェイを経由して実行される Claude Code には、追加の設定が必要です。

1. [オプション 2: OpenTelemetry (OTLP)][9] または [オプション 3: Datadog Agent 経由でデータを転送][10] に従って、Claude Code が OpenTelemetry データを Datadog に送信するように設定します。
1. Amazon Bedrock または Google Vertex AI: Claude Code の設定ファイルで、ユーザーごとのリソース属性を設定します。例: `~/.claude/settings.json`: 

   ```json
   "OTEL_RESOURCE_ATTRIBUTES": "user.email=user@company.com"
   ```

   AI Impact がアクティビティを個々の開発者に結び付け、その開発者のコミットへの AI 支援を推定するには、`user.email` が必要です。
1. Claude Code を再起動します。

`user.email` は開発者ごとに異なるため、単一の共有設定ファイルでは配布できません。モバイルデバイス管理(MDM)システムまたはログイン時に値を書き込むプロビジョニングスクリプトを使用して、設定ファイルを配布します。
{{% /collapse-content %}}

{{% collapse-content title="PRラベル検出" level="h4" id="pr-label-detection" %}}
プルリクエストのラベルを使うと、Datadog インテグレーションがないものも含め、どのコーディングアシスタントを使用したかを直接判定できます。Datadog は、ラベル付けされたプルリクエスト内のすべてのコミットを AI 支援ありとしてマークします。

1. {{< ui >}}AI Impact Settings{{< /ui >}} でコーディングアシスタントを設定する際は、[{{< ui >}}PR Labels{{< /ui >}}] セクションの [{{< ui >}}Set Up{{< /ui >}}] をクリックします。
1. チームが AI 支援付きプルリクエストを識別するために使用するラベルを 1 つ以上入力し、[{{< ui >}}Save{{< /ui >}}] をクリックします。

各ルールはプルリクエスト全体に適用されるため、AI の支援なしで作成されたコミットも AI 支援ありに分類されます。ラベル検出はチームによる一貫したラベル付けに依存しており、大規模な組織全体で維持するのは難しい場合があります。Datadog インテグレーションがないコーディングアシスタントや、この運用を維持できる単一のチームで使用します。

**注**: Azure DevOps はプルリクエストのラベルを Datadog に送信しないため、Azure DevOps リポジトリでは PR ラベル検出を利用できません。Azure DevOps の場合は、代わりに [共同作成者の署名](#co-author-signatures)、[Datadog インテグレーション](#datadog-integrations)、または [Datadog パブリック API](#datadog-public-api) を使用します。
{{% /collapse-content %}} 

{{% collapse-content title="Datadog パブリック API" level="h4" id="datadog-public-api" %}}
組織が AI コーディングツールの通信を内部ゲートウェイ経由にしている場合は、[Datadog パブリック API][11] を使用して、独自の AI 使用状況データを Datadog に送信します。この API は、Datadog インテグレーションがないコーディングアシスタントを追跡するための選択肢でもあります。Datadog は、報告されたユーザーアクティビティから AI 支援を推定します。
{{% /collapse-content %}}

{{% collapse-content title="共同作成者の署名" level="h4" id="co-author-signatures" %}}
一部のコーディングアシスタントは、生成したコミットに自身を共同作成者として追加します。Datadog はこれらの共同作成者の署名を自動的に検出するため、追加の設定は不要です。署名がコミットに付いているため、共同作成者の検出によって、AI 支援をコミットに直接帰属させることができます。

すべてのコーディングアシスタントが自身を共同作成者として追加するわけではなく、リベースやスカッシュによって共同作成者の署名が削除されることもあるため、共同作成者の検出では AI の活動量を過少に計測する可能性があります。コーディングアシスタントの利用状況をより網羅的に測定するには、そのアシスタント用に別のソースを設定します。
{{% /collapse-content %}}

## レビューエージェントの設定 {#set-up-review-agents}

レビューエージェントは、プルリクエスト内のコードを記述するのではなく、プルリクエストをレビューします。Datadog は、PR コメントや GitHub のリアクションから一般的なレビューエージェントを自動的に検出します。カスタムレビューエージェントを追跡するには、そのレビューコメントやリアクションの投稿者のログイン名に一致するマッピングルールを定義します。マッピングルールによってレビューの投稿者が指定したエージェントと一致すると、そのカスタムレビューエージェントが PR に紐付けられます。

マッピングルールを使用してレビューエージェントを追跡するには: 

1. AI Impact の設定で [{{< ui >}}Review agents{{< /ui >}}] タブを開きます。
1. [{{< ui >}}Add Review Agent{{< /ui >}}] をクリックします。
1. UI でレビューエージェントを識別するための {{< ui >}}Agent name{{< /ui >}} を入力します。
1. PR のレビューコメントやリアクションに関連付けられたエージェントの投稿者ログイン名に一致するルールを 1 つ以上定義します。

## 自律型エージェントの設定 {#set-up-autonomous-agents}

自律型エージェントは、エディタで開発者を支援するのではなく、自らプルリクエストを作成します。Datadogは、既知のエージェントパターンからほとんどの自律型エージェントを自動的に検出します。Datadog が自動的に検出しないエージェントを識別するために、マッピングルールを定義することもできます。

マッピングルールを使用してエージェントを追跡するには: 

1. AI Impact の設定で [{{< ui >}}Autonomous agents{{< /ui >}}] タブを開きます。
1. [{{< ui >}}Add Autonomous Agent{{< /ui >}}] をクリックします。
1. UI で自律型エージェントを識別するための {{< ui >}}Agent name{{< /ui >}} を入力します。
1. エージェントのプルリクエストを識別するルールを 1 つ以上定義します。

### 自動化ボットの識別 {#identify-automation-bots}

依存関係の更新ツールやリリースボットなどの自動化ボットは AI エージェントではなく、そのアクティビティは AI Impact に関連しません。ボットを識別することで、そのアクティビティが AI Impact のメトリクスに影響するのを防げます。

自動化ボットが作成したコミットや PR を検出するには、自動ボット検出(GitHub 用)を有効にし、[Delivery Performance の一般設定][12] でカスタムマッピングルールを定義します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/dora/ai-impact
[2]: https://app.datadoghq.com/ci/settings/dora/integrations
[3]: /ja/delivery_performance/dora_metrics/setup/
[4]: /ja/integrations/anthropic-usage-and-costs/
[5]: /ja/integrations/claude-enterprise-user-analytics/
[6]: /ja/integrations/openai-codex/
[7]: /ja/integrations/cursor/?tab=cursorintegrationindatadog#overview
[8]: /ja/integrations/github-copilot/
[9]: /ja/ai_agents_console/setup/#option-2-opentelemetry-otlp
[10]: /ja/ai_agents_console/setup/#option-3-forward-data-through-the-datadog-agent
[11]: /ja/api/latest/delivery-performance/send-ai-tool-user-activity/
[12]: https://app.datadoghq.com/ci/settings/dora