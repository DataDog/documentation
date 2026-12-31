---
description: Datadog Operator を使用して、DatadogBYOCCluster カスタムリソース定義で BYOC クラスターと Observability
  Pipelines Workers をデプロイおよび管理します。
further_reading:
- link: /byoc-logs/install/datadog_operator/
  tag: ドキュメント
  text: Datadog Operator を使用した BYOC のインストール
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: ブログ
  text: Datadog Operator による BYOC クラスター運用の簡素化
title: DatadogBYOCCluster CRD
---
BYOC Logs クラスターとその Observability Pipelines Workers をデプロイおよび管理するには、Datadog Operator と `DatadogBYOCCluster` カスタムリソース定義 (CRD) を使用します。

## 前提条件 {#prerequisites}

- [Helm][1]
- [`kubectl` CLI][2]
- [Datadog Operator][3] v1.33.0 以降 (BYOC コントローラーが有効で、`DatadogBYOCCluster` と `DatadogObservabilityPipelinesWorker` の CRD がインストールされていること)
- [インストールガイド][3]に記載されているとおりに構成された Amazon EKS クラスター、S3 バケット、PostgreSQL データベース、IAM ロール、名前空間、および Secrets
- Datadog で作成された Observability Pipeline (ソースと BYOC 送信先が構成済み)

Operator は既存のパイプライン用の Workers をデプロイします。パイプライン定義、S3 バケット、PostgreSQL データベース、IAM ロールは作成しません。

## セットアップ {#setup}

1. `DatadogBYOCCluster` デプロイ構成の仕様を記載したファイルを作成します。

   **例**: パイプラインを 1 つ持つ BYOC クラスター。

   プレースホルダーを AWS アカウント、IAM ロール、S3 バケット、パイプライン ID に置き換えます。デプロイ先の AWS リージョンと Datadog サイトを設定します。[パイプラインとポート](#pipelines-and-ports)から、ソースポート名とポート番号を選択します。この例では、[インストールガイド][3] の名前空間と Secrets を使用します。

   {{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogBYOCCluster
   metadata:
     name: byoc-demo
     namespace: byoc
   spec:
     datadog:
       site: datadoghq.com
       apiKeySecretRef:
         name: datadog-secret
         key: api-key
     provider:
       aws:
         accountID: "<AWS_ACCOUNT_ID>"
         region: us-east-1
         irsaRoleARN: "arn:aws:iam::<AWS_ACCOUNT_ID>:role/<BYOC_ROLE>"
     components:
       metastore:
         replicas: 1
         database:
           uriSecretRef:
             name: byoc-postgres
             key: primary-uri
       indexer:
         replicas: 1
       searcher:
         replicas: 1
       compactor:
         replicas: 1
         resources:
           requests:
             cpu: "4"
             memory: 16Gi
           limits:
             memory: 16Gi
       controlPlane: {}
       janitor: {}
       pipelines:
         - name: default
           pipelineID: "<PIPELINE_ID>"
           replicas: 1
           ports:
             - name: "<SOURCE_PORT_NAME>"
               port: <SOURCE_PORT>
     nodeConfigOverrides:
       default_index_root_uri: "s3://<S3_BUCKET>/indexes"
   {{< /code-block >}}

   その他のオプションについては、[構成フィールド](#configuration-fields) を参照します。[サイジングガイド][4] を使用して、ワークロードに応じたリソースとレプリカの規模を決定します。

2. `DatadogBYOCCluster` をデプロイします: 

   ```shell
   kubectl apply -f byoc-cluster.yaml
   ```

   Operator は、エンジンのワークロードと、`spec.components.pipelines` 内の各エントリに対応する `DatadogObservabilityPipelinesWorker` リソースを作成および管理します。デプロイメントを確認するには、[ステータスとリコンシリエーション](#status-and-reconciliation) を参照します。

## その他の例 {#additional-examples}

### イメージのオーバーライド {#image-overrides}

Operator は BYOC エンジンと Workers のデフォルトイメージを提供します。Operator のアップグレードにより、それらのデフォルトイメージも更新されます。イメージを固定するには、明示的なタグまたはダイジェストを `spec.imageOverrides` にマージします: 

{{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
spec:
  imageOverrides:
    byoc:
      tag: "<BYOC_IMAGE_TAG>"
    observabilityPipelinesWorker:
      digest: "sha256:<OPW_IMAGE_DIGEST>"
{{< /code-block >}}

固定する各イメージにタグまたはダイジェストを指定します。Operator のアップグレードでは、明示的に固定したイメージは自動的に更新されません。一方のイメージを固定しても、もう一方は固定されません。リポジトリのみのオーバーライドでは、バージョンは固定されません。

`repository` を使用してワークロードイメージをミラーリングし、`imagePullSecrets` を使用してリソースの名前空間内のレジストリ認証情報を参照します。バージョンをオーバーライドする前に、エンジンと Workers の互換性を確認します。

## 構成フィールド {#configuration-fields}

以下のフィールドは `spec` の下に設定します。インストールされた CRD で使用できるすべてのフィールドを確認するには、次のコマンドを実行します: 

```shell
kubectl explain datadogbyoccluster.spec --recursive
```

`datadog.site`
: _string_
<br/>エンジンと Workers で共有される Datadog サイト。省略した場合、デフォルトは `datadoghq.com` (US1) です。

`datadog.apiKeySecretRef`
: **required** - _object_
<br/>クラスターの名前空間内にある Datadog API キーの Secret の名前とキー。

`provider.aws`
: _object_
<br/>AWS アカウント ID、リージョン、およびオプションの IRSA ロール ARN。Operator は、Datadog へのリバース接続を使用した AWS デプロイメントをサポートします。

`identity.serviceAccountName`
: _string_
<br/>エンジンワークロード用の既存のサービスアカウント。省略すると、Operator はクラスター名を付けたサービスアカウントを作成します。

`components`
: **required** - _object_
<br/>エンジンコンポーネントとパイプライン Workers の構成。[エンジンコンポーネント](#engine-components) と [パイプラインとポート](#pipelines-and-ports) を参照します。

`global`
: _object_
<br/>共有ラベル、アノテーション、環境変数、ボリューム、ボリュームマウント、容認 (tolerations)、アフィニティ、トポロジー分散制約、および Pod 停止予算 (Pod disruption budget) の設定。

`nodeConfigOverrides`
: _object_
<br/>エンジンのノード構成にマージされるオーバーライド (`default_index_root_uri` を含む)。

`imageOverrides`
: _object_
<br/>イメージリポジトリ、タグ、ダイジェスト、プルポリシー、およびワークロードのイメージプルシークレット。[イメージのオーバーライド](#image-overrides) を参照します。

`provider.aws.irsaRoleARN`Operator によって作成されたサービスアカウントに適用されます。既存のサービスアカウントの場合は、その IRSA アノテーションと IAM 信頼ポリシーを個別に設定します。Workers はそれぞれのサービスアカウントを使用します。既存の ID を使用するには、パイプラインの `identity.serviceAccountName` を設定します。

### エンジンコンポーネント {#engine-components}

必要なエンジンコンポーネントのエントリは `metastore`、`indexer`、`searcher`、`controlPlane`、`janitor` です。オプションの `compactor` と `readOnlyMetastore` のエントリを設定すると、該当するワークロードが有効になります。各コンポーネントはレプリカとリソースの設定をサポートしており、ストレージとスケジューリングに関する追加設定も可能です。

Datadog は、コンパクションをインデックス作成から分離し、コンパクターを個別にスケーリングするために、`compactor` を有効にすることを強く推奨します。[サイジングガイド][4] を使用して、リソースの要求量と制限値を設定します。

プライマリと読み取り専用のメタストアには、`database.uriSecretRef` の下にデータベース接続用 Secret への参照が必要です。Operator はメタストアのワークロードをデプロイします。これらの PostgreSQL データベースはユーザーがプロビジョニングして運用します。[メタストアの読み取りレプリカ][5] を参照します。

### パイプラインとポート {#pipelines-and-ports}

既存の各パイプラインの ID を `spec.components.pipelines[].pipelineID` に設定します。各エントリは、管理対象の `DatadogObservabilityPipelinesWorker` リソースと、`<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>` という名前の Service を作成します。

Operator は、Worker の BYOC 送信先エンドポイント、Datadog サイト、共有 API キーを提供します。エンジンの REST TLS が設定されている場合、送信先 URL は HTTPS を使用します。その接続の証明書と信頼設定は個別に構成します。

ポート名は、ソースアドレスの自動設定を制御します。`spec.components.pipelines[].ports[].name` では、以下の表にあるポート名を正確に使用します。Operator は、該当するエントリの `port` の値を使用して、対応する環境変数を `0.0.0.0:<PORT>` に設定し、コンテナと Service のポートを作成します。

| ポート名 | ソースアドレスの環境変数 |
|---|---|
| `otlp-grpc` | `DD_OP_SOURCE_OTEL_GRPC_ADDRESS` |
| `otlp-http` | `DD_OP_SOURCE_OTEL_HTTP_ADDRESS` |
| `datadog-agent` | `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` |
| `splunk-tcp` | `DD_OP_SOURCE_SPLUNK_TCP_ADDRESS` |
| `splunk-hec` | `DD_OP_SOURCE_SPLUNK_HEC_ADDRESS` |
| `http-server` | `DD_OP_SOURCE_HTTP_SERVER_ADDRESS` |
| `fluent` | `DD_OP_SOURCE_FLUENT_ADDRESS` |
| `logstash` | `DD_OP_SOURCE_LOGSTASH_ADDRESS` |
| `syslog` | `DD_OP_SOURCE_SYSLOG_ADDRESS` |
| `socket` | `DD_OP_SOURCE_SOCKET_ADDRESS` |
| `aws-firehose` | `DD_OP_SOURCE_AWS_DATA_FIREHOSE_ADDRESS` |
| `sumo-logic` | `DD_OP_SOURCE_SUMO_LOGIC_ADDRESS` |
| `prom-pushgw` | `DD_OP_SOURCE_PROMETHEUS_PUSHGATEWAY_ADDRESS` |
| `prom-rem-write` | `DD_OP_SOURCE_PROMETHEUS_REMOTE_WRITE_ADDRESS` |

この表にないポート名を使用する場合は、`spec.components.pipelines[].env` でソースの `DD_OP_SOURCE_*_ADDRESS` 環境変数を明示的に設定します。ポートを宣言するだけでは、Worker のソースリスナーは設定されません。

例: 

| 送信元 | ポート名 | ポート例 |
|---|---|---:|
| OpenTelemetry gRPC | `otlp-grpc` | `4317` |
| OpenTelemetry HTTP | `otlp-http` | `4318` |
| Datadog Agent | `datadog-agent` | `8282` |

ポートを追加しても、Datadog 内のパイプラインのソース定義は作成も変更もされません。パイプラインのソース、Worker のポート、送信側のプロトコルを一致させます。Worker の Services はクラスター内部の接続を使用します。ログソースには、これらの Services へのネットワークアクセスが必要です。

複数のパイプラインをデプロイするには、エントリを追加します。各エントリの `name` を一意に保ちます。エントリの名前を変更すると、新しい Worker リソースが作成され、古いリソースが削除されるため、そのエンドポイントとバッファのライフサイクルが変更されます。

### リソースとストレージ {#resources-and-storage}

`spec.components.<COMPONENT>.resources` または `spec.components.pipelines` 内のエントリの下にリソースを設定します。Operator は、リソースとストレージの構成からエンジンのキャッシュとキューの設定を導出します。ワークロードの容量、レプリカ、ストレージ、およびノード配置を選択します。[Operator のリソース構成][4] を参照します。

`storage.volumeClaimTemplate` の下で、インデクサー、サーチャー、または Worker の永続ストレージを設定します。ワークロードを作成する前に、StorageClass と容量を選択します。Worker のバッファリングについては、Observability Pipeline バッファと Worker の永続ストレージの両方を設定します。[ディスクバッファの耐久性][6] を参照します。

## ステータスと調整 {#status-and-reconciliation}

クラスターとその Worker リソースを確認します: 

```shell
kubectl get datadogbyoccluster <CLUSTER_NAME> -n <NAMESPACE_NAME> -o yaml
kubectl get datadogobservabilitypipelinesworkers -n <NAMESPACE_NAME>
```

`status.conditions` について、以下を確認します: 

- `Reconciled=True`: 管理対象リソースが目的の構成と一致しています。
- `Available=True`: 構成されたエンジンワークロードと管理対象の Worker が利用可能です。

各条件の `observedGeneration`、`reason`、`message` を確認します。Kubernetes がリソースを受け入れた後、調整中に構成エラーが報告される場合があります。ワークロードが利用可能であることだけでは取り込みを確認できないため、Datadog への接続も確認し、テストログを送信します。

親の `DatadogBYOCCluster` マニフェストに変更を加えます。Operator は、子 Worker を含む管理対象リソースへの直接的な編集を元に戻し、所有していないリソースとの競合を報告します。[BYOC のトラブルシューティング][7] を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://helm.sh/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /ja/byoc-logs/install/datadog_operator/
[4]: /ja/byoc-logs/operate/sizing/#operator-resource-configuration
[5]: /ja/byoc-logs/configure/metastore_read_replicas/
[6]: /ja/byoc-logs/operate/disk_buffer_durability/
[7]: /ja/byoc-logs/operate/troubleshooting/