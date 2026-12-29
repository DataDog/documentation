---
description: ホスト上の Datadog Agent を使用して、コンテナ化された Java アプリケーションの分散トレーシングを有効にするステップバイステップのチュートリアル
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
title: チュートリアル - コンテナ内の Java アプリケーションとホスト上の Agent でトレーシングを有効にする方法
---
## 概要 {#overview}

このチュートリアルでは、コンテナにインストールされたサンプル Java アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent はホストにインストールされています。

アプリケーションと Agent がホスト上にある場合、アプリケーションと Agent がコンテナまたはクラウドインフラストラクチャ内にある場合、および異なる言語で記述されたアプリケーションの場合など、その他のシナリオについては、他の [トレーシングの有効化チュートリアル][1] を参照します。

Java のトレーシング設定に関する包括的なドキュメントについては、[Java アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントと [組織の API キー][3]
- Git
- Docker バージョン 20.10 以降
- Curl

## Agent のインストール {#install-the-agent}

お使いのコンピューターに Datadog Agent がインストールされていない場合は、ここでインストールします。

1. [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]に移動し、オペレーティングシステムを選択します。例えば、ほとんどの Linux プラットフォームでは、`<YOUR_API_KEY>` を [Datadog API キー][3] に置き換えて以下のスクリプトを実行すると、Agent をインストールできます:

   {{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
   {{< /code-block >}}

   `datadoghq.com` 以外の Datadog サイトにデータを送信するには、`DD_SITE` 環境変数を [お使いの Datadog サイト][6] に置き換えます。

2. Agent がコンテナからトレースデータを受信するように構成されていることを確認します。[構成ファイル][15]を開き、`apm_config:` のコメントアウトが解除されていること、および `apm_non_local_traffic` のコメントアウトが解除され、`true` に設定されていることを確認します。

3. ホスト上で Agent サービスを開始します。コマンドは [オペレーティングシステムによって異なります][14]。例:

   **MacOS**: `launchctl start com.datadoghq.agent`<br/>
   **Linux**: `sudo service datadog-agent start`

4. Agent が実行され、Datadog にデータを送信していることを確認するには、[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8] に移動し、必要に応じて `Datadog` [Source](ソース) ファセットでフィルタリングして、ホストへの Agent のインストールを確認できるイベントを探します:

   {{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="ホストに Agent がインストールされたことを示す Datadog からのメッセージを表示する [Event Explorer](イベントエクスプローラー)。" style="width:70%;" >}}

<div class="alert alert-info">数分経っても Datadog ({{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}}) にホストが表示されない場合は、<a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a> にある組織の API キーを正しく使用したことを確認します。</div>


## サンプルの Docker 化された Java アプリケーションのインストール {#install-the-sample-dockerized-java-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/Datadog/apm-tutorial-java-host][9] にあります。開始するには、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービスの Java アプリケーションが含まれています。このサンプルアプリは、データの追加や変更を行う REST API を備えた基本的なメモアプリです。

このチュートリアルでは、`docker-compose` YAML ファイルは `apm-tutorial-java-host/docker` フォルダーにあります。以下の手順は、Agent が Linux ホスト上で実行されていることを前提としているため、`service-docker-compose-linux.yaml` ファイルを使用します。Agent が macOS または Windows ホスト上で実行されている場合は、同じ手順に従い、代わりに `service-docker-compose.yaml` ファイルを使用します。Linux ファイルには、ファイル内のコメントで説明されている Linux 固有の Docker 設定が含まれています。

`notes` ディレクトリと `calendar` ディレクトリのそれぞれに、Maven または Gradle を使用してアプリケーションをビルドするための Dockerfile のセットが 2 つあります。このチュートリアルでは Maven ビルドを使用しますが、Gradle に慣れている場合は、ビルドコマンドを適宜変更して代わりに使用できます。

### サンプルアプリケーションの起動と動作確認 {#starting-and-exercising-the-sample-application}

1. `/docker` ディレクトリ内で以下を実行し、アプリケーションのコンテナをビルドします:

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml build notes
{{< /code-block >}}

2. コンテナを起動します。

   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml up notes
{{< /code-block >}}

   `docker ps` コマンドでコンテナを表示して、実行中であることを確認できます。

3. 別のターミナルを開き、API リクエストを送信してアプリを動作させます。`notes` アプリケーションは、同じコンテナ内で実行されているインメモリ H2 データベースにデータを保存する REST API です。いくつかのコマンドを送信します。

`curl 'localhost:8080/notes'`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

### アプリケーションの停止 {#stop-the-application}

アプリケーションが実行されていることを確認したら、トレーシングを有効にするために停止します。

1. コンテナを停止します:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml down
{{< /code-block >}}

2. コンテナを削除します:
   {{< code-block lang="sh" >}}
docker-compose -f service-docker-compose-linux.yaml rm
{{< /code-block >}}

## トレーシングの有効化 {#enable-tracing}

Java アプリケーションが動作するようになったので、トレーシングを有効にするように設定します。

1. プロジェクトに Java トレーシングパッケージを追加します。`notes/dockerfile.notes.maven` ファイルを開き、`dd-java-agent` をダウンロードする行のコメントアウトを解除します:

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `notes/dockerfile.notes.maven` ファイル内で、トレーシングなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレーシングを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントアウトを解除します:

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   これにより、Datadog サービスを使用してアプリケーションが自動的にインスツルメントされます。

   <div class="alert alert-danger">これらのサンプルコマンドのフラグ、特にサンプリングレートは、このチュートリアル以外の環境には必ずしも適していません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシングの構成</a>を参照します。</div>

3. [ユニバーサルサービスタグ][10] は、異なるバージョンやデプロイ環境にわたってトレース対象のサービスを識別するため、Datadog 内でサービスを関連付けたり、タグを検索やフィルタリングに使用したりできます。統合サービスタグ付けに使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、`DD_VERSION` です。Docker でデプロイされたアプリケーションの場合、これらの環境変数は Dockerfile または `docker-compose` ファイル内に追加できます。
   このチュートリアルでは、`service-docker-compose-linux.yaml` ファイルにこれらの環境変数がすでに定義されています:

   ```yaml
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
   ```

4. 同じユニバーサルサービスタグの値 `service`、`env`、`version` に対応する Docker ラベルも、Dockerfile に設定されていることがわかります。これにより、アプリケーションの実行中に Docker メトリクスも取得できるようになります。

   ```yaml
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
   ```

## コンテナから Agent へのトレース送信の設定 {#configure-the-container-to-send-traces-to-the-agent}

1. コンテナ用の compose ファイル `docker/service-docker-compose-linux.yaml` を開きます。

2. `notes` コンテナのセクションで、環境変数 `DD_AGENT_HOST` を追加し、Agent のホスト名を指定します。Docker 20.10 以降では、`host.docker.internal` を使用して、Docker も実行しているホストであることを示します:
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   Docker のバージョンが 20.10 より古い場合は、次のコマンドを実行し、返された IP(インターネットプロトコル) アドレスを `host.docker.internal` の設定箇所すべてで使用します:
   ```sh
   docker network inspect bridge --format='{{(index .IPAM.Config 0).Gateway}}'
   ```

3. **On Linux**: Observe that the YAML also specifies an `extra_hosts`, which allows communication on Docker's internal network. If your Docker is older than 20.10, remove this `extra_hosts` configuration line.

The `notes` section of your compose file should look something like this:

   ```yaml
     notes:
       container_name: notes
       restart: always
       build:
         context: ../
         dockerfile: notes/dockerfile.notes.maven
       ports:
         - 8080:8080
       extra_hosts:                             # Linux only
         - "host.docker.internal:host-gateway"  # Linux only
       labels:
         - com.datadoghq.tags.service="notes"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
   ```

## コンテナの起動と自動トレーシングの確認 {#launch-the-containers-to-see-automatic-tracing}

SDK がインストールされ、Agent が実行中になったので、アプリケーションを再起動してトレースの受信を開始します。次のコマンドを実行します。

```
docker-compose -f service-docker-compose.yaml build notes
docker-compose -f service-docker-compose.yaml up notes
```

アプリケーションの実行中に、curl リクエストをいくつか送信します。

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

少し待ってから、Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースの一覧が表示されます。

{{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer に表示されたサンプルアプリのトレース" style="width:100%;" >}}

`h2` はこのチュートリアル用の組み込みインメモリデータベースであり、`notes` は Spring Boot アプリケーションです。トレースリストには、すべてのスパン、開始時刻、そのスパンで追跡されたリソース、および所要時間が表示されます。

数分経ってもトレースが表示されない場合は、Agent が実行されていることを確認してください。[Traces Search](トレース検索) フィールドのフィルターをすべてクリアします(使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認{#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレイムチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリポイントです)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの実行中に完了するスパンを表しています。

`POST` トレースのフレイムチャートは、次のようになります: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-post-flame.png" alt="POST トレースのフレイムチャート" style="width:100%;" >}}

`GET /notes` トレースは、次のようになります: 

{{< img src="tracing/guide/tutorials/tutorial-java-container-get-flame.png" alt="GET トレースのフレイムチャート" style="width:100%;" >}}

### トレーシング設定{#tracing-configuration}

Java SDK は、Java に組み込まれているエージェントとモニタリング機能を使用します。Dockerfile 内の `-javaagent:../dd-java-agent.jar` フラグは、Java SDK を Java Agent として実行できるように、その場所を JVM に伝えます。Java Agent の詳細については、[https://www.baeldung.com/java-instrumentation][7] を参照してください。

`dd.trace.sample.rate` フラグは、このアプリケーションのサンプルレートを設定します。Dockerfile 内の ENTRYPOINT コマンドでは値を `1` に設定しており、これは `notes` サービスへの全リクエストの 100% が分析と表示のために Datadog バックエンドへ送信されることを意味します。低トラフィックのテストアプリケーションであれば、これで問題ありません。本番環境や高トラフィックの環境では、非常に大量のデータが発生するため、これを行わないでください。代わりに、リクエストの一部をサンプリングします。0 から 1 の間の値を指定します。例えば、`-Ddd.trace.sample.rate=0.1` とすると、リクエストの 10% のトレースが Datadog に送信されます。[トレーシング設定][17]と[サンプリングの仕組み][16]の詳細を参照してください。

コマンド内のサンプリングレートフラグは、`-jar` フラグの _前_ に記述されていることに注意してください。これはアプリケーションではなく、Java 仮想マシンのパラメータであるためです。Java Agent をアプリケーションに追加する際は、必ず正しい場所にフラグを指定してください。


## Java アプリケーションへの手動インスツルメンテーションの追加{#add-manual-instrumentation-to-the-java-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Java DD Trace API を使用すると、アノテーションやコードによってコード内のスパンを指定できます。

以下の手順では、コードにアノテーションを追加してサンプルメソッドをトレースする方法を説明します。

1. `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java` を開きます。この例には、コード上でカスタムトレースを設定するさまざまな方法を示す、コメントアウトされたコードが既に含まれています。

2. 手動トレースをサポートするライブラリをインポートする行のコメントを解除します。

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

3. 2 つのパブリックプロセスを手動でトレースする行のコメントを解除します。これらは、トレース内の `operationName` や `resourceName` などを指定する `@Trace` アノテーションの使用例です: 
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

4. アプリケーション内の特定のコードブロックに対して個別のスパンを作成することもできます。スパン内に、サービス名とリソース名のタグ、およびエラー処理タグを追加します。これらのタグにより、Datadog の可視化でスパンとメトリクスを表示するフレイムチャートが生成されます。プライベートメソッドを手動でトレースする行のコメントを解除します: 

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

5. `notes/pom.xml` を開き、手動トレース用の依存関係を設定する行のコメントを解除して、Maven ビルドを更新します。`dd-trace-api` ライブラリは `@Trace` アノテーションに使用され、`opentracing-util` と `opentracing-api` は手動でのスパン作成に使用されます。

6. コンテナを再ビルドします(Linux では `service-docker-compose-linux.yaml` を使用します): 

   ```sh
   docker-compose -f service-docker-compose.yaml build notes
   docker-compose -f service-docker-compose.yaml up notes
   ```

7. HTTP リクエスト、特に `GET` リクエストをいくつか再送信します。
5. [Trace Explorer](トレースエクスプローラー) で、新しい `GET` リクエストのいずれかをクリックし、次のようなフレイムチャートを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレイムチャート" style="width:100%;" >}}

   `getAll` 関数にカスタムトレースが追加されたことで、スタックトレースがより詳細になったことに注目してください。

詳細については、[Custom Instrumentation][12] を参照してください。

## 2 つ目のアプリケーションの追加と分散トレースの確認{#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションのトレースは素晴らしい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar` という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という 2 つ目のクエリパラメータがあります。これが `y` に設定されると、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. 以前に notes アプリで行ったように、Dockerfile の起動コマンドに `dd-java-agent` を追加して、カレンダーアプリのトレースを設定します。`calendar/Dockerfile.calendar.maven` を開き、`dd-java-agent` をダウンロードするように設定されていることを確認します: 
   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 同じ `calendar/dockerfile.calendar.maven` ファイル内で、トレースなしで実行するための `ENTRYPOINT` 行をコメントアウトします。次に、トレースを有効にしてアプリケーションを実行する `ENTRYPOINT` 行のコメントを解除します: 

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   <div class="alert alert-danger">繰り返しになりますが、フラグ、特にサンプルレートは、このチュートリアル以外の環境では必ずしも適切ではありません。実際の環境で使用する設定については、<a href="#tracing-configuration">トレーシング設定</a>を参照してください。</div>

3. `docker/service-docker-compose-linux.yaml` を開き、`calendar` サービスの環境変数のコメントを解除して、アプリと Docker 用の Agent ホストおよび Unified Service Tags を設定します。`notes` コンテナで行ったように、`DD_AGENT_HOST` の値を Docker の要件に合わせて設定し、Linux を使用していない場合は `extra_hosts` を削除します: 

   ```yaml
     calendar:
       container_name: calendar
       restart: always
       build:
         context: ../
         dockerfile: calendar/dockerfile.calendar.maven
       ports:
         - 9090:9090
       labels:
         - com.datadoghq.tags.service="calendar"
         - com.datadoghq.tags.env="dev"
         - com.datadoghq.tags.version="0.0.1"
       environment:
         - DD_SERVICE=calendar
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
       extra_hosts:                            # Linux only
         - "host.docker.internal:host-gateway" # Linux only
   ```

4. `notes` サービスセクションで、`CALENDAR_HOST` 環境変数と `depends_on` 内の `calendar` エントリのコメントを解除して、2 つのアプリ間に必要な接続を設定します: 

   ```yaml
     notes:
     ...
       environment:
         - DD_SERVICE=notes
         - DD_ENV=dev
         - DD_VERSION=0.0.1
         - DD_AGENT_HOST=host.docker.internal
         - CALENDAR_HOST=calendar
       depends_on:
         - calendar
   ```

5. コンテナを再起動して、マルチサービスアプリケーションをビルドします。まず、実行中のすべてのコンテナを停止します。
   ```
   docker-compose -f service-docker-compose-linux.yaml down
   ```

   次に、以下のコマンドを実行してそれらを開始します。
   ```
   docker-compose -f service-docker-compose-linux.yaml build
   docker-compose -f service-docker-compose-linux.yaml up

   ```

6. `add_date` パラメータを指定して POST リクエストを送信します: 

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `{"id":1,"description":"hello_again with date 2022-11-06"}`


7. [Trace Explorer] で、この最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します: 

   {{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

`notes` アプリケーションには何も変更を加えていないことに注意してください。Datadog は、`notes` から `calendar` への HTTP 呼び出しに使用される `okHttp` ライブラリと、`notes` および `calendar` で HTTP リクエストをリッスンするために使用される Jetty ライブラリの両方を自動的にインスツルメントします。これにより、トレース情報が一方のアプリケーションからもう一方のアプリケーションに渡され、分散トレースがキャプチャされます。

## トラブルシューティング {#troubleshooting}

トレースを期待どおりに受信できない場合は、Java トレーサーのデバッグモードを設定します。詳細については、[Enable debug mode][13] を参照します。

## 参考資料 {#further-reading}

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
[10]: /ja/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/java/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /ja/agent/configuration/agent-configuration-files/?tab=agentv6v7
[16]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[17]: /ja/tracing/trace_collection/library_config/java/