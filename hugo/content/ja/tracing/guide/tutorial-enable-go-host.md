---
description: Datadog Agent と同じホストで実行されている Go アプリケーションの分散トレーシングを有効にするためのステップバイステップチュートリアル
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
- link: /tracing/trace_collection/proxy_setup/apigateway
  tag: ドキュメント
  text: Amazon API Gateway のインスツルメンテーション
title: チュートリアル - Datadog Agent と同じホスト上の Go アプリケーションでのトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、ホストにインストールされたサンプル Go アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、アプリケーションと同じホストに Datadog Agent をインストールします。

コンテナ内やクラウドインフラストラクチャ上のアプリケーション、コンテナ内の Agent、異なる言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1]を参照してください。

Go のトレーシング設定に関する包括的なドキュメントについては、[Go アプリケーションのトレーシング][2]を参照してください。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび[組織の API キー][3]
- `sudo`を使用する場合、root アクセス権を持つ物理または仮想 Linux ホスト。ホストには以下の要件があります。
  - Git
  - Curl
  - Go バージョン 1.18 以上
  - Make および GCC

## Datadog Agent のインストール {#install-the-agent}

マシンに Datadog Agent をインストールしていない場合は、[{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]にアクセスし、オペレーティングシステムを選択します。例えば、ほとんどの Linux プラットフォームでは、`<YOUR_API_KEY>`を[Datadog API キー][3]に置き換えて以下のスクリプトを実行することで、Datadog Agent をインストールできます。

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"{{< /code-block >}}

`datadoghq.com`以外の Datadog サイトにデータを送信するには、`DD_SITE`環境変数を[自分の Datadog サイト][6]に置き換えます。

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]にアクセスし、必要に応じて [`Datadog`] [Source](ソース) ファセットで絞り込み、ホストへの Agent のインストールを確認できるイベントを探して、Agent が稼働し、Datadog にデータを送信していることを確認します。

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="ホストに Agent がインストールされたことを示す Datadog からのメッセージを表示するイベントエクスプローラー" style="width:70%;" >}}

<div class="alert alert-info">数分経っても Datadog でホストが表示されない場合（<strong>Infrastructure > Host map</strong>）、組織の正しい API キーを使用したことを確認してください。API キーは <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>で確認できます。</div>

## サンプル Go アプリケーションのインストールと実行 {#install-and-run-a-sample-go-application}

次に、トレース対象のサンプルアプリケーションをインストールします。このチュートリアルのコードサンプルは、[github.com/DataDog/apm-tutorial-golang.git][9]にあります。以下のコマンドを実行して、git リポジトリをクローンします。

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

以下のコマンドを使用して、サンプルアプリケーションをビルドします。初回実行時は、コマンドの完了までに時間がかかる場合があります。

{{< code-block lang="shell" >}}
make runNotes
{{< /code-block >}}

このサンプル `notes` アプリケーションは、インメモリデータベースにデータを保存する基本的な REST API です。`curl`を使用して、いくつかの API リクエストを送信します。

`curl localhost:8080/notes`
: データベースにまだデータがないため、`[]`が返されます

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 説明 `hello` および ID 値 `1` を持つノートを追加します。`{"id":1,"description":"hello"}`を返します。

`curl localhost:8080/notes/1`
: `id`の値が`1`: `{"id":1,"description":"hello"}`であるノートを返します。

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 説明 `otherNote` および ID 値 `2` を持つノートを追加します。`{"id":2,"description":"otherNote"}`を返します

`curl localhost:8080/notes`
: データベースの内容を返します: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

さらに API 呼び出しを実行して、アプリケーションの動作を確認します。終了したら、次のコマンドを実行してアプリケーションを終了します。

{{< code-block lang="shell" >}}
make exitNotes
{{< /code-block >}}

## Datadog トレーシングのインストール {#install-datadog-tracing}

{{% tracing-go-v2 %}}

次に、Go トレーサーをインストールします。`apm-tutorial-golang`ディレクトリから、以下を実行します。

{{< code-block lang="shell" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace
{{< /code-block >}}

SDK が `go.mod` に追加されたので、トレーシングサポートを有効にします。

`apm-tutorial-golang/cmd/notes/main.go`内の以下のインポートのコメントアウトを解除します。
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" 
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
  "fmt"
{{< /code-block >}}

インポートを変更します。

{{< code-block lang="go" >}}
_ "github.com/mattn/go-sqlite3"
{{< /code-block >}}

以下に変更します。
{{< code-block lang="go" >}}
"github.com/mattn/go-sqlite3"
{{< /code-block >}}

`main()`関数内の以下の行のコメントアウトを解除します。

{{< code-block lang="go" filename="cmd/notes/main.go">}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
		return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
	}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

`setupDB()`内の以下の行のコメントアウトを解除します。

{{< code-block lang="go" filename="cmd/notes/main.go">}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

以下の行をコメントアウトします。
{{< code-block lang="go" filename="cmd/notes/main.go">}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

これらの変更を行ったら、以下を実行します。
{{< code-block lang="shell" >}}
go mod tidy
{{< /code-block >}}

## Go アプリケーションの起動と自動インスツルメンテーションの確認 {#launch-the-go-application-and-explore-automatic-instrumentation}

トレースの生成と収集を開始するには、`make runNotes` を指定してアプリケーションを再度起動します。

`curl` を使用して、アプリケーションに再度リクエストを送信します: 

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

しばらく待ってから、Datadog UI を確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動します。[Traces](トレース) の一覧には次のように表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="[Traces] ビューには、ホストから送信されたトレースデータが表示されます。" style="width:100%;" >}}

データベース (`db`) と `notes` アプリのエントリがあります。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

トレースが表示されない場合は、[{{< ui >}}Traces{{< /ui >}}] [Search](検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了するまでに発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイント)。

バーの幅は、完了までにかかった時間を示しています。下位のバーは、上位のバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームチャートは次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST トレースのフレームチャート。" style="width:100%;" >}}

`GET /notes` トレースは次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET トレースのフレームチャート。" style="width:100%;" >}}

## トレーシングの設定{#tracing-configuration}

SDK を設定して、Datadog に送信するテレメトリにタグを追加できます。タグを使用すると、ダッシュボードやグラフでデータを意味のある形でグループ化、フィルタリング、表示できます。タグを追加するには、アプリケーションの実行時に環境変数を指定します。プロジェクト `Makefile` には、[Unified Service Tagging][17]を有効にするために設定される環境変数 `DD_ENV`、`DD_SERVICE`、`DD_VERSION` が含まれています: 

{{< code-block lang="go" filename="Makefile" disable_copy="true" collapsible="true" >}}
run: build
  DD_TRACE_SAMPLE_RATE=1 DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.0.1 ./cmd/notes/notes &
{{< /code-block >}}

<div class="alert alert-danger">その <code>Makefile</code> も、 <code>DD_TRACE_SAMPLE_RATE</code> 環境変数を次のように設定します。 <code>1</code>、これは 100% のサンプリングレートを表します。100% のサンプリングレートにより、このチュートリアルでは、ノートサービスへのすべてのリクエストが分析と表示のために Datadog バックエンドに送信されます。実際の運用環境や高トラフィック環境では、これほど高いレートを指定することはありません。アプリケーションでこの変数を使用して高いサンプリングレートを設定すると、Agent の設定が上書きされ、非常に大量のデータが Datadog に送信されます。ほとんどのユースケースでは、Agent がサンプリングレートを自動的に決定するようにします。</div>

利用可能な設定オプションの詳細については、[Configuring the Go SDK][14]を参照してください。

### 自動インスツルメンテーションの使用 {#use-automatic-instrumentation}

Datadogには、コードに実装することで自動トレースを可能にする、正式にサポートされているGo用ライブラリがいくつかあります。`cmd/notes/main.go` ファイルでは、`go-chi`、`sql`、`http` の各ライブラリが、対応する Datadog ライブラリ : `chitrace`、`sqltrace`、`httptrace` にそれぞれエイリアスされていることがわかります: 

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

`cmd/notes/main.go` では、Datadog ライブラリは `WithService` オプションで初期化されます。たとえば、`chitrace` ライブラリは次のように初期化されます。

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

`chitrace.WithService("notes")` を使用すると、ライブラリによってトレースされるすべての要素がサービス名 `notes` に属します。

`main.go` ファイルには、これらの各ライブラリの実装例がさらに含まれています。ライブラリの詳しい一覧については、[Go Compatibility Requirements][16] を参照してください。

### コンテキストを使用したカスタムトレース {#use-custom-tracing-with-context}

コードがサポートされているライブラリに該当しない場合は、手動でスパンを作成できます。

`notes/notesController.go` 内の `makeSpanMiddleware` 関数のコメントを解除します。これは、指定された名前のスパンでリクエストをラップするミドルウェアを生成します。この関数を使用するには、以下の行をコメントアウトします: 

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", nr.GetAllNotes)                // GET /notes
  r.Post("/notes", nr.CreateNote)                // POST /notes
  r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
  r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
  r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

以下の行のコメントを解除します: 

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
  r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
  r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
  r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
  r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

また、以下のインポートのコメントも解除します: 

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

サンプルアプリケーションには、カスタムトレースの例がいくつかあります。さらに2つ例を挙げます。コメントを解除して、これらのスパンを有効にします: 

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

`privateMethod1` 関数は、コンテキストから完全に独立したサービスを作成する方法を示します: 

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

以下のインポートのコメントを解除します: 

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
  "github.com/DataDog/dd-trace-go/v2/ddtrace/ext"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

`make runNotes` でアプリケーションを起動し、`curl` コマンドを再度実行して、設定したカスタムスパンとトレースを確認します: 

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

{{< img src="tracing/guide/tutorials/privatemethod1.png" alt="privteMethod1 および doLongRunningProcess のカスタムトレースを表示するフレームチャート" style="width:100%;" >}}

カスタムトレースの詳細については、[Go カスタムインスツルメンテーション][12] を参照してください。

## 分散トレースの確認 {#examine-distributed-traces}

単一のアプリケーションのトレースは素晴らしい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは _分散トレース_ と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar` という 2 つ目のアプリケーションが含まれています。ノートアプリケーションの `POST` エンドポイントには、`add_date` という名前の 2 つ目のクエリパラメータがあります。このパラメータが `y` に設定されると、ノートアプリケーションはカレンダーアプリケーションを呼び出し、ノートに追加する日付を取得します。

カレンダーアプリケーションでトレースを有効にするには、`cmd/calendar/main.go` 内の次の行のコメントを解除します: 

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  tracer.Start()
  defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
{{< /code-block >}}

1. ノートアプリケーションがまだ実行中の場合は、`make exitNotes` を使用して停止します。
1. サンプルアプリケーションを起動するには、`make run` を実行します。
1. `add_date` パラメータを指定して POST リクエストを送信します: 
   {{< code-block lang="shell">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. {{< ui >}}Trace Explorer{{< /ui >}} で、この最新の `notes` トレースをクリックして、2 つのサービス間の分散トレースを確認します: 
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

このフレームチャートは、複数のアプリケーション間のやり取りを組み合わせて表示します: 
- 最初のスパンは、ユーザーが送信した POST リクエストで、サポートされている `go-chi` ライブラリを通じて `chi` ルーターによって処理されます。
- 2 番目のスパンは、`makeSpanMiddleware` 関数によって手動でトレースされた `createNote` 関数です。この関数は、HTTP(ハイパーテキスト転送プロトコル) リクエストのコンテキストからスパンを作成しました。
- 次のスパンは、サポートされている `http` ライブラリと `main.go` ファイルで初期化されたクライアントを使用して、ノートアプリケーションによって送信されたリクエストです。この GET リクエストは、カレンダーアプリケーションに送信されます。カレンダーアプリケーションは別のサービスであるため、そのスパンは青色で表示されます。
- カレンダーアプリケーション内では、`go-chi` ルーターが GET リクエストを処理し、`GetDate` 関数は GET リクエストの下にある独自のスパンで手動でトレースされます。
- 最後に、紫色の `db` 呼び出しは、サポートされている `sql` ライブラリによる独立したサービスです。両方とも親スパン `CreateNote` によって呼び出されるため、この呼び出しは `GET /Calendar` リクエストと同じレベルに表示されます。

## トラブルシューティング {#troubleshooting}

トレースが期待どおりに受信されない場合は、Go トレーサーのデバッグモードを設定します。詳細については、[デバッグモードを有効にする][13] を参照します。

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