---
description: Fleet Automation を使用して、フリート全体の OpenTelemetry Collector を表示・可視化し、Agent
  の Collector を設定します。
further_reading:
- link: /agent/fleet_automation/fleet_view/
  tag: ドキュメント
  text: Fleet View
- link: /agent/fleet_automation/configure_agents/
  tag: ドキュメント
  text: Agent の設定
- link: /opentelemetry/integrations/datadog_extension/
  tag: ドキュメント
  text: Datadog Extension
- link: /opentelemetry/integrations/opamp_extension/
  tag: ドキュメント
  text: OpAMP Extension
- link: /opentelemetry/setup/agent/
  tag: ドキュメント
  text: Datadog Agent 経由で OpenTelemetry データを送信する
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: ブログ
  text: Datadog Fleet Automation ですべての OpenTelemetry Collector を管理する
title: OpenTelemetry Collector を管理する
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
Agent の Collector からのリモートフレア収集は、US1-FED または US2-FED ではサポートされていません。
</div>
{{< /site-region >}}

[Fleet Automation][1] には、Datadog Agent と並んで OpenTelemetry(OTel) Collector が一覧表示されます。これは、3 種類の Collector に対応しています。

- **Agent の Collector**: Datadog Agent と並行して実行される OTel Collector です。
- **DDOT Collector**: Datadog 版の OpenTelemetry Collector です。Datadog Agent は必須ではありませんが、Datadog では Agent を併用することを推奨しています。
- **Upstream Collectors**: contrib ディストリビューションやカスタムビルドなど、OpenTelemetry プロジェクトの Collector です。

すべての種類の Collector について、バージョン、ディストリビューション、設定を表示し、テレメトリーデータがパイプラインをどのように流れるかを確認できます。Agent の Collector については、Fleet Automation から [設定](#configure-the-agents-collector)、[フレアの送信](#send-a-remote-flare-from-the-agents-collector)、[アップグレード](#upgrade-the-agents-collector)を行うことができます。これらの機能は [Remote Configuration][2] を使用するため、DDOT Collector や Upstream Collector では利用できません。

## 前提条件 {#prerequisites}

- **Agent の Collector**: セットアップは不要です。構成ビューはデフォルトで有効になっています。
- **DDOT Collector**: Datadog Extension は自動的に有効になります。手動では設定しません。
- **Upstream OpenTelemetry Collector**: [Datadog Extension][4](推奨)または [OpAMP extension][15] を Collector の構成に追加します。

## OpenTelemetry Collector を調査する {#examine-an-opentelemetry-collector}

[Fleet View][1] で OTel Collector をフィルタリングし、Collector を選択して詳細パネルを開きます。各 Collector について、以下を確認できます。

- Collector のバージョン
- Collector のディストリビューション
- Collector の構成 YAML
- Collector のパイプラインおよびトポロジービュー
- [監査証跡イベント][6](構成の変更、アップグレード、フレアなど。フレアは Agent の Collector のみ)

## OTel Collector の健全性の監視 {#monitor-otel-collector-health}

{{< callout url="https://www.datadoghq.com/product-preview/otel-collector-health-in-fleet-automation/" header="プレビューへの参加" >}}
OTel Collector の健全性機能はプレビュー段階です。この機能に関心がある場合は、フォームに記入してアクセスをリクエストしてください。
{{< /callout >}}

Collector の健全性シグナルを表示するには、Collector の [内部テレメトリ][16] を有効にします。OpAMP 拡張機能を使用している場合は、[Collector の内部テレメトリを送信する][17] を参照してください。

OTel Collector の健全性シグナルを使用すると、以下のことが可能です。

- OTel パイプラインとサービスに影響を与える、検知されにくいテレメトリデータの欠落や異常を検出します。
- ガイド付きのトラブルシューティングコンテキストを使用して、実行中の構成やパイプラインのトポロジに関する問題を診断および修正します。
- フリート全体で発生しつつあるパイプラインのリスクを一目で特定し、軽減します。

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="[Agent & Collector Health Issues] パネルが開いている Fleet View。健全性に問題または警告がある Agent と OTel Collector が表示されています。" style="width:100%;" >}}

Fleet View で健全性シグナルを表示するには、[Agent と OTel Collector の健全性を監視する][7] を参照してください。

## OTel パイプラインの可視化 {#visualize-otel-pipelines}

OTel Collector の {{< ui >}}Configuration{{< /ui >}} タブには、{{< ui >}}Pipeline{{< /ui >}} ビューと {{< ui >}}Topology{{< /ui >}} ビューが含まれています。これらのビューは、テレメトリーデータが OTel パイプラインをどのように流れるかを示します。

これらのビューにアクセスするには、次の操作を行います。

1. [**Fleet Automation**][1] に移動します。
1. OTel Collector でフィルタリングします。
1. Collector を選択して詳細パネルを開きます。
1. {{< ui >}}Configuration{{< /ui >}} タブをクリックします。
1. {{< ui >}}View as{{< /ui >}} オプションから {{< ui >}}Pipeline{{< /ui >}} または {{< ui >}}Topology{{< /ui >}} を選択します。

### パイプラインビュー{#pipeline-view}

{{< ui >}}Pipeline{{< /ui >}} ビューには、単一の OTel Collector のテレメトリーパイプラインが表示されます。パイプラインビューを使用して、以下のことを行います。

- 設定されたレシーバー、プロセッサー、エクスポーター間のテレメトリールーティングを検証します。
- {{< ui >}}Show traffic{{< /ui >}} トグルを有効にして、データの欠落やボトルネックなどのデータフローの問題を特定します。このトグルには、Collector の [内部テレメトリ][16] が必要です。
- コンポーネントノードに表示されるアクティブなモニターアラートを確認して、パイプラインアラートを調査します。

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="OTel Collector コンポーネント間のテレメトリールーティングを示すパイプラインビュー。" style="width:100%;" >}}

### トポロジービュー{#topology-view}

<div class="alert alert-info">トポロジービューにゲートウェイ Collector を表示するには、パイプライン内の各 Collector で Datadog Extension を設定します。<a href="/opentelemetry/integrations/datadog_extension/#5-optional-configure-gateway-topology">ゲートウェイトポロジーの設定</a>を参照してください。</div>

{{< ui >}}Topology{{< /ui >}} ビューには、DaemonSet やゲートウェイとしてデプロイされた OTel Collector 間の転送チェーンが表示されます。トポロジービューを使用して、以下のことを行います。

- DaemonSet からゲートウェイへのアーキテクチャにおける Collector 間のテレメトリールーティングを検証します。
- {{< ui >}}Show traffic{{< /ui >}} トグルを有効にして各エッジのデータフロー率をオーバーレイ表示し、データの欠落やボトルネックを特定します。
- Collector ノードに表示されるアクティブなモニターアラートを確認して、パイプラインの問題を調査します。

{{< img src="/agent/fleet_automation/fleet-automation-gateway-topology.png" alt="DaemonSet Collector がゲートウェイ Collector を経由して Datadog に転送する様子を示すトポロジービュー。" style="width:100%;" >}}

## Agent の Collector を設定する {#configure-the-agents-collector}

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" header="プレビューへの参加" >}}
Fleet Automation を使用した Agent の Collector の設定はプレビュー版です。この機能に関心がある場合は、フォームに記入してアクセスをリクエストしてください。
{{< /callout >}}

Fleet Automation を使用して、多数のホスト上の Agent の Collector の OTel 設定を一度に更新します。特定のフィールドを更新したり、YAML 設定全体を置き換えたりすることができます。

### Agent の Collector を設定するための前提条件 {#prerequisites-for-configuring-the-agents-collector}

- 組織と Agent の API キーで [Remote Configuration][2] が有効になっていること
- Agent バージョン 7.83.1 以降([Agent の Collector][9] が有効であること)
- インストールスクリプトまたは Ansible Datadog Role でインストールされた Linux VM、または Windows VM

### 複数のホストで Agent の Collector を設定する {#configure-the-agents-collector-on-multiple-hosts}

1. Fleet Automation で、[Configuration][10] タブを開きます。
1. {{< ui >}}Configure OTel with YAML{{< /ui >}} カードで、{{< ui >}}Configure{{< /ui >}} をクリックします。

   {{< img src="/agent/fleet_automation/fa-configure-otel-yaml.png" alt="Agent の設定オプションの中で [Configure OTel with YAML](YAML で OTel を設定) カードが強調表示されている Fleet Automation の [Configuration] タブ。" style="width:100%;" >}}

1. 設定の適用範囲を対象の Collector に限定します。ホスト情報やタグでフィルタリングして、特定のグループをターゲットにします。
1. 対象のフィールドを更新するか、YAML 設定全体を置き換えます。

1. デプロイ計画を確認し、対象の Collector とロールアウトの同時実行数などのデプロイ設定を確認します。
1. {{< ui >}}Deploy Configuration{{< /ui >}} をクリックしてデプロイを開始します。[デプロイメントページ][11]で進捗状況を追跡します。

単一の Agent の Collector 設定を編集するには、[単一の Agent またはその Collector の設定を編集する][12] を参照してください。

## Agent の Collector からリモートフレアを送信する {#send-a-remote-flare-from-the-agents-collector}

Agent で Remote Configuration を有効にすると、Agent の Collector からフレアを送信できます。手順については、[リモートフレアを送信する][13]を参照します。

## Agent の Collector のアップグレード {#upgrade-the-agents-collector}

Agent の Collector は Agent にバンドルされているため、Agent をアップグレードすると Collector もアップグレードされます。Agent をリモートでアップグレードするには、[Agent のアップグレード][14]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /ja/agent/guide/setup_remote_config
[4]: /ja/opentelemetry/integrations/datadog_extension/#setup
[6]: /ja/agent/fleet_automation/fleet_view/#view-audit-trail-events
[7]: /ja/agent/fleet_automation/fleet_view/#monitor-agent-and-otel-collector-health
[9]: /ja/opentelemetry/setup/ddot_collector/install/
[10]: https://app.datadoghq.com/fleet/agent-management
[11]: https://app.datadoghq.com/fleet/deployments
[12]: /ja/agent/fleet_automation/configure_agents/#edit-the-configuration-of-a-single-agent-or-its-collector
[13]: /ja/agent/fleet_automation/fleet_view/#send-a-remote-flare
[14]: /ja/agent/fleet_automation/upgrade_agents/
[15]: /ja/opentelemetry/integrations/opamp_extension/
[16]: /ja/opentelemetry/integrations/datadog_extension/#4-enable-the-collectors-internal-telemetry
[17]: /ja/opentelemetry/integrations/opamp_extension/#3-send-the-collectors-internal-telemetry