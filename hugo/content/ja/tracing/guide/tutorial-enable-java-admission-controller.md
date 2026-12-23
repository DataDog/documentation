---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: ドキュメント
  text: 追加の SDK 構成オプション
- link: /tracing/trace_collection/dd_libraries/java/
  tag: ドキュメント
  text: 詳細な SDK セットアップ手順
- link: /tracing/trace_collection/compatibility/java/
  tag: ドキュメント
  text: 自動インスツルメンテーションに対応する Java フレームワーク
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: ドキュメント
  text: トレースとスパンの手動構成
- link: https://github.com/DataDog/dd-trace-java
  tag: ソースコード
  text: トレースライブラリのオープンソースコードリポジトリ
- link: /containers/cluster_agent/troubleshooting/
  tag: ドキュメント
  text: Datadog Cluster Agent のトラブルシューティング
- link: https://www.datadoghq.com/blog/auto-instrument-kubernetes-tracing-with-datadog/
  tag: ブログ
  text: ライブラリインジェクションによる Datadog APM を使用した Kubernetes アプリケーションの自動インスツルメンテーションとトレース
title: チュートリアル - Admission Controller を使用した Java アプリケーションのトレースの有効化
---
## 概要 {#overview}

このチュートリアルでは、Datadog Admission Controller を使用して Java アプリケーションのトレースを有効にする手順を説明します。

ホスト上、コンテナ内、クラウドインフラストラクチャ上、および他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレース有効化チュートリアル][1] を参照します。

Java の包括的なトレース設定に関する一般的なドキュメントについては、[Java アプリケーションのトレース][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントと [組織の API キー][3]
- Git
- Docker
- Curl
- Kubernetes v1.14+

## サンプルアプリケーションのインストール {#install-the-sample-application}

Datadog Admission Controller を使用してアプリをインスツルメントする方法を示すため、このチュートリアルでは Spring で構築された Java アプリを使用します。アプリのコードは、[springblog GitHub リポジトリ][4] にあります。

開始するには、リポジトリをクローンします: 

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/springblog.git
{{< /code-block >}}

このリポジトリには、Docker と Kubernetes で実行できるように事前構成されたマルチサービス Java アプリケーションが含まれています。サンプルアプリは、REST を使用した基本的な Spring アプリです。

## サンプルアプリケーションの起動と実行 {#start-and-run-the-sample-application}

1. springblog リポジトリの `/k8s` サブディレクトリに移動します: 
   {{< code-block lang="shell" >}}
cd springblog/k8s/{{< /code-block >}}

2. `depl.yaml` ファイルを使用してワークロードをデプロイします: 
   {{< code-block lang="shell" >}}
kubectl apply -f ./depl.yaml{{< /code-block >}}

3. 次のコマンドを実行して、アプリケーションが実行中であることを確認します: 
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    次のように表示されます: 

    ```
    NAME                                       READY   STATUS        RESTARTS        AGE
    springback-666db7b6b8-dzv7c                1/1     Terminating   0               2m41s
    springfront-797b78d6db-p5c84               1/1     Terminating   0               2m41s
    ```

    The service is started and listens on port 8080. It exposes an `/upstream` endpoint. 

4. 次の curl コマンドを実行して、通信できることを確認します: 
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream
Quote{type='success', values=Values{id=6, quote='Alea jacta est'}}{{< /code-block >}}

5. トレースを有効にするため、`springblog/k8s` ディレクトリから次のコマンドを実行してアプリケーションを停止します: 
   {{< code-block lang="shell" >}}
kubectl delete -f ./depl-with-lib-inj.yaml{{< /code-block >}}

## Datadog Admission Controller を使用したアプリのインスツルメンテーション {#instrument-your-app-with-datadog-admission-controller}

アプリケーションが動作するようになったら、Datadog Admission Controller を使用してインスツルメントします。コンテナ化された環境では、一般的に次の手順で行います。

1. [Datadog Cluster Agent][5] をインストールします。
2. ポッド定義に [統合サービスタグ][6] を追加します。
3. ライブラリインジェクションのためにポッドに [アノテーション][7] を付けます。
4. ポッドに [ラベル][8] を付けて、Datadog Admission Controller にポッドを変更するよう指示します。

SDK は自動的にインジェクションされるため、追加する必要はありません。まだアプリを再デプロイする必要はありません。このチュートリアルのこのセクションでは、Datadog 変数を追加し、アプリの新しいイメージまたはバージョンをデプロイするプロセスを順を追って説明します。

1. `k8s` サブディレクトリから、`values-with-lib-inj.yaml` 設定ファイルと [Datadog API キー](/account_management/api-app-keys/) を指定し、次のコマンドで Datadog Cluster Agent をインストールします: 
   {{< code-block lang="shell" >}}
helm install datadog-agent -f values-with-lib-inj.yaml --set datadog.site='datadoghq.com' --set datadog.apiKey=$DD_API_KEY datadog/datadog{{< /code-block >}}
    <div class="alert alert-danger">詳細については、<a href="/containers/kubernetes/installation/?tab=helm" target="_blank">Helm を使用した Kubernetes への Datadog Agent のインストール</a>を参照します。</div>

2. 次のコマンドで、Datadog Cluster Agent が実行中であることを確認します: 
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    次のように表示されます: 

    ```
    NAME                                                READY   STATUS    RESTARTS  AGE
    datadog-agent-4s8rb                                 3/3     Running   0	        30s
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0         30s
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0         30s
    ```

3. 次のブロックを [`depl.yaml` ファイル][9] に追加して、ポッドに [統合サービスタグ][6] を追加します: 
   {{< code-block lang="yaml" >}}
labels:
  tags.datadoghq.com/env: "dev"
  tags.datadoghq.com/service: "springfront"
  tags.datadoghq.com/version: "12"{{< /code-block >}}

4. 次のアノテーションをポッドに追加し、Datadog Admission Controller が Java SDK をアプリコンテナに注入するよう構成します: 
   {{< code-block lang="yaml" >}}
annotations:
  admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"{{< /code-block >}}

    `<CONTAINER IMAGE TAG>` を目的のライブラリバージョンに置き換えます。利用可能なバージョンは [Java ソースリポジトリ][14] に記載されています。
   
    <div class="alert alert-danger">以下の <code>latest</code> タグを使用する際は注意してください。ライブラリのメジャーリリースでは破壊的変更が導入される可能性があります。</div>
    
    The final pod definition should look like the excerpt below. See also the full [YAML file][10] in the sample repo. The instructions you added to instrument the app are highlighted:

    {{< highlight yaml "hl_lines=6-8 24-28" >}}
    apiVersion: apps/v1
    kind: Deployment
    metadata:
    name: springfront
    labels:
        tags.datadoghq.com/env: "dev"
        tags.datadoghq.com/service: "springfront"
        tags.datadoghq.com/version: "12"
    spec:
    replicas: 1
    selector:
        matchLabels:
        name: springfront
    minReadySeconds: 15
    strategy:
        type: RollingUpdate
        rollingUpdate:
        maxUnavailable: 1
        maxSurge: 1
    template:
        metadata:
        labels:
            name: springfront
            tags.datadoghq.com/env: "dev"
            tags.datadoghq.com/service: "springfront"
            tags.datadoghq.com/version: "12"
        annotations:
            admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"
    {{< /highlight >}}

6. 次のコマンドを実行してサンプルアプリを起動します: 
   {{< code-block lang="shell" >}}
kubectl apply -f depl-with-lib-inj.yaml{{< /code-block >}}

7. 次のコマンドを実行して、アプリと Agent が実行中であることを確認します: 
   {{< code-block lang="shell" >}}
kubectl get pods{{< /code-block >}}

    次のように表示されます: 

    ```
    NAME                                                READY   STATUS    RESTARTS   AGE
    datadog-agent-4s8rb                                 3/3     Running   0          28m
    datadog-agent-cluster-agent-5666cffc44-d8qxk        1/1     Running   0          28m
    datadog-agent-kube-state-metrics-86f46b8484-mlqp7   1/1     Running   0          28m
    springback-666db7b6b8-sb4tp                         1/1     Running   0          27m
    springfront-797b78d6db-mppbg                        1/1     Running   0          27m
    ```

8. 次のコマンドを実行して、ポッドの詳細を表示します: 
   {{< code-block lang="shell" >}}
kubectl describe pod springfront{{< /code-block >}}

   次のように表示されます: 

    ```
    Events:
    Type    Reason     Age   From               Message
    ----    ------     ----  ----               -------
    Normal  Scheduled  32s   default-scheduler  Successfully assigned default/springfront-797b78d6db-jqjdl to docker-desktop
    Normal  Pulling    31s   kubelet            Pulling image "gcr.io/datadoghq/dd-lib-java-init:latest"
    Normal  Pulled     25s   kubelet            Successfully pulled image "gcr.io/datadoghq/dd-lib-java-init:latest" in 5.656167878s
    Normal  Created    25s   kubelet            Created container datadog-lib-java-init
    Normal  Started    25s   kubelet            Started container datadog-lib-java-init
    Normal  Pulling    25s   kubelet            Pulling image "pejese/springfront:v2"
    Normal  Pulled     2s    kubelet            Successfully pulled image "pejese/springfront:v2" in 22.158699094s
    Normal  Created    2s    kubelet            Created container springfront
    Normal  Started    2s    kubelet            Started container springfront
    ```

    As you can see, an init-container is added to your pod. This container includes the Datadog Java SDKs to a volume mount. Also `JAVA_TOOL_OPTIONS` is modified to include `javaagent`. And Datadog-specific environment variables are added to the container:

    ```
    Environment:
    DD_ENV:              dev
    DD_VERSION:          12
    DD_SERVICE:          springfront
    DD_ENTITY_ID:         (v1:metadata.uid)
    DD_TRACE_AGENT_URL:  unix:///var/run/datadog/apm.socket
    URL:                 http://springback:8088
    JAVA_TOOL_OPTIONS:    -javaagent:/datadog-lib/dd-java-agent.jar
    Mounts:
    /datadog-lib from datadog-auto-instrumentation (rw)
    /var/run/datadog from datadog (rw)
    /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-qvmtk (ro)
    ```

9. ポッドのログを確認し、Datadog SDK がポッドにインジェクションされていることを確認します。例:
   {{< code-block lang="shell" >}}
kubectl logs -f springfront-797b78d6db-jqjdl{{< /code-block >}}

    次のように表示されます: 

    ```
    Defaulted container "springfront" out of: springfront, datadog-lib-java-init (init)
    Picked up JAVA_TOOL_OPTIONS:  -javaagent:/datadog-lib/dd-java-agent.jar
    ```

## Datadog で APM トレースを表示{#view-apm-traces-in-datadog}

1. 次のコマンドを実行します: 
   {{< code-block lang="shell" >}}
curl localhost:8080/upstream{{< /code-block >}}

2. Datadog UI を開き、[Catalog](カタログ) に表示される 2 つのサービスを確認します: 
   {{< img src="tracing/guide/tutorials/tutorial-admission-controller-software-catalog.png" alt="[Catalog] に表示される springback サービスと springfront サービス。" style="width:100%;" >}}

3. [Traces](トレース) を調べ、関連する Service Map を確認します: 
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-traces.png" alt="サービスを表すフレームチャート。" style="width:100%;" >}}
    {{< img src="tracing/guide/tutorials/tutorial-admission-controller-service-map.png" alt="サービスを表すサービスマップ。" style="width:100%;" >}}

## 環境のクリーンアップ{#clean-up-the-environment}

次のコマンドを使用して環境をクリーンアップします。

{{< code-block lang="shell" >}}
kubectl delete -f depl-with-lib-inj.yaml
{{< /code-block >}}

Admission Controller を使用したライブラリインジェクションにより、サービスのインスツルメンテーションが簡素化され、アプリケーションを変更または再構築することなく APM トレースを表示できるようになります。詳細については、[Datadog ライブラリインジェクション][12] を参照します。

## トラブルシューティング {#troubleshooting}
トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードの有効化][13] を参照します。

## 関連ドキュメント {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/java
[3]: /ja/account_management/api-app-keys
[4]: https://github.com/DataDog/springblog
[5]: /ja/containers/cluster_agent
[6]: /ja/getting_started/tagging/unified_service_tagging
[7]: /ja/tracing/trace_collection/library_injection_local
[8]: /ja/tracing/trace_collection/library_injection_local
[9]: https://github.com/DataDog/springblog/blob/main/k8s/depl.yaml
[10]: https://github.com/DataDog/springblog/blob/main/k8s/depl-with-lib-inj.yaml
[11]: https://app.datadoghq.com/services
[12]: /ja/tracing/trace_collection/admission_controller
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: https://github.com/DataDog/dd-trace-java/releases