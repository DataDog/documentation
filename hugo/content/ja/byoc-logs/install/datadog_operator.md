---
description: Datadog Operator を使用して、Amazon EKS 上に新しい BYOC クラスターと Observability Pipelines
  Workers をデプロイします。
further_reading:
- link: /containers/datadog_operator/crd_byoccluster/
  tag: ドキュメント
  text: DatadogBYOCCluster 構成
- link: /containers/datadog_operator/crd_byoccluster/#image-overrides
  tag: ドキュメント
  text: イメージのオーバーライドを構成する
- link: /byoc-logs/operate/troubleshooting/
  tag: ドキュメント
  text: BYOC のトラブルシューティング
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: ブログ
  text: Datadog Operator で BYOC クラスターの運用を簡素化する
title: Datadog Operator を使用してログ用の BYOC をインストールする
---
## 概要 {#overview}

Datadog Operator v1.33.0 以降を使用して、Amazon EKS 上に新しい BYOC クラスターをデプロイします。`DatadogBYOCCluster` カスタムリソースは、BYOC エンジンコンポーネントと、それらにログを送信する Observability Pipelines Workers を宣言します。Operator はそれらの Kubernetes リソースを作成および調整し、Worker とインデクサー間の接続を構成して、可用性を報告します。

このガイドでは、[Datadog へのリバース接続][1]を使用した AWS での新規デプロイについて説明します。Operator は BYOC Ingress 構成をサポートしていません。デプロイメントで Ingress が必要な場合は、Datadog の担当者にお問い合わせください。GCP または Azure の場合は、[Helm インストールガイド][2]を使用します。

Operator は、BYOC エンジンと Workers のデフォルトイメージを使用します。Operator をアップグレードすると、これらのデフォルトイメージも更新されます。`spec.imageOverrides` で明示的なイメージタグまたはダイジェストを指定すると、対応するイメージが固定されます。[イメージのオーバーライド][3]を参照します。

## 前提条件 {#prerequisites}

- Datadog 組織でログ向け BYOC と Observability Pipelines が有効になっていること。BYOC へのアクセスをリクエストするには、Datadog アカウントチームまたは [Datadog サポート][22]にお問い合わせください。
- [BYOC Kubernetes クラスターの要件][21]を満たし、`kubectl` でアクセスでき、Helm がインストールされている EKS クラスター。
- BYOC ポッドからアクセス可能な S3 バケットおよび PostgreSQL データベース。Operator はこれらのサービスをプロビジョニングしません。[AWS の前提条件][4]を参照します。
- [必要な S3 権限][5]を持ち、BYOC サービスアカウント用の IRSA 信頼ポリシーが設定された IAM ロール。
- 永続ボリュームプロビジョナーおよび StorageClass (デフォルトとして設定されているか、ボリューム要求テンプレートで指定されているもの)。
- Datadog およびイメージレジストリへのアウトバウンドアクセス、ならびに S3 および PostgreSQL への接続性。ログソースは、Worker の Service に到達できる必要があります。

この例では、必要なコンポーネントごとに1つのレプリカを使用します。ワークロードに合わせて[リソース、レプリカ、ストレージ][7]のサイズを設定します。省略された設定には [Operator のデフォルト][7]が使用されます。

### IAM ロールの設定 {#configure-the-iam-role}

この例では、[IRSA ロール][6]がオーディエンス `sts.amazonaws.com` で `system:serviceaccount:byoc:byoc-demo` を信頼するように設定します。その ARN を `spec.provider.aws.irsaRoleARN` に設定します。Operator は、`byoc` 名前空間に `byoc-demo` サービスアカウントを作成します。

## Datadog Operator のインストール {#install-the-operator}

BYOC コントローラーはデフォルトで無効になっています。有効にして、`DatadogBYOCCluster` と `DatadogObservabilityPipelinesWorker` の両方の CRD をインストールします。`DatadogBYOCCluster` リソースを作成すると、Operator がその Worker リソースを作成および管理します。

Datadog チャートリポジトリを追加します: 

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

BYOC 専用の新しい Operator をインストールするには、`operator-values.yaml` を作成します。これらの設定により、BYOC コントローラーと CRD が有効になり、デフォルトで有効になっている無関係なコントローラーと CRD が無効になります: 

```yaml
datadogBYOCCluster:
  enabled: true
datadogAgent:
  enabled: false
datadogAgentInternal:
  enabled: false
datadogCSIDriver:
  enabled: false

datadogCRDs:
  crds:
    datadogAgents: false
    datadogMetrics: false
    datadogPodAutoscalers: false
    datadogPodAutoscalerClusterProfiles: false
    datadogMonitors: false
    datadogCSIDrivers: false
    datadogAgentInternals: false
    datadogInstrumentations: false
    datadogBYOCClusters: true
    datadogObservabilityPipelinesWorkers: true

watchNamespaces:
  - ""
```

Datadog Operator Helm チャートのバージョン 2.33.0 以降を、チャートのデフォルトの Operator イメージと共に使用します。チャートのバージョンと Operator イメージのバージョンは、それぞれ異なるバージョン番号です。

`watchNamespaces: [""]`本ガイドで使用する `byoc` 名前空間を含む、すべての名前空間を監視します。監視範囲を制限するには、`byoc` を含む管理対象の名前空間をリストします。この設定を省略した場合、Operator はインストール先の名前空間のみを監視します。

新しい Operator をインストールするには、以下を実行します: 

```shell
helm install datadog-operator datadog/datadog-operator \
  --version 2.33.0 \
  --namespace datadog \
  --create-namespace \
  --values operator-values.yaml
```

Operator が既にインストールされている場合は、既存の values ファイルで `datadogBYOCCluster` と 2 つの BYOC 関連 CRD を有効にします。既存の名前空間でそのリリースをアップグレードします。有効になっている他のコントローラーと CRD はそのまま維持してください。前の例の `false` 設定は適用しないでください。監視対象のスコープに `byoc` を含めます。[Operator のインストール][9]を参照します。

両方の CRD がインストールされ、Operator ポッドが実行されていることを確認します: 

```shell
kubectl get crd datadogbyocclusters.datadoghq.com \
  datadogobservabilitypipelinesworkers.datadoghq.com
kubectl get pods -n datadog
```

## パイプラインを作成 {#create-the-pipeline}

BYOC リソースを適用する前に、Observability Pipeline を作成します。Operator は、既存のパイプラインに対して Worker をデプロイします。Operator はパイプラインを作成しません。

1. [Observability Pipelines][10]を開き、パイプラインを作成します。
2. [ソース][11]を選択します。
3. 必要なプロセッサと[BYOC送信先][12]を設定します。Operator は、送信先エンドポイントを Worker に提供します。
4. パイプラインを保存し、そのパイプライン ID をコピーします。この ID を `spec.components.pipelines[].pipelineID` で使用します。

## 名前空間とシークレットを作成する{#create-the-namespace-and-secrets}

名前空間を作成します: 

```shell
kubectl create namespace byoc
```

この名前空間のシークレットに、Datadog API キーと PostgreSQL 接続 URI を保存します: 

```shell
kubectl create secret generic datadog-secret \
  --namespace byoc \
  --from-literal=api-key='<DATADOG_API_KEY>'

kubectl create secret generic byoc-postgres \
  --namespace byoc \
  --from-literal=primary-uri='postgresql://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>'
```

PostgreSQL サービスで必要なデータベース接続パラメータを使用します (必要な場合は TLS パラメータを含めます)。ユーザー名とパスワードの特殊文字は URL エンコードします。

## BYOC クラスターを作成する {#create-the-byoc-cluster}

以下の設定を `byoc-cluster.yaml` として保存します。`<AWS_ACCOUNT_ID>`、`<BYOC_ROLE>`、`<PIPELINE_ID>`、および `<S3_BUCKET>` を置き換えます。AWS リージョンをバケットと一致するように設定し、`spec.datadog.site` を [Datadog サイト][13]に設定します。`<SOURCE_PORT_NAME>` と `<SOURCE_PORT>` を、パイプラインで設定したソースの[ポート名と数値ポート][19]に置き換えます。

```yaml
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
```

リソースを適用します: 

```shell
kubectl apply -f byoc-cluster.yaml
```

Operator は、Worker の送信先をクラスターのインデクサーエンドポイントに設定します。Worker は、共有の Datadog サイトと API キーを継承します。`spec.components.pipelines` の同じエントリに対して、個別の Worker Helm リリースをインストールしないでください。

## デプロイメントを確認する{#verify-the-deployment}

BYOC リソース、その管理対象 Worker、およびワークロードを確認します: 

```shell
kubectl get datadogbyoccluster byoc-demo -n byoc -o yaml
kubectl get datadogobservabilitypipelinesworkers -n byoc
kubectl get pods,services,pvc -n byoc
kubectl wait --for=condition=Available \
  datadogbyoccluster/byoc-demo -n byoc --timeout=10m
```

`Reconciled` と `Available` がリソースの現在の世代に対して `True` であることを確認します。`Available` はワークロードの健全性を集約しますが、ログが BYOC に到達したかどうかは検証しません。待機がタイムアウトした場合は、[トラブルシューティングガイド][14]を使用して、条件、ポッドイベント、および PVC ステータスを調査します。

Datadog で、[**BYOC for Logs** ページ][20]を開き、クラスターが接続されていることを確認します。

### テストログを送信する {#send-a-test-log}

パイプラインで構成されたソースを通じてテストログを送信します。Worker にログを送信するソースについては、サービスアドレス `byoc-demo-pipeline-default.byoc.svc.cluster.local` を、構成済みのソースポートとプロトコルで使用します。このサービスには、Kubernetes クラスター内からアクセスできます。送信側の構成については、[ソースドキュメント][11]に従います。

[Log Explorer][15]で、クラスターの BYOC インデックスを選択し、テストログが表示されることを確認します。

## 本番環境のデプロイメントを構成する {#configure-a-production-deployment}

- [サイジングガイド][7]を使用して、リソース要求、メモリ制限、レプリカ数、およびストレージを設定します。
- 取り込み要件に合わせて、[永続 Worker バッファーとシャットダウン時間][16]を設定します。
- [オートスケーリング][17]と[モニタリング][18]を設定します。エンジンのメトリクスを収集するために、Datadog Agent または DogStatsD を別途デプロイします。
- [CRD (カスタムリソース定義)リファレンス][8]を使用して、オプションのコンポーネント、複数のパイプライン、共有スケジューリング設定を追加します。
- 管理対象のワークロードを変更するには、`DatadogBYOCCluster` マニフェストを更新します。生成されたリソースに手動で加えた変更は、Operator によって宣言された構成に戻されます。

## デプロイメントの削除 {#delete-the-deployment}

クラスターを削除する前に、上流のログソースを停止し、Worker のバッファーが空になるまで待ちます: 

```shell
kubectl delete datadogbyoccluster byoc-demo -n byoc
```

Operator は、インデクサーを削除する前に、管理対象の Worker が削除されるのを待ちます。クリーンアップが完了するまで、Operator を実行したままにします。シャットダウンの順序では、設定された終了猶予期間内にバッファーの処理が完了することは保証されません。

クラスターを削除しても、対応する S3 バケットや PostgreSQL データベースは削除されません。バッファー内のデータが含まれている可能性があるため、ストレージを別途クリーンアップする前に、残っている PVC (永続ボリューム要求)を確認します。管理対象リソースのクリーンアップが完了し、Operator に依存するリソースがほかにないことを確認してから、Operator を削除します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/byoc-logs/introduction/network/
[2]: /ja/byoc-logs/install/
[3]: /ja/containers/datadog_operator/crd_byoccluster/#image-overrides
[4]: /ja/byoc-logs/install/aws_eks/#prerequisites
[5]: /ja/byoc-logs/install/aws_eks/#iam-access-for-s3
[6]: https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html
[7]: /ja/byoc-logs/operate/sizing/#operator-resource-configuration
[8]: /ja/containers/datadog_operator/crd_byoccluster/
[9]: https://github.com/DataDog/datadog-operator/blob/main/docs/installation.md
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ja/observability_pipelines/sources/
[12]: /ja/observability_pipelines/destinations/datadog_byoc_logs/
[13]: /ja/getting_started/site/
[14]: /ja/byoc-logs/operate/troubleshooting/
[15]: https://app.datadoghq.com/logs
[16]: /ja/byoc-logs/operate/disk_buffer_durability/
[17]: /ja/byoc-logs/operate/autoscaling/#configure-autoscaling-with-the-operator
[18]: /ja/byoc-logs/operate/monitoring/
[19]: /ja/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports
[20]: https://app.datadoghq.com/byoc-logs
[21]: /ja/byoc-logs/install/#kubernetes-cluster-requirements
[22]: /ja/help/