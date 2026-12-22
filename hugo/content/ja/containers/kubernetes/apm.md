---
aliases:
- /ja/agent/kubernetes/apm
description: Kubernetes 環境で稼働するコンテナ化アプリケーションの APM トレース収集を有効化
further_reading:
- link: /agent/kubernetes/log/
  tag: ドキュメント
  text: アプリケーションログの収集
- link: /agent/kubernetes/prometheus/
  tag: ドキュメント
  text: Prometheus メトリクスの収集
- link: /agent/kubernetes/integrations/
  tag: ドキュメント
  text: アプリケーションのメトリクスとログの自動収集
- link: /agent/guide/autodiscovery-management/
  tag: ドキュメント
  text: 一部のコンテナに限定したデータ収集
- link: /agent/kubernetes/tag/
  tag: ドキュメント
  text: コンテナから出力されるすべてのデータへのタグの割り当て
title: Kubernetes APM - トレース収集
---
{{< learning-center-callout header="ラーニングセンターの「Kubernetes モニタリング入門」をお試しください" btn_title="今すぐ登録" btn_url="https://learn.datadoghq.com/courses/intro-to-monitoring-kubernetes">}}
  実際のクラウドコンピューティングリソースと Datadog のトライアルアカウントを使用して、無料で学習できます。これらのハンズオンラボを開始して、Kubernetes 固有のメトリクス、ログ、APM トレースについて学びます。
{{< /learning-center-callout >}}

このページでは、Kubernetes アプリケーションの [Application Performance Monitoring (APM)][10] をセットアップおよび構成する方法について説明します。

{{< img src="tracing/visualization/troubleshooting_pipeline_kubernetes.png" alt="APM トラブルシューティングパイプライン: トレーサーは、アプリケーションポッドから Agent ポッドにトレースとメトリクスのデータを送信します。Agent ポッドは、そのデータを Datadog バックエンドに送信し、Datadog UI に表示します。">}}

トレースは、Unix ドメインソケット (UDS)、TCP (`IP:Port`)、または Kubernetes サービス経由で送信できます。Datadog は UDS を推奨し、デフォルトでも UDS を使用しますが、必要に応じて 3 つすべてを同時に使用できます。Windows ノードでは、UDS はサポートされていません。ポートベースの通信を有効にし、TCP (`IP:Port`) または Kubernetes サービスを使用します。

**注**: 手動構成なしの自動インスツルメンテーションについては、[Kubernetes のシングルステップインスツルメンテーション][13]を参照してください。

## セットアップ {#setup}
1. まだインストールしていない場合は、Kubernetes 環境に [Datadog Agent をインストール][1]します。
2. [Datadog Agent を構成](#configure-the-datadog-agent-to-collect-traces)してトレースを収集します。
3. [アプリケーションポッド を構成](#configure-your-application-pods-to-submit-traces-to-datadog-agent)して、Datadog Agent にトレースを送信します。

### トレースを収集するための Datadog Agent の構成 {#configure-the-datadog-agent-to-collect-traces}

このセクションの手順では、UDS 経由でトレースを受信するように Datadog Agent を構成します。TCP を使用するには、[追加構成](#additional-configuration)セクションを参照してください。Kubernetes サービスを使用するには、[Kubernetes サービスでの APM のセットアップ][9]を参照してください。

{{< tabs >}}
{{% tab "Datadog Operator" %}}
`datadog-agent.yaml` を編集して、`features.apm.enabled` を `true` に設定します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    apm:
      enabled: true
      unixDomainSocketConfig:
        path: /var/run/datadog/apm.socket # default
```

APM が有効な場合、デフォルト設定ではホスト上にディレクトリが作成され、それが Agent 内にマウントされます。その後、Agent がソケットファイル `/var/run/datadog/apm/apm.socket` を作成し、そのソケットで接続を待ち受けます。アプリケーションポッドも同様にこのボリュームをマウントし、同じソケットに書き込むことができます。`features.apm.unixDomainSocketConfig.path` の設定値を使用して、パスとソケットを変更できます。

{{% k8s-operator-redeploy %}}

**注**: minikube では、`Unable to detect the kubelet URL automatically` エラーが発生する場合があります。その場合は、`global.kubelet.tlsVerify` を `false` に設定します。

{{% /tab %}}
{{% tab "Helm" %}}

[Helm を使用して Datadog Agent をインストール][1]した場合、APM は UDS 経由で**デフォルトで有効**になっています。

確認するには、`datadog-values.yaml` で `datadog.apm.socketEnabled` が `true` に設定されていることを確認します。

```yaml
datadog:
  apm:
    socketEnabled: true    
```

デフォルト設定では、ホスト上にディレクトリが作成され、それが Agent 内にマウントされます。その後、Agent がソケットファイル `/var/run/datadog/apm.socket` を作成し、そのソケットで接続を待ち受けます。アプリケーションポッドも同様にこのボリュームをマウントし、同じソケットに書き込むことができます。`datadog.apm.hostSocketPath` と `datadog.apm.socketPath` の設定値を使用して、パスとソケットを変更できます。

```yaml
datadog:
  apm:
    # the following values are default:
    socketEnabled: true
    hostSocketPath: /var/run/datadog/
    socketPath: /var/run/datadog/apm.socket
```

APM を無効にするには、`datadog.apm.socketEnabled` を `false` に設定します。

{{% k8s-helm-redeploy %}}

**注**: minikube では、`Unable to detect the kubelet URL automatically` エラーが発生する場合があります。その場合は、`datadog.kubelet.tlsVerify` を `false` に設定します。

[1]: /ja/containers/kubernetes/installation?tab=helm#installation
{{% /tab %}}
{{< /tabs >}}

### Datadog Agent にトレースを送信するためのアプリケーションポッドの構成 {#configure-your-application-pods-to-submit-traces-to-datadog-agent}

{{< tabs >}}

{{% tab "Datadog Admission Controller" %}}
Datadog Admission Controller は、アプリケーションポッドの設定を簡素化する Datadog Cluster Agent のコンポーネントです。詳細については、[Datadog Admission Controller のドキュメント][1]を参照してください。

Datadog Admission Controller を使用して、新しいアプリケーションポッドに環境変数を挿入し、必要なボリュームをマウントすることで、ポッドと Agent 間のトレース通信を自動的に設定します。アプリケーションが Datadog Agent にトレースを送信するように自動設定する方法については、[Admission Controller を使用したライブラリの挿入][2]のドキュメントを参照します。

[1]: /ja/agent/cluster_agent/admission_controller/
[2]: /ja/tracing/trace_collection/library_injection_local/
{{% /tab %}}

{{% tab "Unix ドメインソケット (UDS)" %}}
UDS を使用して Agent にトレースを送信する場合は、ソケットがあるホストディレクトリ (Agent が作成したディレクトリ) をアプリケーションコンテナにマウントし、`DD_TRACE_AGENT_URL` を使用してソケットへのパスを指定します: 

```yaml
apiVersion: apps/v1
kind: Deployment
#(...)
    spec:
      containers:
      - name: "<CONTAINER_NAME>"
        image: "<CONTAINER_IMAGE>/<TAG>"
        env:
        - name: DD_TRACE_AGENT_URL
          value: 'unix:///var/run/datadog/apm.socket'
        volumeMounts:
        - name: apmsocketpath
          mountPath: /var/run/datadog
        #(...)
      volumes:
        - hostPath:
            path: /var/run/datadog/
          name: apmsocketpath
```

### トレースを送信するためのアプリケーション SDK の構成: {#configure-your-application-sdks-to-emit-traces}
トレースを収集するように Datadog Agent を構成し、アプリケーションポッドにトレースの*送信先*を設定した後、アプリケーションに Datadog SDK をインストールしてトレースを送信します。これが完了すると、SDK は適切な `DD_TRACE_AGENT_URL` エンドポイントにトレースを送信します。

{{% /tab %}}


{{% tab TCP %}}
TCP (`<IP_ADDRESS>:8126`) を使用して Agent にトレースを送信する場合は、[Datadog Admission Controller][1] を使用して自動的に、または downward API を使用してホスト IP を取得し、手動でこの IP アドレスをアプリケーションポッドに渡します。アプリケーションコンテナには、`status.hostIP` を指す `DD_AGENT_HOST` 環境変数が必要です: 

```yaml
apiVersion: apps/v1
kind: Deployment
#(...)
    spec:
      containers:
      - name: "<CONTAINER_NAME>"
        image: "<CONTAINER_IMAGE>/<TAG>"
        env:
          - name: DD_AGENT_HOST
            valueFrom:
              fieldRef:
                fieldPath: status.hostIP
```
**注:** この設定には、TCP 経由でトレースを受け入れるように構成された Agent が必要です。

### トレースを送信するためのアプリケーション SDK の構成: {#configure-your-application-sdks-to-emit-traces-1}
トレースを収集するように Datadog Agent を構成し、アプリケーションポッドにトレースの*送信先*を設定した後、アプリケーションに Datadog SDK をインストールしてトレースを送信します。これが完了すると、SDK は適切な `DD_AGENT_HOST` エンドポイントにトレースを自動的に送信します。

[1]: /ja/agent/cluster_agent/admission_controller/
{{% /tab %}}

{{< /tabs >}}

その他の例については、[言語別の APM インスツルメンテーションドキュメント][2]を参照してください。

## 追加構成 {#additional-configuration}

### TCP 経由でトレースを受け入れるための Datadog Agent の構成 {#configure-the-datadog-agent-to-accept-traces-over-tcp}
{{< tabs >}}
{{% tab "Datadog Operator" %}}

`datadog-agent.yaml` を次のように更新します: 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    apm:
      enabled: true
      hostPortConfig:
        enabled: true
        hostPort: 8126 # default
```

{{% k8s-operator-redeploy %}}

**警告**: `hostPort` パラメーターはホスト上のポートを開きます。ファイアウォールがアプリケーションまたは信頼できるソースからのアクセスのみを許可するようにしてください。ネットワークプラグインが `hostPorts` をサポートしていない場合は、Agent ポッドの仕様に `hostNetwork: true` を追加します。これにより、ホストのネットワーク名前空間が Datadog Agent と共有されます。これは、コンテナ上で開かれたすべてのポートがホスト上でも開かれることを意味します。ホストとコンテナの両方で同じポートが使用されている場合、同じネットワーク名前空間を共有しているため競合が発生し、ポッドが起動しません。一部の Kubernetes 環境では、これが許可されていません。
{{% /tab %}}
{{% tab "Helm" %}}

`datadog-values.yaml` ファイルを次の APM 設定で更新します: 

```yaml
datadog:
  apm:
    portEnabled: true
    port: 8126 # default
```

{{% k8s-helm-redeploy %}}

**警告**: `datadog.apm.portEnabled` パラメーターはホスト上のポートを開きます。ファイアウォールがアプリケーションまたは信頼できるソースからのアクセスのみを許可するようにしてください。ネットワークプラグインが `hostPorts` をサポートしていない場合は、Agent ポッドの仕様に `hostNetwork: true` を追加します。これにより、ホストのネットワーク名前空間が Datadog Agent と共有されます。これは、コンテナ上で開かれたすべてのポートがホスト上でも開かれることを意味します。ホストとコンテナの両方で同じポートが使用されている場合、同じネットワーク名前空間を共有しているため競合が発生し、ポッドが起動しません。一部の Kubernetes 環境では、これが許可されていません。
{{% /tab %}}
{{< /tabs >}}

## APM(アプリケーションパフォーマンスモニタリング) 環境変数 {#apm-environment-variables}

{{< tabs >}}
{{% tab "Datadog Operator" %}}
`override.nodeAgent.containers.trace-agent.env` の下に追加の APM 環境変数を設定します: 

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      containers:
        trace-agent:
          env:
            - name: <ENV_VAR_NAME>
              value: <ENV_VAR_VALUE>
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}
`agents.containers.traceAgent.env` の下に追加の APM 環境変数を設定します: 
{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
agents:
  containers:
    traceAgent:
      env:
        - name: <ENV_VAR_NAME>
          value: <ENV_VAR_VALUE>
{{< /code-block >}}

{{% /tab %}}
{{% tab "DaemonSet" %}}
DaemonSet または Deployment (Datadog Cluster Agent 用) に環境変数を追加します。

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: datadog
spec:
  template:
    spec:
      containers:
        - name: agent
          ...
          env:
            - name: <ENV_VAR_NAME>
              value: <ENV_VAR_VALUE>
```

{{% /tab %}}
{{< /tabs >}}

APM の設定に使用できる環境変数の一覧: 

| 環境変数 | 説明 |
| -------------------- | ----------- |
| `DD_APM_ENABLED`           | `true` に設定すると、Datadog Agent はトレースメトリクスを受け入れます。<br/>**デフォルト**: `true` (Agent 7.18 以降) |
| `DD_APM_ENV`           | 収集されたトレースに `env:` タグを設定します。 |
| `DD_APM_RECEIVER_SOCKET` | UDS(UNIX ドメインソケット) 経由のトレーシング用。設定されている場合、有効なソケットファイルを指定する必要があります。|
| `DD_APM_RECEIVER_PORT`     | TCP(伝送制御プロトコル) 経由でトレースを行う場合、Datadog Agent のトレースレシーバーがリッスンするポートです。<br/>**デフォルト**: `8126` |
| `DD_APM_NON_LOCAL_TRAFFIC` | 他のコンテナからトレースを行う際に、ローカル以外からのトラフィックを許可します。<br/>**デフォルト**: `true` (Agent 7.18 以降) |
| `DD_APM_DD_URL`            | トレースの送信先となる Datadog API(アプリケーションプログラミングインターフェース) エンドポイント: `https://trace.agent.{{< region-param key="dd_site" >}}`. <br/>**Default**:  `https://trace.agent.datadoghq.com` |
| `DD_APM_TARGET_TPS`     | The target traces per second to sample. <br/>**Default**: `10` |
| `DD_APM_ERROR_TPS`     | The target error trace chunks to receive per second. <br/>**Default**: `10` |
| `DD_APM_MAX_EPS`     | Maximum number of APM events per second to sample. <br/>**Default**: `200` |
| `DD_APM_MAX_MEMORY`     | What the Datadog Agent aims to use in terms of memory. If surpassed, the API rate limits incoming requests. <br/>**Default**: `500000000` |
| `DD_APM_MAX_CPU_PERCENT`     | The CPU percentage that the Datadog Agent aims to use. If surpassed, the API rate limits incoming requests. <br/>**Default**: `50` |
| `DD_APM_FILTER_TAGS_REQUIRE`     | Collects only traces that have root spans with an exact match for the specified span tags and values. <br/>See [Ignoring unwanted resources in APM][11]. |
| `DD_APM_FILTER_TAGS_REJECT`     | Rejects traces that have root spans with an exact match for the specified span tags and values. <br/>See [Ignoring unwanted resources in APM][11]. |
| `DD_APM_REPLACE_TAGS` | [Scrub sensitive data from your span's tags][4]. |
| `DD_APM_IGNORE_RESOURCES`  | Configure resources for the Agent to ignore. Format should be comma separated, regular expressions. <br/>For example: `GET /ignore-me,(GET\|POST) /and-also-me` |
| `DD_APM_LOG_FILE`  | Path to file where APM logs are written. |
| `DD_APM_CONNECTION_LIMIT`  | Maximum connection limit for a 30 second time window. <br/>**Default**: 2000 |
| `DD_APM_ADDITONAL_ENDPOINTS`     | Send data to multiple endpoints and/or with multiple API keys. <br/>See [Dual Shipping][12]. |
| `DD_APM_DEBUG_PORT`     | Port for the debug endpoints for the Trace Agent. Set to `0` to disable the server. <br/>**Default**: `5012`. |
| `DD_BIND_HOST`             | Set the StatsD and receiver hostname. |
| `DD_DOGSTATSD_PORT`        | For tracing over TCP, set the DogStatsD port. |
| `DD_ENV`                   | Sets the global `env` for all data emitted by the Agent. If `env` is not present in your trace data, this variable is used. |
| `DD_HOSTNAME`         | Manually set the hostname to use for metrics if autodetection fails, or when running the Datadog Cluster Agent. |
| `DD_LOG_LEVEL`             | Set the logging level. <br/>**Values**: `trace`, `debug`, `info`, `warn`, `error`, `critical`, `off` |
| `DD_PROXY_HTTPS`     | 使用するプロキシの URL を設定します。|


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/containers/kubernetes/installation
[2]: /ja/tracing/setup/
[3]: /ja/getting_started/tagging/unified_service_tagging
[4]: /ja/tracing/configure_data_security/?tab=kubernetes#replace-tags
[5]: /ja/tracing/guide/setting_primary_tags_to_scope/#environment
[6]: https://github.com/DataDog/docker-dd-agent#tracing-from-the-host
[7]: https://docs.datadoghq.com/ja/agent/docker/?tab=standard#environment-variables
[8]: https://kubernetes.io/docs/concepts/configuration/manage-compute-resources-container/
[9]: /ja/tracing/guide/setting_up_apm_with_kubernetes_service/
[10]: /ja/tracing
[11]: /ja/tracing/guide/ignoring_apm_resources/?tab=kubernetes
[12]: /ja/agent/configuration/dual-shipping/
[13]: /ja/tracing/trace_collection/single-step-apm/kubernetes/