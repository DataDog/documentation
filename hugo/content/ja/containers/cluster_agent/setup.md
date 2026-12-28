---
algolia:
  tags:
  - cluster agent
aliases:
- /ja/agent/cluster_agent/setup
- /ja/agent/cluster_agent/event_collection
- /ja/containers/cluster_agent/event_collection
description: Kubernetes クラスターの監視とオートスケーリングに向けた Datadog Cluster Agent のインストールと設定
further_reading:
- link: https://www.datadoghq.com/blog/datadog-cluster-agent/
  tag: ブログ
  text: Datadog Cluster Agent の紹介
- link: https://www.datadoghq.com/blog/autoscale-kubernetes-datadog/
  tag: ブログ
  text: 任意の Datadog メトリクスを使用した Kubernetes ワークロードのオートスケーリング
- link: /agent/cluster_agent/clusterchecks/
  tag: ドキュメント
  text: Autodiscovery を使用したクラスターチェックの実行
- link: /agent/cluster_agent/troubleshooting/
  tag: ドキュメント
  text: Datadog Cluster Agent のトラブルシューティング
- link: https://www.datadoghq.com/architecture/kubernetes-workload-autoscaling-with-datadog/
  tag: アーキテクチャセンター
  text: Datadog を使用した Kubernetes ワークロードのオートスケーリング
- link: https://www.datadoghq.com/architecture/efficient-kubernetes-monitoring-with-the-datadog-cluster-agent/
  tag: アーキテクチャセンター
  text: Datadog Cluster Agent による効率的な Kubernetes 監視
- link: https://www.datadoghq.com/architecture/real-world-applications-of-the-datadog-cluster-agent-part-one/
  tag: アーキテクチャセンター
  text: Datadog Cluster Agent の実際の活用例 (パート 1)
title: Datadog Cluster Agent のセットアップ
---
Helm チャート v2.7.0 以降または Datadog Operator v0.7.0 以降を使用して Datadog Agent をデプロイする場合、Cluster Agent はデフォルトで有効になっています。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Cluster Agent は、Datadog Operator v1.0.0 以降、デフォルトで有効になっています。Operator は必要な RBAC を作成し、Cluster Agent をデプロイし、Agent DaemonSet の設定を変更します。

これにより、通信を保護するために Cluster Agent と Datadog Agent の両方で共有される `Secret` 内にランダムなトークンも自動的に生成されます。`global.clusterAgentToken` フィールドを設定することで、このトークンを手動で指定できます。あるいは、既存の `Secret` の名前とこのトークンを含むデータキーを参照することで設定できます。

  ```yaml
  apiVersion: datadoghq.com/v2alpha1
  kind: DatadogAgent
  metadata:
    name: datadog
  spec:
    global:
      credentials:
        apiKey: <DATADOG_API_KEY>
      clusterAgentTokenSecret:
        secretName: <SECRET_NAME>
        keyName: <KEY_NAME>
  ```

手動で設定する場合、このトークンは 32 文字の英数字である必要があります。

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/configuration.v2alpha1.md#override
{{% /tab %}}
{{% tab "Helm" %}}

Cluster Agent は、Helm チャート v2.7.0 以降、デフォルトで有効になっています。

古いバージョンで有効にする場合、または `clusterAgent` キーを上書きするカスタムの [datadog-values.yaml][1] を使用している場合は、[datadog-values.yaml][1] ファイルに以下の Cluster Agent 設定を追加して更新します: 

  ```yaml
  clusterAgent:
    # clusterAgent.enabled -- Set this to false to disable Datadog Cluster Agent
    enabled: true
  ```

次に、Datadog Helm チャートをアップグレードします。

これにより、Cluster Agent と Datadog Agent に必要な RBAC ファイルが自動的に更新されます。両方の Agent は同じ API キーを使用します。

これにより、通信を保護するために Cluster Agent と Datadog Agent の両方で共有される `Secret` 内にランダムなトークンも自動的に生成されます。`clusterAgent.token` 設定を使用して、このトークンを手動で指定できます。あるいは、`clusterAgent.tokenExistingSecret` 設定を通じて、`token` 値を含む既存の `Secret` の名前を参照することで設定できます。

手動で設定する場合、このトークンは 32 文字の英数字である必要があります。

[1]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/values.yaml
{{% /tab %}}
{{% tab "手動 (DaemonSet)" %}}

DaemonSet を使用して Datadog Cluster Agent をセットアップするには: 
1. [Cluster Agent の RBAC 権限を設定します](#configure-cluster-agent-rbac-permissions)。
2. [Cluster Agent と Agent 間の通信を保護します](#secure-cluster-agent-to-agent-communication)。
3. [Cluster Agent とそのサービスを作成します](#create-the-cluster-agent-and-its-service)。
4. [Cluster Agent と通信するようにノード Agent を設定します](#configure-datadog-agent-communication)。

### Cluster Agent の RBAC 権限の設定 {#configure-cluster-agent-rbac-permissions}

Datadog Cluster Agent が正常に動作するには、適切な RBAC が必要です: 

1. [Datadog Cluster Agent RBAC フォルダー][1] 内のマニフェストを確認します。**注**: Cluster Agent を使用する場合、ノード Agent は Kubernetes API サーバーとやり取りできず、Cluster Agent のみがやり取りできます。

2. Cluster Agent の RBAC 権限を設定するには、以下のマニフェストを適用します。([ノード Agent の DaemonSet][2] をセットアップした際に、すでに実行済みの場合があります。)

  ```shell
  kubectl apply -f "https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/rbac.yaml"
  kubectl apply -f "https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/cluster-agent-rbac.yaml"
  ```

  これにより、Cluster Agent 用の適切な `ServiceAccount`、`ClusterRole`、`ClusterRoleBinding` が作成され、ノード Agent 用の `ClusterRole` が更新されます。

Azure Kubernetes Service (AKS) を使用している場合、追加の権限が必要になることがあります。[AKS 上の DCA の RBAC][3] に関する FAQ を参照してください。

### Cluster Agent と Agent 間の通信の保護 {#secure-cluster-agent-to-agent-communication}

Datadog Agent と Cluster Agent は、通信を保護するためにトークンを必要とします。このトークンを、Datadog Agent と Cluster Agent の両方が環境変数 `DD_CLUSTER_AGENT_AUTH_TOKEN` で参照できる `Secret` に保存することをお勧めします。これは、一貫性を維持し、`PodSpec` でトークンが読み取られるのを防ぐのに役立ちます。

このトークンを作成するには、次の 1 行のコマンドを実行して、`token` が設定された `datadog-cluster-agent` という名前の `Secret` を生成します。`<TOKEN>` を 32 文字の英数字に置き換えます。
  ```shell
  kubectl create secret generic datadog-cluster-agent --from-literal=token='<TOKEN>' --namespace="default"
  ```
**注:** これにより、デフォルトの名前空間に `Secret` が作成されます。カスタム名前空間を使用している場合は、コマンドを実行する前に名前空間パラメーターを更新します。

Cluster Agent 用に提供されているデフォルトの `cluster-agent-deployment.yaml` は、環境変数設定を使用してこの `Secret` を参照するように構成されています: 
  ```yaml
  - name: DD_CLUSTER_AGENT_AUTH_TOKEN
    valueFrom:
      secretKeyRef:
        name: datadog-cluster-agent
        key: token
  ```

[Datadog Agent の設定][4] を行う際は、この環境変数を (同じ設定を使用して) 構成する必要があります。

### Cluster Agent とそのサービスの作成 {#create-the-cluster-agent-and-its-service}

1. 以下のマニフェストをダウンロードします。

    * [`agent-services.yaml`: The Cluster Agent Service manifest][5]
    * [`secret-api-key.yaml`: Datadog API キーを保持するシークレット][6]
    * [`secret-application-key.yaml`: Datadog アプリケーションキーを保持するシークレット][7]
    * [`cluster-agent-deployment.yaml`: Cluster Agent manifest][8]
    * [`install_info-configmap.yaml`: Install Info Configmap][9]

2. `secret-api-key.yaml` マニフェストで、`PUT_YOUR_BASE64_ENCODED_API_KEY_HERE` を base64 でエンコードされた [Datadog API キー][10] に置き換えます。API キーの base64 バージョンを取得するには、次のコマンドを実行します: 

    ```shell
    echo -n '<Your API key>' | base64
    ```
3. `secrets-application-key.yaml` マニフェストで、`PUT_YOUR_BASE64_ENCODED_APP_KEY_HERE` を base64 でエンコードされた [Datadog アプリケーションキー][11] に置き換えます。
4. デフォルトでは、`cluster-agent-deployment.yaml` マニフェストは `Secret` `datadog-cluster-agent` で以前に作成されたトークンを参照します。このトークンを別の方法で保存している場合は、それに応じて `DD_CLUSTER_AGENT_AUTH_TOKEN` 環境変数を設定します。
5. Cluster Agent デプロイメントで使用するこれらのリソースをデプロイします: 
    ```shell
    kubectl apply -f agent-services.yaml
    kubectl apply -f secret-api-key.yaml
    kubectl apply -f secret-application-key.yaml
    kubectl apply -f install_info-configmap.yaml
    ```
6. 最後に、Datadog Cluster Agent をデプロイします: 
    ```shell
    kubectl apply -f cluster-agent-deployment.yaml
    ```

**注**: Datadog Cluster Agent で、環境変数 `DD_SITE` を Datadog サイトに設定します: {{< region-param key="dd_site" code="true" >}}。デフォルトは `US` サイト `datadoghq.com` です。

### 検証 {#verification}

この時点で、以下のように表示されるはずです。

```shell
kubectl get deploy

NAME                    DESIRED   CURRENT   UP-TO-DATE   AVAILABLE   AGE
datadog-cluster-agent   1         1         1            1           1d

kubectl get secret

NAME                    TYPE                                  DATA      AGE
datadog-cluster-agent   Opaque                                1         1d

kubectl get pods -l app=datadog-cluster-agent

datadog-cluster-agent-8568545574-x9tc9   1/1       Running   0          2h

kubectl get service -l app=datadog-cluster-agent

NAME                    TYPE           CLUSTER-IP       EXTERNAL-IP        PORT(S)          AGE
datadog-cluster-agent   ClusterIP      10.100.202.234   none               5005/TCP         1d
```

**注**: Datadog Agent が既に実行されている場合は、Cluster Agent が起動する前に [Agent の `rbac.yaml` マニフェスト][12] を適用する必要があるかもしれません。

## Datadog Agent の通信の設定 {#configure-datadog-agent-communication}

Datadog Agent の設定を変更して、Datadog Cluster Agent と通信するようにします。

既存の DaemonSet [マニフェストファイル][2] で、環境変数 `DD_CLUSTER_AGENT_ENABLED` を `true` に設定します。次に、[Cluster Agent と Agent 間の通信の保護][13] で使用されているのと同じ構文を使用して、`DD_CLUSTER_AGENT_AUTH_TOKEN` を設定します。

  ```yaml
  - name: DD_CLUSTER_AGENT_ENABLED
    value: "true"
  - name: DD_CLUSTER_AGENT_AUTH_TOKEN
    valueFrom:
      secretKeyRef:
        name: datadog-cluster-agent
        key: token
  ```

これらの設定を適用して DaemonSet を再デプロイすると、Datadog Agent は Cluster Agent と通信できるようになります。完全な例については、提供されている Cluster Agent [`daemonset.yaml` マニフェスト][14] を参照してください。

[1]: https://github.com/DataDog/datadog-agent/tree/main/Dockerfiles/manifests/cluster-agent
[2]: /ja/agent/kubernetes/?tab=daemonset
[3]: /ja/agent/faq/rbac-for-dca-running-on-aks-with-helm/
[4]: /ja/agent/cluster_agent/setup/?tab=daemonset#configure-the-datadog-agent
[5]: https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/agent-services.yaml
[6]: https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/secret-api-key.yaml
[7]: https://raw.githubusercontent.com/DataDog/datadog-agent/main/Dockerfiles/manifests/cluster-agent/secret-application-key.yaml
[8]: https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/cluster-agent-deployment.yaml
[9]: https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/install_info-configmap.yaml
[10]: https://app.datadoghq.com/organization-settings/api-keys
[11]: https://app.datadoghq.com/access/application-keys
[12]: /ja/agent/cluster_agent/setup/?tab=daemonset#configure-rbac-permissions
[13]: /ja/agent/cluster_agent/setup/?tab=daemonset#secure-cluster-agent-to-agent-communication
[14]: https://raw.githubusercontent.com/DataDog/datadog-agent/master/Dockerfiles/manifests/cluster-agent/daemonset.yaml
{{% /tab %}}
{{< /tabs >}}

### 検証 {#verification-1}

次のコマンドを実行して、Datadog Agent ポッドと Cluster Agent ポッドが実行されていることを確認できます: 

```shell
kubectl get pods | grep agent
```

以下のように表示されるはずです。

```shell
datadog-agent-4k9cd                      1/1       Running   0          2h
datadog-agent-4v884                      1/1       Running   0          2h
datadog-agent-9d5bl                      1/1       Running   0          2h
datadog-agent-dtlkg                      1/1       Running   0          2h
datadog-agent-jllww                      1/1       Running   0          2h
datadog-agent-rdgwz                      1/1       Running   0          2h
datadog-agent-x5wk5                      1/1       Running   0          2h
[...]
datadog-cluster-agent-8568545574-x9tc9   1/1       Running   0          2h
```

さらに、[Agent のステータス出力][1] を使用して、Datadog Agent が Cluster Agent に正常に接続されたことを確認できます。

```shell
kubectl exec -it <AGENT_POD_NAME> agent status
[...]
=====================
Datadog Cluster Agent
=====================

  - Datadog Cluster Agent endpoint detected: https://10.104.246.194:5005
  Successfully connected to the Datadog Cluster Agent.
  - Running: 1.11.0+commit.4eadd95
```

Kubernetes イベントが Datadog アカウントに流れ込み始め、Agent によって収集された関連メトリクスには、対応するクラスターレベルのメタデータがタグ付けされます。

## Windows コンテナ {#windows-containers}

Datadog Cluster Agent は、Linux ノードにのみデプロイできます。Windows と Linux が混在する Kubernetes クラスターでは、1 つの Cluster Agent Deployment が Windows ノードと Linux ノードの両方の Agent ポッドを処理します。この構成をデプロイするには、`DatadogAgentProfiles` とともに Datadog Operator を使用するか、連携させた 2 つの Helm チャートのインストールを使用します。

詳細については、[Windows ノードを使用した Kubernetes への Datadog Agent のインストール][2] を参照します。

## AWS マネージドサービスの監視 {#monitoring-aws-managed-services}

Amazon Managed Streaming for Apache Kafka (MSK)、ElastiCache、Relational Database Service (RDS) などの AWS マネージドサービスを監視するには、Helm チャートで `clusterChecksRunner` を設定し、`serviceAccountAnnotation` を通じて IAM (アイデンティティとアクセス管理) ロールが割り当てられた Pod を作成します。次に、`clusterAgent.confd` の下にインテグレーションの設定を指定します。

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
clusterChecksRunner:
  enabled: true
  rbac:
    # clusterChecksRunner.rbac.create -- If true, create & use RBAC resources
    create: true
    dedicated: true
    serviceAccountAnnotations:
      eks.amazonaws.com/role-arn: arn:aws:iam::***************:role/ROLE-NAME-WITH-MSK-READONLY-POLICY
clusterAgent:
  confd:
    amazon_msk.yaml: |-
      cluster_check: true
      instances:
        - cluster_arn: arn:aws:kafka:us-west-2:*************:cluster/gen-kafka/*******-8e12-4fde-a5ce-******-3
          region_name: us-west-2
{{< /code-block >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#agent-information
[2]: /ja/containers/guide/kubernetes-windows-deployments