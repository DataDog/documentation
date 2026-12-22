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
title: チュートリアル - Datadog Agent と同じホスト上の Java アプリケーションでトレーシングを有効にする
---
## 概要 {#overview}

このチュートリアルでは、ホストにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、アプリケーションと同じホストに Datadog Agent をインストールします。

コンテナ内やクラウドインフラストラクチャ上のアプリケーション、コンテナ内の Agent、異なる言語で記述されたアプリケーションなど、その他のシナリオについては、他の[トレーシングの有効化チュートリアル][1]を参照してください。

Java の包括的なトレーシング設定に関する一般的なドキュメントについては、[Java アプリケーションのトレーシング][2]を参照してください。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび[組織の API キー][3]
- Git
- Curl
- sudo を使用して root 権限でアクセスできる物理または仮想 Linux ホスト
- ホスト上の Java 11 互換 JDK (JRE のみでは不可)このチュートリアルでは、同じマシン上でビルドおよびデプロイを行います。

## Agent のインストール {#install-the-agent}

お使いのコンピューターに Datadog Agent がインストールされていない場合は、[{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]に移動し、オペレーティングシステムを選択します。例えば、ほとんどの Linux プラットフォームでは、`<YOUR_API_KEY>` を[Datadog API キー][3]に置き換えて、以下のスクリプトを実行することで Agent をインストールできます。

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)" 
{{< /code-block >}}

`datadoghq.com` 以外の Datadog サイトにデータを送信するには、`DD_SITE` 環境変数の値を[お使いの Datadog サイト][6]に変更します。

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]に移動し、必要に応じて `Datadog` Source ファセットでフィルタリングして、ホストへの Agent のインストールを確認するイベントを探すことで、Agent が実行され、Datadog にデータを送信していることを確認します。

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Agent がホストにインストールされたことを示す Datadog からのメッセージを表示するイベントエクスプローラー。" style="width:70%;" >}}

<div class="alert alert-info">数分経っても Datadog ([<strong>Infrastructure > Host map</strong>]) にホストが表示されない場合は、[<a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>] () で確認できる、組織の正しい API キーを使用したか確認します。</div>


## サンプル Java アプリケーションのインストールと実行 {#install-and-run-a-sample-java-application}

次に、トレース対象のサンプルアプリケーションをインストールします。このチュートリアルのコードサンプルは、[github.com/DataDog/apm-tutorial-java-host][9]で確認できます。以下のコマンドを実行して、git リポジトリをクローンします。

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

Maven または Gradle のいずれか使い慣れた方を使用して、サンプルアプリをビルドします。`apm-tutorial-java-host` 内の `notes` ディレクトリに移動し、以下のいずれかを実行します。

{{< tabs >}}

{{% tab "Maven" %}}

```sh
./mvnw clean package
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
./gradlew clean bootJar
```

これは Spring Boot Jar プラグインを使用して、Java アプリケーションの実行に必要なすべてのファイルを含む単一の Jar ファイルを作成します。

{{% /tab %}}

{{< /tabs >}}

以下のコマンドを実行して、アプリケーションを起動します。

{{< tabs >}}

{{% tab "Maven" %}}

```sh
java -jar target/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
java -jar build/libs/notes-0.0.1-SNAPSHOT.jar
```

{{% /tab %}}

{{< /tabs >}}

あるいは、お使いのオペレーティングシステムが対応している場合は、`scripts` ディレクトリに用意されている以下のスクリプトを使用して、アプリケーションをビルドおよび実行することもできます。

{{< tabs >}}

{{% tab "Maven" %}}

```sh
sh ./scripts/mvn_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

```sh
sh ./scripts/gradle_run.sh
```

{{% /tab %}}

{{< /tabs >}}

サンプル `notes_app` アプリケーションは、インメモリデータベースにデータを保存する基本的な REST API です。別のターミナルを開き、`curl` を使用して API リクエストをいくつか送信します。

`curl localhost:8080/notes`
: データベースにはまだ何もないため、`[]` を返します。

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 説明 `hello` と ID 値 `1` を持つノートを追加します。`{"id":1,"description":"hello"}` を返します。

`curl localhost:8080/notes/1`
: `id` 値が `1` のノートを返します。: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 説明 `otherNote` と ID 値 `2` を持つノートを追加します。`{"id":2,"description":"otherNote"}` を返します。

`curl localhost:8080/notes`
: データベースの内容を返します: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

さらに API 呼び出しを実行して、アプリケーションの動作を確認します。終了する場合は、Ctrl+C を押してアプリケーションを停止します。

## Datadog トレーシングのインストール {#install-datadog-tracing}

次に、Java SDK (Java エージェントとも呼ばれます) をダウンロードします。`apm-tutorial-java-host` ディレクトリから、以下を実行します。

{{< code-block lang="sh" >}}
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
{{< /code-block >}}

お使いのオペレーティングシステムが curl をサポートしていない場合は、`'https://dtdg.co/latest-java-tracer' ` に直接アクセスして `dd-java-agent.jar` ファイルをダウンロードできます。

## 自動インスツルメンテーションを使用した Java アプリケーションの起動 {#launch-the-java-application-with-automatic-instrumentation}

トレースの生成と収集を開始するには、トレースデータを Datadog に送信するための追加フラグを指定して、サンプルアプリケーションを再起動します。

<div class="alert alert-warning">これらのサンプルコマンドのフラグ、特にサンプリングレートは、このチュートリアル以外の環境では必ずしも適切ではありません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシングの設定</a>を参照します。</div>


{{< tabs >}}

{{% tab "Maven" %}}

`notes` ディレクトリから、以下を実行します。

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
```

または、提供されているスクリプトを使用します。

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

`notes` ディレクトリから、以下を実行します。

```sh
java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
```

または、提供されているスクリプトを使用します。

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


`curl` を使用して、アプリケーションに再度リクエストを送信します。

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

少し待ってから、Datadog UI を確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]に移動します。[Traces] リストには、以下のような内容が表示されます。

{{< img src="tracing/guide/tutorials/tutorial-java-host-traces_cropped.png" alt="[Traces] ビューには、ホストから送信されるトレースデータが表示されます。" style="width:100%;" >}}

`h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。[Traces] リストには、すべてのスパン、開始時刻、スパンで追跡されたリソース、および所要時間が表示されます。

トレースが表示されない場合は、[Traces Search] フィールドのフィルタをクリアします (使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces] ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、スパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです (この場合は、ノートアプリケーションへの最初のエントリポイントです)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームチャートは、以下のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-host-post-flame.png" alt="POST トレースのフレームチャート。" style="width:100%;" >}}

`GET /notes` トレースは、以下のようになります。

{{< img src="tracing/guide/tutorials/tutorial-java-host-get-flame.png" alt="GET トレースのフレームチャート。" style="width:100%;" >}}


### トレーシングの設定 {#tracing-configuration}

Java SDK は、Java の組み込みエージェントおよびモニタリングサポートを使用します。`-javaagent:../dd-java-agent.jar` フラグは、Java SDK が Java エージェントとして実行できるように、その場所を JVM に伝えます。Java エージェントの詳細については、[https://www.baeldung.com/java-instrumentation][7]を参照します。

Java Agent を有効にする `javaagent` フラグに加え、起動コマンドでは、Datadog 内でアプリケーションを一意に識別するための 3 つの [Unified Service Tagging][10] 設定を指定します。監視対象のすべてのアプリケーションに対して、必ず `env`、`service`、および `version` タグを指定します。

最後に、`dd.trace.sample.rate` フラグでこのアプリケーションのサンプリングレートを設定します。上記の起動コマンドではその値が `1` に設定されています。これは、`notes` サービスへの全リクエストの 100% が分析と表示のために Datadog バックエンドに送信されることを意味します。低トラフィックのテストアプリケーションであれば、これで問題ありません。本番環境や高トラフィックの環境では、データ量が非常に多くなるため、これを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を指定します。例えば、`-Ddd.trace.sample.rate=0.1` と指定すると、リクエストの 10% のトレースが Datadog に送信されます。[トレース設定][14] と [サンプリングメカニズム][15] の詳細を確認します。

コマンド内のフラグが `-jar` フラグより _前_ にあることを確認します。これは、アプリケーションではなく Java 仮想マシンのパラメータであるためです。Java Agent をアプリケーションに追加する際は、フラグを正しい位置に指定します。


## Java アプリケーションに手動インスツルメンテーションを追加する {#add-manual-instrumentation-to-the-java-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Java DD Trace API を使用すると、アノテーションやコードを使用してコード内のスパンを指定できます。

以下の手順では、サンプルメソッドをトレースするためにコードにアノテーションを追加する方法を説明します。

1. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java` を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードがすでに含まれています。

2. 手動トレースをサポートするライブラリをインポートする行のコメントを解除します: 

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

3. 2 つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、トレース内の `operationName` や `resourceName` などの側面を指定するための `@Trace` アノテーションの使用例を示しています: 
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. アプリケーション内の特定のコードブロックに対して、個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadog の可視化ツールでスパンとメトリクスを示すフレームチャートが表示されます。プライベートメソッドを手動でトレースする行のコメントを解除します: 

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

5. ビルドスクリプトの設定を更新し、アプリケーションをビルドします: 
{{< tabs >}}
{{% tab "Maven" %}}
   1. `notes/pom.xml` を開き、手動トレース用の依存関係を設定する行のコメントを解除します。`dd-trace-api`ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。
   1. 実行します: 
      ```sh
      ./mvnw clean package

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 target/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/mvn_instrumented_run.sh
      ```
{{% /tab %}}
{{% tab "Gradle" %}}
  1. `notes/build.gradle` を開き、手動トレース用の依存関係を設定する行のコメントを解除します。`dd-trace-api`ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。
  1. 実行します: 
      ```sh
      ./gradlew clean bootJar

      java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=notes -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/notes-0.0.1-SNAPSHOT.jar
      ```
      Or use the script:
      ```sh
      sh ./scripts/gradle_instrumented_run.sh
      ```
{{% /tab %}}
{{< /tabs >}}

6. HTTP リクエスト、特に `GET` リクエストをいくつか再送信します。
7. [Trace Explorer](トレースエクスプローラー) で、新しい `GET` リクエストのいずれかをクリックし、次のようなフレームチャートを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-host-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート。" style="width:100%;" >}}

   `getAll`関数にカスタムトレースが追加されたため、スタックトレースの詳細レベルが向上していることに注目してください。

   手動スパンを作成した `privateMethod` は、他の呼び出しとは別のブロックとして表示され、異なる色で強調表示されます。`@Trace`アノテーションを使用した他のメソッドは、`notes` アプリケーションである `GET` リクエストと同じサービスおよび色で表示されます。カスタムインスツルメンテーションは、コードの重要な部分を強調表示して監視する必要がある場合に役立ちます。

詳細については、[カスタムインスツルメンテーション][12] を確認します。

## 2 つ目のアプリケーションを追加して分散トレースを確認する {#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションをトレースすることはよい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは _分散トレーシング_ と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar` という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という名前の 2 つ目のクエリパラメータがあります。このパラメータを `y` に設定すると、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. サンプルリポジトリの `/calendar` ディレクトリに移動し、カレンダーアプリをビルドして実行します: 
{{< tabs >}}

{{% tab "Maven" %}}

実行します: 

```sh
./mvnw clean package

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 target/calendar-0.0.1-SNAPSHOT.jar
```

または、スクリプトを使用します: 

```sh
sh ./scripts/mvn_instrumented_run.sh
```

{{% /tab %}}

{{% tab "Gradle" %}}

実行します: 

```sh
./gradlew bootJar

java -javaagent:../dd-java-agent.jar -Ddd.trace.sample.rate=1 -Ddd.service=calendar -Ddd.env=dev -jar -Ddd.version=0.0.1 build/libs/calendar-0.0.1-SNAPSHOT.jar
```

または、スクリプトを使用します: 

```sh
sh ./scripts/gradle_instrumented_run.sh
```

{{% /tab %}}

{{< /tabs >}}


2. `add_date` パラメータを指定して POST リクエストを送信します: 

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


3. [Trace Explorer] で、この最新の `notes` トレースをクリックして、2 つのサービス間の分散トレースを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-host-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

`notes` アプリケーションでは何も変更していないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しに使用される `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストをリッスンするために使用される Jetty ライブラリの両方を自動的にインスツルメントします。これにより、トレース情報が一方のアプリケーションからもう一方のアプリケーションに渡され、分散トレースがキャプチャされます。


## トラブルシューティング{#troubleshooting}

トレースが期待どおりに受信されない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[デバッグモードを有効にする][13] を確認します。


## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/java/
[3]: /ja/account_management/api-app-keys/
[4]: /ja/tracing/trace_collection/compatibility/java/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ja/getting_started/site/
[7]: https://www.baeldung.com/java-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /ja/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/java/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ja/tracing/trace_collection/library_config/java/
[15]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=java