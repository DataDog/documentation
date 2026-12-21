---
algolia:
  tags:
  - infrastructure modes
description: ホスト上で Datadog Agent が実行するインフラストラクチャーモニタリングの量を制御するために、Agent の動作を変更します。
further_reading:
- link: /agent/configuration/agent-configuration-files/
  tag: ガイド
  text: Agent 構成ファイル
- link: /agent/guide/upgrade/
  tag: ガイド
  text: Datadog Agent のアップグレード
- link: https://www.datadoghq.com/blog/infrastructure-monitoring-basic/
  tag: ブログ
  text: Infrastructure Basic によるワークロードのニーズに合わせた監視の深さの調整
title: Agent インフラストラクチャーモードの構成
---
## 概要 {#overview}

インフラストラクチャーモードによって、Datadog Agent がホスト上で有効にするインフラストラクチャー監視機能が決まります。これらのモードを使用して、Agent の動作をホストの役割に合わせます。完全な Infrastructure Monitoring、基本的なシステムリソースメトリクス、Infrastructure Monitoring なし、または End User Device Monitoring から選択できます。

インフラストラクチャーモードの選択によって Agent の動作が決定されますが、組織が製品に登録されたり、サブスクリプションが変更されたりすることはありません。End User Device Monitoring の機能とアクセス要件については、「[End User Device Monitoring][32]」を参照してください。

## 利用可能なモード {#available-modes}

Agent は 4 つのインフラストラクチャーモードをサポートしています。チェックマーク ({{< X >}}) は、そのモードで機能を利用できることを示します。

| 機能 | [Full](#full) (デフォルト) | [Basic](#basic) | [End User Device](#end-user-device) | [なし](#none) |
|------------|-------------------------|-----------------|-------------------------------------|---------------|
| システムリソースメトリクス | {{< X >}} | {{< X >}} | {{< X >}} | |
| インフラストラクチャーインテグレーション | {{< X >}} (すべて) | {{< X >}} ([限定セット](#basic)) | {{< X >}} | |
| Container Monitoring | {{< X >}} | | | |
| Live Processes | {{< X >}} | | {{< X >}} | |
| カスタムチェックおよびログ専用のインテグレーション | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| カスタムメトリクス | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| インフラストラクチャーダッシュボードに表示 | {{< X >}} | {{< X >}} | | |

### フル {#full}

`full`
: **デフォルト**: はい<br>
**最小 Agent バージョン**: 7.73.0<br>
**推奨用途**: ほとんどのユースケース<br>
: Agent はシステムリソースメトリクスとプロセスデータを収集し、すべてのインフラストラクチャーインテグレーションを実行して、Container Monitoring と Live Processes をサポートします。`infrastructure_mode` の値を設定していない場合、Agent は `full` モードで実行されます。

### Basic {#basic}

`basic`
: **最小 Agent バージョン**: 7.73.0 (Linux、macOS)、7.76.2 (Windows)<br>
**推奨用途**: システムリソースメトリクスのみが必要な VM および物理サーバー<br>
: Agent はシステムリソースメトリクス (CPU、メモリ、ディスク、ネットワーク) と、限定的なプロセスおよびサービスデータを収集します。次のインテグレーションのみが実行されます。
  - [Cisco ACI][25] (7.78+)
  - [Cisco SD-WAN][26] (7.78+)
  - [ディレクトリ][3] (7.80+)
  - [Disk][2]
  - [Network][4]
  - [NTP][5]
  - [プロセス][6]
  - [SNMP][28] (7.78+)
  - [System チェック][1]
  - [Systemd][7]
  - [Versa][27] (7.78+)
  - [Windows Certificate Store][8] (7.80+)
  - [Windows Crash Detection][9]
  - [Windows Event Log][17]
  - [Windows Kernel Memory][10]
  - [Windows Performance Counters][11] (7.80+)
  - [Windows Registry][12] (7.80+)
  - [Windows サービス][13] (7.78+)
  - [WMI Check][14] (7.80+)
  - `custom_` というプレフィックスが付いた [カスタムチェック][15]

Basic モードで vSphere、Proxmox、または Nutanix を介してホストを監視するには、「[仮想化インテグレーションの Basic モードを構成する](#configure-basic-mode-for-virtualization-integrations)」を参照してください。

### End User Device {#end-user-device}

<div class="alert alert-info">End User Device モードはプレビュー版です。製品の機能とアクセスのリクエストについては、「<a href="/infrastructure/end_user_device_monitoring/">End User Device Monitoring</a>」を参照してください。</div>

`end_user_device`
: **最小 Agent バージョン**: 7.76.2<br>
**推奨対象**: 従業員のデスクトップ、ノートパソコン、ワークステーション<br>
: Agent には、Container Monitoring を除く [Full モード](#full)のすべての機能に加えて、次の機能が含まれます。
  - Device Performance Monitoring
  - ログの収集
  - Wi-Fi モニタリング
  - Windows Crash Detection
  - Network Path Monitoring

: 詳細な説明については、[主な機能][18] を参照してください。デバイス固有の要件とインストール手順については、「[End User Device Monitoring を設定する][33]」を参照してください。

### なし {#none}

`none`
: **最小 Agent バージョン**: 7.77.0<br>
**推奨対象**: [Log Management][19]、[APM][20]、または [Error Tracking][21] のみを使用するように構成されたホスト<br>
: Agent はインフラストラクチャーメトリクスを収集せず、インフラストラクチャーインテグレーションも実行しません。カスタムメトリクス、`custom_` というプレフィックスが付いた [カスタムチェック][15]、および [journald][16] や [Windows Event Log][17] などのログ専用インテグレーションは引き続き使用できます。
: `none` モードのホストは、Agent が引き続き Datadog にメタデータを送信するため、[Fleet Automation][22] の {{< ui >}}View Agents{{< /ui >}} タブに表示されます。ただし、これらのホストは、インフラストラクチャーメトリクスに依存するインフラストラクチャーダッシュボードやクエリには表示されません。

## Agent インフラストラクチャーモードの構成 {#configure-agent-infrastructure-mode}

監視する各ホストで Agent のインフラストラクチャーモードを設定します。

### 新規ホスト{#new-hosts}

Agent を初めてインストールするときにインフラストラクチャーモードを構成するには、インストールスクリプトを呼び出す前に `DD_INFRASTRUCTURE_MODE=<MODE>` 環境変数を設定します。

{{< tabs >}}
{{% tab "Linux" %}}
次のコマンドで、`<API_KEY>` を組織の [Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys)に、`<DD_SITE>` を **{{< region-param key="dd_site" >}}** に、`<MODE>` を `full`、`basic`、`end_user_device`、または `none` に置き換えます。

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DD_SITE>" \
DD_INFRASTRUCTURE_MODE="<MODE>" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```
{{% /tab %}}
{{% tab "Windows" %}}
次のコマンドで、`<API_KEY>` を組織の [Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys)に、`<DD_SITE>` を **{{< region-param key="dd_site" >}}** に、`<MODE>` を `full`、`basic`、`end_user_device`、または `none` に置き換えます。

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DD_SITE>" DD_INFRASTRUCTURE_MODE="<MODE>"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```
{{% /tab %}}
{{< /tabs >}}

### 既存のホスト {#existing-hosts}

既存のホストのインフラストラクチャーモードを設定するには、次の手順を実行します。

1. [Agent 構成ファイル][23] を開き、ルートレベルに `infrastructure_mode` を追加します。`<MODE>` を `full`、`basic`、`end_user_device`、または `none` に置き換えます。

    {{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true"
      collapsible="true" >}}
infrastructure_mode: <MODE>
    {{< /code-block >}}

2. [Datadog Agent を再起動][24] します。

## 仮想化インテグレーションの Basic モードを構成する {#configure-basic-mode-for-virtualization-integrations}

仮想化インテグレーションインスタンスで `infrastructure_mode: basic` を設定すると、Datadog Agent が実行されていない VM を含め、検出されたホストと VM が Basic として報告されます。この設定は、インテグレーションを実行しているホスト上の `datadog.yaml` で構成されたモードとは別個のものです。Basic モードの Agent は仮想化インテグレーションを実行できないため、そのホストの Agent は Full モードを使用する必要があります。

監視対象の VM で Datadog Agent が Full または Basic モードで実行されている場合、インテグレーションのモードよりも Agent のモードが優先されます。その Agent が Basic モードを使用するように構成します。次の表に、監視対象 VM の有効なモードを示します。

| 監視対象 VM 上の Agent | VM の有効なモード |
|---|---|
| Agent なし、または None モードの Agent | インテグレーションのモード |
| Basic モードの Agent | Basic |
| Full モードの Agent | Full |

以下の例は、既存のインテグレーション設定で追加または更新するフィールドを示しています。インテグレーションのセットアップ手順にある認証設定およびその他の必要なオプションはそのままにします。設定を更新したら、インテグレーションを実行している [Agent を再起動][24]します。

### vSphere {#vsphere}

vSphere インテグレーションを実行しているホストでは、Agent バージョン 7.74.0 以降を使用します。[vSphere インテグレーションのセットアップ手順][29]に従い、関連するインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - host: <VCENTER_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Proxmox {#proxmox}

Proxmox インテグレーションを実行しているホストでは、Agent バージョン 7.82.0 以降を使用します。[Proxmox インテグレーションのセットアップ手順][30]に従い、関連するインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - proxmox_server: <PROXMOX_API_ENDPOINT>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Nutanix {#nutanix}

Nutanix インテグレーションを実行しているホストでは、Agent バージョン 7.83.0 以降を使用します。[Nutanix インテグレーションのセットアップ手順][31]に従い、関連するインスタンスで `infrastructure_mode` を `basic` に設定します。

```yaml
instances:
  - pc_ip: <PRISM_CENTRAL_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

## インフラストラクチャーモードの確認 {#verify-infrastructure-mode}

ホストに設定されているインフラストラクチャーモードを確認するには、次の手順を実行します。

1. [Fleet Automation][22] に移動し、[{{< ui >}}View Agents{{< /ui >}}] (エージェントの表示) タブを選択します。
1. {{< ui >}}Group by{{< /ui >}} (グループ化) ドロップダウンから {{< ui >}}Infrastructure Mode{{< /ui >}} (インフラストラクチャーモード) を選択します。
1. モードグループをクリックして展開し、含まれているホストを確認します。
1. 必要に応じて、検索バーを使用して特定のホスト名 (例: `hostname:worker1`) に絞り込みます。

{{< img src="agent/configuration/fa_group_by_infra_mode-1.png" alt="[Group by] ドロップダウンで [Infrastructure Mode] を選択し、311 台のホストを含む [Full] (フル) グループを展開した Fleet Automation の [View Agents] ページ。[Hostname] (ホスト名)、[Agent]、[OTEL]、[Integrations] (インテグレーション)、[Services] (サービス)、[Remote Configuration Status] (リモート構成ステータス) の各列が表示されています。" style="width:90%" >}}

## 参考資料{#further-reading}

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