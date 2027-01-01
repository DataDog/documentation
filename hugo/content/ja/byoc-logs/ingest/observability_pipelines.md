---
aliases:
- /ja/cloudprem/ingest_logs/observability_pipelines/
- /ja/cloudprem/ingest/observability_pipelines/
description: オプションの二重送信を使用してログを BYOC for Logs に送信するための Observability Pipelines の構成
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: ドキュメント
  text: Datadog Agent インテグレーション
- link: /byoc-logs/ingest_logs/rest_api/
  tag: ドキュメント
  text: REST API インテグレーション
- link: /observability_pipelines/
  tag: ドキュメント
  text: Observability Pipelines の概要
- link: /observability_pipelines/destinations/datadog_byoc_logs/
  tag: ドキュメント
  text: Observability Pipelines 用 Datadog BYOC for Logs 宛先
title: Observability Pipelines を使用した BYOC for Logs へのログ送信
---
## 概要 {#overview}

Observability Pipelines は、Datadog Agent と BYOC (Bring Your Own Cloud) for Logs の間に柔軟な中間層を提供し、ログが BYOC デプロイメントに到達する前に処理、変換、ルーティングできるようにします。Observability Pipelines を構成して、Datadog Agent からログを受信し、BYOC に転送します。

オンプレミスのデータセンターとクラウドにログが分散しているハイブリッド環境では、オンプレミスのデータセンターに Observability Pipelines Worker をデプロイし、BYOC をホストする AWS データセンターにログをルーティングするよう構成します。その後、BYOC は標準の取り込みパスを通じて転送されたログを収集します。**注**: このパターンには既存のクラウド環境が必要であり、完全にオンプレミスで稼働する環境には対応していません。

このセットアップを構成するには:

1. [**パイプラインの作成と構成**](#create-and-configure-an-observability-pipeline) - Observability Pipelines UI でパイプライン構成 (ソース、プロセッサ、宛先) を定義します。これにより、Worker で使用されるパイプライン定義が作成されます。
2. [**Observability Pipelines Worker のデプロイ**](#deploy-your-observability-pipelines) - Operator またはスタンドアロンの Helm リリースを使用し、パイプライン構成を適用して Worker をインストールします。Agent が接続する前に、Worker が稼働し、ログをリッスンしている必要があります。
3. [**Datadog Agent の構成**](#configure-the-datadog-agent) - デプロイした Worker にログを送信するよう Agent を構成します。Agent が接続するには Worker のアドレスが必要なため、この手順は最後に行います。

## Observability Pipeline の作成と構成 {#create-and-configure-an-observability-pipeline}

1. [Observability Pipelines][1] に移動します。
1. [**Log Volume Control template**][2] を選択します。
1. パイプラインをセットアップします:
    1. [**Datadog Agent** source][3] を選択します。
    1. パイプラインからデフォルトのプロセッサをすべて削除します。
    1. ログを BYOC インスタンスに転送するため、[**Datadog BYOC for Logs** destination][4] を選択します。設定は空のままにします。

<!-- This image shows an example with dual shipping when the instructions say log volume control -->
<!-- {{< img src="/cloudprem/ingest/observability-pipelines-cloudprem-setup.png" alt="ファセットパネルで cloudprem インデックスを選択してログをフィルタリングする方法を示す、Logs Explorer インターフェースのスクリーンショット" style="width:80%;" >}} -->


## Observability Pipelines のデプロイ {#deploy-your-observability-pipelines}

UI でパイプラインを作成した後、Observability Pipelines Worker をデプロイします。Worker はパイプライン構成を実行し、Datadog Agent からのログをリッスンします。

環境に適したデプロイ方法を選択します。Operator は BYOC Kubernetes クラスター内の Worker を管理します。

### Datadog Operator {#datadog-operator}

新規の AWS デプロイメントでは、[Install BYOC with the Datadog Operator][6] に従います。Operator は Datadog 内にパイプラインを作成しません。まずパイプラインを作成し、その ID を `spec.components.pipelines[].pipelineID` で指定します。

`DatadogBYOCCluster` マニフェストの `spec.components.pipelines` に以下のエントリを追加します。クラスター構成の残りと、その他のパイプラインエントリはそのまま維持します:

```yaml
spec:
  components:
    pipelines:
      - name: agent
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: datadog-agent
            port: 8282
```

ポート名には正確に `datadog-agent` を使用します。これにより、Operator は `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` を `0.0.0.0:8282` に設定します。別の名前では、この送信元アドレスは自動的に設定されません。他のソースには、[認識されたポート名][7] を使用するか、`spec.components.pipelines[].env` でソースの `DD_OP_SOURCE_*_ADDRESS` 環境変数を設定します。

完全なマニフェストを適用し、ワークロードの起動を待ちます:

```shell
kubectl apply -f byoc-cluster.yaml
kubectl wait --for=condition=Available \
  datadogbyoccluster/<CLUSTER_NAME> -n <NAMESPACE_NAME> --timeout=10m
```

Operator は `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>` という名前の Worker と Service を作成し、`<PIPELINE_NAME>` はパイプラインエントリの `name` (この例では `agent`) です。Operator はインデクサーの宛先エンドポイント、Datadog サイト、共有 API キーを提供します。`http://<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>.<NAMESPACE_NAME>.svc.cluster.local:8282` を使用するよう Agent を構成します。このパイプラインエントリに対して、スタンドアロンの Worker Helm リリースを別途インストールしないでください。

### スタンドアロン Worker Helm チャート {#standalone-worker-helm-chart}

以下の Helm コマンドは Worker をインストールまたはアップグレードし、ログをリッスンして BYOC インデクサーに転送するよう構成します。
<br>
**注**: 前の手順で作成したパイプラインの `pipelineId` が必要です。この ID は、Worker をパイプライン構成に関連付けます。

```shell
helm upgrade --install opw \
	-f values.yaml \
	--set datadog.apiKey=XXXXXXX \
	--set datadog.pipelineId=XXXXXXX \
	--set env[0].name=DD_OP_SOURCE_DATADOG_AGENT_ADDRESS,env[0].value='0.0.0.0:8282' \
	--set env[1].name=DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL,env[1].value='http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280' \
	--set service.ports[0].name=dd-op-source-datadog-agent-address-port,service.ports[0].protocol=TCP,service.ports[0].port=8282,service.ports[0].targetPort=8282 \
	datadog/observability-pipelines-worker
```

1 分後、ログがパイプラインを通過し、BYOC for Logs 宛先に到達していることを確認します。これは、Worker が稼働し、ログを受信する準備ができていることを示します。その後、Agent の構成に進めます。

## Datadog Agent の構成 {#configure-the-datadog-agent}

Observability Pipelines Worker をデプロイして稼働させたら、Datadog Agent から Worker にログを送信するよう構成します。Agent は Worker のサービスアドレスを使用して Worker に接続します。詳細については、[Connect the Datadog Agent to the Observability Pipelines Worker][5] を参照してください。

`<WORKER_SERVICE_HOST>` をデプロイ先の Service アドレスに置き換えます。前のセクションの Operator の例では、`<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>.<NAMESPACE_NAME>.svc.cluster.local` を使用します。スタンドアロンの Worker では、その Service アドレスを使用します。

Datadog Agent の構成を更新して、Observability Pipelines Worker にログを送信するようにします:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: your-cluster
    site: datadoghq.com
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_ENABLED
        value: "true"
      - name: DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_URL
        value: "http://<WORKER_SERVICE_HOST>:8282"

  features:
    logCollection:
      enabled: true
      containerCollectAll: true
```

## 検証 {#verification}

Operator が管理する Worker のリソースとログを確認します:

```shell
kubectl get datadogobservabilitypipelinesworker <CLUSTER_NAME>-pipeline-<PIPELINE_NAME> \
  -n <NAMESPACE_NAME> -o yaml
kubectl logs statefulset/<CLUSTER_NAME>-pipeline-<PIPELINE_NAME> -n <NAMESPACE_NAME> --tail=100
```

スタンドアロンの Worker では、そのデプロイメントのラベルと名前空間を使用します。例:

```shell
# Check Observability Pipelines worker status
kubectl get pods -l app=observability-pipelines-worker

# Check worker logs
kubectl logs -l app=observability-pipelines-worker

# Verify logs are reaching BYOC
kubectl exec -it <RELEASE_NAME>-searcher-0 -n <NAMESPACE_NAME> -- curl 'http://localhost:7280/api/v1/datadog/search?query='
```

構成した Agent からログを送信し、Log Explorer でクラスターの BYOC インデックスを選択して、ログが表示されることを確認します。Worker が準備完了状態であるだけでは、エンドツーエンドの取り込みは検証されません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/explore_templates/?tab=logs#log-volume-control
[3]: /ja/observability_pipelines/sources/datadog_agent/
[4]: /ja/observability_pipelines/destinations/datadog_byoc_logs/
[5]: /ja/observability_pipelines/sources/datadog_agent/?tab=agenthelmvaluesfile#connect-the-datadog-agent-to-the-observability-pipelines-worker
[6]: /ja/byoc-logs/install/datadog_operator/
[7]: /ja/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports