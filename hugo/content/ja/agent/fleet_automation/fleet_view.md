---
description: フリート全体の Datadog Agent と OpenTelemetry Collector を表示して調査します。
further_reading:
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: /agent/fleet_automation/otel_collectors/
  tag: ドキュメント
  text: OpenTelemetry Collector の管理
- link: /agent/troubleshooting/send_a_flare/
  tag: ドキュメント
  text: フレアを送信する
- link: /containers/kubernetes/installation/
  tag: ドキュメント
  text: Kubernetes への Datadog Agent のインストール
title: Fleet View
---
[Fleet View][1] を使用して、ホスト上のオブザーバビリティのギャップ、バージョンが古い Agent や OTel Collector、インテグレーションに問題がある Agent を把握します。

各 Datadog Agent について、以下を確認できます。
- Agent のバージョン
- Agent に未設定または設定不備のインテグレーションがあるかどうか
- Agent が監視しているサービス
- Agent の Remote Configuration ステータス
- Agent で有効になっている製品
- 構成変更、アップグレード、フレアを含む Agent Audit Trail イベント

各 OTel Collector について、以下を確認できます。
- Collector のバージョン
- Collector のディストリビューション
- Collector の構成 YAML
- Collector のパイプラインビューとトポロジービュー

各種類の Collector がサポートする Fleet Automation の機能を確認するには、[Manage OpenTelemetry Collectors][10] を参照します。

## 前提条件 {#prerequisites}

- 構成ビューは、バージョン 7.47.0 以降の Agent および OTel Collector でデフォルトで有効になっています。古いバージョンで手動で有効にするには、[Agent の構成ファイル][3] で `inventories_configuration_enabled` を `true` に設定するか、`DD_INVENTORIES_CONFIGURATION_ENABLED` 環境変数を使用します。
- Agent のインテグレーション構成は、Agent バージョン 7.49.0 以降でデフォルトで有効になっています。古いバージョンで手動で有効にするには、[Agent の構成ファイル][3] で `inventories_checks_configuration_enabled` を `true` に設定するか、`DD_INVENTORIES_CHECKS_CONFIGURATION_ENABLED` 環境変数を使用します。

<div class="alert alert-info">アップストリームの OpenTelemetry Collector の構成とパイプラインを表示するには、Fleet Automation に <a href="/opentelemetry/integrations/datadog_extension/#setup">Datadog Extension</a> (推奨) または <a href="/opentelemetry/integrations/opamp_extension/">OpAMP extension</a> が必要です。Collector の種類別の要件については、<a href="/agent/fleet_automation/otel_collectors/#prerequisites">Manage OpenTelemetry Collectors</a> を参照します。</div>

## Datadog Agent または OpenTelemetry Collector の調査 {#examine-a-datadog-agent-or-opentelemetry-collector}

Datadog Agent または OTel Collector を選択すると、その構成、接続されているインテグレーション、監査イベント、リモートフレアを送信するためのサポートタブを表示できます。

{{< img src="agent/fleet_automation/fleet-automation-view-config.png" alt="構成、接続されているインテグレーション、監査イベントを表示する Agent の詳細パネル。" style="width:100%;" >}}

Agent の **Remote Configuration** ステータスは、Datadog から構成を受信できるかどうかを示します。その **Remote Agent Management** ステータスは、リモート管理が有効になっているかどうかを示します。リモート管理が **NOT ENABLED** であっても、Agent が Fleet View に表示され、Remote Configuration に接続されている場合があります。VM でのアップグレードと構成変更を有効にするには、[Agent のリモート管理を有効にする][8] を参照します。

## 検索とフィルタリング{#search-and-filter}

Fleet View 上部の検索バーを使用して、フリート全体から特定の Agent、OTel Collector、クラスターを検索します。以下の操作が可能です。

- ホスト名またはクラスター名によるフリーテキスト検索の実行
- オペレーティングシステム、環境 (`env`)、チーム、有効な製品 (`products_enabled`) などのホストタグと Agent タグによるフィルタリング

## Agent と OTel Collector の健全性の監視 {#monitor-agent-and-otel-collector-health}

<div class="alert alert-info">Agent と OTel Collector の健全性シグナルはプレビュー版です。OTel Collector の健全性シグナルを設定するには、<a href="/agent/fleet_automation/otel_collectors/#monitor-otel-collector-health">OTel Collector の健全性の監視</a>を参照します。</div>

Agent と OTel Collector の健全性シグナルを使用すると、以下のことができます。

- Agent と OTel Collector のフリートの健全性ステータスを把握する。
- ガイド付きの診断および修復手順を使用して、テレメトリの問題を特定し修正する。

## OTel パイプラインの可視化 {#visualize-otel-pipelines}

OTel Collector の {{< ui >}}Configuration{{< /ui >}} タブには、{{< ui >}}Pipeline{{< /ui >}} ビューと {{< ui >}}Topology{{< /ui >}} ビューが含まれています。これらのビューを開いて使用する方法については、[OTel パイプラインを可視化する][11] を参照します。

## Audit Trail イベントの表示 {#view-audit-trail-events}

{{< ui >}}Audit Events{{< /ui >}} タブには、選択した Agent または OTel Collector に関連付けられた Audit Trail イベントが表示されます。
このタブを使用して、以下のことができます。
- Agent と Agent の Collector に関する構成変更、API キーの更新、インストール、アップグレード、サポートフレアを特定する
- 変更がいつどこで行われたかを特定する

Audit Trail イベントを表示できるかどうかは、ご利用のプランによって異なります。組織で Audit Trail が有効になっている場合、Audit Trail の保持設定に基づいて、最大 90 日間の Agent イベントを表示できます。組織で Audit Trail が有効になっていない場合は、過去 24 時間分のイベントを表示できます。

## リモートフレアの送信 {#send-a-remote-flare}

Agent で Remote Configuration を有効にした後、Datadog Agent または Agent の Collector からフレアを送信できます。手順については、[Datadog サイトからフレアを送信する][2] を参照します。

Remote Configuration が有効な状態で Datadog サポートに連絡すると、問題をより迅速に解決するために、サポートチームがお客様の環境からフレアの送信を開始する場合があります。

{{< img src="agent/fleet_automation/fleet_automation_remote_flare.png" alt="[Send Flare](フレアを送信) ボタンがある Agent のサポートタブ。" style="width:100%;" >}}

## Kubernetes ビュー {#kubernetes-view}

Kubernetes ビューでは、Kubernetes 環境で実行されている Datadog Agent と OTel Collector を確認できます。ホストベースとコンテナ化されたインフラストラクチャの両方にわたるフリートの統合ビューを提供します。

デフォルトでは、Fleet View はインフラストラクチャを個々のホストとして一覧表示します。{{< ui >}}View by infra type{{< /ui >}} トグルを使用して [Kubernetes ビュー][4] に切り替えると、代わりに Kubernetes クラスターごとに Agent が表示されます。

各行は、[Datadog Operator][5] または Helm チャートによって管理されているクラスターです。クラスターの Node Agent、Cluster Agent、Cluster Check Runner は、個々のホストとしてではなく、グループ化されて表示されます。

### Kubernetes ビューの前提条件 {#prerequisites-for-kubernetes-view}

Kubernetes ビューのほとんどの機能は、バージョン要件なしで利用できます。特定の機能には以下が必要です。

| 機能 | 要件 |
|---|---|
| `DatadogAgent` の構成の表示 | Datadog Operator v1.24 以降 |
| Helm Chart の値の表示 | Datadog Helm Chart v3.157.0 以降 |
| Cluster Agent 上のインテグレーションの表示 | Agent v7.72.0 以降 |
| Cluster Agent 上のインテグレーションステータスの表示 | Agent v7.79.0 以降 |

### Kubernetes クラスターの表示 {#view-kubernetes-clusters}

クラスターは、クラスター名のアルファベット順に一覧表示されます。テーブルには、各クラスターの名前、デプロイ方法 (Datadog Operator または Helm)、名前空間、Agent バージョン、Agent ポッドのステータス、準備状況、経過時間、再起動回数が一覧表示されます。

特定のクラスターを見つけるには、クラスター名で[検索](#search-and-filter)できます。

クラスターをクリックすると、以下を表示できます: 

- 環境やタグなどのクラスターの詳細
- クラスターレベルの Agent (Cluster Agent と Cluster Check Runner)
- Node Agent

{{< ui >}}Configuration{{< /ui >}}タブでは、構成を表示できます。

- **Datadog Operator v1.24 以降**: `DatadogAgent` カスタムリソースの構成を表示します。
- **Datadog Helm Chart v3.157.0 以降**: Helm Chart の値 (`values.yaml`) を表示します。

### 制限事項 {#limitations}

デフォルトのビューと比較して、Kubernetes ビューには以下の制限があります。

- リモートサポートフレアを送信することはできません。
- 実行中の OTel Collector を確認できますが、Kubernetes ビューではその構成を表示できません。
- Fleet Automation API にはアクセスできません。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /ja/agent/troubleshooting/send_a_flare/#send-a-flare-from-the-datadog-site
[3]: /ja/agent/configuration/agent-configuration-files/
[4]: https://app.datadoghq.com/fleet?view_by=clusters
[5]: /ja/containers/datadog_operator
[8]: /ja/agent/guide/setup_remote_config/#enable-remote-agent-management
[10]: /ja/agent/fleet_automation/otel_collectors/
[11]: /ja/agent/fleet_automation/otel_collectors/#visualize-otel-pipelines