---
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: ドキュメント
  text: 追加の SDK 設定オプション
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
title: チュートリアル - コンテナ内の Java アプリケーションと Datadog Agent でのトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、コンテナにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もコンテナにインストールされています。

ホスト上のアプリケーションと Agent、コンテナ内のアプリケーションとホスト上の Agent、クラウドインフラストラクチャ上のアプリケーションと Agent、および他の言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。

Java の包括的なトレーシング設定に関する一般的なドキュメントについては、[Java アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントと [組織の API キー][3]
- Git
- Docker
- Curl

## サンプルの Docker 化された Java アプリケーションのインストール {#install-the-sample-dockerized-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/DataDog/apm-tutorial-java-host][9] にあります。まずは、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービス Java アプリケーションが含まれています。このサンプルアプリは、データの追加や変更を行う REST API を備えた基本的なノートアプリです。`docker-compose` YAML ファイルは `docker` ディレクトリにあります。

このチュートリアルでは、アプリケーションと Datadog Agent の両方のコンテナをビルドする `all-docker-compose.yaml` ファイルを使用します。

`notes` および `calendar` の各ディレクトリには、Maven または Gradle を使用してアプリケーションをビルドするための Dockerfile が 2 セット用意されています。このチュートリアルでは Maven ビルドを使用しますが、Gradle に慣れている場合は、ビルドコマンドを適宜変更して代わりに使用することもできます。

### サンプルアプリケーションの起動と動作確認 {#starting-and-exercising-the-sample-application}

1. `/docker` ディレクトリ内で以下を実行して、アプリケーションのコンテナをビルドします: 

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml build notes
{{< /code-block >}}

   ビルドが進まなくなった場合は、`Ctrl+C` で終了してからコマンドを再実行します。

2. コンテナを起動します: 

   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml up notes
{{< /code-block >}}

   `docker ps` コマンドで実行中のコンテナを表示し、動作していることを確認できます。

3. 別のターミナルを開き、API リクエストを送信してアプリの動作を確認します。このノートアプリケーションは、同じコンテナ内で実行されているインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します: 

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### アプリケーションの停止 {#stop-the-application}

アプリケーションの動作を確認したら、トレースを有効にするために停止します。

1. コンテナを停止します: 
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml down
{{< /code-block >}}

2. コンテナを削除します: 
   {{< code-block lang="sh" >}}
docker-compose -f all-docker-compose.yaml rm
{{< /code-block >}}

## トレースの有効化 {#enable-tracing}

Java アプリケーションが動作するようになったので、トレースを有効にするように設定します。

1. Java トレースパッケージをプロジェクトに追加します。Agent はコンテナ内で実行されるため、Dockerfile が適切に設定されていることを確認します。追加のインストールは不要です。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントを解除します: 

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレースなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレースを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   これにより、Datadog のサービスを使ってアプリケーションが自動的にインスツルメントされます。

   <div class="alert alert-warning">これらのサンプルコマンドのフラグ、特にサンプルレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレース設定</a>を参照します。</div>

3. [Universal Service Tags][10] は、異なるバージョンやデプロイ環境にわたるトレース対象サービスを識別するため、Datadog 内で関連付けられ、検索やフィルタリングにも使用できます。Unified Service Tagging に使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、および `DD_VERSION` です。Docker でデプロイされたアプリケーションの場合、これらの環境変数は Dockerfile または `docker-compose` ファイル内に追加できます。
   このチュートリアルでは、`all-docker-compose.yaml` ファイルにこれらの環境変数がすでに定義されています: 

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. 同じ Universal Service Tags の `service`、`env`、`version` の値に対応する Docker ラベルも、Dockerfile に設定されていることがわかります。これにより、アプリケーションの実行中に Docker メトリクスも取得できるようになります。

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## Agent コンテナの追加 {#add-the-agent-container}

Agent をビルドに追加するには、`all-docker-compose.yaml` ファイルの services セクションに Datadog Agent を追加します: 

1. Agent の設定のコメントを解除し、独自の [Datadog API キー][3] と [サイト][6] を指定します: 
   ```yaml
     datadog-agent:
       container_name: datadog-agent
       image: "registry.datadoghq.com/agent:latest"
       pid: host
       environment:
         - DD_API_KEY=<DD_API_KEY_HERE>
         - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
         - DD_APM_ENABLED=true
         - DD_APM_NON_LOCAL_TRAFFIC=true
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
         - /proc/:/host/proc/:ro
         - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   ```

3. `notes` コンテナ内の `datadog-agent` に関する `depends_on` フィールドのコメントを解除します。

2. `notes` サービスセクションで、`DD_AGENT_HOST` 環境変数が Agent コンテナのホスト名に設定されていることを確認します。`notes` コンテナセクションは次のようになります: 
   ```yaml
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: notes/dockerfile.notes.maven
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
     # - CALENDAR_HOST=calendar
     depends_on:
     # - calendar
       - datadog-agent
   ```
   `calendar` セクションと変数は、このチュートリアルの後半で設定します。


## コンテナの起動と自動トレースの確認 {#launch-the-containers-to-see-automatic-tracing}

SDK がインストールされたので、アプリケーションを再起動してトレースの受信を開始します。次のコマンドを実行します。

```
docker-compose -f all-docker-compose.yaml build notes
docker-compose -f all-docker-compose.yaml up notes
```

ターミナルで継続的な出力を確認するか、Datadog で [[Events Explorer](イベントエクスプローラー)][8] を開いて Agent の開始イベントを確認すると、Agent が動作していることがわかります: 

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="[Events Explorer] に表示された Agent の開始イベント" style="width:100%;" >}}

アプリケーションを実行した状態で、curl リクエストをいくつか送信します: 

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

少し待ってから、Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="[APM Trace Explorer] に表示されたサンプルアプリのトレース" style="width:100%;" >}}

`h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。トレースリストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアします(使用していない `ENV` などの環境変数でフィルターが設定されている場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイントです)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームチャートは次のようになります: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POSTトレースのフレームチャート。" style="width:100%;" >}}

`GET /notes` トレースは次のようになります: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GETトレースのフレームチャート。" style="width:100%;" >}}

### トレース設定 {#tracing-configuration}

Java SDKは、Javaの組み込みエージェントおよび監視サポートを使用します。Dockerfile内のフラグ `-javaagent:../dd-java-agent.jar` は、Javaエージェントとして実行できるように、Java SDKの場所をJVMに伝えます。Javaエージェントの詳細については、[https://www.baeldung.com/java-instrumentation][7]をご覧ください。

`dd.trace.sample.rate` フラグは、このアプリケーションのサンプルレートを設定します。Dockerfile の ENTRYPOINT コマンドは値を `1` に設定します。これは、`notes` サービスへのすべてのリクエストの 100% が分析と表示のために Datadog バックエンドに送信されることを意味します。低トラフィックのテストアプリケーションであれば、これで問題ありません。データ量が非常に多くなるため、本番環境やトラフィックの多い環境ではこれを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を選択します。例えば、`-Ddd.trace.sample.rate=0.1` はリクエストの 10% のトレースを Datadog に送信します。[トレース設定][14]と[サンプリングメカニズム][15]の詳細をご覧ください。

コマンド内では、サンプリングレートのフラグが `-jar` フラグの _前_ にあることに注意してください。これはアプリケーションではなく、Java仮想マシンのパラメータであるためです。Java エージェントをアプリケーションに追加する際は、フラグを正しい位置に指定します。

## Java アプリケーションへの手動インスツルメンテーションの追加 {#add-manual-instrumentation-to-the-java-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。DatadogのJava DD Trace APIを使用すると、アノテーションやコードを使用してコード内のスパンを指定できます。

以下の手順では、コードにアノテーションを追加してサンプルメソッドをトレースする方法を説明します。

1. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードがすでに含まれています。

2. 手動トレースをサポートするライブラリのインポート行のコメントを解除します: 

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

3. 2つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、`@Trace` アノテーションを使用してトレース内の `operationName` や `resourceName` などを指定する例です: 
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名タグ、リソース名タグ、およびエラー処理タグを追加します。これらのタグにより、Datadogの可視化ツールでスパンとメトリクスを示すフレームチャートが表示されます。プライベートメソッドを手動でトレースする行のコメントを解除します。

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

5. `notes/pom.xml` を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Maven ビルドを更新します。`dd-trace-api`ライブラリは`@Trace`アノテーションに使用され、`opentracing-util`と`opentracing-api`は手動でのスパン作成に使用されます。

6. コンテナを再ビルドします。

   ```sh
   docker-compose -f all-docker-compose.yaml build notes
   docker-compose -f all-docker-compose.yaml up notes
   ```

7. いくつかの HTTP リクエスト、特に `GET` リクエストを再送信します。
8. [Trace Explorer](トレースエクスプローラー) で、新しい `GET` リクエストのいずれかをクリックし、次のようなフレームチャートを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用したGETトレースのフレームチャート。" style="width:100%;" >}}

   `getAll`関数にカスタムトレースが追加されたことで、スタックトレースの詳細レベルが向上していることに注目してください。

   手動スパンを作成した`privateMethod`は、他の呼び出しとは別のブロックとして表示され、異なる色で強調表示されます。`@Trace`アノテーションを使用した他のメソッドは、`notes`アプリケーションの`GET`リクエストと同じサービスに、同じ色で表示されます。カスタムインスツルメンテーションは、コード内で強調表示や監視が必要な重要な部分がある場合に役立ちます。

詳細については、[カスタムインスツルメンテーション][12]をお読みください。

## 分散トレースを確認するための 2 つ目のアプリケーションの追加 {#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションのトレースは素晴らしい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す`calendar`という2つ目のアプリケーションが含まれています。Notesアプリケーションの`POST`エンドポイントには、`add_date`という2つ目のクエリパラメータがあります。それが`y`に設定されると、Notesはカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. 以前にnotesアプリで行ったように、Dockerfileの起動コマンドに`dd-java-agent`を追加して、トレース用にカレンダーアプリを設定します。`calendar/Dockerfile.calendar.maven`を開き、すでに`dd-java-agent`をダウンロードする設定になっていることを確認します。

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ`calendar/dockerfile.calendar.maven`ファイル内で、トレースなしで実行するための`ENTRYPOINT`行をコメントアウトします。次に、トレースを有効にしてアプリケーションを実行する`ENTRYPOINT`行のコメントを解除します。

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-warning">繰り返しになりますが、これらのフラグ、特にサンプリングレートは、このチュートリアル以外の環境では必ずしも適切ではありません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレース設定</a>をお読みください。</div>

3. `docker/all-docker-compose.yaml`を開き、`calendar`サービスの環境変数のコメントアウトを解除して、アプリおよびDockerのAgentホストとUnified Service Tagsを設定します。

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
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
   ```

4. `notes`サービスのセクションで、`CALENDAR_HOST`環境変数と`depends_on`内の`calendar`エントリのコメントを解除し、2つのアプリ間に必要な接続を確立します。

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=datadog-agent
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
         - datadog-agent
   ```

5. コンテナを再起動して、マルチサービスアプリケーションをビルドします。まず、実行中のすべてのコンテナを停止します。
   ```
   docker-compose -f all-docker-compose.yaml down
   ```

   次に、以下のコマンドを実行してそれらを起動します。
   ```
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up
   ```

6. すべてのコンテナが起動したら、`add_date`パラメータを指定してPOSTリクエストを送信します。

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. [Trace Explorer] で、この最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

`notes`アプリケーションには何も変更を加えていないことに注意してください。Datadogは、`notes`から`calendar`へのHTTP呼び出しに使用される`okHttp`ライブラリと、`notes`および`calendar`でHTTPリクエストをリッスンするために使用されるJettyライブラリの両方を自動的にインスツルメントします。これにより、トレース情報をあるアプリケーションから別のアプリケーションへ渡し、分散トレースをキャプチャできます。

## トラブルシューティング {#troubleshooting}

期待どおりにトレースを受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードを有効にする][13]をお読みください。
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