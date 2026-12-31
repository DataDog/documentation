---
algolia:
  tags:
  - infrastructure modes
description: Agent の動作を変更して、Datadog Agent がホスト上で実行するインフラストラクチャ監視の範囲を制御します。
further_reading:
- link: /agent/configuration/agent-configuration-files/
  tag: ガイド
  text: Agent 設定ファイル
- link: /agent/guide/upgrade/
  tag: ガイド
  text: Datadog Agent をアップグレードする
- link: /cloud_cost_management/setup/agent_cloud_cost_only_mode/
  tag: ドキュメント
  text: Cloud Cost Only モードで Agent を使用してコンテナおよびホストデータを収集する
- link: https://www.datadoghq.com/blog/infrastructure-monitoring-basic/
  tag: ブログ
  text: Infrastructure Basic を使用して、ワークロードのニーズに合わせて監視の深さを調整する
title: Agent インフラストラクチャモードを設定する
---
## 概要 {#overview}

インフラストラクチャモードは、Datadog Agent がホスト上で有効にするインフラストラクチャ監視機能を決定します。これらのモードを使用して、ホストの役割に合わせて Agent の動作を、インフラストラクチャの完全な監視、基本的なシステムリソースメトリクス、エンドユーザーデバイスの監視、Cloud Cost Management のみ、またはインフラストラクチャ監視なしのいずれかに調整します。

インフラストラクチャモードを選択すると Agent の動作が制御されますが、組織が製品に登録されたり、サブスクリプションが変更されたりすることはありません。エンドユーザーデバイス監視の機能とアクセス要件については、[エンドユーザーデバイス監視][32] を参照します。

## 利用可能なモード {#available-modes}

Agent は 5 つのインフラストラクチャモードをサポートしています。チェックマーク ({{< X >}}) は、そのモードで機能が利用可能であることを示します。

| 機能 | [フル](#full) (デフォルト) | [ベーシック](#basic) | [エンドユーザーデバイス](#end-user-device) | [Cloud Cost Only](#cloud-cost-only) | [なし](#none) |
|------------|-------------------------|-----------------|-------------------------------------|-------------------------------------|---------------|
| システムリソースメトリクス | {{< X >}} | {{< X >}} | {{< X >}} | Cloud Cost Managementのみ | |
| インフラストラクチャ統合 | {{< X >}} (all) | {{< X >}} ([限定セット](#basic)) | {{< X >}} | Cloud Cost Managementのみ | |
| コンテナモニタリング | {{< X >}} | | | | |
| ライブプロセス | {{< X >}} | | {{< X >}} | | |
| カスタムチェックおよびログのみの統合 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| カスタムメトリクス | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| コンテナおよび永続ボリュームのコスト配分 | {{< X >}} | | | {{< X >}} | |
| インフラストラクチャダッシュボードで表示可能 | {{< X >}} | {{< X >}} | | | |

### フル {#full}

`full`
: **デフォルト**: はい<br>
**Agent の最低バージョン**: 7.73.0<br>
**推奨される用途**: ほとんどのユースケース<br>
: Agent はシステムリソースメトリクスとプロセスデータを収集し、すべてのインフラストラクチャ統合を実行し、コンテナモニタリングとライブプロセスをサポートします。`infrastructure_mode`値を設定していない場合、Agent は `full` モードで実行されます。

### ベーシック {#basic}

`basic`
: **Agent の最低バージョン**: 7.73.0 (Linux、macOS)、7.76.2 (Windows)<br>
**推奨される用途**: システムリソースメトリクスのみが必要な VM (仮想マシン) および物理サーバー<br>
: Agent はシステムリソースメトリクス (CPU、メモリ、ディスク、ネットワーク) と、限定的なプロセスおよびサービスデータを収集します。以下の統合のみが実行されます。
  - [Cisco ACI][25] (7.78+)
  - [Cisco SD-WAN][26] (7.78+)
  - [Directory][3] (7.80+)
  - [Disk][2]
  - [Network][4]
  - [NTP][5]
  - [Processes][6]
  - [SNMP][28] (7.78+)
  - [System Check][1]
  - [Systemd][7]
  - [Versa][27] (7.78+)
  - [Windows Certificate Store][8] (7.80+)
  - [Windows Crash Detection][9]
  - [Windows Event Log][17]
  - [Windows Kernel Memory][10]
  - [Windows Performance Counters][11] (7.80+)
  - [Windows Registry][12] (7.80+)
  - [Windows Services][13] (7.78+)
  - [WMI Check][14] (7.80+)
  - `custom_` で始まる [カスタムチェック][15]

ベーシックモードで vSphere、Proxmox、または Nutanix を通じてホストを監視するには、[仮想化統合のためのベーシックモードの設定](#configure-basic-mode-for-virtualization-integrations)を参照します。

### エンドユーザーデバイス {#end-user-device}

<div class="alert alert-info">エンドユーザーデバイスモードはプレビュー版です。製品の機能やアクセスの申請については、<a href="/infrastructure/end_user_device_monitoring/">エンドユーザーデバイス監視</a>を参照します。</div>

`end_user_device`
: **Agent の最低バージョン**: 7.76.2<br>
**推奨対象**: 従業員のデスクトップ、ラップトップ、およびワークステーション<br>
: Agent には、コンテナモニタリングを除く [フルモード](#full)のすべての機能に加え、以下の機能が含まれます。
  - デバイスパフォーマンス監視
  - ログ収集
  - Wi-Fi監視
  - Windows Crash Detection
  - ネットワークパス監視

: 詳細な説明については、[主な機能][18] を参照します。デバイス固有の要件およびインストール手順については、[エンドユーザーデバイス監視のセットアップ][33] を参照します。

### Cloud Cost Only {#cloud-cost-only}

`cloud_cost_only`
: **Agent の最低バージョン**: 7.82.0 (Kubernetes の場合は 7.86.0 以降を推奨)<br>
**推奨対象**: インフラストラクチャ監視やコンテナ監視を使用せずに [Cloud Cost Management][34] を使用するホストおよび Kubernetes クラスター<br>
: Agent は、コンテナのコスト配分、永続ボリュームのコスト配分、およびコンピューティングリソースの適正化に関する推奨に Cloud Cost Management が必要とするデータを送信します。このモードの Agent からのメトリクスは、Cloud Cost Management でのみ利用可能であり、メトリクスエクスプローラー、ダッシュボード、モニター、またはインフラストラクチャビューには表示されません。このモードのホストおよびコンテナは、インフラストラクチャ監視またはコンテナ監視の課金対象にはなりません。
: カスタムメトリクスと、`custom_` で始まる [カスタムチェック][15] は、フルモードと同様に機能し、カスタムメトリクスとして課金されます。
: Kubernetes では、ノード Agent、Cluster Agent、およびすべての Cluster Check Runners でモードを設定します。要件、Kubernetes 構成、および課金に関する考慮事項については、[Cloud Cost Only モードで Agent を使用してコンテナおよびホストデータを収集する][35] を参照します。

### なし{#none}

`none`
: **Agent の最低バージョン**: 7.77.0<br>
**推奨対象**: [ログ管理][19]、[APM][20]、または [エラー追跡][21] のみを使用するように設定されたホスト<br>
: Agent は、インフラストラクチャメトリクスを収集したり、インフラストラクチャ統合を実行したりしません。引き続き、カスタムメトリクス、`custom_` で始まる [カスタムチェック][15]、および [journald][16] や [Windows Event Log][17] などのログ専用統合を使用できます。
: `none` モードのホストは、Agent が引き続き Datadog にメタデータを送信するため、[Fleet Automation][22] の [{{< ui >}}View Agents{{< /ui >}}] タブに表示されます。ただし、これらのホストは、インフラストラクチャメトリクスに依存するインフラストラクチャダッシュボードやクエリには表示されません。

## Agent のインフラストラクチャモードの設定 {#configure-agent-infrastructure-mode}

監視する各ホストで、Agent のインフラストラクチャモードを設定します。

### 新規ホスト{#new-hosts}

初めて Agent をインストールする際にインフラストラクチャモードを設定するには、インストールスクリプトを実行する前に `DD_INFRASTRUCTURE_MODE=<MODE>` 環境変数を設定します。

{{< tabs >}}
{{% tab "Linux" %}}
以下のコマンドで、`<API_KEY>` を組織の [Datadog API(アプリケーションプログラミングインターフェース) キー](https://app.datadoghq.com/organization-settings/api-keys) に、`<DD_SITE>` を **{{< region-param key="dd_site" >}}**、`<MODE>` を `full`、`basic`、`end_user_device`、`cloud_cost_only`、または `none` に置き換えます。

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DD_SITE>" \
DD_INFRASTRUCTURE_MODE="<MODE>" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```
{{% /tab %}}
{{% tab "Windows" %}}
以下のコマンドで、`<API_KEY>` を組織の [Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys) に、`<DD_SITE>` を **{{< region-param key="dd_site" >}}**、`<MODE>` を `full`、`basic`、`end_user_device`、`cloud_cost_only`、または `none` に置き換えます。

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DD_SITE>" DD_INFRASTRUCTURE_MODE="<MODE>"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```
{{% /tab %}}
{{< /tabs >}}

### 既存のホスト{#existing-hosts}

既存のホストのインフラストラクチャモードを設定するには、次の手順を実行します。

1. [Agent 設定ファイル][23]を開き、ルートレベルに `infrastructure_mode` を追加します。`<MODE>` を `full`、`basic`、`end_user_device`、`cloud_cost_only`、または `none` に置き換えます。

    {{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true"
      collapsible="true" >}}
infrastructure_mode: <MODE>
    {{< /code-block >}}

2. [Datadog Agent を再起動][24]します。

## 仮想化インテグレーションの Basic モードの設定 {#configure-basic-mode-for-virtualization-integrations}

仮想化インテグレーションのインスタンスで `infrastructure_mode: basic` を設定し、検出したホストと VM(仮想マシン) を、Datadog Agent を実行していない VM も含めて Basic として報告します。この設定は、インテグレーションを実行しているホストの `datadog.yaml` で設定されたモードとは別です。そのホストの Agent は Full モードを使用する必要があります。Basic モードの Agent では仮想化インテグレーションを実行できないためです。

監視対象の VM でも Datadog Agent が Full または Basic モードで実行されている場合、Agent のモードがインテグレーションのモードよりも優先されます。その Agent を Basic モードで動作するように設定します。監視対象の VM の有効なモードを次の表に示します。

| 監視対象の VM 上の Agent | VM の有効なモード |
|---|---|
| Agent なし、または None モードの Agent | インテグレーションのモード |
| Basic モードの Agent | Basic |
| Full モードの Agent | Full |

以下の例は、既存のインテグレーション設定に追加または更新するフィールドを示しています。インテグレーションのセットアップ手順に記載されている認証設定とその他の必須オプションは、そのまま維持してください。設定を更新した後、インテグレーションを実行している [Agent を再起動][24]します。

### vSphere {#vsphere}

vSphere インテグレーションを実行しているホストでは、Agent バージョン 7.74.0 以降を使用します。[vSphere インテグレーションのセットアップ手順][29]に従い、対象のインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - host: <VCENTER_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Proxmox {#proxmox}

Proxmox インテグレーションを実行しているホストでは、Agent バージョン 7.82.0 以降を使用します。[Proxmox インテグレーションのセットアップ手順][30]に従い、対象のインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - proxmox_server: <PROXMOX_API_ENDPOINT>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Nutanix {#nutanix}

Nutanix インテグレーションを実行しているホストでは、Agent バージョン 7.83.0 以降を使用します。[Nutanix インテグレーションのセットアップ手順][31]に従い、対象のインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - pc_ip: <PRISM_CENTRAL_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

## インフラストラクチャモードの確認 {#verify-infrastructure-mode}

ホストに設定されているインフラストラクチャモードを確認するには、以下を行います。

1. [Fleet Automation][22]に移動し、[{{< ui >}}View Agents{{< /ui >}}] タブを選択します。
1. [{{< ui >}}Group by{{< /ui >}}] ドロップダウンから [{{< ui >}}Infrastructure Mode{{< /ui >}}] を選択します。
1. モードグループをクリックして展開し、含まれているホストを確認します。
1. 必要に応じて、検索バーを使用して特定のホスト名(例: `hostname:worker1`)でフィルタリングします。

{{< img src="agent/configuration/fa_group_by_infra_mode-1.png" alt="[Fleet Automation] の [View Agents](Agent を表示) ページでは、[Group by](グループ化) ドロップダウンで [Infrastructure Mode](インフラストラクチャモード) が選択され、[Full](フル) グループが展開されて 311 台のホストと、ホスト名、Agent、OTEL、インテグレーション、サービス、リモート構成ステータスの列が表示されています。" style="width:90%" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/system/
[2]: /ja/integrations/disk/
[3]: /ja/integrations/directory/
[4]: /ja/integrations/network/
[5]: /ja/integrations/ntp/
[6]: /ja/integrations/process/
[7]: /ja/integrations/systemd/
[8]: /ja/integrations/windows-certificate/
[9]: /ja/integrations/wincrashdetect/
[10]: /ja/integrations/winkmem/
[11]: /ja/integrations/windows-performance-counters/
[12]: /ja/integrations/windows-registry/
[13]: /ja/integrations/windows-service/
[14]: /ja/integrations/wmi/
[15]: /ja/extend/custom_checks/
[16]: /ja/integrations/journald/
[17]: /ja/integrations/event-viewer/
[18]: /ja/infrastructure/end_user_device_monitoring/#key-capabilities
[19]: /ja/logs/
[20]: /ja/tracing/
[21]: /ja/error_tracking/
[22]: https://app.datadoghq.com/fleet
[23]: /ja/agent/configuration/agent-configuration-files/
[24]: /ja/agent/configuration/agent-commands/#restart-the-agent
[25]: /ja/integrations/cisco-aci/
[26]: /ja/integrations/cisco-sdwan/
[27]: /ja/integrations/versa/
[28]: /ja/integrations/snmp/
[29]: /ja/integrations/vsphere/#setup
[30]: /ja/integrations/proxmox/#setup
[31]: /ja/integrations/nutanix/#setup
[32]: /ja/infrastructure/end_user_device_monitoring/
[33]: /ja/infrastructure/end_user_device_monitoring/setup/
[34]: /ja/cloud_cost_management/
[35]: /ja/cloud_cost_management/setup/agent_cloud_cost_only_mode/