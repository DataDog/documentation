---
description: EC2 起動タイプを使用して Amazon ECS にデプロイされた Java アプリケーションの分散トレーシングを有効にするためのステップバイステップチュートリアル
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
title: チュートリアル - EC2 起動タイプを使用した Amazon ECS 上の Java アプリケーションのトレーシング有効化
---
## 概要 {#overview}

このチュートリアルでは、AWS Elastic Container Service (ECS) 上のクラスターにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスターにインストールされています。

ホスト上、コンテナ内、他のクラウドインフラストラクチャ上、および他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。これらの他のチュートリアルのうち、コンテナや EKS を使用するものなどでは、自動インスツルメンテーションとカスタムインスツルメンテーションの間で Datadog に表示される違いについて説明しています。このチュートリアルでは、カスタムインスツルメンテーションを全面的に施した例を直接扱います。

このチュートリアルでは中級レベルの AWS トピックも使用するため、AWS のネットワークとアプリケーションに関するある程度の知識が必要です。AWS にあまり詳しくなく、Datadog APM セットアップの基本を学習しようとしている場合は、代わりにホストまたはコンテナのチュートリアルのいずれかを使用します。

Java のトレーシング設定に関する包括的なドキュメントについては、[Java アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- Docker
- Terraform
- Amazon ECS
- イメージをホストするための AWS ECR リポジトリ
- `AdministratorAccess` 権限を持つ AWS IAM ユーザーアクセスキーとシークレットアクセスキーを使用して、ローカルの認証情報ファイルにプロファイルを追加する必要があります。詳細については、[AWS 認証情報ファイルと認証情報プロファイルの使用][20] をお読みください。

## サンプル Java アプリケーションのインストール {#install-the-sample-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-java-host][9] にあります。開始するには、リポジトリをクローンします:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービス Java アプリケーションが含まれています。コンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、アプリケーションのコンテナをビルドする `service-docker-compose-ECS.yaml` ファイルを使用します。

`notes` および `calendar` の各ディレクトリには、Maven または Gradle を使用してアプリケーションをビルドするための Dockerfile が 2 セットあります。このチュートリアルでは Maven ビルドを使用しますが、Gradle の方が使い慣れている場合は、ビルドコマンドを適宜変更して代わりに使用することもできます。

サンプルアプリケーションは、`notes` サービス用と `calendar` サービス用の 2 つの API を持つシンプルなマルチサービス Java アプリケーションです。`notes` サービスには、インメモリ H2 データベースに保存されたノート用の `GET`、`POST`、`PUT`、および `DELETE` エンドポイントがあります。`calendar` サービスは、リクエストを受け取り、ノートで使用するランダムな日付を返すことができます。両方のアプリケーションにはそれぞれ対応する Docker イメージがあり、各アプリケーションを独自のタスクとコンテナを持つ個別のサービスとして Amazon ECS にデプロイします。ECS は、ビルド後にイメージを公開するアプリケーションイメージのリポジトリである ECR からイメージをプルします。

### ECS の初期セットアップ {#initial-ecs-setup}

アプリケーションには、AWS プロファイル (ECS クラスターの作成と ECR からの読み取りに必要な権限がすでに設定されているもの)、AWS リージョン、および AWS ECR リポジトリの追加を含む、いくつかの初期設定が必要です。

`terraform/EC2/global_constants/variables.tf` を開きます。以下の変数値を、正しい AWS アカウント情報に置き換えます:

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

コンテナイメージのレジストリである Amazon ECR に慣れていない場合は、[AWS CLI を使用した Amazon ECR の利用][17] を読むと役立ちます。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します:

1. このコマンドでユーザー名とパスワードを指定して、ECR で認証します:
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. サンプルアプリの Docker イメージをビルドし、プラットフォーム設定を自身の環境に合わせて調整します:
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. コンテナに ECR の宛先を指定してタグを付けます:
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. コンテナを ECR レジストリにアップロードします:
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

アプリケーション (トレーシングは有効になっていません) はコンテナ化され、ECS がプルできる状態になっています。


### アプリケーションのデプロイ {#deploy-the-application}

アプリケーションを起動し、トレーシングなしでいくつかリクエストを送信します。アプリケーションの動作を確認したら、SDK と Datadog Agent を使用してインストルメンテーションを行います。

まず、Terraform スクリプトを使用して Amazon ECS にデプロイします:

1. `terraform/EC2/deployment` ディレクトリから、次のコマンドを実行します:

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **注**: `terraform apply` コマンドが CIDR ブロックのメッセージを返す場合、IP アドレスを取得するスクリプトがローカルマシンで機能していません。これを修正するには、`terraform/EC2/deployment/security.tf` ファイルで値を手動で設定します。`load_balancer_security_group` の `ingress` ブロック内で、コメントアウトする `cidr_blocks` 行を切り替え、コメントアウトを解除したサンプル行を、お使いのマシンの IP4 アドレスに更新します。

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。インスタンスが起動するまで数分待ちます。

3. 別のターミナルを開き、API リクエストを送信してアプリをテストします。このノートアプリケーションは、同じコンテナ上で実行されているインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します:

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

4. アプリケーションが実行されていることを確認したら、次のコマンドを実行してアプリケーションを停止し、AWS リソースをクリーンアップして、トレーシングを有効にできるようにします:
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## トレーシングの有効化 {#enable-tracing}

Java アプリケーションが動作するようになったので、トレーシングを有効にするように設定します。

1. プロジェクトに Java トレーシングパッケージを追加します。Agent は EC2 インスタンス上で実行されるため、Dockerfile が適切に設定されていることを確認します。インストールは不要です。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントを解除します:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   もう一方のサービス `calendar` でも、この手順を繰り返します。`calendar/dockerfile.calendar.maven` を開き、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します:

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   これで、両方のサービスで自動インスツルメンテーションが有効になります。

   <div class="alert alert-danger">これらのサンプルコマンドのフラグ、特にサンプリングレートは、このチュートリアル以外の環境では必ずしも適切ではありません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシング設定</a> を参照します。</div>

3. 自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。DatadogのJava DD Trace APIを使用すると、アノテーションやコードを使用して、コード内のスパンを指定できます。いくつかのサンプルメソッドをトレースするために、コードにアノテーションを追加します。

   `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java` を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードがすでに含まれています。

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

5. 2 つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、`@Trace` アノテーションを使用して、トレース内の `operationName` や `resourceName` などの側面を指定する方法を示しています。
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadog の可視化でスパンとメトリクスを表示するフレームチャートが生成されます。プライベートメソッドを手動でトレースする行のコメントを解除します。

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

7. `notes/pom.xml` を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Maven ビルドを更新します。`dd-trace-api` ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。

8. [Universal Service Tags][10] は、異なるバージョンやデプロイ環境にわたってトレースされたサービスを識別し、Datadog 内での関連付けや検索、フィルタリングを可能にします。Unified Service Tagging に使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、および `DD_VERSION` です。ECSにデプロイされたアプリケーションの場合、これらの環境変数はコンテナのタスク定義内で設定されます。

   このチュートリアルでは、`/terraform/EC2/deployment/main.tf` ファイルにノートアプリケーションとカレンダーアプリケーションのこれらの環境変数が既に定義されており、例えば `notes` では次のようになります:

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
          value : "localhost"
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
   そして`calendar`については以下の通りです。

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

   同じ Universal Service Tags の `service`、`env`、`version` の値に対する Docker ラベルも設定されていることがわかります。これにより、アプリケーションの実行後にDockerメトリクスを取得することも可能になります。

### トレーシング設定{#tracing-configuration}

Java SDKは、Javaに組み込まれているエージェントおよびモニタリングサポートを使用します。Dockerfile内のフラグ`-javaagent:../dd-java-agent.jar`は、Java SDKがJavaエージェントとして実行できるように、その場所をJVMに伝えます。Javaエージェントの詳細については、[https://www.baeldung.com/java-instrumentation][7]を参照してください。

`dd.trace.sample.rate`フラグは、このアプリケーションのサンプリングレートを設定します。DockerfileのENTRYPOINTコマンドはその値を`1`に設定します。これは、すべてのサービスリクエストの100%が分析と表示のためにDatadogバックエンドに送信されることを意味します。低トラフィックのテストアプリケーションであれば、これで問題ありません。本番環境やトラフィックの多い環境では、非常に大量のデータが発生するため、これを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を選択します。例えば、`-Ddd.trace.sample.rate=0.1` はリクエストの 10% のトレースを Datadog に送信します。[トレーシング設定][14]および[サンプリングメカニズム][15]の詳細をご覧ください。

コマンド内のサンプリングレートフラグは、`-jar`フラグの_前_に表示されることに注意してください。これはアプリケーションではなく、Java仮想マシンのパラメーターであるためです。Java エージェントをアプリケーションに追加する際は、フラグを正しい場所に指定します。

### アプリケーションイメージの再ビルドとアップロード{#rebuild-and-upload-the-application-image}

[以前と同じ手順](#build-and-upload-the-application-images)を使用して、トレーシングを有効にした状態でイメージを再ビルドします:
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

トレーシングが有効なマルチサービスアプリケーションがコンテナ化され、ECSがプルできるようになりました。

## ECSにエージェントをデプロイする{#deploy-the-agent-on-ecs}

次に、Datadog Agent をデプロイして、インストルメント化されたアプリケーションからトレースデータを収集します。ECS 環境の場合、Agent を実行するために何かをダウンロードする必要はありません。代わりに、以下の手順に従って Datadog Agent のタスク定義を作成し、そのタスク定義を AWS にアップロードして、そのタスク定義を使用してクラスター上に Agent サービスを作成します。

1. APM トレーシングを有効にして Agent を実行するための基本設定を提供する `terraform/EC2/dd_agent_task_definition.json` を開きます。Datadog 組織の API キーと Datadog サイトを適切に入力します:

   ```yaml
   ...
   "environment": [
     {
       "name": "DD_API_KEY",
       "value": "<API_KEY_HERE>"
     },
     {
       "name": "DD_SITE",
       "value": "datadoghq.com"
     },
     ...
   ```

2. プロファイルとリージョンを自身の情報に置き換えて、エージェントのタスク定義を登録します。`terraform/EC2`フォルダーから、以下を実行します:

   ```sh
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>
   ```

   出力に含まれる、次のステップで使用する `taskDefinitionArn` の値をメモします。

3. 前のステップのタスク定義ARN、自身のAWSプロファイル、およびAWSリージョンを指定して、このコマンドを実行し、クラスター上にエージェントサービスを作成します:

   ```sh
   aws ecs create-service --cluster apm-tutorial-ec2-java --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>
   ```

## アプリを起動してトレースを確認する{#launch-the-app-to-see-traces}

アプリケーションを再デプロイし、APIを呼び出して動作を確認します:

1. [以前と同じTerraformコマンド](#deploy-the-application)を使用して、アプリケーションをAmazon ECSに再デプロイします。`terraform/EC2/deployment`ディレクトリから、次のコマンドを実行します。

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. ロードバランサーのDNS名をメモしておきます。そのベースドメインは、サンプルアプリへのAPI呼び出しで使用します。

3. インスタンスが起動するまで数分待ちます。アプリケーションのコンテナの準備が整うまで数分待ちます。curlコマンドをいくつか実行して、インストルメント化されたアプリをテストします:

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
   : このコマンドは `notes` サービスと `calendar` サービスの両方を呼び出します。

4. 少し待ってから Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます。

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer のサンプルアプリからのトレース" style="width:100%;" >}}

   `h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、[Traces Search](トレースを検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルターが設定されている場合があります)。

### トレースを調べる{#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです（この場合は、ノートアプリケーションへの最初のエントリポイント）。

バーの幅は、完了までにかかった時間を示しています。より深い階層のバーは、より浅い階層のバーの存続期間中に完了するスパンを表します。

[Trace Explorer](トレースエクスプローラー) で、`GET` リクエストのいずれかをクリックすると、次のようなフレームチャートが表示されます。

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート。" style="width:100%;" >}}

手動スパンを作成した`privateMethod`は、他の呼び出しとは別のブロックとして表示され、異なる色で強調表示されます。`@Trace`アノテーションを使用した他のメソッドは、`notes`アプリケーションの`GET`リクエストと同じサービスに、同じ色で表示されます。カスタムインスツルメンテーションは、コードの重要な部分を強調表示して監視する必要がある場合に役立ちます。

詳細については、[カスタムインスツルメンテーション][12]を参照します。

単一のサービスのトレースは第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは_分散トレース_と呼ばれます。ノートに日付を追加した最後の API 呼び出しのトレースをクリックし、2 つのサービス間の分散トレースを確認します: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

`notes`アプリケーションには何も変更を加えていないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しに使用する `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストを待ち受けるために使用する Jetty ライブラリの両方を自動的にインスツルメントします。これにより、トレース情報が一方のアプリケーションから他方のアプリケーションに渡され、分散トレースがキャプチャされます。

調査が完了したら、すべてのリソースをクリーンアップし、デプロイメントを削除します: 

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## トラブルシューティング{#troubleshooting}

トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードの有効化][13]を参照します。

## 詳細情報{#further-reading}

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
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials.html