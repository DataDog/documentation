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
  text: 自動インスツルメンテーションでサポートされている Java フレームワーク
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: ドキュメント
  text: トレースとスパンの手動構成
- link: https://github.com/DataDog/dd-trace-java
  tag: ソースコード
  text: トレーシングライブラリのオープンソースコードリポジトリ
title: チュートリアル - Amazon ECS on Fargate 上の Java アプリケーションでトレーシングを有効にする
---
## 概要 {#overview}

このチュートリアルでは、AWS Elastic Container Service (ECS) と Fargate を使用するクラスターにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスターにインストールされています。

ホスト上、コンテナ内、他のクラウドインフラストラクチャ上、または他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。これらのチュートリアルのうち、コンテナや EKS を使用するものなど一部では、自動インスツルメンテーションとカスタムインスツルメンテーションの間で Datadog に表示される違いについて順を追って説明しています。このチュートリアルでは、カスタムインスツルメンテーションを全面的に適用した例をすぐに扱います。

このチュートリアルでは中級レベルの AWS トピックも使用するため、AWS のネットワークとアプリケーションに関するある程度の知識が必要です。AWS にあまり詳しくなく、Datadog APM セットアップの基本を学習しようとしている場合は、代わりにホストまたはコンテナのチュートリアルのいずれかを使用します。

Java の一般的な包括的なトレーシングセットアップドキュメントについては、[Java アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- Docker
- Terraform
- Amazon ECS
- イメージをホストするための Amazon ECR リポジトリ
- `AdministratorAccess` 権限を持つ AWS IAM ユーザー。アクセスキーとシークレットアクセスキーを使用して、ローカルの認証情報ファイルにプロファイルを追加する必要があります。詳細については、[Using the AWS credentials file and credential Profiles][20] を参照します。

## サンプル Java アプリケーションのインストール {#install-the-sample-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-java-host][9] にあります。開始するには、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービス Java アプリケーションが含まれています。コンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、アプリケーション用のコンテナをビルドする `service-docker-compose-ECS.yaml` ファイルを使用します。

`notes` および `calendar` の各ディレクトリには、Maven または Gradle を使用してアプリケーションをビルドするための 2 組の Dockerfile があります。このチュートリアルでは Maven ビルドを使用しますが、Gradle に慣れている場合は、ビルドコマンドを適宜変更して代わりに使用することもできます。

このサンプルアプリケーションは、`notes` サービス用と `calendar` サービス用の 2 つの API を持つ、シンプルなマルチサービス Java アプリケーションです。`notes` サービスには、インメモリ H2 データベースに保存されたノート用の `GET`、`POST`、`PUT`、および `DELETE` エンドポイントがあります。`calendar` サービスはリクエストを受け取り、ノートで使用するランダムな日付を返すことができます。両方のアプリケーションにはそれぞれ関連付けられた Docker イメージがあり、それぞれに独自のタスクとコンテナを持つ個別のサービスとして Amazon ECS にデプロイします。ECS は、ビルド後のイメージの公開先となるアプリケーションイメージ用リポジトリである ECR からイメージをプルします。

### ECS の初期セットアップ {#initial-ecs-setup}

アプリケーションには、AWS プロファイル (ECS クラスターの作成と ECR からの読み取りに必要な権限が既に設定されているもの)、AWS リージョン、Amazon ECR リポジトリの追加など、いくつかの初期設定が必要です。

`terraform/Fargate/global_constants/variables.tf` を開きます。以下の変数値を、正しい AWS アカウント情報に置き換えます: 

```
output "aws_profile" {
    value = "<AWS_PROFILE>"
    sensitive = true
}

output "aws_region" {
    value = "<AWS_REGION>"
    sensitive = true
}

output "aws_ecr_repository" {
    value = "<AWS_ECR_REPOSITORY_URL>"
    sensitive = true
}
```

### アプリケーションイメージのビルドとアップロード {#build-and-upload-the-application-images}

コンテナイメージのレジストリである Amazon ECR に慣れていない場合は、[Using Amazon ECR with the AWS CLI][17] を読むと役立ちます。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します: 

1. このコマンドでユーザー名とパスワードを指定し、ECR で認証します: 
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. サンプルアプリの Docker イメージをビルドし、プラットフォーム設定を自分の環境に合わせて調整します: 
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. コンテナに ECR の宛先を示すタグを付けます: 
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. コンテナを ECR レジストリにアップロードします: 
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

アプリケーション (トレースが無効な状態) がコンテナ化され、ECS からプルできるようになりました。


### アプリケーションのデプロイ {#deploy-the-application}

アプリケーションを起動し、トレースなしでいくつかリクエストを送信します。アプリケーションの動作を確認したら、SDK と Datadog Agent を使用してインスツルメンテーションを行います。

まず、Terraform スクリプトを使用して Amazon ECS にデプロイします: 

1. `terraform/Fargate/Uninstrumented` ディレクトリから、次のコマンドを実行します: 

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **注**: `terraform apply` コマンドが CIDR ブロックのメッセージを返す場合、IP アドレスを取得するスクリプトがローカルマシンで機能していません。これを修正するには、`terraform/Fargate/Uninstrumented/security.tf` ファイルで値を手動で設定します。`load_balancer_security_group` の `ingress` ブロック内で、どちらの `cidr_blocks` 行をコメントアウトするかを切り替え、コメントを解除した例の行をマシンの IP4 アドレスに更新します。

2. ロードバランサーの DNS 名をメモします。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。インスタンスが起動するまで数分待ちます。

3. 別のターミナルを開き、API リクエストを送信してアプリを動かします。このメモアプリケーションは、同じコンテナ内で実行されているインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します: 

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      このコマンドは、`notes` サービスと `calendar` サービスの両方を呼び出します。

4. アプリケーションが動作していることを確認したら、次のコマンドを実行してアプリケーションを停止し、AWS リソースをクリーンアップして、トレースを有効にできるようにします: 
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## トレースの有効化 {#enable-tracing}

Java アプリケーションが動作するようになったので、トレースを有効にするように設定します。

1. Dockerfile を編集して、アプリケーションがトレースを生成するために必要な Java トレースパッケージを追加します。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントを解除します: 

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレースなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレースを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   もう一方のサービス `calendar` でも、この手順を繰り返します。`calendar/dockerfile.calendar.maven` を開き、トレースなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレースを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   これで、両方のサービスで自動インスツルメンテーションが有効になります。

   <div class="alert alert-warning">これらのサンプルコマンドのフラグ、特にサンプルレートは、このチュートリアル以外の環境では必ずしも適切とは限りません。実際の環境で使用するものについては、<a href="#tracing-configuration">トレース設定</a>を参照します。</div>

3. 自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Java DD Trace API を使用すると、アノテーションやコードを使用してコード内のスパンを指定できます。いくつかのサンプルメソッドをトレースするために、コードにアノテーションを追加します。

   `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードが既に含まれています。

4. 手動トレースをサポートするライブラリをインポートする行のコメントを解除します。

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

5. 2つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、`@Trace` アノテーションを使用して、トレース内の `operationName` や `resourceName` などの要素を指定する方法を示しています。
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadogの可視化ツールでスパンとメトリクスを表示するフレームチャートが生成されます。プライベートメソッドを手動でトレースする行のコメントを解除します。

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
   また、エラーにタグを設定する行のコメントも解除します。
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

7. `notes/pom.xml`を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Mavenビルドを更新します。`dd-trace-api` ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。

8. どこかにインストールするのではなく、各 AWS タスクの横にあるコンテナに Agent を追加する形で、`notes` と `calendar` の各タスク定義に Datadog Agent を追加します。`terraform/Fargate/Instrumented/main.tf`を開くと、このサンプルには ECS Fargate で Datadog Agent を実行してトレースを収集するために必要な基本設定(API キー(次のステップで設定します)、ECS Fargate の有効化、APM の有効化)が既に含まれていることがわかります。定義は`notes`タスクと`calendar`タスクの両方で提供されています。

9. API キー変数に値を指定します。`terraform/Fargate/global_constants/variables.tf`を開いて `output "datadog_api_key"` セクションのコメントを解除し、組織の Datadog API キーを指定します。

10. [Universal Service Tags][10] は、異なるバージョンやデプロイ環境にわたるトレース対象のサービスを識別し、Datadog 内での関連付けや検索、フィルタリングを可能にします。Unified Service Tagging に使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、`DD_VERSION` です。ECS にデプロイされたアプリケーションでは、これらの環境変数をコンテナのタスク定義内で設定します。

    このチュートリアルでは、`/terraform/Fargate/Instrumented/main.tf` ファイルに notes アプリケーションと calendar アプリケーション用の環境変数が既に定義されています。例えば、`notes` の場合は次のとおりです。

    ```yaml
    ...

       name : "notes",
       image : "${module.settings.aws_ecr_repository}:notes",
       essential : true,
       portMappings : [
         {
           containerPort : 8080,
           hostPort : 8080
         }
       ],
       memory : 512,
       cpu : 256,
       environment : [
         {
           name : "CALENDAR_HOST",
           value : "calendar.apmlocaljava"
         },
         {
           name : "DD_SERVICE",
           value : "notes"
         },
         {
           name : "DD_ENV",
           value : "dev"
         },
         {
           name : "DD_VERSION",
           value : "0.0.1"
         }
       ],
       dockerLabels : {
         "com.datadoghq.tags.service" : "notes",
         "com.datadoghq.tags.env" : "dev",
         "com.datadoghq.tags.version" : "0.0.1"
       },
       ...
    ```
    And for `calendar`:

    ```yaml
     ...
        name : "calendar",
        image : "${module.settings.aws_ecr_repository}:calendar",
        essential : true,
        environment : [
          {
            name : "DD_SERVICE",
            value : "calendar"
          },
          {
            name : "DD_ENV",
            value : "dev"
          },
          {
            name : "DD_VERSION",
            value : "0.0.1"
          }
       ],
       dockerLabels : {
         "com.datadoghq.tags.service" : "calendar",
         "com.datadoghq.tags.env" : "dev",
         "com.datadoghq.tags.version" : "0.0.1"
       },
      ...
     ```

    You can also see that Docker labels for the same Universal Service Tags `service`, `env`, and `version` values are set. This allows you also to get Docker metrics once your application is running.

### トレース設定{#tracing-configuration}

Java SDK は、Java の組み込みエージェントおよび監視サポートを使用します。Dockerfile 内の `-javaagent:../dd-java-agent.jar` フラグは、Java SDK を Java Agent として実行できるように、その場所を JVM に伝えます。Java Agent の詳細については、[https://www.baeldung.com/java-instrumentation][7] を参照します。

`dd.trace.sample.rate` フラグは、このアプリケーションのサンプルレートを設定します。Dockerfile の ENTRYPOINT コマンドはその値を `1` に設定し、すべてのサービスリクエストの 100% を分析と表示のために Datadog バックエンドに送信します。低トラフィックのテストアプリケーションであれば、これで問題ありません。本番環境や高トラフィックの環境では、非常に大量のデータが発生するため、これを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を選択します。例えば、`-Ddd.trace.sample.rate=0.1` はリクエストの 10% のトレースを Datadog に送信します。[トレーシング設定][14]と[サンプリングメカニズム][15]の詳細を参照します。

コマンド内では、サンプリングレートのフラグが `-jar` フラグの _前_ にあることに注意してください。これはアプリケーションではなく、Java仮想マシンのパラメーターであるためです。Javaエージェントをアプリケーションに追加する際は、必ず正しい場所にフラグを指定してください。

### アプリケーションイメージの再ビルドとアップロード{#rebuild-and-upload-the-application-image}

[以前と同じ手順](#build-and-upload-the-application-images)で、トレーシングを有効にしたイメージを再ビルドします: 
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

トレーシングが有効なマルチサービスアプリケーションがコンテナ化され、ECSからプルできるようになりました。

## アプリを起動してトレースを確認{#launch-the-app-to-see-traces}

アプリケーションを再デプロイし、API を呼び出します: 

1. [以前と同じ terraform コマンド](#deploy-the-application)を使用し、インスツルメンテーションを追加した設定ファイルでアプリケーションを Amazon ECS に再デプロイします。`terraform/Fargate/Instrumented` ディレクトリから、次のコマンドを実行します: 

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへのAPI呼び出しで使用します。

3. インスタンスが起動するまで数分待ちます。アプリケーションのコンテナの準備が完了するまで数分待ちます。curl コマンドをいくつか実行して、インスツルメンテーションを追加したアプリを操作します: 

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : このコマンドは、`notes` サービスと `calendar` サービスの両方を呼び出します。

4. 少し待ってから、Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer に表示されたサンプルアプリのトレース" style="width:100%;" >}}

   `h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースを確認する{#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンの完了前に発生した他のスパンを示すフレームチャートが表示されます。グラフの上部にあるバーは、前の画面で選択したスパンです（この場合は、ノートアプリケーションへの最初のエントリポイント）。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

[Trace Explorer](トレースエクスプローラー) で `GET` リクエストのいずれかをクリックすると、次のようなフレームチャートが表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート。" style="width:100%;" >}}

手動スパンを作成した`privateMethod`は、他の呼び出しとは別のブロックとして表示され、異なる色で強調表示されます。`@Trace`アノテーションを使用した他のメソッドは、`notes`アプリケーションである`GET`リクエストと同じサービスおよび色で表示されます。カスタムインスツルメンテーションは、コードの重要な部分を強調表示して監視する必要がある場合に役立ちます。

詳細については、[カスタムインスツルメンテーション][12]を参照します。

単一のサービスのトレースは良い出発点ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは_分散トレーシング_と呼ばれます。ノートに日付を追加した最後の API 呼び出しのトレースをクリックして、2 つのサービス間の分散トレースを確認します: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレームチャート" style="width:100%;" >}}

`notes`アプリケーションには何も変更を加えていないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しに使用する `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストを待ち受けるために使用する Jetty ライブラリの両方を自動的にインスツルメントします。これにより、トレース情報が一方のアプリケーションからもう一方のアプリケーションに渡され、分散トレースがキャプチャされます。

確認が終わったら、すべてのリソースをクリーンアップし、デプロイメントを削除します: 

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## トラブルシューティング{#troubleshooting}

トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細は、[デバッグモードを有効にする][13] を参照します。

## 関連情報{#further-reading}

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
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials-profiles.html