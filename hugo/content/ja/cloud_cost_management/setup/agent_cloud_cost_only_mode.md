---
algolia:
  tags:
  - cloud cost only
  - cloud_cost_only
  - ccm mode
  - infrastructure mode
  - agent
description: Datadog Agent を Cloud Cost Only モードで実行し、Infrastructure Monitoring や Container
  Monitoring を使用せずに、コンテナのコスト配分とコンピューティングの推奨事項を利用できるようにします。
further_reading:
- link: /agent/configuration/infrastructure-modes/
  tag: ドキュメント
  text: Agent のインフラストラクチャモードの構成
- link: /cloud_cost_management/allocation/container_cost_allocation/
  tag: ドキュメント
  text: コンテナのコスト配分
- link: /cloud_cost_management/recommendations/
  tag: ドキュメント
  text: クラウドコストの推奨事項
title: Cloud Cost Only モードの Agent によるコンテナとホストのデータ収集
---
## 概要 {#overview}

Cloud Cost Only モード(`infrastructure_mode: cloud_cost_only`)は、コンテナのコスト配分、永続ボリュームのコスト配分、コンピューティングの適正化に関する推奨事項のために Cloud Cost Management (CCM) が必要とするデータのみを送信する Datadog Agent のモードです。このモードのホストとコンテナには、Infrastructure Monitoring または Container Monitoring の料金は請求されません。

Cloud Cost Only モードは、次のような場合に使用します。

- **Infrastructure Monitoring なしで CCM を使用する**: Kubernetes クラスターのコストをワークロードに配分し、Datadog でホストを監視せずにコンピューティングの推奨事項を取得します。
- **監視していないホストまで CCM の対象範囲を広げる**: 一部のホストで Agent を Full モードで実行している場合、残りのホストでは Agent を Cloud Cost Only モードで実行し、CCM の対象を環境全体に広げます。

ダッシュボード、モニター、Live Containers などの Datadog 機能を使用してこれらのホストとコンテナも監視する場合は、Agent をデフォルトの [Full mode][1] のままにします。CCM は、Full モードの Agent からのデータも使用します。

## 要件 {#requirements}

- **プラン**: Cloud Cost Management Enterprise プラン。このモードで Agent をデプロイする前に、Datadog のアカウントチームまたは [Datadog サポート][2] に連絡してプランを確認します。
- **Agent のバージョン**: Datadog Agent 7.82.0 以降。Kubernetes の場合、以前のバージョンでは [追加の設定](#agent-versions-7820-to-785x)が必要なため、Datadog は 7.86.0 以降を推奨します。
- **クラウドコストデータ**: CCM で構成された [AWS][3]、[Azure][4]、または [Google Cloud][5] のコスト。CCM は、クラウドの請求額を Agent が報告するホストとコンテナに配分します。
- **コレクター**: Datadog Agent。OpenTelemetry コレクターは、Cloud Cost Only モードをサポートしていません。

## モード別の機能 {#capabilities-by-mode}

| 機能 | Cloud Cost Only | Full (デフォルト) |
|---|---|---|
| [コンテナのコスト配分][6] (Kubernetes) | {{< X >}} | {{< X >}} |
| 永続ボリュームのコスト配分 | {{< X >}} | {{< X >}} |
| [コンピューティングの適正化に関する推奨事項](#supported-recommendations) | {{< X >}} | {{< X >}} |
| ダッシュボード、モニター、[Metrics Explorer](メトリクスエクスプローラー) での CCM コストメトリクス | {{< X >}} | {{< X >}} |
| カスタムメトリクスおよびカスタムチェック | {{< X >}} | {{< X >}} |
| ダッシュボード、モニター、[Metrics Explorer] での Agent メトリクス | | {{< X >}} |
| [Infrastructure List](インフラストラクチャリスト)、[Host Map](ホストマップ)、コンテナビュー | | {{< X >}} |
| Live Containers および Live Processes | | {{< X >}} |

**注**: [カスタムチェック][7] (`custom_` で始まるチェック) のメトリクスと、DogStatsD を通じて送信するメトリクスは、どちらのモードでも同様に機能します。これらは Datadog 全体で利用でき、[カスタムメトリクス][8] として課金されます。

## Cloud Cost Only モードの設定 {#set-up-cloud-cost-only-mode}

Agent のインストール時にモードを設定し、ホストが Datadog への最初の接続時から Cloud Cost Only モードで報告するようにします。Datadog は、ホストが Full モードで報告した期間について、Infrastructure Monitoring の料金を請求します。

### Kubernetes {#kubernetes}

クラスター内のすべての Agent コンポーネント (ノード Agent、Cluster Agent、使用している場合は Cluster Check Runner) で、`DD_INFRASTRUCTURE_MODE` を `cloud_cost_only` に設定します。ノード Agent にのみ設定した場合、Cluster Agent は Full モードで報告し続けます。

使用するインストール方法に合わせて [Kubernetes のインストール手順][9] に従い、以下の設定を追加します。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`spec.global.env`で、`DD_INFRASTRUCTURE_MODE`を設定します。グローバル環境変数は、ノード Agent、Cluster Agent、Cluster Check Runner に適用されます。

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_INFRASTRUCTURE_MODE
        value: cloud_cost_only
  features:
    orchestratorExplorer:
      enabled: true
{{< /code-block >}}

設定を適用します: 

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

Helm では、`datadog.env` はノード Agent にのみ適用されます。`datadog.env`、`clusterAgent.env`、`clusterChecksRunner.env` で `DD_INFRASTRUCTURE_MODE` を設定します。

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
datadog:
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
  orchestratorExplorer:
    enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterAgent:
  enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterChecksRunner:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
{{< /code-block >}}

リリースをインストールまたはアップグレードします: 

```shell
helm upgrade --install datadog-agent datadog/datadog -f datadog-values.yaml
```

{{% /tab %}}
{{< /tabs >}}

`<CLUSTER_NAME>` をクラスター名に、`<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}.

#### Agent バージョン 7.82.0 から 7.85.x {#agent-versions-7820-to-785x}

クラスターで Agent 7.82.0 から 7.85.x を実行しており、アップグレードできない場合は、Datadog がクラスターの Kubernetes リソースを Cloud Cost Only として扱うように、以下の設定も追加します: 

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    orchestratorExplorer:
      enabled: true
      extraTags:
        - infra_mode:cloud_cost_only
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
clusterAgent:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
    - name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
      value: "infra_mode:cloud_cost_only"
```

{{% /tab %}}
{{< /tabs >}}

7.86.0 以降にアップグレードした後は、この設定を削除できます。

### ホスト {#hosts}

{{< tabs >}}
{{% tab "Linux" %}}

`<API_KEY>` を [Datadog API キー][101] に、`<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DATADOG_SITE>" \
DD_INFRASTRUCTURE_MODE="cloud_cost_only" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Windows" %}}

`<API_KEY>` を [Datadog API キー][101] に、`<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DATADOG_SITE>" DD_INFRASTRUCTURE_MODE="cloud_cost_only"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "既存の Agent" %}}

1. [Agent をアップグレード][101]して、バージョン 7.82.0 以降にします。インストールされているバージョンを確認するには、`datadog-agent version` を実行するか、[Fleet Automation][102] を開きます。
1. [Agent の設定ファイル][103]のルートレベルに、`infrastructure_mode` を追加します: 

    {{< code-block lang="yaml" filename="datadog.yaml" >}}
infrastructure_mode: cloud_cost_only
    {{< /code-block >}}

1. [Agent を再起動][104]します。

[101]: /ja/agent/guide/upgrade_agent_fleet_automation/
[102]: https://app.datadoghq.com/fleet
[103]: /ja/agent/configuration/agent-configuration-files/
[104]: /ja/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{< /tabs >}}

### 推奨事項に使用するクラウドインテグレーションの有効化 {#enable-cloud-integrations-for-recommendations}

適正化に関する推奨事項には、ディスクスループットや操作回数など、[AWS][10]、[Azure][11]、[Google Cloud][12] のインテグレーションからのメトリクスも使用されます。推奨事項を取得したいリソースがある各クラウドアカウントで、インテグレーションを有効にします。インテグレーションがない場合、CCM が生成する推奨事項は少なくなります。

クラウドインテグレーションには、標準料金が適用されます。Cloud Cost Only モードは、Agent が送信するデータにのみ適用されます。

## 予期しない Infrastructure Monitoring の料金の回避 {#avoid-unexpected-infrastructure-charges}

Cloud Cost Only モードは、Agent からのデータにのみ適用されます。以下の場合、引き続き Infrastructure Monitoring または Container Monitoring の料金が発生する可能性があります: 

- **クラウドおよび仮想化インテグレーション**: AWS、Azure、Google Cloud、vSphere、Proxmox、Nutanix のインテグレーションが VM を検出した場合、その Agent が Cloud Cost Only モードで実行されていても、その VM はインフラストラクチャホストとして課金される可能性があります。これを防ぐには、それらの VM をインテグレーションによるホスト収集の対象から除外し (例: [AWS インテグレーションのリソース収集フィルター][13]を使用)、CCM に必要なデータは Agent で収集します。
- **Full モードのままの Agent コンポーネント**: Kubernetes では、`DD_INFRASTRUCTURE_MODE=cloud_cost_only` が設定されていないノード Agent、Cluster Agent、Cluster Check Runner は Full モードで報告します。
- **変更前の使用状況**: Cloud Cost Only モードを設定する前に、ホストが Full モードで報告していた期間は課金対象です。
- **Infrastructure Monitoring が必要な製品**: Kubernetes Autoscaling などの製品には、Full モードの Agent が必要です。

まだ Full モードで報告しているホストを確認するには、[モードの確認](#verify-the-mode)を参照します。

## モードの確認 {#verify-the-mode}

1. [[Fleet Automation]][14](フリートオートメーション) に移動し、{{< ui >}}View Agents{{< /ui >}} タブを選択します。
1. {{< ui >}}Group by{{< /ui >}} ドロップダウンで、{{< ui >}}Infrastructure Mode{{< /ui >}} を選択します。
1. ホストが `cloud_cost_only` グループにあることを確認します。`full` グループ内のホストは、引き続き Full モードでレポートします。

1 つの Agent を確認するには、ホスト上で `datadog-agent config | grep infrastructure_mode` を実行するか、Agent または Cluster Agent のポッドに `kubectl exec` して `agent config | grep infrastructure_mode` を実行します。

Agent が数時間レポートした後、コンテナコストが CCM の [[Containers]][15](コンテナ) ページに表示されます。

## サポートされている推奨事項 {#supported-recommendations}

Agent が Cloud Cost Only モードの場合、CCM は以下の推奨事項を生成します。

| クラウド | 推奨事項 |
|---|---|
| AWS | EC2 インスタンスのサイズ縮小、未使用の EC2 インスタンスの終了、Auto Scaling グループのサイズ縮小 |
| Azure | Azure VM インスタンスのサイズ縮小、Azure VM インスタンスの削除 |
| Google Cloud | コンピューティングインスタンスのサイズ縮小、コンピューティングインスタンスの削除 |

## 収集されたデータ {#data-collected}

CCM は、Cloud Cost Only モードの Agent とクラウド統合から以下のデータを使用します。

**Agent メトリクス**:

- `kubernetes.cpu.usage.total`
- `kubernetes.memory.usage`
- `kubernetes_state.pod.uptime`
- `kubernetes.kubelet.volume.stats.used_bytes`
- `kubernetes.kubelet.volume.stats.available_bytes`
- `gpu.gr_engine_active`
- `system.cpu.user`
- `system.mem.pct_usable`
- `system.net.bytes_rcvd`
- `system.net.bytes_sent`

**リソース**: Kubernetes ポッド、ノード、永続ボリューム、永続ボリューム要求、コンテナ、およびホスト。

**クラウド統合メトリクス** (統合が有効な場合):

- EBS ボリュームの読み取り/書き込みバイト数および操作数 (`aws.ebs.volume_*`)
- Azure マネージドディスクの読み取り/書き込みバイト数および操作数 (`azure.compute_disks.composite_disk_*`)
- Google Cloud ディスクの読み取り/書き込みバイト数および操作数 (`gcp.gce.instance.disk.*`)

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/configuration/infrastructure-modes/#full
[2]: /ja/help/
[3]: /ja/cloud_cost_management/setup/aws/
[4]: /ja/cloud_cost_management/setup/azure/
[5]: /ja/cloud_cost_management/setup/google_cloud/
[6]: /ja/cloud_cost_management/allocation/container_cost_allocation/
[7]: /ja/extend/custom_checks/
[8]: /ja/metrics/custom_metrics/
[9]: /ja/containers/kubernetes/installation/
[10]: /ja/integrations/amazon_web_services/
[11]: /ja/integrations/azure/
[12]: /ja/integrations/google_cloud_platform/
[13]: /ja/integrations/amazon_web_services/#resource-collection
[14]: https://app.datadoghq.com/fleet
[15]: https://app.datadoghq.com/cost/containers