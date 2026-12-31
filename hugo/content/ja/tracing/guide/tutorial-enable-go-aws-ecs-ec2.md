---
description: EC2 起動タイプを使用して Amazon ECS にデプロイされた Go アプリケーションの分散トレーシングを有効にするためのステップバイステップチュートリアル。
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: ドキュメント
  text: その他の SDK 設定オプション
- link: /tracing/trace_collection/dd_libraries/go/
  tag: ドキュメント
  text: 詳細な SDK セットアップ手順
- link: /tracing/trace_collection/compatibility/go/
  tag: ドキュメント
  text: 自動インスツルメンテーションでサポートされている Go フレームワーク
- link: /tracing/trace_collection/custom_instrumentation/go/
  tag: ドキュメント
  text: トレースとスパンの手動設定
- link: /tracing/trace_pipeline/ingestion_mechanisms/
  tag: ドキュメント
  text: インジェストメカニズム
- link: https://github.com/DataDog/dd-trace-Go
  tag: ソースコード
  text: トレーシングライブラリのオープンソースコードリポジトリ
title: チュートリアル - EC2 起動タイプを使用する Amazon ECS 上の Go アプリケーションでのトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、AWS Elastic Container Service (ECS) のクラスターにインストールされたサンプル Go アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスターにインストールされています。

ホスト上のアプリケーションと Agent、コンテナ内のアプリケーションとホスト上の Agent、クラウドインフラストラクチャ上のアプリケーションと Agent、および他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照してください。これらの他のチュートリアルの一部(コンテナや EKS を使用するものなど)では、自動インスツルメンテーションとカスタムインスツルメンテーションによって Datadog で確認できる違いを順を追って説明します。このチュートリアルでは、最初から完全にカスタムインスツルメンテーションを適用した例を扱います。

このチュートリアルでは中級レベルの AWS トピックも扱うため、AWS のネットワークとアプリケーションに関するある程度の知識が必要です。AWS にあまり詳しくなく、Datadog APM のセットアップの基本を学びたい場合は、代わりにホストまたはコンテナのチュートリアルを使用します。

Go のトレーシング設定に関する包括的なドキュメントについては、[Go アプリケーションのトレーシング][2] を参照してください。 {{% tracing-go-v2 %}}

### 前提条件 {#prerequisites}

- Datadog アカウントと [組織の API キー][3]
- Git
- Docker
- Terraform
- Amazon ECS
- イメージをホストするための Amazon ECR リポジトリ
- `AdministratorAccess` 権限を持つ AWS IAM ユーザー。アクセスキーとシークレットアクセスキーを使用して、ローカルの認証情報ファイルにプロファイルを追加する必要があります。詳細については、[Configuring the AWS SDK for Go V2][4] を参照してください。

## サンプル Go アプリケーションのインストール{#install-the-sample-go-application}

次に、トレース対象のサンプルアプリケーションをインストールします。このチュートリアルのコードサンプルは、[github.com/DataDog/apm-tutorial-golang.git][5] にあります。以下のコマンドを実行して、git リポジトリをクローンします。

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービスの Go アプリケーションが含まれています。コンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、サンプルアプリケーションを構成する `notes` サービスと `calendar` サービスのコンテナをビルドする `service-docker-compose-ECS.yaml` ファイルを使用します。

### ECS の初期セットアップ {#initial-ecs-setup}

このアプリケーションには、AWS プロファイル(ECS クラスターの作成と ECR からの読み取りに必要な権限が設定済み)、AWS リージョン、Amazon ECR リポジトリの追加など、いくつかの初期設定が必要です。

`terraform/EC2/global_constants/variables.tf` を開きます。以下の変数の値を、正しい AWS アカウント情報に置き換えます。

```tf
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

`datadog_api_key` セクションは、今のところコメントアウトしたままにします。Datadog のセットアップは、このチュートリアルの後半で行います。

### アプリケーションイメージのビルドとアップロード{#build-and-upload-the-application-images}

コンテナイメージのレジストリである Amazon ECR に詳しくない場合は、[Using Amazon ECR with the AWS CLI][6] を参照すると役立ちます。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します。

1. 次のコマンドでユーザー名とパスワードを指定し、ECR に対して認証します。
   {{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. プラットフォーム設定を自分の環境に合わせて調整し、サンプルアプリの Docker イメージをビルドします。
   {{< code-block lang="shell" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. コンテナに ECR の宛先を示すタグを付けます。
   {{< code-block lang="shell" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. コンテナを ECR レジストリにアップロードします。
   {{< code-block lang="shell" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

アプリケーション(トレースが無効な状態)はコンテナ化され、ECS がプルできる状態になっています。

### アプリケーションのデプロイ{#deploy-the-application}

アプリケーションを起動し、トレースなしでいくつかリクエストを送信します。アプリケーションの動作を確認したら、SDK と Datadog Agent を使用してインスツルメンテーションを行います。

まず、Terraform スクリプトを使用して Amazon ECS にデプロイします。

1. `terraform/EC2/deployment` ディレクトリから、次のコマンドを実行します。

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **注**: `terraform apply` コマンドが CIDR ブロックに関するメッセージを返す場合、IP アドレスを取得するスクリプトがローカルマシンで正常に動作していません。これを修正するには、`terraform/EC2/deployment/security.tf` ファイルで値を手動で設定します。`load_balancer_security_group` の `ingress` ブロック内で、コメントアウトする `cidr_blocks` 行を切り替え、コメントアウトを解除した例の行をマシンの IPv4 アドレスに更新します。

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。インスタンスが起動するまで数分待機します。

3. 別のターミナルを開き、API リクエストを送信してアプリを動作させます。ノートアプリケーションは、同じコンテナ内で実行されるインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します。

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

4. アプリケーションの動作を確認したら、次のコマンドを実行してアプリケーションを停止し、AWS リソースをクリーンアップして、トレースを有効にできるようにします。
   {{< code-block lang="shell" >}}
terraform destroy{{< /code-block >}}


## トレースの有効化 {#enable-tracing}

次に、Go アプリケーションを設定してトレースを有効にします。

トレースサポートを有効にするには: 

1. 自動トレースを有効にするには、`apm-tutorial-golang/cmd/notes/main.go` の以下のインポートのコメントアウトを解除します。

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
     sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
     chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
     httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
     "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. `main()` 関数で、以下の行のコメントアウトを解除します。

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   tracer.Start()
   defer tracer.Stop(){{< /code-block >}}

   {{< code-block lang="go" >}}
   client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
      return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
   }))
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   r.Use(chitrace.Middleware(chitrace.WithService("notes"))){{< /code-block >}}

1. `setupDB()` で、以下の行のコメントアウトを解除します。
   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
   db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
   db, err := sql.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

1. 上記の手順により、完全にサポートされているライブラリを使用して自動トレースが有効になりました。サポートされているライブラリに該当しないコードの場合は、手動でスパンを作成できます。

   `notes/notesController.go`を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードがすでに含まれています。

1. `notes/notesController.go`内の`makeSpanMiddleware`関数は、指定された名前のスパンでリクエストをラップするミドルウェアを生成します。以下の行のコメントアウトを解除します。

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
     r.Get("/notes", nr.GetAllNotes)                // GET /notes
     r.Post("/notes", nr.CreateNote)                // POST /notes
     r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
     r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
     r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123{{< /code-block >}}

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
     r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
     r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
     r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
     r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
     r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
   {{< /code-block >}}

   また、以下のインポートを囲むコメントも削除します。

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" // 2.x
   {{< /code-block >}}

1. `doLongRunningProcess` 関数は、親コンテキストから子スパンを作成します。コメントを削除して有効にします。
   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func doLongRunningProcess(ctx context.Context) {
    childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
    childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
    defer childSpan.Finish()

    time.Sleep(300 * time.Millisecond)
    log.Println("Hello from the long running process in Notes")
    privateMethod1(ctx)
  }{{< /code-block >}}

1. `privateMethod1` 関数は、コンテキストから完全に独立したサービスを作成する方法を示しています。コメントを削除して有効にします。

   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func privateMethod1(ctx context.Context) {
    childSpan, _ := tracer.StartSpanFromContext(ctx, "manualSpan1",
      tracer.SpanType("web"),
      tracer.ServiceName("noteshelper"),
    )
    childSpan.SetTag(ext.ResourceName, "privateMethod1")
    defer childSpan.Finish()

    time.Sleep(30 * time.Millisecond)
    log.Println("Hello from the custom privateMethod1 in Notes")
   }{{< /code-block >}}

   カスタムトレースの詳細については、[Go Custom Instrumentation][7] を参照してください。

1. [Universal Service Tags][8] は、バージョンやデプロイ環境が異なるトレース対象のサービスを識別し、Datadog 内でサービスを関連付けられるようにします。また、これらのタグを検索やフィルタリングに使用できます。統合サービスタグ付けに使用する 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、`DD_VERSION` です。ECS にデプロイされたアプリケーションの場合、これらの環境変数はコンテナのタスク定義内で設定されます。

   このチュートリアルでは、`/terraform/EC2/deployment/main.tf` ファイルに、ノートアプリケーションとカレンダーアプリケーション用のこれらの環境変数がすでに定義されています。例えば、`notes` の場合は以下の通りです。

   ```yaml
   {
    ...

      name : "notes-task",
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
          value : "calendar.apmlocalgo"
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
    },

    ...
   ```
   また、`calendar` の場合は以下の通りです。

   ```yaml
   ...

      name : "calendar-task",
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

   同じ Universal Service Tags の値 `service`、`env`、`version` に対する Docker ラベルも設定されていることがわかります。これにより、アプリケーションの実行後に Docker メトリクスを取得することも可能になります。

### アプリケーションイメージ {#rebuild-and-upload-the-application-image} の再ビルドとアップロード

[以前と同じ手順](#build-and-upload-the-application-images)を使用して、トレースを有効にした状態でイメージを再ビルドします。

{{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

トレーシングが有効なマルチサービスアプリケーションはコンテナ化されており、ECS がプルできる状態になっています。

## ECS への Agent のデプロイ {#deploy-the-agent-on-ecs}

次に、Datadog Agent をデプロイして、計装されたアプリケーションからトレースデータを収集します。ECS 環境の場合、Agent を実行するために何かをダウンロードする必要はありません。代わりに、以下の手順に従って Datadog Agent のタスク定義を作成し、そのタスク定義を AWS にアップロードして、そのタスク定義を使用してクラスター上に Agent サービスを作成します。

1. APM トレーシングを有効にして Agent を実行するための基本設定を提供する `terraform/EC2/dd_agent_task_definition.json` を開きます。Datadog 組織の API キーと Datadog サイトを適切に指定します:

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

2. プロファイルとリージョンを自分の情報に置き換えて、Agent のタスク定義を登録します。`terraform/EC2`フォルダーから、以下を実行します。

   {{< code-block lang="shell" >}}
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>{{< /code-block >}}

   出力にある `taskDefinitionArn` の値を、次のステップで使用するために控えます。

3. 前のステップのタスク定義 ARN、AWS プロファイル、AWS リージョンを指定して次のコマンドを実行し、クラスター上に Agent サービスを作成します:

   {{< code-block lang="shell" >}}
   aws ecs create-service --cluster apm-tutorial-ec2-go --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>{{< /code-block >}}

## トレースを確認するためのアプリの起動 {#launch-the-app-to-see-traces}

アプリケーションを再デプロイし、API を呼び出して動作を確認します:

1. 計装済みの設定ファイルを使用し、[以前と同じ terraform コマンド](#deploy-the-application)でアプリケーションを Amazon ECS に再デプロイします。`terraform/EC2/deployment`ディレクトリから、次のコマンドを実行します。

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。

3. インスタンスが起動するまで数分待ちます。アプリケーションのコンテナが準備完了するまで数分待ちます。curl コマンドをいくつか実行して、計装済みのアプリの動作を確認します:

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

4. しばらく待ってから、Datadog UI を確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][9] に移動します。Traces の一覧には次のような内容が表示されます:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="Traces ビューには、ホストから送信されたトレースデータが表示されます。" style="width:100%;" >}}

   データベース (`db`) と `notes` アプリのエントリがあります。トレースリストには、すべてのスパン、開始時刻、そのスパンで追跡されたリソース、および所要時間が表示されます。

トレースが表示されない場合は、[{{< ui >}}Traces{{< /ui >}} Search] (検索) フィールドのフィルターをすべて解除します(使用していない `ENV` などの環境変数でフィルタリングされる場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces] (トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了する前に発生した他のスパンを示すフレームグラフが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイント)。

バーの幅は、完了までにかかった時間を示しています。より深い位置にあるバーは、より浅い位置にあるバーの存続期間中に完了するスパンを表します。

`POST` トレースのフレームチャートは次のようになります:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST トレースのフレームチャート。" style="width:100%;" >}}

`GET /notes` トレースは次のようになります:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET トレースのフレームチャート。" style="width:100%;" >}}

詳細については、[Custom Instrumentation][7] を参照します。

単一のアプリケーションのトレースはよい出発点ですが、トレーシングの真価は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは _分散トレーシング_ と呼ばれます。最後の API 呼び出し(ノートに日付を追加したもの)のトレースをクリックして、2 つのサービス間の分散トレースを確認します:

{{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

このフレームチャートは、複数のアプリケーション間のやり取りを組み合わせて表示します:
- 最初のスパンは、ユーザーが送信し、サポートされている `go-chi` ライブラリを通じて `chi` ルーターが処理した POST リクエストです。
- 2 番目のスパンは、`makeSpanMiddleware` 関数によって手動でトレースされた `createNote` 関数です。その関数は、HTTP リクエストのコンテキストからスパンを作成しました。
- 次のスパンは、サポートされている `http` ライブラリと `main.go` ファイルで初期化されたクライアントを使用して、ノートアプリケーションが送信したリクエストです。この GET リクエストはカレンダーアプリケーションに送信されます。カレンダーアプリケーションは別のサービスであるため、そのスパンは青色で表示されます。
- カレンダーアプリケーション内では、`go-chi` ルーターが GET リクエストを処理し、`GetDate` 関数は GET リクエストの下にある独自のスパンで手動でトレースされます。
- 最後に、紫色の `db` 呼び出しは、サポートされている `sql` ライブラリによる独立したサービスです。この呼び出しと `GET /Calendar` リクエストは、どちらも親スパン `CreateNote` によって呼び出されるため、同じレベルに表示されます。

確認が終わったら、すべてのリソースをクリーンアップし、デプロイメントを削除します:

{{< code-block lang="shell" >}}
terraform destroy
{{< /code-block >}}

## トラブルシューティング{#troubleshooting}

トレースを期待どおりに受信できない場合は、Go トレーサーのデバッグモードを設定します。詳しくは、[デバッグモードを有効にする][10] を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/go/
[3]: /ja/account_management/api-app-keys/
[4]: https://aws.github.io/aws-sdk-go-v2/docs/configuring-sdk/#specifying-credentials
[5]: https://github.com/DataDog/apm-tutorial-golang
[6]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[7]: /ja/tracing/trace_collection/custom_instrumentation/go/
[8]: /ja/getting_started/tagging/unified_service_tagging/
[9]: https://app.datadoghq.com/apm/traces
[10]: /ja/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[11]: /ja/tracing/trace_collection/custom_instrumentation/go/migration