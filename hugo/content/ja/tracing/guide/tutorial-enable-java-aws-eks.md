---
description: Amazon EKS にデプロイされた Java アプリケーションで Datadog APM の分散トレーシングを有効にするステップバイステップチュートリアル
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: ドキュメント
  text: その他の SDK 設定オプション
- link: /tracing/trace_collection/dd_libraries/java/
  tag: ドキュメント
  text: 詳細な SDK セットアップ手順
- link: /tracing/trace_collection/compatibility/java/
  tag: ドキュメント
  text: 自動インスツルメンテーションでサポートされている Java フレームワーク
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: ドキュメント
  text: トレースとスパンの手動設定
- link: https://github.com/DataDog/dd-trace-java
  tag: ソースコード
  text: トレーシングライブラリのオープンソースコードリポジトリ
title: チュートリアル - AWS Elastic Kubernetes Service 上の Java アプリケーションでのトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、AWS Elastic Kubernetes Service (EKS) のクラスターにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスター内にインストールされています。

ホスト上、コンテナ内、その他のクラウドインフラストラクチャ上、または他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照してください。

Java のトレーシング設定に関する一般的かつ包括的なドキュメントについては、[Java アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントと [組織の API キー][3]
- Git
- Kubectl
- eksctl
- Helm - 以下のコマンドを実行してインストールします: 
  {{< code-block lang="sh" >}}
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh{{< /code-block >}}
  以下のコマンドを実行して Helm を設定します: 
  {{< code-block lang="sh" >}}
helm repo add datadog-crds https://helm.datadoghq.com
helm repo add kube-state-metrics https://prometheus-community.github.io/helm-charts
helm repo add datadog https://helm.datadoghq.com
helm repo update{{< /code-block >}}

## サンプル Kubernetes Java アプリケーションのインストール {#install-the-sample-kubernetes-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-java-host][9] にあります。開始するには、リポジトリをクローンします: 

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Kubernetes クラスター内で実行するように事前設定されたマルチサービス Java アプリケーションが含まれています。このサンプルアプリは、データを追加および変更するための REST API を備えた基本的なメモアプリです。Kubernetes ポッド用のコンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、アプリケーション用のコンテナをビルドする `service-docker-compose-k8s.yaml` ファイルを使用します。

`notes` および `calendar` の各ディレクトリには、Maven または Gradle を使用してアプリケーションをビルドするための 2 セットの Dockerfile があります。このチュートリアルでは Maven ビルドを使用しますが、Gradle の方が使い慣れている場合は、ビルドコマンドを適宜変更して代わりに使用できます。

`notes` アプリ、`calendar` アプリ、および Datadog Agent 用の Kubernetes 設定ファイルは、`kubernetes` ディレクトリにあります。

サンプルアプリケーションを用意するには、`docker` フォルダーからイメージをビルドし、レジストリにアップロードして、`kubernetes` フォルダーから Kubernetes リソースを作成します。

### クラスターの起動 {#starting-the-cluster}

再利用する EKS クラスターがまだない場合は、次のコマンドを実行して作成します。その際、`<CLUSTER_NAME>` を使用する名前に置き換えます: 

{{< code-block lang="sh" >}}
eksctl create cluster --name <CLUSTER_NAME>{{< /code-block >}}

これにより、ポッドをデプロイできるマネージドノードグループを持つ EKS クラスターが作成されます。トラブルシューティングと設定の詳細については、[クラスター作成に関する eksctl ドキュメント][16] を参照します。別の方法 (AWS の Web コンソールなど) で作成したクラスターを使用している場合は、eksctl ドキュメントの説明に従い、クラスターがローカルの `kubeconfig` ファイルに接続されていることを確認します。

クラスターの作成には15〜20分かかる場合があります。クラスターの作成が完了するまでの間、他のステップに進みます。

### アプリケーションイメージのビルドとアップロード {#build-and-upload-the-application-image}

EKS イメージのレジストリである Amazon ECR に慣れていない場合は、[AWS CLI での Amazon ECR の使用][17] を参照すると役立ちます。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します。

1. このコマンドでユーザー名とパスワードを指定して、ECR で認証します: 
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. サンプルアプリの Docker イメージをビルドし、プラットフォーム設定を自分の環境に合わせて調整します: 
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes{{< /code-block >}}

3. コンテナに ECR の宛先を示すタグを付けます: 
   {{< code-block lang="sh" >}}
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes{{< /code-block >}}

4. コンテナを ECR レジストリにアップロードします: 
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

アプリケーションはコンテナ化され、EKS クラスターからプルできるようになりました。

### AWS クラスターのインバウンドセキュリティポリシーの更新 {#update-aws-cluster-inbound-security-policies}

サンプルアプリケーションと通信するには、クラスターのセキュリティルールでポート `30080` と `30090` が開いていることを確認します。

1. [AWS Console](AWS コンソール) を開き、EKS サービス内のデプロイ済みクラスターに移動します。

2. クラスターコンソールで [networking](ネットワーキング) タブを選択し、クラスターのセキュリティグループをクリックします。

3. セキュリティグループの設定で、インバウンドルールを編集します。カスタム TCP トラフィック、ポート範囲 `30060` から `30100`、ソース `0.0.0.0/0` を許可するルールを追加します。

4. ルールを保存します。

### アプリケーションのローカル設定と {#configure-the-application-locally-and-deploy} のデプロイ

1. `kubernetes/notes-app.yaml` を開き、`image` エントリを、上記でコンテナをプッシュした ECR イメージの URL に更新します: 
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: notes-app
          image: <ECR_REGISTRY_URL>:notes
          imagePullPolicy: Always
{{< /code-block >}}

2. `/kubernetes` ディレクトリから、次のコマンドを実行して `notes` アプリをデプロイします: 
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml{{< /code-block >}}

3. アプリを試すには、REST API を呼び出すための外部 IP アドレスを見つける必要があります。まず、次のコマンドで出力される一覧から `notes-app-deploy` ポッドを見つけ、そのノードをメモします: 

   {{< code-block lang="sh" >}}
kubectl get pods -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-pods.png" alt="notes-app-deploy ポッドとその関連ノード名を示す kubectl コマンドの出力" style="width:100%;" >}}

   次に、次のコマンドの出力からそのノード名を見つけ、外部 IP の値をメモします: 

      {{< code-block lang="sh" >}}
kubectl get nodes -o wide{{< /code-block >}}

   {{< img src="tracing/guide/tutorials/tutorial-java-eks-external-ip.png" alt="ノードの外部 IP 値を示す kubectl コマンドの出力" style="width:100%;" >}}

   示されている例では、`notes-app` はノード `ip-192-189-63-129.ec2.internal` 上で実行されており、その外部 IP は `34.230.7.210` です。

3. 別のターミナルを開き、API リクエストを送信してアプリを試します。ノートアプリケーションは、同じコンテナ内で実行されるインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します: 

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`

4. アプリケーションが実行されていることを確認したら、トレーシングを有効にできるように停止します: 
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

## トレーシングの有効化 {#enable-tracing}

動作する Java アプリケーションが用意できたので、トレーシングを有効にするように設定します。

1. Java トレーシングパッケージをプロジェクトに追加します。Datadog Agent は EKS クラスター内で実行されるため、Dockerfile が適切に設定されていることを確認します。追加でインストールするものはありません。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントを解除します: 

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   これにより、Datadog サービスを使用してアプリケーションが自動的にインスツルメントされます。

   <div class="alert alert-danger">これらのサンプルコマンドのフラグ、特にサンプルレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシングの設定</a>を参照します。</div>

3. [ユニバーサルサービスタグ][10] は、Datadog 内で関連付け、検索、フィルタリングができるように、異なるバージョンやデプロイ環境のトレース対象サービスを識別します。統合サービスタグ付けに使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、`DD_VERSION` です。Kubernetesでデプロイされたアプリケーションの場合、これらの環境変数はデプロイメントYAMLファイル内、具体的にはデプロイメントオブジェクト、ポッド仕様、およびポッドコンテナテンプレートに追加できます。

   このチュートリアルでは、`kubernetes/notes-app.yaml`ファイルのデプロイメントオブジェクト、ポッド仕様、およびポッドコンテナテンプレートに、ノートアプリケーション用のこれらの環境変数がすでに定義されています。例：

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

### アプリケーションイメージの再ビルドとアップロード{#rebuild-and-upload-the-application-image}

[以前と同じ手順](#build-and-upload-the-application-image)で、トレースを有効にした状態でイメージを再ビルドします: 
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes{{< /code-block >}}

トレースを有効にしたアプリケーションがコンテナ化され、EKSクラスターからプルできるようになりました。

## Helm を使用した Agent のインストールと実行{#install-and-run-the-agent-using-helm}

次に、エージェントをEKSにデプロイし、インストルメント化されたアプリケーションからトレースデータを収集します。

1. こちら`kubernetes/datadog-values.yaml`を開き、GKE 上のエージェントと APM に必要な最小構成を確認します。この構成ファイルは、次に実行するコマンドで使用されます。

2. `/kubernetes`ディレクトリから、APIキーとクラスター名を入力して次のコマンドを実行します。
   {{< code-block lang="sh" >}}
helm upgrade -f datadog-values.yaml --install --debug latest --set datadog.apiKey=<DD_API_KEY> --set datadog.clusterName=<CLUSTER_NAME> --set datadog.site=datadoghq.com datadog/datadog{{< /code-block >}}

   API キーを公開しない、より安全なデプロイについては、[シークレットの使用に関するガイド][18]を参照します。また、`us1`以外の[Datadog サイト][6]を使用している場合は、`datadoghq.com`を該当するサイトに置き換えます。

## アプリを起動して自動トレースを確認{#launch-the-app-to-see-automatic-tracing}

[以前と同じ手順](#configure-the-application-locally-and-deploy)を使用して、`notes`アプリを`kubectl create -f notes-app.yaml`でデプロイし、実行されているノードの外部IPアドレスを確認します。

アプリの動作を確認するため、curl コマンドをいくつか実行します: 

`curl '<EXTERNAL_IP>:30080/notes'`
: `[]`

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes?id=1'`
: `{"id":1,"description":"hello"}`

`curl '<EXTERNAL_IP>:30080/notes'`
: `[{"id":1,"description":"hello"}]`


少し待ってから、Datadogの[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]に移動すると、API呼び出しに対応するトレースのリストが表示されます。

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APMトレースエクスプローラーに表示されたサンプルアプリのトレース" style="width:100%;" >}}

`h2`はこのチュートリアル用の組み込みインメモリデータベースであり、`notes`はSpring Bootアプリケーションです。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認{#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパン（この場合は、ノートアプリケーションへの初期エントリポイント）です。

バーの幅は、完了までにかかった時間を示します。深い位置にあるバーは、浅い位置にあるバーの存続期間中に完了するスパンを表します。

`POST`トレースのフレームチャートは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST トレースのフレームチャート" style="width:100%;" >}}

`GET /notes`トレースは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET トレースのフレームチャート" style="width:100%;" >}}

### トレース設定 {#tracing-configuration}

Java SDKは、Javaに組み込まれているエージェントおよび監視サポートを使用します。Dockerfile内のフラグ`-javaagent:../dd-java-agent.jar`は、Java SDKがJavaエージェントとして実行できるように、その場所をJVMに伝えます。Javaエージェントの詳細については、[https://www.baeldung.com/java-instrumentation][7]を参照してください。

`dd.trace.sample.rate`フラグは、このアプリケーションのサンプリングレートを設定します。DockerfileのENTRYPOINTコマンドはその値を`1`に設定します。これは、`notes`サービスへの全リクエストの100%が分析と表示のためにDatadogバックエンドに送信されることを意味します。低トラフィックのテストアプリケーションであれば、これで問題ありません。本番環境や高トラフィックの環境では、非常に大量のデータが発生するため、これを行いません。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を選択します。例えば、`-Ddd.trace.sample.rate=0.1` はリクエストの 10% のトレースを Datadog に送信します。[トレースの構成設定][14]と[サンプリングの仕組み][15]について詳しくは、各ガイドを参照します。

コマンドでは、サンプリングレートのフラグが `-jar` フラグより _前_ に指定されていることに注意してください。これはアプリケーションではなく、Java仮想マシンのパラメータであるためです。Javaエージェントをアプリケーションに追加する際は、必ず正しい場所にフラグを指定してください。

## Javaアプリケーションに手動インスツルメンテーションを追加する {#add-manual-instrumentation-to-the-java-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。DatadogのJava DD Trace APIを使用すると、アノテーションやコードを使用して、コード内のスパンを指定できます。

以下の手順では、ビルドスクリプトを変更してJava SDKをダウンロードし、コードにいくつかのアノテーションを追加してサンプルメソッドをトレースする方法を説明します。

1. 現在のアプリケーションのデプロイメントを削除します: 
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml{{< /code-block >}}

2. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードが既に含まれています。

3. 手動トレースをサポートするライブラリのインポート行のコメントを解除します: 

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

4. 2つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、`@Trace` アノテーションを使用し、トレース内の `operationName` や `resourceName` などを指定する方法を示しています: 
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

5. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadogの可視化ツールでスパンとメトリクスを表示するフレームチャートが生成されます。プライベートメソッドを手動でトレースする行のコメントを解除します: 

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
   また、エラーにタグを設定する行のコメントも解除します: 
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

6. `notes/pom.xml`を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Mavenビルドを更新します。`dd-trace-api`ライブラリは`@Trace`アノテーションに使用され、`opentracing-util`と`opentracing-api`は手動でのスパン作成に使用されます。

7. アプリケーションを再ビルドし、[以前と同じ手順](#build-and-upload-the-application-image)に従って ECR にアップロードします。その際、以下のコマンドを実行します: 

   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build notes
docker tag docker-notes:latest <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:notes
{{< /code-block >}}

8. [以前と同じ手順](#configure-the-application-locally-and-deploy)を使用して`notes`アプリを`kubectl create -f notes-app.yaml`でデプロイし、実行されているノードの外部IPアドレスを確認します。

9. いくつかのHTTPリクエスト、具体的にはいくつかの`GET`リクエストを再送信します。
10. トレースエクスプローラーで、新しい`GET`リクエストのいずれかをクリックすると、次のようなフレームチャートが表示されます。

    {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート" style="width:100%;" >}}

    Note the higher level of detail in the stack trace now that the `getAll` function has custom tracing.

    The `privateMethod` around which you created a manual span now shows up as a separate block from the other calls and is highlighted by a different color. The other methods where you used the `@Trace` annotation show under the same service and color as the `GET` request, which is the `notes` application. Custom instrumentation is valuable when there are key parts of the code that need to be highlighted and monitored.

詳細については、[カスタムインスツルメンテーション][12]をお読みください。

## 2 つ目のアプリケーションを追加して分散トレースを確認{#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションをトレースすることはよい出発点ですが、トレースの真価は、リクエストがサービス間をどう流れるかを確認できる点にあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す`calendar`という2つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という 2 つ目のクエリパラメータがあります。`y` に設定すると、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. 以前 Notes アプリに対して行ったように、Dockerfile の起動コマンドに `dd-java-agent` を追加して、`calendar` アプリのトレーシングを設定します。`calendar/dockerfile.calendar.maven` を開くと、すでに `dd-java-agent` をダウンロードしていることがわかります: 

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `calendar/dockerfile.calendar.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">繰り返しになりますが、フラグ、特にサンプリングレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシングの設定</a> を参照します。</div>

3. 両方のアプリケーションをビルドし、ECR にプッシュします。`docker` ディレクトリから、以下を実行します: 
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-k8s.yaml build calendar
docker tag docker-calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:calendar
{{< /code-block >}}

4. `kubernetes/calendar-app.yaml` を開き、前のステップで `calendar` アプリをプッシュした ECR イメージの URL で `image` エントリを更新します: 
   {{< code-block lang="yaml" >}}
    spec:
      containers:
        - name: calendar-app
          image: <ECR_REGISTRY_URL>:calendar
          imagePullPolicy: Always
{{< /code-block >}}

5. カスタムインスツルメンテーションを適用した `notes` と `calendar` の両方のアプリをクラスターにデプロイします: 
   {{< code-block lang="sh" >}}
kubectl create -f notes-app.yaml
kubectl create -f calendar-app.yaml{{< /code-block >}}

6. 以前使用した方法で、`notes` アプリの外部 IP を見つけます。

7. `add_date` パラメータを指定して POST リクエストを送信します: 

`curl -X POST '<EXTERNAL_IP>:30080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`

8. [Trace Explorer](トレースエクスプローラー) で、この最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレームチャート" style="width:100%;" >}}

   `notes` アプリケーションには何も変更を加えていないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しを行うために使用される `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストをリッスンするために使用される Jetty ライブラリの両方を自動的にインスツルメントします。これにより、トレース情報が一方のアプリケーションから他方のアプリケーションに渡され、分散トレースがキャプチャされます。

9. 確認が終わったら、すべてのリソースをクリーンアップし、デプロイメントを削除します: 
   {{< code-block lang="sh" >}}
kubectl delete -f notes-app.yaml
kubectl delete -f calendar-app.yaml{{< /code-block >}}

   クラスターの削除については、[EKS のドキュメント][19]を参照してください。

## トラブルシューティング {#troubleshooting}

トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードの有効化][13]を参照します。

## 詳細情報 {#further-reading}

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
[16]: https://eksctl.io/usage/creating-and-managing-clusters/
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[19]: https://docs.aws.amazon.com/eks/latest/userguide/delete-cluster.html