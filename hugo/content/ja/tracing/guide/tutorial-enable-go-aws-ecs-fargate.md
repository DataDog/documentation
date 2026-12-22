---
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: ドキュメント
  text: 追加の SDK 設定オプション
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
title: チュートリアル - Fargate を使用する Amazon ECS 上の Go アプリケーションでトレーシングを有効にする
---
## 概要 {#overview}

このチュートリアルでは、Fargate を使用する AWS Elastic Container Service (ECS) のクラスターにインストールされた Go のサンプルアプリケーションで、トレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もクラスター内にインストールされています。

ホスト上のアプリケーションと Agent、コンテナ内のアプリケーションとホスト上の Agent、クラウドインフラストラクチャ上のアプリケーションと Agent、および他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。コンテナや EKS を使用するものなど、他のチュートリアルの一部では、自動インスツルメンテーションとカスタムインスツルメンテーションの間で Datadog に表示される違いについて説明しています。このチュートリアルでは、全面的にカスタムインスツルメンテーションを施した例を直接扱います。

このチュートリアルでは中級レベルの AWS トピックも扱うため、AWS のネットワークとアプリケーションに関するある程度の知識が必要です。AWS にあまり詳しくなく、Datadog APM のセットアップの基本を学習する場合は、代わりにホストまたはコンテナのチュートリアルのいずれかを使用します。

Go のトレーシング設定に関する包括的なドキュメントについては、[Go アプリケーションのトレーシング][2] を参照します。 {{% tracing-go-v2 %}}

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- Docker
- Terraform
- Amazon ECS
- イメージをホストするための Amazon ECR リポジトリ
- `AdministratorAccess` 権限を持つ AWS IAM ユーザー。アクセスキーとシークレットアクセスキーを使用して、ローカルの認証情報ファイルにプロファイルを追加する必要があります。詳細については、[Configuring the AWS SDK for Go V2][4] を参照します。

## サンプル Go アプリケーションのインストール {#install-the-sample-go-application}

次に、トレース対象のサンプルアプリケーションをインストールします。このチュートリアルのコードサンプルは、[github.com/DataDog/apm-tutorial-golang.git][5] にあります。以下のコマンドを実行して、Git リポジトリをクローンします。

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービスの Go アプリケーションが含まれています。コンテナを作成するための `docker-compose` YAML ファイルは、`docker` ディレクトリにあります。このチュートリアルでは、サンプルアプリケーションを構成する `notes` サービスと `calendar` サービスのコンテナをビルドする `service-docker-compose-ECS.yaml` ファイルを使用します。

さらに、このチュートリアルでは、`terraform/Fargate` ディレクトリにあるいくつかの設定ファイルを使用して、Fargate を使用する ECS にサンプルアプリケーションをデプロイする環境を作成します。

### ECS の初期セットアップ {#initial-ecs-setup}

このアプリケーションには、AWS プロファイル (ECS クラスターを作成し、ECR から読み取るための適切な権限がすでに設定されているもの)、AWS リージョン、および Amazon ECR リポジトリの追加を含む、いくつかの初期設定が必要です。

`terraform/Fargate/global_constants/variables.tf`を開きます。以下の変数値を、正しい AWS アカウント情報に置き換えます。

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

### アプリケーションイメージのビルドとアップロード {#build-and-upload-the-application-images}

コンテナイメージのレジストリである Amazon ECR に馴染みがない場合は、[Using Amazon ECR with the AWS CLI][6] を参照すると役立ちます。

サンプルプロジェクトの `/docker` ディレクトリで、次のコマンドを実行します。

1. 次のコマンドでユーザー名とパスワードを指定し、ECR で認証します。
   {{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. サンプルアプリの Docker イメージをビルドし、プラットフォーム設定を自分の環境に合わせて調整します。
   {{< code-block lang="shell" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. コンテナイメージに ECR の送信先を示すタグを付けます。
   {{< code-block lang="shell" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. コンテナイメージを ECR レジストリにアップロードします。
   {{< code-block lang="shell" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

アプリケーション (トレースが無効な状態) はコンテナ化され、ECS がプルできる状態になっています。

### アプリケーションのデプロイ {#deploy-the-application}

アプリケーションを起動し、トレースなしでいくつかのリクエストを送信します。アプリケーションの動作を確認したら、SDK と Datadog Agent を使用してインスツルメンテーションを行います。

まず、Terraform スクリプトを使用して Amazon ECS にデプロイします: 

1. `terraform/Fargate/deployment` ディレクトリから、次のコマンドを実行します。

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **注**: `terraform apply` コマンドが CIDR ブロックのメッセージを返す場合、IP アドレスを取得するスクリプトがローカルマシンで正常に動作していません。これを修正するには、`terraform/Fargate/deployment/security.tf` ファイルで値を手動で設定します。`load_balancer_security_group` の `ingress` ブロック内で、コメントアウトする `cidr_blocks` 行を切り替え、コメントアウトを解除した例の行を、使用するマシンの IP4 アドレスに更新します。

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。インスタンスが起動するまで数分待ちます。

3. 別のターミナルを開き、API リクエストを送信してアプリをテストします。ノートアプリケーションは、同じコンテナ上で実行されているインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します:

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      このコマンドは、`notes` サービスと `calendar` サービスの両方を呼び出します。

4. アプリケーションが実行されていることを確認したら、次のコマンドを実行してアプリケーションを停止し、AWS リソースをクリーンアップして、トレースを有効にできるようにします。
   {{< code-block lang="shell" >}}
terraform destroy{{< /code-block >}}


## トレースを有効にする {#enable-tracing}

次に、Go アプリケーションを設定してトレースを有効にします。

トレースサポートを有効にするには:

1. `apm-tutorial-golang/cmd/notes/main.go`の以下のインポートのコメントアウトを解除します:

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
     sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
     chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
     httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
     "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. `main()`関数で、以下の行のコメントアウトを解除します:

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   tracer.Start()
   defer tracer.Stop(){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
      return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
   })){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("notes"))){{< /code-block >}}

1. `setupDB()`で、以下の行のコメントアウトを解除します:
   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
   db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   db, err := sql.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

1. 上記の手順により、完全にサポートされているライブラリを使用した自動トレースが有効になりました。サポートされているライブラリに該当しないコードの場合は、手動でスパンを作成できます。

   `notes/notesController.go`を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードが既に含まれています。

1. `notes/notesController.go`の`makeSpanMiddleware`関数は、指定された名前のスパンでリクエストをラップするミドルウェアを生成します。以下の行のコメントを解除します。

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
   r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123{{< /code-block >}}

   また、以下のインポートの周囲のコメントも削除します。

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. `doLongRunningProcess`関数は、親コンテキストから子スパンを作成します。コメントを削除して有効にします。
   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func doLongRunningProcess(ctx context.Context) {
    childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
    childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
    defer childSpan.Finish()

    time.Sleep(300 * time.Millisecond)
    log.Println("Hello from the long running process in Notes")
    privateMethod1(ctx)
  }{{< /code-block >}}

1. `privateMethod1`関数は、コンテキストから完全に分離されたサービスを作成する方法を示しています。コメントを削除して有効にします。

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
}
{{< /code-block >}}

   カスタムトレースの詳細については、[Go Custom Instrumentation][7] を参照します。

1. `terraform/Fargate/deployment/main.tf`を開きます。サンプルアプリには、ECS Fargate で Datadog Agent を実行し、トレースを収集するために必要な基本設定 (次のステップで設定する API キー、ECS Fargate の有効化、APM の有効化) が既に含まれています。定義は `notes` タスクと `calendar` タスクの両方で提供されています。

1. API キー変数に値を指定します。`terraform/Fargate/global_constants/variables.tf` を開き、`output "datadog_api_key"` セクションのコメントを解除して、組織の Datadog API キーを指定します。

1. [Universal Service Tags][8] は、異なるバージョンやデプロイ環境にわたってトレースされたサービスを識別するため、Datadog 内で関連付けたり、検索やフィルタリングに使用したりできます。Unified Service Tagging に使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、および `DD_VERSION` です。ECS にデプロイされたアプリケーションの場合、これらの環境変数はコンテナのタスク定義内で設定されます。

   このチュートリアルでは、`/terraform/Fargate/deployment/main.tf` ファイルに、notes アプリケーションと calendar アプリケーション用のこれらの環境変数が既に定義されています。例えば、`notes` の場合は次のとおりです:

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
   `calendar` の場合は次のとおりです:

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

   また、同じ Universal Service Tags の値 (`service`、`env`、`version`) の Docker ラベルが設定されていることも確認できます。これにより、アプリケーションの実行後に Docker メトリクスを取得することもできます。

### アプリケーションイメージの再ビルドとアップロード{#rebuild-and-upload-the-application-image}

[前と同じ手順](#build-and-upload-the-application-images) で、トレースを有効にしたイメージを再ビルドします:

{{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

トレースが有効なマルチサービスアプリケーションがコンテナ化され、ECS からプルできるようになりました。

## アプリを起動してトレースを確認{#launch-the-app-to-see-traces}

アプリケーションを再デプロイし、API にリクエストを送信します。

1. インストルメント化されたバージョンの設定ファイルを使用し、[前と同じ terraform コマンド](#deploy-the-application) でアプリケーションを Amazon ECS に再デプロイします。`terraform/Fargate/deployment` ディレクトリから、以下のコマンドを実行します:

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. ロードバランサーの DNS 名を控えます。そのベースドメインは、サンプルアプリへの API 呼び出しで使用します。

3. インスタンスが起動するまで数分待ちます。アプリケーションのコンテナが準備完了するまで数分待ちます。インストルメント化されたアプリにリクエストを送信するため、curl コマンドをいくつか実行します:

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : このコマンドは `notes` サービスと `calendar` サービスの両方を呼び出します。

4. 少し待ってから、Datadog UIを確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][9]に移動します。[Traces](トレース) の一覧には、次のように表示されます:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="[Traces] ビューには、ホストから送信されたトレースデータが表示されます。" style="width:100%;" >}}

   データベース (`db`) と `notes` アプリのエントリがあります。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

トレースが表示されない場合は、{{< ui >}}Traces{{< /ui >}}[Search](検索) フィールド  のフィルターをクリアします (使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認{#examine-a-trace}

[Traces] ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです (この場合は、notes アプリケーションへの最初のエントリポイントです)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームチャートは、以下のようになります:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST トレースのフレームチャート" style="width:100%;" >}}

`GET /notes` トレースは、以下のようになります:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET トレースのフレームチャート" style="width:100%;" >}}

詳細については、[カスタムインスツルメンテーション][7] を参照します。

単一のアプリケーションのトレースはよい出発点ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは _分散トレーシング_ と呼ばれます。最後の API 呼び出し (ノートに日付を追加したもの) のトレースをクリックして、2 つのサービス間の分散トレースを確認します:

{{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="分散トレースのフレームチャート" style="width:100%;" >}}

このフレームチャートは、複数のアプリケーションからのインタラクションを組み合わせたものです。
- 最初のスパンは、ユーザーによって送信され、サポートされている `go-chi` ライブラリを通じて `chi` ルーターによって処理された POST リクエストです。
- 2 番目のスパンは、`makeSpanMiddleware` 関数によって手動でトレースされた `createNote` 関数です。この関数は、HTTP リクエストのコンテキストからスパンを作成しました。
- 次のスパンは、サポートされている `http` ライブラリと `main.go` ファイルで初期化されたクライアントを使用して、notes アプリケーションが送信したリクエストです。この GET リクエストは、calendar アプリケーションに送信されます。calendar アプリケーションは別のサービスであるため、そのスパンは青色で表示されます。
- calendar アプリケーション内では、`go-chi` ルーターが GET リクエストを処理し、`GetDate` 関数は GET リクエストの下にある独自のスパンで手動でトレースされます。
- 最後に、紫色の `db` 呼び出しは、サポートされている `sql` ライブラリによる独立したサービスです。どちらも親スパン `CreateNote` から呼び出されるため、`GET /Calendar` リクエストと同じレベルに表示されます。

探索が完了したら、すべてのリソースをクリーンアップし、デプロイメントを削除します:

{{< code-block lang="shell" >}}
terraform destroy
{{< /code-block >}}

## トラブルシューティング {#troubleshooting}

トレースが期待どおりに受信されない場合は、Go トレーサーのデバッグモードを設定します。詳細については、[デバッグモードを有効にする][10] を参照します。

## 詳細情報 {#further-reading}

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