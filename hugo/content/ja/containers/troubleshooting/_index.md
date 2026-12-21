---
description: コンテナ関連の問題のトラブルシューティング
further_reading:
- link: /containers/troubleshooting/duplicate_hosts
  tag: ドキュメント
  text: AWS (EC2 または EKS) 上の Kubernetes における重複ホスト
title: コンテナのトラブルシューティング
---
このページでは、コンテナ監視のトラブルシューティング情報を提供します。


Agent のデプロイには 3 つの方法があります。
1. [**ランタイム内のコンテナ**][1] として 

2. [Amazon ECS][2]、[Amazon ECS 環境の Fargate][3]、[Amazon EKS][4] などの **クラウド環境**で

3. [Kubernetes 環境][16] で

これらの各手法には、固有のデプロイ課題があります。問題解決の出発点としてこのページを利用します。問題が解決しない場合は、[Datadogサポート][6]までお問い合わせください。

Agent のリリース更新や変更の詳細については、Datadog の [リリースノート][7] を参照します。

## 一般的な問題 {#general-issues}

### 環境変数が設定されず、タグがインジェクトされない {#environment-variables-are-not-being-set-and-tags-are-not-injected}

[環境変数][8] をインジェクトしたり、DogStatsD ライブラリを構成したりする便利な方法として、Cluster Agent の [Admission Controller][9] 機能を実装する方法があります。**注**: Cluster Agent は、アプリケーションをデプロイする _前_にデプロイされ、実行されている必要があります。

### メトリクスが Datadog Web プラットフォームに表示されない {#metrics-are-not-appearing-on-the-datadog-web-platform}

以下を確認します。

- メトリクスエンドポイントが公開されており、Agent がアクセスできるようになっていること。

- Agent のエンドポイントへのアクセスを妨げるプロキシやファイアウォールがないこと。

- Agent で [Autodiscovery][10] が有効になっていること。


### ログが収集されない {#logs-are-not-collected}

ログが収集されるかどうか、またどのコンテナから収集されるかに影響を与える [環境変数][8] が 2 つあります。

- ログを収集するには、`DD_LOGS_ENABLED` を `true` に設定します。
- さらに、すべてのコンテナからすべてのログを収集するには、`DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` を `true` に設定します。

ログ（およびその他の機能）を収集対象から除外するには、[コンテナ検出管理ガイド][11]を参照してください。

### Kubelet に接続できない {#cannot-connect-to-the-kubelet}

Kubelet API への接続を妨げる最も一般的なエラーは、Kubelet TLS 証明書の検証です。

TLS 検証はデフォルトで有効になっており、Agent が HTTPS 経由で Kubelet API に接続するのを妨げる可能性があります。専用のパラメータを使用するか、Agent マニフェスト内のすべてのコンテナに対して `DD_KUBELET_TLS_VERIFY` 変数を設定することで、TLS 検証を無効にできます。

 - `TLS_VERIFY` を `false` に設定します。

### HPA メトリクスが表示されない、または期待値と一致しない {#hpa-metrics-are-not-appearing-or-are-not-aligning-with-the-expected-value}

まず、Cluster Agent がデプロイされており、ノード Agent にデータを送信できることを確認します。

次に、Metrics Catalog で外部メトリクスのスケーリングに使用するクエリを確認します。有効なクエリのみがオートスケーリングに使用されます。複数のクエリがある場合、**すべて**のクエリは、**いずれか**のクエリが無効なら無視されます。

HPA メトリクスについてさらにサポートが必要な場合は、[Datadog サポート][6] に以下を提供してください。
  - HPA マニフェストの `describe` 出力: 
      ```
      $ kubectl describe hpa > hpa.log
      ```
  - DatadogMetric カスタムリソース定義の `describe` 出力: 
      ```
      $ kubectl describe DatadogMetric > DatadogMetric.log
      ```


## ランタイム {#runtime}

 ログについては、Agent のデプロイコマンドで `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` と `DD_LOGS_ENABLED` が有効になっていることを確認します。

## クラウド {#cloud}

IAM ポリシーが更新されていることを確認します。

### Fargateでログが収集されない {#logs-are-not-collected-in-fargate}

  - [ECS][12]: ログを収集するコンテナにログルーターがアタッチされていることを確認します。

  - [EKS][13]: EKS Fargate 環境で Agent がログを収集する一般的な方法には、CloudWatch ログを使用したログ転送と、[Amazon Data Firehose][14] を介したログ転送の 2 つがあります。Amazon Data Firehose を使用してログを収集するには、Amazon Data Firehose 配信ストリームを正しく設定することに加え、いくつかのコマンドラインツールが必要です。
 

## Kubernetes {#kubernetes}

### コンテナがデプロイされない、またはメトリクスが収集されない {#container-not-deploying-or-collecting-metrics}

まず、API キーが有効であることを確認します。

次に、ノード Agent Pod で `agent status` コマンドを実行し、結果を確認します。

### `kubeapi_server`、`kube_controller_manager`、または `etcd` メトリクスが取得できない {#not-getting-kubeapi-server-kube-controller-manager-or-etcd-metrics}

Azure Kubernetes Service (AKS) や Google Kubernetes Engine (GKE) などのマネージドサービスでは、ユーザーはコントロールプレーンのコンポーネントにアクセスできません。その結果、これらの環境では `kube_apiserver`、`kube_controller_manager`、`kube_scheduler`、または `etcd` チェックを実行することはできません。

### トレースにコンテナタグが含まれていない {#traces-are-missing-container-tags}

アプリケーション Pod からのトレースにホストタグやスパンタグはあっても、`container_id` や `pod_name` などのコンテナタグや Pod タグがない場合、Agent はどのコンテナがトレースを送信したかを特定できません。これは cgroup v2 を使用するノードで発生する可能性があります。これらのノードでは、コンテナ内の `/proc/self/cgroup` にコンテナ ID が含まれていない場合があり、SDK がそれを Agent に送信できません。

Unix ドメインソケット (UDS) を介してトレースを Agent に送信するようにアプリケーション Pod を設定します。UDS を使用すると、cgroup v2 ノード上であっても、Agent はトレースを送信したプロセスと、そのプロセスが属するコンテナを特定できます。これには以下が必要です。

- Agent v7.49.1 以降。
- 送信元プロセスを特定できるよう、ホスト PID 名前空間で実行されている Agent。Datadog Helm チャートはデフォルトでこれを行います (`datadog.useHostPID: true`)。Datadog Operator を使用する場合は、`DatadogAgent` リソースで `spec.override.nodeAgent.hostPID: true` を設定します。

セットアップの手順については、[Kubernetes APM - トレース収集][17] を参照します。

## ECS Fargate {#ecs-fargate}

### サービスの起動中に Windows Agent がタイムアウトする {#windows-agent-times-out-while-starting-service}

```text
[ENTRYPOINT][ERROR] Could not start the service: The service did not respond to the start or control request in a timely fashion.
. Error: [1053 (0x41d)]
```

このエラーを回避するには、Datadog Agent に対して少なくとも `512` の **CPU ユニット**予約を設定していることを確認します。

# Datadog サポートから要求されたトラブルシューティングデータ{#troubleshooting-data-requested-by-datadog-support}

サポートチケットを開いた後、以下の種類の情報を求められる場合があります。

### Agent Flare{#agent-flare}

[`flare`][15] コマンドを使用して、トラブルシューティング情報を Datadog サポートに送信できます。

**Node Agent flare**

```
$ kubectl exec <AGENT_POD_NAME> -it agent flare <CASE_ID> 
```

**Cluster Agent flare**

```
$ kubectl exec <CLUSTER_AGENT_POD_NAME> -it agent flare <CASE_ID>
```
 

### Describe Pod の出力{#describe-pod-output}

これにより、ノードまたは Cluster Agent がどのようにデプロイされたか、Pod の最新のイベントは何か、またカスタムタグなどの属性が付与され、ホストメトリクスに適用されたかどうかについて、チームが把握できます。コマンドの `> <FILENAME>.yaml` セクションでは、添付ファイルとして Datadog サポートに送信できるファイル出力が作成されます: 

```
$ kubectl describe pod <POD_NAME> > <FILENAME>.yaml
```

### マニフェスト/デプロイメント{#manifestdeployment}

これは、環境内に Agent をデプロイするために使用するファイルです。設定されたタグ、ログが有効になっていたかどうか、特定のコンテナが無視対象に指定されているかどうかを Datadog に通知します。

ランタイム環境に Agent をデプロイする場合は、Agent のデプロイに使用したコマンドラインをサポートに送信してください。

最も一般的なデプロイ方法は、Helm チャート、DaemonSet、Operator の 3 つです。

### cURL output {#curl-output}

メトリクスが欠落している、または不正確な場合、Datadog サポートから、メトリクスエンドポイントへの接続を試みるノード Agent の cURL 出力結果を求められることがあります。Agent コンテナ内からコマンドを実行すると、Agent がメトリクスにアクセスできるかどうかをサポートが確認できます。**注**: Fargate やマネージドサービスでは実行できません:

```
$ kubectl exec -it <AGENT_POD_NAME> curl -k -v ""<METRIC_ENDPOINT>""
```

```
$ docker exec -it <AGENT_CONTAINER_ID> curl -k -v "<METRIC_ENDPOINT>"
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/containers/docker/?tab=standard
[2]: https://docs.datadoghq.com/ja/containers/amazon_ecs/?tab=awscli
[3]: https://docs.datadoghq.com/ja/integrations/ecs_fargate/?tab=webui#
[4]: https://docs.datadoghq.com/ja/integrations/eks_fargate
[5]: https://docs.datadoghq.com/ja/containers/kubernetes/
[6]: https://docs.datadoghq.com/ja/help/
[7]: https://app.datadoghq.com/release-notes
[8]: https://docs.datadoghq.com/ja/agent/guide/environment-variables/#overview
[9]: https://docs.datadoghq.com/ja/containers/cluster_agent/admission_controller/?tab=operator
[10]: https://docs.datadoghq.com/ja/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[11]: https://docs.datadoghq.com/ja/agent/guide/autodiscovery-management/?tab=containerizedagent
[12]: https://docs.datadoghq.com/ja/integrations/ecs_fargate/?tab=webui#log-collection
[13]: https://docs.datadoghq.com/ja/integrations/eks_fargate/#log-collection
[14]: https://docs.datadoghq.com/ja/logs/guide/aws-eks-fargate-logs-with-kinesis-data-firehose/#overview
[15]: https://docs.datadoghq.com/ja/agent/troubleshooting/send_a_flare
[16]: https://docs.datadoghq.com/ja/containers/kubernetes/installation/?tab=operator
[17]: /ja/containers/kubernetes/apm/#configure-your-application-pods-to-submit-traces-to-datadog-agent