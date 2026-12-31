---
description: Google Kubernetes Engine にデプロイされた Java アプリケーションで Datadog APM による分散トレーシングを有効にするステップごとのチュートリアル
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: ドキュメント
  text: その他の SDK 構成オプション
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
  text: トレーシングライブラリのオープンソースコードリポジトリ
title: チュートリアル - Google Kubernetes Engine 上の Java アプリケーションでのトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、Google Kubernetes Engine (GKE) 上のクラスターにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスター内にインストールされています。

ホスト上、コンテナ内、その他のクラウドインフラストラクチャ上、または他の言語で記述されたアプリケーションでのシナリオについては、[トレーシングの有効化に関するその他のチュートリアル][1]を参照します。

Java のトレーシング設定に関する包括的な一般ドキュメントについては、[Java アプリケーションのトレーシング][2]を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントと[組織の API キー][3]
- Git
- Kubectl
- GCloud - `USE_GKE_GCLOUD_AUTH_PLUGIN` 環境変数を設定し、次のコマンドを実行して GCloud プロジェクトの追加プロパティを構成します:
  {{< code-block lang="sh" >}}
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
gcloud config set project <PROJECT_NAME>
gcloud config set compute/zone <COMPUTE_ZONE>
gcloud config set compute/region <COMPUTE_REGION>{{< /code-block >}}
- Helm - 次のコマンドを実行してインストールします:
  {{< code-block lang="sh" >}}
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh{{< /code-block >}}
  次のコマンドを実行して Helm を設定します:
  {{< code-block lang="sh" >}}
helm repo add datadog-crds https://helm.datadoghq.com
helm repo add kube-state-metrics https://prometheus-community.github.io/helm-charts
helm repo add datadog https://helm.datadoghq.com
helm repo update{{< /code-block >}}

## サンプル Kubernetes Java アプリケーションのインストール {#install-the-sample-kubernetes-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-java-host][9] にあります。開始するには、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Kubernetes クラスター内で実行するように事前設定されたマルチサービス Java アプリケーションが含まれています。このサンプルアプリは、データの追加や変更を行うための REST API を備えた基本的なメモアプリです。Kubernetes ポッド用のコンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、アプリケーションのコンテナをビルドする `service-docker-compose-k8s.yaml` ファイルを使用します。

`notes` と `calendar` の各ディレクトリには、Maven または Gradle を使用してアプリケーションをビルドするための Dockerfile が 2 セットあります。このチュートリアルでは Maven ビルドを使用しますが、Gradle に慣れている場合は、ビルドコマンドを適宜変更して代わりに Gradle を使用することもできます。

`notes` アプリ、`calendar` アプリ、および Datadog Agent の Kubernetes 設定ファイルは、`kubernetes` ディレクトリにあります。

サンプルアプリケーションを取得するには、`docker` フォルダーからイメージをビルドし、レジストリにアップロードして、`kubernetes` フォルダーから Kubernetes リソースを作成します。

### クラスターの起動 {#starting-the-cluster}

1. 再利用する GKE クラスターがまだない場合は、`<VARIABLES>` を使用する値に置き換え、次のコマンドを実行してクラスターを作成します:

   {{< code-block lang="sh" >}}
gcloud container clusters create <CLUSTER_NAME> --num-nodes=1 --network=<NETWORK> --subnetwork=<SUBNETWORK>{{< /code-block >}}

   **注**: 利用可能なネットワークとサブネットワークの一覧を表示するには、次のコマンドを使用します:
   {{< code-block lang="sh" >}}
gcloud compute networks subnets list{{< /code-block >}}

2. 次のコマンドを実行して、クラスターに接続します。

   {{< code-block lang="sh" >}}
gcloud container clusters get-credentials <CLUSTER_NAME>
gcloud config set container/cluster <CLUSTER_NAME>{{< /code-block >}}

3. デプロイするアプリケーションとの通信を容易にするため、[ネットワークのファイアウォールルールを編集し][17]、GKE クラスターがポート `30080` と `30090` で TCP トラフィックを許可するようにします。

### アプリケーションイメージのビルドとアップロード {#build-and-upload-the-application-image}

Google Container Registry (GCR) に慣れていない場合は、[Container Registry のクイックスタート][16]を読むと役立つ場合があります。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します:

1. 次のコマンドを実行して GCR で認証します:
   {{< code-block lang="sh" >}}
gcloud auth configure-docker{{< /code-block >}}

2. プラットフォーム設定を環境に合わせて調整し、サンプルアプリの Docker イメージをビルドします:
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. コンテナに GCR の宛先を示すタグを付けます:
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

4. コンテナを GCR レジストリにアップロードします:
   {{< code-block lang="sh" >}}
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

アプリケーションはコンテナ化され、GKE クラスターからプルできるようになりました。

### アプリケーションのローカル設定とデプロイ {#configure-the-application-locally-and-deploy}

1. `kubernetes/notes-app.yaml` を開き、`image` エントリを、上記のステップ 4 でコンテナをプッシュした GCR イメージの URL に更新します:
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: gcr.io/<PROJECT_ID>/notes-tutorial:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. `/kubernetes` ディレクトリから、次のコマンドを実行して `notes` アプリをデプロイします:
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. アプリを試すには、REST API を呼び出すためにアプリの外部 IP アドレスが必要です。まず、次のコマンドの出力一覧で `notes-app-deploy` ポッドを見つけ、そのノードをメモします:

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-pods.png" alt="notes-app-deploy ポッドとそれに対応するノード名を示す kubectl コマンドの出力" style="width:100%;" >}}

   次に、次のコマンドの出力からそのノード名を見つけ、外部 IP の値をメモします:

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-gke-external-ip.png" alt="ノードの外部 IP 値を示す kubectl コマンドの出力" style="width:100%;" >}}

   示されている例では、`notes-app` はノード `gke-java-tracing-gke-default-pool-ccbd5526-dd3d` で実行されており、その外部 IP は `35.196.6.199` です。

3. 別のターミナルを開き、API リクエストを送信してアプリを試します。notes アプリケーションは、同じコンテナで実行されるインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します:

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. アプリケーションの動作を確認したら、トレーシングを有効にするためにアプリケーションを停止します:
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## トレーシングの有効化 {#enable-tracing}

Java アプリケーションが動作するようになったので、トレーシングを有効にするよう設定します。

1. プロジェクトに Java トレーシングパッケージを追加します。Agent は GKE クラスター内で実行されるため、Dockerfile が適切に設定されていることを確認します。追加のインストールは不要です。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントを解除します:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   これにより、Datadog のサービスを使用してアプリケーションが自動的にインスツルメント化されます。

   <div class="alert alert-danger">これらのサンプルコマンドのフラグ、特にサンプリングレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシング構成</a>を参照します。</div>

3. [Universal Service Tags][10] は、異なるバージョンやデプロイ環境にあるトレース対象のサービスを識別し、Datadog 内で関連付けて検索やフィルタリングに使用できるようにします。Unified Service Tagging に使用する 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、`DD_VERSION` です。Kubernetes でデプロイしたアプリケーションの場合、これらの環境変数はデプロイメント YAML ファイル内のデプロイメントオブジェクト、ポッド仕様、ポッドコンテナテンプレートに追加できます。

   このチュートリアルでは、`kubernetes/notes-app.yaml` ファイルに、notes アプリケーションのデプロイメントオブジェクト、ポッド仕様、ポッドコンテナテンプレートに使用するこれらの環境変数がすでに定義されています。例を以下に示します:

   ```yaml
   ...
   spec:
     replicas: 1
     selector:
       matchLabels:
         name: notes-app-pod
         app: java-tutorial-app
     template:
       metadata:
         name: notes-app-pod
         labels:
           name: notes-app-pod
           app: java-tutorial-app
           tags.datadoghq.com/env: "dev"
           tags.datadoghq.com/service: "notes"
           tags.datadoghq.com/version: "0.0.1"
      ...
   ```

### アプリケーションイメージの再ビルドとアップロード {#rebuild-and-upload-the-application-image}

`docker` ディレクトリで [以前と同じ手順](#build-and-upload-the-application-image)を使用し、トレーシングを有効にしたイメージを再ビルドします:
{{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest gcr.io/<PROJECT_ID>/notes-tutorial:notes
docker push gcr.io/<PROJECT_ID>/notes-tutorial:notes{{< /code-block >}}

トレーシングが有効なアプリケーションはコンテナ化されており、GKE クラスターからプルできます。

## Helm を使用した Agent のインストールと実行{#install-and-run-the-agent-using-helm}

次に、Agent を GKE にデプロイして、インストルメント化されたアプリケーションからトレースデータを収集します。

1. GKE 上の Agent および APM に必要な最小限の構成を確認するには、`kubernetes/datadog-values.yaml` を開きます。この構成ファイルは、次に実行するコマンドで使用されます。

2. `/kubernetes` ディレクトリから、API キーとクラスター名を指定して、次のコマンドを実行します。
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   API キーを公開しない、より安全なデプロイメントについては、[シークレットの使用に関するこのガイド][18]をお読みください。また、`us1` 以外の [Datadog サイト][6] を使用している場合は、`datadoghq.com` を該当するサイトに置き換えます。
## アプリの起動と自動トレースの確認{#launch-the-app-to-see-automatic-tracing}

[以前と同じ手順](#configure-the-application-locally-and-deploy)に従って、`notes` アプリを `kubectl create -f notes-app.yaml` でデプロイし、アプリが実行されているノードの外部 IP アドレスを調べます。

curl コマンドをいくつか実行して、アプリを試します。

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


少し待ってから、Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます。

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer に表示されたサンプルアプリのトレース" style="width:100%;" >}}

`h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認{#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了するまでに発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイント)。

バーの幅は、完了までにかかった時間を示しています。下位のバーは、上位のバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームチャートは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST トレースのフレームチャート" style="width:100%;" >}}

`GET /notes` トレースは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET トレースのフレームチャート" style="width:100%;" >}}

### トレーシング設定{#tracing-configuration}

Java SDK は、Java の組み込みエージェントおよびモニタリングサポートを使用します。Dockerfile 内のフラグ `-javaagent:../dd-java-agent.jar` は、Java Agent として実行できるように、Java SDK の場所を JVM に伝えます。Java Agent の詳細については、[https://www.baeldung.com/java-instrumentation][7]をご覧ください。

`dd.trace.sample.rate` フラグは、このアプリケーションのサンプルレートを設定します。Dockerfile の ENTRYPOINT コマンドではその値が `1` に設定されており、`notes` サービスへの全リクエストの 100% が分析および表示のために Datadog バックエンドに送信されます。低トラフィックのテストアプリケーションであれば、これで問題ありません。非常に大量のデータが発生するため、本番環境や高トラフィックの環境ではこれを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を選択します。例えば、`-Ddd.trace.sample.rate=0.1` はリクエストの 10% のトレースを Datadog に送信します。[トレーシング設定][14]および[サンプリングメカニズム][15]の詳細をご覧ください。

コマンド内のサンプリングレートフラグは、`-jar` フラグの _前_ に記述されていることに注意してください。これはアプリケーションではなく、Java 仮想マシンのパラメータであるためです。Java Agent をアプリケーションに追加する際は、フラグを正しい位置に指定してください。

## Java アプリケーションへの手動インスツルメンテーションの追加{#add-manual-instrumentation-to-the-java-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Java DD Trace API を使用すると、アノテーションやコードを使用して、コード内のスパンを指定できます。

以下の手順では、ビルドスクリプトを変更して Java SDK をダウンロードし、コードにいくつかのアノテーションを追加してサンプルメソッドをトレースする方法を説明します。

1. 現在のアプリケーションデプロイメントを削除します。
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java` を開きます。この例には、コード上でカスタムトレーシングを設定するさまざまな方法を示す、コメントアウトされたコードが既に含まれています。

3. 手動トレースをサポートするためにライブラリをインポートする行のコメントを解除します。

   ```java
   import datadog.trace.api.Trace;
   import datadog.trace.api.DDTags;
   import io.opentracing.Scope;
   import io.opentracing.Span;
   import io.opentracing.Tracer;
   import io.opentracing.tag.Tags;
   import io.opentracing.util.GlobalTracer;
   import java.io.PrintWriter;
   import java.io.StringWriter
   ```

4. 2つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、トレース内の `operationName` や `resourceName` などの項目を指定するための `@Trace` アノテーションの使用例を示しています。
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadog の可視化でスパンとメトリクスを示すフレームチャートが表示されます。プライベートメソッドを手動でトレースする行のコメントを解除します。

   ```java
           Tracer tracer = GlobalTracer.get();
           // Tags can be set when creating the span
           Span span = tracer.buildSpan("manualSpan1")
               .withTag(DDTags.SERVICE_NAME, "NotesHelper")
               .withTag(DDTags.RESOURCE_NAME, "privateMethod1")
               .start();
           try (Scope scope = tracer.activateSpan(span)) {
               // Tags can also be set after creation
               span.setTag("postCreationTag", 1);
               Thread.sleep(30);
               Log.info("Hello from the custom privateMethod1");
   ```
   また、エラーにタグを設定する行も同様です。
   ```java
        } catch (Exception e) {
            // Set error on span
            span.setTag(Tags.ERROR, true);
            span.setTag(DDTags.ERROR_MSG, e.getMessage());
            span.setTag(DDTags.ERROR_TYPE, e.getClass().getName());

            final StringWriter errorString = new StringWriter();
            e.printStackTrace(new PrintWriter(errorString));
            span.setTag(DDTags.ERROR_STACK, errorString.toString());
            Log.info(errorString.toString());
        } finally {
            span.finish();
        }
   ```

6. `notes/pom.xml` を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Maven ビルドを更新します。`dd-trace-api` ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。

7. [以前と同じ手順](#build-and-upload-the-application-image)に従い、`docker` ディレクトリで以下のコマンドを実行して、アプリケーションを再ビルドし、GCR にアップロードします。

   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest  gcr.io/<PROJECT_NAME>/notes-tutorial:notes
docker push gcr.io/<PROJECT_NAME>/notes-tutorial:notes
{{< /code-block >}}

8. [以前と同じ手順](#configure-the-application-locally-and-deploy)に従って、`notes` アプリを `kubectl create -f notes-app.yaml` でデプロイし、アプリが実行されているノードの外部 IP アドレスを調べます。

9. HTTP リクエスト、特に `GET` リクエストをいくつか再送信します。
10. [Trace Explorer](トレースエクスプローラー) で、新しい `GET` リクエストのいずれかをクリックし、このようなフレームチャートを確認します。

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート" style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

詳細については、[カスタムインスツルメンテーション][12]をお読みください。

## 分散トレースを確認するための 2 つ目のアプリケーションの追加{#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションをトレースすることは素晴らしい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは _分散トレース_ と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar` という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という名前の 2 番目のクエリパラメータがあります。それが `y` に設定されている場合、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. ノートアプリで以前行ったように、Dockerfile の起動コマンドに `dd-java-agent` を追加して、トレーシング用に `calendar` アプリを構成します。`calendar/dockerfile.calendar.maven` を開き、すでに `dd-java-agent` をダウンロードするようになっていることを確認します。

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `calendar/dockerfile.calendar.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します。

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">繰り返しになりますが、フラグ、特にサンプルレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシング構成</a>を参照します。</div>

3. 両方のアプリケーションをビルドし、GCR に公開します。`docker`ディレクトリから、以下を実行します。
   {{< code-block lang="sh" >}}
gcloud auth configure-docker
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest  gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar
docker push gcr.io/<PROJECT_NAME>/calendar-tutorial:calendar{{< /code-block >}}

4. `kubernetes/calendar-app.yaml` を開き、前のステップで `calendar` アプリをプッシュした GCR イメージの URL を使って `image` エントリを更新します。
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: gcr.io/<PROJECT_ID>/calendar-tutorial:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. `kubernetes` ディレクトリから、カスタムインスツルメンテーションを追加した `notes` アプリと `calendar` アプリの両方をクラスターにデプロイします。
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. 以前使用した方法で、`notes` アプリの外部 IP を見つけます。

7. `add_date` パラメータを指定して POST リクエストを送信します。

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. [Trace Explorer](トレースエクスプローラー) で、この最新のトレースをクリックし、2 つのサービス間の分散トレースを確認します。

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレイムチャート" style="width:100%;" >}}

   `notes` アプリケーションには何も変更を加えていないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しに使用する `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストをリッスンするために使用する Jetty ライブラリの両方を自動的に計測します。これにより、トレース情報が一方のアプリケーションからもう一方のアプリケーションに渡され、分散トレースがキャプチャされます。

9. 探索が完了したら、すべてのリソースをクリーンアップし、デプロイメントを削除します。
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   クラスターの削除に関する情報については、[GKE のドキュメント][19]を参照してください。

## トラブルシューティング {#troubleshooting}

トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードを有効にする][13]を参照します。
## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/java/
[3]: /ja/account_management/api-app-keys/
[4]: /ja/tracing/trace_collection/compatibility/java/
[6]: /ja/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[7]: https://www.baeldung.com/java-instrumentation
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /ja/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/java/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ja/tracing/trace_collection/library_config/java/
[15]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[16]: https://cloud.google.com/container-registry/docs/quickstart
[17]: https://cloud.google.com/kubernetes-engine/docs/how-to/private-clusters#add_firewall_rules
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://cloud.google.com/kubernetes-engine/docs/how-to/deleting-a-cluster