---
description: Network Path のセットアップ
further_reading:
- link: https://www.datadoghq.com/blog/datadog-network-path-monitoring/
  tag: ブログ
  text: Network Path と SD-WAN 監視でエンドツーエンドのネットワーク可視性を実現
- link: /network_monitoring/cloud_network_monitoring/guide/detecting_application_availability/
  tag: ガイド
  text: Network Insights を使用したアプリケーション可用性の検出
- link: /network_monitoring/network_path/guide/traceroute_variants/
  tag: ガイド
  text: Network Path の traceroute のバリエーション
is_beta: true
title: セットアップ
---
## 概要 {#overview}

Network Path のセットアップでは、サービスとエンドポイント間のネットワークルートを監視および追跡するように環境を構成します。これにより、ネットワークインフラストラクチャ内のボトルネック、レイテンシーの問題、および潜在的な障害箇所を特定できます。Network Path では、ニーズに応じて、個々のネットワークパスを手動で構成したり、自動的に検出したり、両方の方法を同時に使用したりできます。

**注**: ネットワーク構成でアウトバウンドトラフィックが制限されている場合は、[Agent proxy configuration][2] のセットアップ手順に従います。

## セットアップ {#setup}

### テストタイプを選択 {#choose-a-test-type}

| テストタイプ | 監視対象 | 用途 | UI での作成 (プレビュー) |
|-----------|------------------|----------|----------------------------|
| **[スケジュール&nbsp;テスト](#scheduled-tests)** | 定義した宛先 | 重要な API やパートナーサービスなど、既知のエンドポイントのセット | はい |
| **[動的&nbsp;テスト](#dynamic-tests)** | [Cloud Network Monitoring][1] で観測されたトラフィックから検出された宛先 | すべての宛先を列挙せずに広範な可視性を確保 | フィルターのみ |
| **[NetFlow&nbsp;向け&nbsp;動的&nbsp;テスト](#dynamic-tests-for-netflow-experimental)** (実験的) | [NetFlow Monitoring][6] で観測された宛先 IP | NetFlow トラフィックのホップごとのルート可視性 | いいえ |

これらのテストタイプは Datadog Agent 上で実行され、すべてのタイプを Agent 設定ファイルで設定できます。

### セットアップ方法を選択 {#choose-a-setup-method}

| 方法 | テストの実行元 | テストの設定場所 |
|--------|----------------|---------------------------|
| **[UI](#create-tests-in-the-ui)** (プレビュー) | お使いの Datadog Agent | 対象とする各 Agent で初回設定を行った後、Network Path UI で設定 |
| **[Agent 設定ファイル](#configure-tests-in-the-agent-configuration)** | お使いの Datadog Agent | 各ホストの設定ファイル内 |
| **[Synthetic Monitoring][15]** | Datadog 管理ロケーション | Synthetic Monitoring で、Synthetic テストとして |

UI と Agent 設定ファイルは、同じ Agent 上で併用できます。Synthetic Monitoring については、[Network Path Testing in Synthetic Monitoring][15] を参照します。

### UI でのテスト作成 (プレビュー) {#create-tests-in-the-ui}

[Network Path][4] UI からスケジュールテストを作成・管理し、動的テストが監視する接続を制御するフィルターを設定します。動的テスト自体は、以下のステップ 3 に示すように、Agent 設定で有効にします。Datadog は、[Remote Configuration][16] を通じてこれらの設定を対象の Agent に配信するため、後から UI で変更しても Agent を再起動する必要はありません。

**Agent がテスト作成ワークフローで対象として表示されるのは、以下のすべての設定を完了した後のみです。**

#### 前提条件 {#prerequisites}

- Agent `v7.83.2+`がインストールされていること。
- [Remote Configuration][17] が組織および Agent の API キーに対して有効になっていること。
- Datadog ロールに **[Network Path Remote Configuration Write]** (`network_path_config_settings_write`) 権限があること。
- 動的テストの場合: [Cloud Network Monitoring][1] が有効になっていること。

#### Agent の設定 {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. 以下を追加して、`/etc/datadog-agent/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします。

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+` では、動的テストのみを作成する場合はこの手順をスキップします。Agent は、動的テスト用の traceroute モジュールを自動的に有効にします。

2. `/etc/datadog-agent/datadog.yaml` で Network Path Remote Configuration を有効にします: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 動的テストの場合は、`/etc/datadog-agent/datadog.yaml` で接続監視も有効にします。完全な `network_path` セクションは次のようになります: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent を再起動します。

{{% /tab %}}
{{% tab "macOS" %}}

1. 以下を追加して、`/opt/datadog-agent/etc/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします。

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+` では、動的テストのみを作成する場合はこの手順をスキップします。Agent は、動的テスト用の traceroute モジュールを自動的に有効にします。

2. `/opt/datadog-agent/etc/datadog.yaml` で Network Path Remote Configuration を有効にします: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 動的テストの場合は、`/opt/datadog-agent/etc/datadog.yaml` で接続監視も有効にします。`network_path` セクション全体は次のようになります: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent を再起動します。

{{% /tab %}}
{{% tab "Windows" %}}

1. 以下を追加して、`%ProgramData%\Datadog\system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

   Agent `v7.84+` では、動的テストのみを作成する場合はこの手順をスキップします。Agent は、動的テスト用の traceroute モジュールを自動的に有効にします。

2. `%ProgramData%\Datadog\datadog.yaml` で Network Path Remote Configuration を有効にします: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
   ```

3. 動的テストの場合は、`%ProgramData%\Datadog\datadog.yaml` で接続監視も有効にします。`network_path` セクション全体は次のようになります: 

   ```yaml
   network_path:
     remote_config:
       enabled: true
     connections_monitoring:
       enabled: true
   ```

4. Agent を再起動します。

{{% /tab %}}
{{< /tabs >}}

Agent の再起動後、[Network Path][4] に移動してテストを作成します。Agent がテスト作成の対象として表示されます。表示されない場合は、Agent のバージョン、Agent の API キーに対して Remote Configuration が有効になっていること、および `network_path.remote_config.enabled` が `true` であることを確認します。

### Agent 設定でのテストの構成 {#configure-tests-in-the-agent-configuration}

代わりに Agent 設定ファイルでテストを設定するには、1 つ以上のテストタイプ ([スケジュールテスト](#scheduled-tests)、[動的テスト](#dynamic-tests)、または [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental)) をセットアップします。1 つのタイプを単独で使用することも、それらを組み合わせることもできます。

### スケジュールテスト {#scheduled-tests}

`/etc/datadog-agent/conf.d/network_path.d/conf.yaml` にある Agent 設定ファイルで特定のネットワークパスを定義すると、そのパスを監視できます。

開始するには、[設定例][5] をコピーし、`.example` 拡張子を削除して必要な設定に変更するか、以下の環境固有の設定のいずれかを使用します。大規模環境でのパフォーマンス最適化については、[ワーカー数を増やす](#increase-the-number-of-workers) を参照します。

{{< tabs >}}
{{% tab "Linux" %}}

Agent `v7.59+` が必要です。

1. 以下を追加して、`/etc/datadog-agent/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/conf.d/network_path.d/conf.yaml` ファイルを作成または編集して、この Agent から新しい宛先を監視するために `network_path` を有効にします: 

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. これらの設定を変更した後、Agent を再起動するとネットワークパスが表示されます。

{{% /tab %}}
{{% tab "macOS" %}}

Agent `v7.75+` が必要です。

1. 以下を追加して、`/opt/datadog-agent/etc/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```
   traceroute:
     enabled: true
   ```

2. `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml` ファイルを作成または編集して、この Agent から新しい宛先を監視するために `network_path` を有効にします: 

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: UDP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"

    ```

3. これらの設定を変更した後、Agent を再起動するとネットワークパスが表示されます。

{{% /tab %}}
{{% tab "Windows" %}}

Agent `v7.72+` が必要です。

1. 以下を追加して、`%ProgramData%\Datadog\system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` ファイルを作成または編集して、この Agent からの新しい宛先を監視するために `network_path` を有効にします: 

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds, default 60 seconds
   instances:
     # configure the endpoints you want to monitor, one check instance per endpoint
     # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

     - hostname: api.datadoghq.eu # endpoint hostname or IP
       protocol: TCP
       port: 443
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
       min_collection_interval: 120 # set min_collection_interval at the instance level
       ## optional configs:
       # max_ttl: 30 # max traceroute TTL, default is 30
       # timeout: 1000 # timeout in milliseconds per hop, default is 1s
       # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack, syn_socket (Windows only)
       # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
       # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

     # more endpoints
     - hostname: 1.1.1.1 # endpoint hostname or IP
       protocol: TCP
       tags:
         - "tag_key:tag_value"
         - "tag_key2:tag_value2"
    ```

3. これらの構成変更後、ネットワークパスを表示するために Agent を再起動します。

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.59+` が必要です。

<div class="alert alert-info">Helm チャート v3.109.1 以降が必要です。詳細については、<a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">Datadog Helm Chart のドキュメント</a>と、<a href="https://docs.datadoghq.com/containers/kubernetes/integrations/?tab=helm#configuration">Kubernetes とインテグレーション</a>のドキュメントを参照します。</div>

Helm を使用して Linux Kubernetes ノードで Network Path を有効にするには、`values.yaml` ファイルに以下を追加します。

  ```yaml
  datadog:
    traceroute:
      enabled: true
    confd:
      network_path.yaml: |-
        init_config:
          min_collection_interval: 60 # in seconds, default 60 seconds
        instances:
          # configure the endpoints you want to monitor, one check instance per endpoint
          # warning: Do not set the port when using UDP. Setting the port when using UDP can cause traceroute calls to fail and falsely report an unreachable destination.

          - hostname: api.datadoghq.eu # endpoint hostname or IP
            protocol: TCP
            port: 443
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"
            min_collection_interval: 120 # set min_collection_interval at the instance level
            ## optional configs:
            # max_ttl: 30 # max traceroute TTL, default is 30
            # timeout: 1000 # timeout in milliseconds per hop, default is 1s
            # tcp_method: syn # TCP probing method, default is syn, options: syn, sack, prefer_sack
            # traceroute_queries: 3 # number of traceroutes to send per check run, default is 3
            # e2e_queries: 50 # number of end-to-end probes to send per check run, default is 50

          # more endpoints
          - hostname: 1.1.1.1 # endpoint hostname or IP
            protocol: UDP
            tags:
              - "tag_key:tag_value"
              - "tag_key2:tag_value2"

```

{{% /tab %}}
{{% tab "Autodiscovery (Kubernetes)" %}}
Datadog Autodiscovery allows you to enable Network Path on a per-service basis through Kubernetes annotations. 

<div class="alert alert-info">Helm chart v3.109.1+ is required. For more information, see the <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md">Datadog Helm Chart documentation</a>.</div>

1. Enable the traceroute module in the Datadog `values.yaml` file, which the Network Path integration depends on.

   ```yaml
   datadog:
     traceroute:
       enabled: true
   ```

2. After the module is enabled, Datadog automatically detects Network Path annotations added to your Kubernetes pod. For more information, see [Kubernetes and Integrations][2].

   ```yaml
   apiVersion: v1
   kind: Pod
   # (...)
   metadata:
     name: '<POD_NAME>'
     annotations:
       ad.datadoghq.com/<CONTAINER_NAME>.checks: |
         {
           "network_path": {
             "init_config": {
               "min_collection_interval": 300
             },
             "instances": [
               {
                 "protocol": "TCP",
                 "port": 443,
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "api.datadoghq.eu"
               },
               {
                 "protocol": "UDP",
                 "source_service": "<CONTAINER_NAME>",
                 "tags": [
                   "tag_key:tag_value",
                   "tag_key2:tag_value2"
                 ],
                 "hostname": "1.1.1.1"
               }
             ]
           }
         }
       # (...)
   spec:
     containers:
       - name: '<CONTAINER_NAME>'
   # (...)
   ```
    If you define pods indirectly (with deployments, ReplicaSets, or ReplicationControllers), add pod annotations under `spec.template.metadata`.

[1]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/README.md#enabling-system-probe-collection
[2]: https://docs.datadoghq.com/ja/containers/kubernetes/integrations/?tab=annotations#configuration

{{% /tab %}}
{{< /tabs >}}

#### Increase the number of workers 

Network Path monitoring for individual paths runs as an Agent Integration. The number of concurrent workers is controlled by the `check_runners` setting in the `datadog.yaml` file.

To increase the number of workers, add the following configuration to your `datadog.yaml` file:

```yaml
## @param check_runners - integer - optional - default: 4
## @env DD_CHECK_RUNNERS - integer - optional - default: 4
## The `check_runners` refers to the number of concurrent check runners available for check instance execution.
## The scheduler attempts to spread the instances over the collection interval and will _at most_ be
## running the number of check runners instances concurrently.
##
## The level of concurrency has effects on the Agent's: RSS memory, CPU load, resource contention overhead, etc.
#
check_runners: <NUMBER_OF_WORKERS>
```

### Dynamic tests 

**Prerequisites**: [CNM][1] must be enabled.

Configure dynamic tests to allow the Agent to automatically discover and monitor network paths based on actual network traffic, eliminating the need to manually configure individual endpoints. See [filter syntax](#filter-syntax) to include/exclude domain or IPs.

{{< tabs >}}
{{% tab "Linux" %}}

Agent `v7.73+` が必要です。

1. (Agent `v7.83` 以前) 以下を追加して、`/etc/datadog-agent/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/datadog.yaml` ファイルを作成または編集して、CNM 接続を監視するために `network_path` を有効にします: 

    ```yaml
    network_path:
      connections_monitoring:
        enabled: true
      # collector:
        # workers: <NUMBER OF WORKERS> # default 4
    ```

    For additional configuration options, see the [example config][3], or use the following:

    ```yaml
    network_path:
      connections_monitoring:
        ## @param enabled - boolean - optional - default: false
        ## Enable network path collection for CNM connections. Required for dynamic tests.
        #
        enabled: true
      collector:
        ## @param workers - integer - optional - default: 4
        ## Number of workers that can collect paths in parallel
        #
        # workers: <NUMBER OF WORKERS> # default 4

        # @param pathtest_interval - string - optional - default: "30m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
        # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
        # pathtest_interval: "30m"

        # @param pathtest_ttl - string - optional - default: "70m"
        # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
        # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
        # The TTL is reset each time the connection is seen again.
        # pathtest_ttl: "70m"

        ## @param filters - list - optional
        ## Include or exclude specific domains or IP ranges from dynamic monitoring.
        ## Filters are applied sequentially, with later filters taking precedence.
        ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
        #
        # filters:
        #   - match_domain: '*.example.com'
        #     type: exclude
        #   - match_ip: 10.0.0.0/8
        #     type: exclude
        #   - match_domain: 'api.datadoghq.com'
        #     type: include

    ```

3. これらの構成変更後、ネットワークパスを表示するために Agent を再起動します。

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example

{{% /tab %}}
{{% tab "macOS" %}}

Agent `v7.79+` が必要です。

1. (Agent `v7.83` 以前) 以下を追加して、`/opt/datadog-agent/etc/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/opt/datadog-agent/etc/datadog.yaml` ファイルに追加の構成情報を加えるか、[構成ファイルの例][3]を参照します: 

   <div class="alert alert-info"><a href="/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path">エンドユーザーデバイス</a>では、基本的な動的テストが既に有効になっています。基本的な動的テストを維持するには、この手順をスキップします。基本的な動的テストを置き換える完全な動的テストが必要な場合にのみ、この手順を実行します。</div> 注: 完全な動的テストには料金が発生する場合があります。

   ```yaml
   network_path:
     connections_monitoring:
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. これらの構成変更後、ネットワークパスを表示するために Agent を再起動します。

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_darwin.yaml.example

{{% /tab %}}
{{% tab "Windows" %}}

Agent `v7.73+` が必要です。

1. (Agent `v7.83` 以前) 以下を追加して、`%ProgramData%\Datadog\system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml` ファイルを作成または編集して、CNM 接続を監視するために `network_path` を有効にします: 

   <div class="alert alert-info"><a href="/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path">エンドユーザーデバイス</a>では、基本的な動的テストが既に有効になっています。基本的な動的テストを維持するには、この手順をスキップします。基本的な動的テストを置き換える完全な動的テストが必要な場合にのみ、この手順を実行します。</div>
   
    Note: Full dynamic tests may incur charges.

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
     # collector:
       # workers: <NUMBER OF WORKERS> # default 4
   ```

   その他の構成オプションについては、[構成例][3]を参照するか、以下を使用します: 

   ```yaml
   network_path:
     connections_monitoring:
       ## @param enabled - boolean - optional - default: false
       ## Enable network path collection for CNM connections. Required for dynamic tests.
       #
       enabled: true
     collector:
       ## @param workers - integer - optional - default: 4
       ## Number of workers that can collect paths in parallel
       #
       # workers: <NUMBER OF WORKERS> # default 4

       # @param pathtest_interval - string - optional - default: "30m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: "30m"
       # The `pathtest_interval` refers to the traceroute run interval for monitored connections.
       # pathtest_interval: "30m"

       # @param pathtest_ttl - string - optional - default: "70m"
       # @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: "70m"
       # The `pathtest_ttl` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
       # The TTL is reset each time the connection is seen again.
       # pathtest_ttl: "70m"

       ## @param filters - list - optional
       ## Include or exclude specific domains or IP ranges from dynamic monitoring.
       ## Filters are applied sequentially, with later filters taking precedence.
       ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
       #
       # filters:
       #   - match_domain: '*.example.com'
       #     type: exclude
       #   - match_ip: 10.0.0.0/8
       #     type: exclude
       #   - match_domain: 'api.datadoghq.com'
       #     type: include
   ```

3. これらの構成変更後、ネットワークパスを表示するために Agent を再起動します。

[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_windows.yaml.example

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.73+` と Helm チャート `v3.124.0+` が必要です。フィルターの構成には、さらに Agent `v7.83.2+` と Helm チャート `v3.249.0+` が必要です。

Helm を使用して Linux Kubernetes ノードで Network Path を有効にするには、`values.yaml` ファイルに以下を追加します。
詳細については、[Datadog Helm Chart のドキュメント][1]と、[Kubernetes とインテグレーション][2]のドキュメントを参照します。

```yaml
# Network Path filters require Agent v7.83.2+.
# agents:
#   image:
#     tag: "<AGENT_VERSION>"

datadog:
  ## Required with Agent versions earlier than v7.84, which don't enable the traceroute module automatically,
  ## and with Helm chart versions earlier than v3.263.0, which set this option to false by default.
  traceroute:
    enabled: true

  ## Enable Cloud Network Monitoring, which is required for dynamic tests.
  networkMonitoring:
    enabled: true

  networkPath:
    connectionsMonitoring:
      enabled: true

    ## @param collector - custom object - optional
    ## Configuration related to Network Path Collector.
    #
    # collector:
      ## @param workers - integer - optional - default: 4
      ## @env DD_NETWORK_PATH_COLLECTOR_WORKERS - integer - optional - default: 4
      ## The `workers` refers to the number of concurrent workers available for network path execution.
      #
      # workers: 4

      ## @param pathtestInterval - string - optional - default: 30m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_INTERVAL - string - optional - default: 30m
      ## The `pathtestInterval` refers to the traceroute run interval for monitored connections.
      #
      # pathtestInterval: 30m

      ## @param pathtestTTL - string - optional - default: 70m
      ## @env DD_NETWORK_PATH_COLLECTOR_PATHTEST_TTL - string - optional - default: 70m
      ## The `pathtestTTL` refers to the duration (time-to-live) a connection will be monitored when it's not seen anymore.
      ## The TTL is reset each time the connection is seen again.
      #
      # pathtestTTL: 70m

      ## @param filters - list - optional
      ## Include or exclude specific domains or IP ranges from dynamic monitoring.
      ## Filters are applied sequentially, with later filters taking precedence.
      ## See the "Filter syntax" section for details and examples: https://docs.datadoghq.com/network_monitoring/network_path/setup/#filter-syntax
      #
      # filters:
      #   - match_domain: '*.example.com'
      #     type: exclude
      #   - match_ip: 10.0.0.0/8
      #     type: exclude
      #   - match_domain: 'api.datadoghq.com'
      #     type: include
```
[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[2]: https://docs.datadoghq.com/ja/containers/kubernetes/integrations/?tab=helm#configuration


{{% /tab %}}
{{< /tabs >}}

#### 基本的な動的テスト {#basic-dynamic-tests}

##### 前提条件 {#prerequisites-basic-dynamic-tests}
 - [CNM][1] が有効になっています。
 - Agent `v7.84+` がインストールされています。

基本的な動的テストでは、個別の宛先を設定することなく、トラフィック量が最も多い接続の[Network Path][7]をホップごとに確認できます。基本的な動的テストは、追加費用なしで CNM に含まれています。

Agent `v7.86`以降、CNM が有効になっているホストでは、基本的な動的テストがデフォルトで有効になっています。Agent `v7.84` と `v7.85`、または `v3.263.0` より前の Helm チャートバージョンでは、[セットアップ](#setup-basic-dynamic-tests)の説明に従って基本的な動的テストを有効にします。

1 時間ごとに、各 Agent はトラフィック量が最も多いパスを最大 5 つ選択し、それぞれで 1 つの Network Path テストを実行します。

基本的な動的テストでは、トラフィック量が最も多いパスを代表的にカバーしますが、特定の接続がテストされる保証はありません。CNM が監視するパスをより広範囲にカバーするには、[動的テスト](#dynamic-tests)を使用します。

##### Setup {#setup-basic-dynamic-tests}

Agent `v7.86+` では、CNM が有効な場合、`v3.263.0` より前の Helm チャートバージョンを使用している場合を除き、基本的な動的テストがデフォルトで実行されます(**Helm** タブを参照)。Agent `v7.84` と `v7.85` では、次のように有効にします: 

{{< tabs >}}
{{% tab "Linux" %}}

1. 以下を `/etc/datadog-agent/datadog.yaml` に追加します: 

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent を再起動します。

{{% /tab %}}
{{% tab "macOS" %}}

1. 以下を `/opt/datadog-agent/etc/datadog.yaml` に追加します: 

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent を再起動します。

{{% /tab %}}
{{% tab "Windows" %}}

1. 以下を `%ProgramData%\Datadog\datadog.yaml` に追加します: 

   ```yaml
   network_path:
     connections_monitoring:
       basic_tests_enabled: true
   ```

1. Agent を再起動します。

{{% /tab %}}
{{% tab "Helm" %}}

Agent `v7.84+` と Helm チャート `v3.124.0+` が必要です。Agent `v7.86+` と Helm チャート `v3.263.0+` では、CNM を有効にするだけで済みます。

以下を `values.yaml` ファイルに追加してから、Helm リリースをアップグレードします: 

```yaml
datadog:
  ## Enable Cloud Network Monitoring, which is required for basic dynamic tests.
  networkMonitoring:
    enabled: true

  ## Required with Helm chart versions earlier than v3.263.0, which set this option to false
  ## by default and prevent the Agent from enabling the traceroute module automatically.
  traceroute:
    enabled: true

  ## Required with Agent v7.84 and v7.85 only. Agent v7.86+ enables basic dynamic tests by default.
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

##### 基本的な動的テストの無効化 {#disable-basic-dynamic-tests}

`datadog.yaml` で `basic_tests_enabled` を `false` に設定してから、Agent を再起動します: 

```yaml
network_path:
  connections_monitoring:
    basic_tests_enabled: false
```

Helm またはその他のコンテナ化された Agent では、環境変数 `DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED` を `"false"` に設定します。例えば、Helm を使用する場合は、以下を `values.yaml` ファイルに追加してから、Helm リリースをアップグレードします: 

```yaml
datadog:
  env:
    - name: DD_NETWORK_PATH_CONNECTIONS_MONITORING_BASIC_TESTS_ENABLED
      value: "false"
```

##### 結果の表示 {#view-results}

Agent を再起動してから約 5 分後に、[Network Path][4]を開き、`test_run_type:dynamic` でフィルタリングします。このフィルターには、標準の動的テストや Dynamic Tests for NetFlow を含む、すべての動的テストのパスが表示されます。

基本的な動的テストは、[フィルター][8]で許可されている宛先のみを選択します。

##### Troubleshooting {#troubleshooting-basic-dynamic-tests}

[Network Path][4]に`test_run_type:dynamic`を含むパスが表示されない場合は、以下を確認してください。

 - [前提条件](#prerequisites-basic-dynamic-tests)が満たされ、Agent の再起動から少なくとも 5 分が経過していること。
 - `basic_tests_enabled`が`true`に設定されていること。Agent `v7.86+` では、デフォルトで `true` に設定されています。Agent `v7.84` と `v7.85` では、明示的に設定します。
 - CNM では、[CNM Analytics][9]ページにホストからの接続が表示されること。
 - `traceroute.enabled`が`system-probe.yaml`で`false`に設定されていません。Agent `v7.86+` では、`traceroute.enabled` が `false` に設定されている場合、基本的な動的テストは実行されず、Agent は `Network Path basic dynamic tests are disabled because system-probe traceroute is explicitly disabled` をログに記録します。`v3.263.0` より前の Helm チャートバージョンでは、`datadog.traceroute.enabled` を `true` に設定します。
 - ホストには、ドメイン名を持つ宛先への発信接続があります。デフォルトでは、動的テストはドメイン名のない宛先をスキップします。これらの宛先を含めるには、`network_path.collector.monitor_ip_without_domain`を`true`に設定します。
 - [フィルター][8]で、表示したい宛先が除外されていないこと。

### Dynamic Tests for NetFlow (実験的) {#dynamic-tests-for-netflow-experimental}

<div class="alert alert-info">Dynamic Tests for NetFlow は実験的な機能であり、Agent が必要です <code>v7.81+</code>。この機能を有効にするには、Datadog Support またはアカウントチームにお問い合わせください。</div>

Dynamic Tests for NetFlow を構成し、Agent ホストから NetFlow レコードで観測された宛先 IP への Network Path テストを実行します。Dynamic Tests for NetFlow には、[Cloud Network Monitoring][1] や `network_path.connections_monitoring.enabled` は必要ありません。

Dynamic Tests for NetFlow は、NetFlow トラフィックを収集する Datadog Agent から実行されます。これらは、NetFlow エクスポーター、ルーター、または元のフローソースからは実行されません。その Agent からの traceroute が調査対象の経路を反映するように、観測されたフローの送信元に十分近い場所に Agent をデプロイします。

**前提条件**

- [NetFlow Monitoring][6] が構成され、フローを受信している必要があります。
- Agent `v7.81+` が必要です。

{{< tabs >}}
{{% tab "Linux" %}}

1. 以下を追加して、`/etc/datadog-agent/system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

2. `/etc/datadog-agent/datadog.yaml` で Dynamic Tests for NetFlow を有効にします: 

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   Dynamic Tests for NetFlow は観測された宛先 IP アドレスを対象とし、Network Path コレクターはデフォルトで IP のみのターゲットをスキップするため、`monitor_ip_without_domain: true` が必要です。

3. これらの構成を変更した後、Agent を再起動します。

{{% /tab %}}
{{% tab "Windows" %}}

1. 以下を追加して、`%ProgramData%\Datadog\system-probe.yaml` で `system-probe` traceroute モジュールを有効にします: 

   ```yaml
   traceroute:
     enabled: true
   ```

2. `%ProgramData%\Datadog\datadog.yaml` で Dynamic Tests for NetFlow を有効にします: 

   ```yaml
   network_path:
     netflow_monitoring:
       enabled: true
     collector:
       monitor_ip_without_domain: true
   ```

   Dynamic Tests for NetFlow は観測された宛先 IP アドレスを対象とし、Network Path コレクターはデフォルトで IP のみのターゲットをスキップするため、`monitor_ip_without_domain: true` が必要です。

3. これらの構成を変更した後、Agent を再起動します。

{{% /tab %}}
{{< /tabs >}}

Agent がパスを報告したら、[Network Path][4] UI を開き、`origin:netflow` でフィルタリングして、NetFlow トラフィックから生成されたパスを表示します。

### フィルター構文 {#filter-syntax}

ドメインやIPを含めるか除外するようにフィルターを構成することで、次のことが可能になります。

- 内部ネットワークの監視オーバーヘッドを削減する
- 外部トラフィックパターンに焦点を当てる
- 監視が不要な既知のインフラストラクチャ範囲を除外する

同じ `network_path.collector.filters` リストが、動的テストと Dynamic Tests for NetFlow の両方に適用されます。Dynamic Tests for NetFlow は観測された宛先 IP アドレスを対象とするため、`match_ip` フィルターを使用します。

Helm 構成の場合は、`values.yaml` 内の `datadog.networkPath.collector.filters` に同じフィルターリストを追加します。

動的テストに特定のドメインや IP 範囲を含めるか、動的テストから除外するには、`/etc/datadog-agent/datadog.yaml` ファイルに以下を追加します: 

```yaml
network_path:
  collector:
    filters:
      # exclude single domain
      - match_domain: 'api.slack.com'
        type: exclude

      # exclude domain using `*` wildcard
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: '*.zoom.us'
        match_domain_strategy: wildcard      # use simple wildcard matching (wildcard matching is the default)
        type: exclude

      # exclude single IP or using CIDR notation
      - match_ip: 10.10.10.10
        type: exclude
      - match_ip: 10.20.0.0/24
        type: exclude

      # exclude using regex
      - match_domain: '.*\.zoom\.us'
        match_domain_strategy: regex         # use regex matching strategy
        type: exclude

      # include
      - match_domain: 'api.datadoghq.com'
        type: include
```

**注**: 
フィルターは順番に適用され、後のフィルターが前のフィルターよりも優先されます。

例えば、`*.datadoghq.com`に一致するすべてのドメインは無視されますが、`api.datadoghq.com`は例外です。

```yaml
network_path:
  collector:
    filters:
      - match_domain: '*.datadoghq.com'
        type: exclude
      - match_domain: 'api.datadoghq.com'
        type: include
```

### 送信元のパブリックIPアドレスの解決 {#source-public-ip-resolution}

<div class="alert alert-info">送信元パブリック IP の解決は、Agent v7.75+ で利用できます。</div>

Network Path は送信元ホストのパブリック IP アドレスを解決し、インターネット向けトラフィックの経路を正確に可視化します。Agent は HTTPS 経由で外部の IP 確認サービスに接続し、ホストのパブリック IP を特定します。

この機能は Network Path の動作に **必須ではありません**。これらのサービスに到達できない場合でも、Network Path は通常どおり動作しますが、送信元のパブリック IP は解決されず、パスの可視化に送信元 IP のメタデータは表示されません。

ネットワークがアウトバウンドトラフィックを制限しており、送信元のパブリック IP を解決したい場合は、以下の URL をファイアウォールの許可リストに追加します (Agent `v7.86+`): 

| URL | プロバイダー |
|-----|----------|
| `https://checkip.amazonaws.com` | Amazon |
| `https://whatismyip.akamai.com` | Akamai |
| `https://icanhazip.com` | Cloudflare |

Agent は各サービスを順番に試行し、最初に成功した応答を使用します。すべてのリクエストは HTTPS (ポート 443) 経由で行われます。

Agent バージョン `v7.75` から `v7.85` までは、異なるリストを以下の順序で使用します: `https://icanhazip.com`、`https://ipinfo.io/ip`、`https://checkip.amazonaws.com`、`https://api.ipify.org`、`https://whatismyip.akamai.com`。

Agent `v7.82+`では、送信元のパブリックIP解決をオフにすることができます。テストは引き続き実行され、パスも収集されますが、送信元のパブリックIP、および送信元の場所とネットワークプロバイダーの詳細は含まれません。

- [動的テスト](#dynamic-tests) (標準および基本) と [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental) については、`datadog.yaml` に以下を設定するか、環境変数 `DD_NETWORK_PATH_COLLECTOR_DISABLE_SOURCE_PUBLIC_IP_COLLECTION` を `"true"` に設定します: 

  ```yaml
  network_path:
    collector:
      disable_source_public_ip_collection: true
  ```

- [スケジュールテスト](#scheduled-tests)では、すべてのインスタンスに適用する場合は `conf.d/network_path.d/conf.yaml` の `init_config` セクションで `disable_source_public_ip_collection: true` を設定し、個別のインスタンスに適用する場合はそのインスタンスで設定します。

## トラブルシューティング{#troubleshooting}

Network Path に関する問題のトラブルシューティングには、以下のガイドラインを使用します。追加のサポートが必要な場合は、[Datadog Support][3] にお問い合わせください。

### UI に Network Path のデータが表示されない{#no-network-path-data-in-the-ui}

[Network Path][4] UI にデータが表示されない場合、機能が完全に有効になっていない可能性があります。Network Pathには以下が必要です。

1. tracerouteモジュールが有効になっている必要があります。Agent `v7.84+` では、`traceroute.enabled` が `false` に設定されていない限り、Agent は動的テストと基本動的テストのために traceroute モジュールを自動的に有効にします。それ以外の場合は、`system-probe.yaml` ファイルに以下を追加します (Helm の場合は `datadog.traceroute.enabled: true` を設定します): 

   ```yaml
   traceroute:
     enabled: true
   ```

2. 次のような Network Path 機能が少なくとも 1 つ有効である必要があります: 

   - [スケジュールテスト](#scheduled-tests)は、`conf.d/network_path.d`ファイルで構成します。
   - [動的テスト](#dynamic-tests)は、`network_path.connections_monitoring.enabled` と [Cloud Network Monitoring][1] の両方を有効にすることで構成します。
   - [Dynamic Tests for NetFlow](#dynamic-tests-for-netflow-experimental)は、`network_path.netflow_monitoring.enabled` と [NetFlow Monitoring][6] を有効にすることで構成します。

### UI に Dynamic Tests for NetFlow のデータが表示されない{#no-dynamic-tests-for-netflow-data-in-the-ui}

[Network Path][4] UI に `origin:netflow` を含むパスが表示されない場合は、以下を確認してください: 

1. Agent のバージョンが `7.81+` であること。
2. [NetFlow Monitoring][6] が有効で、フローを受信していること。
3. `system-probe.yaml` で traceroute モジュールが有効になっていること。
4. `network_path.netflow_monitoring.enabled`および `network_path.collector.monitor_ip_without_domain` が `datadog.yaml` で `true` に設定されていること。
5. `network_path.collector.filters` の構成で、監視対象の宛先 IP が除外されていないこと。

Dynamic Tests for NetFlow は、宛先フィルターが評価される前に、送信元 IP が Agent ホストに割り当てられている NetFlow レコードを自動的にスキップします。これは自己スケジューリングループを防ぐためのものであり、想定どおりの動作です。NAT またはエイリアスにより、Agent からのトラフィックが別の送信元 IP から発生したように見える場合は、`network_path.collector.source_excludes` を使用してそれらの送信元 IP を除外します。

次に、Network Path UI で `origin:netflow` を条件に絞り込みます。

### エラー: ステータスコード: 404 {#error-status-code-404}

次のようなエラーが発生した場合: 

   ```text
   Error: failed to trace path: traceroute request failed: Probe Path <path>, url: <url>, status code: 404
   ```

   -  これは、traceroute モジュールが有効になっていないことを示しています。ご使用の `system-probe.yaml` ファイルで traceroute モジュールが有効になっていることを確認します。



##  詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/network_monitoring/cloud_network_monitoring/setup/
[2]: /ja/agent/configuration/proxy/?tab=linux
[3]: /ja/help
[4]: https://app.datadoghq.com/network/path
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/network_path.d/conf.yaml.example
[6]: /ja/network_monitoring/netflow/
[7]: /ja/network_monitoring/network_path/
[8]: /ja/network_monitoring/network_path/setup/#filter-syntax
[9]: https://app.datadoghq.com/network
[15]: /ja/synthetics/network_path_tests/
[16]: /ja/remote_configuration/
[17]: /ja/remote_configuration/#enable-remote-configuration