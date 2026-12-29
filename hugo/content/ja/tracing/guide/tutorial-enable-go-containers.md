---
description: 別々のコンテナで実行されている Go アプリケーションと Datadog Agent で分散トレーシングを有効にするためのステップバイステップのチュートリアル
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
title: チュートリアル - コンテナ内の Go アプリケーションと Datadog Agent でトレーシングを有効にする
---
## 概要 {#overview}

このチュートリアルでは、コンテナにインストールされたサンプルの Go アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もコンテナにインストールされています。

ホスト上のアプリケーションと Datadog Agent、クラウドインフラストラクチャ上のアプリケーションと Datadog Agent、他の言語で書かれたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。

Go のトレーシング設定に関する包括的なドキュメントについては、[Go アプリケーションのトレーシング][2] を参照します。{{% tracing-go-v2 %}}

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- Docker
- Curl
- Go バージョン 1.18 以上
- Make および GCC

## コンテナ化されたサンプル Go アプリケーションのインストール{#install-the-sample-containerized-go-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-golang.git][9] にあります。まず、git リポジトリをクローンします: 

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービス Go アプリケーションが含まれています。サンプルアプリは、基本的なノートアプリとカレンダーアプリで構成され、それぞれにデータを追加・変更するための REST API があります。`docker-compose` YAMLファイルは`docker`ディレクトリにあります。

このチュートリアルでは、ノートアプリケーションとカレンダーアプリケーション、および Datadog Agent のコンテナをビルドする `all-docker-compose.yaml` ファイルを使用します。

### サンプルアプリケーションの起動と操作{#starting-and-exercising-the-sample-application}

1. 以下を実行してアプリケーションコンテナをビルドします: 
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build{{< /code-block >}}

1. コンテナを起動します: 

   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. `docker ps`コマンドを使用して、コンテナが実行されていることを確認します。次のような出力が表示されます: 
   {{< code-block lang="shell" disable_copy="true" >}}
   CONTAINER ID   IMAGE                                  COMMAND                  CREATED              STATUS                          PORTS                    NAMES
   0a4704ebed09   docker-notes                           "./cmd/notes/notes"      About a minute ago   Up About a minute               0.0.0.0:8080->8080/tcp   notes
   9c428d7f7ad1   docker-calendar                        "./cmd/calendar/cale…"   About a minute ago   Up About a minute               0.0.0.0:9090->9090/tcp   calendar
   b2c2bafa6b36   registry.datadoghq.com/agent:latest    "/bin/entrypoint.sh"     About a minute ago   Up About a minute (unhealthy)   8125/udp, 8126/tcp       datadog-ag
   {{< /code-block >}}

1. サンプル `notes` アプリケーションは、インメモリデータベースにデータを保存する基本的な REST API です。`curl` を使用して、いくつかの API リクエストを送信します: 

   `curl localhost:8080/notes`
   : データベースにまだ何も保存されていないため、`[]`を返します。

   `curl -X POST 'localhost:8080/notes?desc=hello'`
   : 説明が `hello`、ID 値が `1` のノートを追加します。`{"id":1,"description":"hello"}`を返します。

   `curl localhost:8080/notes/1`
   : `id` 値が `1` のノートを返します: `{"id":1,"description":"hello"}`

   `curl -X POST 'localhost:8080/notes?desc=otherNote'`
   : 説明が `otherNote`、ID 値が `2` のノートを追加します。`{"id":2,"description":"otherNote"}`を返します。

   `curl localhost:8080/notes`
   : データベースの内容を返します: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

1. API 呼び出しをさらに実行して、アプリケーションの動作を確認します。完了したら、コンテナを停止して削除し、削除されたことを確認します: 
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down
   docker-compose -f all-docker-compose.yaml rm{{< /code-block >}}

## トレーシングを有効にする{#enable-tracing}

次に、Go アプリケーションを設定してトレーシングを有効にします。Datadog Agent はコンテナ内で実行されるため、何もインストールする必要はありません。

トレーシングのサポートを有効にするには、`apm-tutorial-golang/cmd/notes/main.go` 内の以下のインポートのコメントを解除します。

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
    sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
    chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
    httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2" 
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" 
{{< /code-block >}}

`main()`関数で、以下の行のコメントを解除します。

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
   return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

`setupDB()`で、以下の行のコメントを解除します。

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

以下の行のコメントを解除します。
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

## Datadog Agent コンテナの追加{#add-the-agent-container}

ビルドに Datadog Agent を追加するには、`all-docker-compose.yaml` ファイルの services セクションに Datadog Agent を追加します: 

1. Datadog Agent の設定のコメントを解除し、自分の [Datadog API キー][3] を指定します: 
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
     datadog-agent:
     container_name: datadog-agent
     image: "registry.datadoghq.com/agent:latest"
     pid: host
     environment:
       - DD_API_KEY=<DD_API_KEY_HERE>
       - DD_APM_ENABLED=true
       - DD_APM_NON_LOCAL_TRAFFIC=true
     volumes:
       - /var/run/docker.sock:/var/run/docker.sock
       - /proc/:/host/proc/:ro
       - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   {{< /code-block >}}

1. `notes`コンテナ内の`datadog-agent`用の`depends_on`フィールドのコメントを解除します。

1. `notes` サービスセクションで、`DD_AGENT_HOST` 環境変数が Datadog Agent コンテナのホスト名に設定されていることを確認します。`notes`コンテナセクションは次のようになります。
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
   notes:
    container_name: notes
    restart: always
    build:
      context: ../
      dockerfile: ../dockerfile.notes
    ports:
      - 8080:8080
    labels:
      - com.datadoghq.tags.service="notes"
      - com.datadoghq.tags.env="dev"
      - com.datadoghq.tags.version="0.0.1"
    environment:
      - DD_SERVICE=notes
      - DD_ENV=dev
      - DD_VERSION=0.0.1
      - DD_AGENT_HOST=datadog-agent
#     - CALENDAR_HOST=calendar
    depends_on:
#     - calendar
      - datadog-agent
   {{< /code-block >}}
   `calendar`セクションと変数は、このチュートリアルの後半で設定します。

## コンテナの起動と自動インスツルメンテーションの確認{#launch-the-containers-to-explore-automatic-instrumentation}

SDK のインストールが完了したので、アプリケーションコンテナを起動してトレースの受信を開始します。以下のコマンドを実行します: 

{{< code-block lang="shell" >}}
docker-compose -f all-docker-compose.yaml build
docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

トレースの生成と収集を開始するには、`make run` を使用してアプリケーションを再度起動します。

ターミナルで継続的な出力を確認するか、Datadog で [Events Explorer](イベントエクスプローラー) を開いて Datadog Agent の開始イベントを確認すると、Datadog Agent が動作していることを確認できます。

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="[Events Explorer] に表示された Datadog Agent の開始イベント" style="width:100%;" >}}

`curl` を使用して、アプリケーションに再度リクエストを送信します: 

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

しばらく待ってから、Datadog UI を確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]に移動します。[Traces](トレース) のリストには次のような内容が表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="[Traces] ビューには、ホストから送信されたトレースデータが表示されます。" style="width:100%;" >}}

データベース（`db`）と`notes`アプリのエントリがあります。[Traces] のリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

トレースが表示されない場合は、[{{< ui >}}Traces{{< /ui >}} Search] フィールドのフィルターをすべてクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認{#examine-a-trace}

[Traces] ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイント)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

`POST`トレースのフレームチャートは次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST トレースのフレームチャート。" style="width:100%;" >}}

`GET /notes`トレースは次のように表示されます。

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET トレースのフレームチャート。" style="width:100%;" >}}

## トレーシング設定 {#tracing-configuration}

SDKを設定して、Datadogに送信するテレメトリにタグを追加することができます。タグは、ダッシュボードやグラフでデータを意味のある形でグループ化、フィルタリング、表示するのに役立ちます。タグを追加するには、アプリケーションの実行時に環境変数を指定します。プロジェクト `Makefile` には、[Unified Service Tagging][17] を有効にするために設定された環境変数 `DD_ENV`、`DD_SERVICE`、`DD_VERSION` が含まれています: 

{{< code-block lang="go" filename="docker/all-docker-compose.yaml" disable_copy="true" >}}
environment:
  - DD_API_KEY=<DD_API_KEY_HERE>
  - DD_APM_ENABLED=true
  - DD_APM_NON_LOCAL_TRAFFIC=true
{{< /code-block >}}

利用可能な設定オプションの詳細については、[Configuring the Go SDK][14] を参照してください。

### 自動インスツルメンテーションの使用 {#use-automatic-instrumentation}

Datadogには、コードに実装することで自動トレースを可能にする、正式にサポートされているGo用ライブラリがいくつかあります。`cmd/notes/main.go` ファイルでは、`go-chi`、`sql`、`http` ライブラリに、それぞれ対応する Datadog ライブラリ `chitrace`、`sqltrace`、`httptrace` のエイリアスが設定されていることを確認できます: 

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

`cmd/notes/main.go` では、Datadog ライブラリは `WithService` オプションで初期化されます。例えば、`chitrace` ライブラリは次のように初期化されます:

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

`chitrace.WithService("notes")` を使用すると、ライブラリによってトレースされるすべての要素がサービス名 `notes` で記録されます。

`main.go` ファイルには、これらの各ライブラリの実装例がさらに含まれています。ライブラリの広範なリストについては、[Go Compatibility Requirements][16] を参照してください。

### コンテキストを使用したカスタムトレース {#use-custom-tracing-with-context}

サポートされているライブラリに該当しないコードの場合は、手動でスパンを作成できます。

`notes/notesController.go` 内の `makeSpanMiddleware` 関数のコメントアウトを解除します。これは、指定された名前のスパンでリクエストをラップするミドルウェアを生成します。この関数を使用するには、以下の行をコメントアウトします:

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
r.Get("/notes", nr.GetAllNotes)                // GET /notes
r.Post("/notes", nr.CreateNote)                // POST /notes
r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

以下の行のコメントアウトを解除します:

{{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

また、以下のインポートのコメントアウトも解除します:

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

サンプルアプリケーションには、カスタムトレースの例がいくつかあります。他にも2つ例を挙げます。これらのスパンを有効にするには、コメントアウトを解除します:

`doLongRunningProcess` 関数は、親コンテキストから子スパンを作成します:

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
func doLongRunningProcess(ctx context.Context) {
	childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
	childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
	defer childSpan.Finish()

	time.Sleep(300 * time.Millisecond)
	log.Println("Hello from the long running process in Notes")
	privateMethod1(ctx)
}
{{< /code-block >}}

`privateMethod1` 関数は、コンテキストから完全に独立したサービスを作成する方法を示しています:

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

カスタムトレースの詳細については、[Go Custom Instrumentation][12] を参照してください。

## 2つ目のアプリケーションを追加して分散トレースを確認する {#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションのトレースは良い第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar` という 2 つ目のアプリケーションが含まれています。notes アプリケーションの `POST` エンドポイントには、`add_date` という 2 つ目のクエリパラメータがあります。これが `y` に設定されると、notes アプリケーションはカレンダーアプリケーションを呼び出し、ノートに追加する日付を取得します。

カレンダーアプリケーションでトレースを有効にするには:

1. `cmd/calendar/main.go` の以下の行のコメントアウトを解除します:
   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" // 2.x
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" // 2.x
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   tracer.Start()
   defer tracer.Stop()
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
   {{< /code-block >}}

1. `docker/all-docker-compose.yaml` を開き、`calendar` サービスのコメントアウトを解除して、アプリと Docker の Agent ホストおよび Unified Service Tags を設定します:
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   calendar:
     container_name: calendar
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.calendar
     labels:
       - com.datadoghq.tags.service="calendar"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=calendar
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
     ports:
       - 9090:9090
     depends_on:
       - datadog-agent
   {{< /code-block >}}
1. `notes` サービスセクションで、`CALENDAR_HOST` 環境変数と `depends_on` の `calendar` エントリのコメントアウトを解除して、2 つのアプリ間に必要な接続を作成します。notes サービスは次のようになります:
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.notes
     ports:
       - 8080:8080
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
       - CALENDAR_HOST=calendar
     depends_on:
       - calendar
       - datadog-agent
   {{< /code-block >}}

1. 実行中のすべてのコンテナを停止します:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down{{< /code-block >}}

1. アプリケーションコンテナを起動します:
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. `add_date` パラメータを指定して POST リクエストを送信します:
   {{< code-block lang="go">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. [Trace Explorer](トレースエクスプローラー) で、この最新の `notes` トレースをクリックして、2 つのサービス間の分散トレースを確認します:
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

このフレームチャートは、複数のアプリケーションからのインタラクションを組み合わせたものです:
- 最初のスパンは、ユーザーが送信した POST リクエストであり、サポートされている `go-chi` ライブラリを通じて `chi` ルーターによって処理されます。
- 2 番目のスパンは、`makeSpanMiddleware` 関数によって手動でトレースされた `createNote` 関数です。この関数は、HTTP リクエストのコンテキストからスパンを作成しました。
- 次のスパンは、サポートされている `http` ライブラリと `main.go` ファイルで初期化されたクライアントを使用して、notes アプリケーションが送信したリクエストです。この GET リクエストはカレンダーアプリケーションに送信されます。カレンダーアプリケーションのスパンは別のサービスに属するため、青色で表示されます。
- カレンダーアプリケーション内では、`go-chi` ルーターが GET リクエストを処理し、`GetDate` 関数は GET リクエストの下にある独自のスパンとして手動でトレースされます。
- 最後に、紫色の `db` 呼び出しは、サポートされている `sql` ライブラリによる独立したサービスです。その呼び出しと `GET /Calendar` リクエストはどちらも親スパン `CreateNote` から呼び出されるため、同じレベルに表示されます。

## トラブルシューティング {#troubleshooting}

トレースが期待どおりに受信されない場合は、Go トレーサーのデバッグモードを設定します。詳細については、[Enable debug mode][13] を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/go/
[3]: /ja/account_management/api-app-keys/
[4]: /ja/tracing/trace_collection/compatibility/go/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ja/getting_started/site/
[7]: https://www.baeldung.com/go-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-golang
[10]: /ja/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/go/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[14]: /ja/tracing/trace_collection/library_config/go/
[15]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=Go
[16]: /ja/tracing/trace_collection/compatibility/go/#library-compatibility
[17]: /ja/getting_started/tagging/unified_service_tagging/
[18]: /ja/tracing/trace_collection/custom_instrumentation/go/migration