---
description: 別々のコンテナで実行される Python アプリケーションと Datadog Agent で分散トレーシングを有効にするためのステップバイステップのチュートリアル
further_reading:
- link: /tracing/trace_collection/library_config/python/
  tag: ドキュメント
  text: その他の SDK 設定オプション
- link: /tracing/trace_collection/dd_libraries/python/
  tag: ドキュメント
  text: 詳細な SDK セットアップ手順
- link: /tracing/trace_collection/compatibility/python/
  tag: ドキュメント
  text: 自動インスツルメンテーションでサポートされている Python フレームワーク
- link: /tracing/trace_collection/custom_instrumentation/python/
  tag: ドキュメント
  text: トレースとスパンの手動設定
- link: https://github.com/DataDog/dd-trace-py
  tag: ソースコード
  text: トレーシングライブラリのオープンソースコードリポジトリ
title: チュートリアル - コンテナで実行される Python アプリケーションと Datadog Agent のトレーシングの有効化
---
## 概要 {#overview}

このチュートリアルでは、コンテナにインストールされたサンプル Python アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent もコンテナにインストールされています。

{{< img src="tracing/guide/tutorials/tutorial-python-containers-overview.png" alt="このチュートリアルのインストールシナリオを示す図" style="width:100%;" >}}

ホスト上のアプリケーションと Datadog Agent、コンテナ内のアプリケーションとホスト上の Datadog Agent、他の言語で書かれたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1]を参照してください。

Python のトレーシング設定に関する包括的なドキュメントについては、[Python アプリケーションのトレーシング][2]を参照してください。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- [SDK 要件][4]を満たす Python

## Docker 化されたサンプル Python アプリケーションのインストール {#install-the-sample-dockerized-python-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/Datadog/apm-tutorial-python][9]にあります。開始するには、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前設定されたマルチサービスの Python アプリケーションが含まれています。このサンプルアプリは、データの追加や変更を行う REST API を備えた基本的なノートアプリです。

### サンプルアプリケーションの起動と操作 {#starting-and-exercising-the-sample-application}

1. 以下のコマンドを実行して、アプリケーションのコンテナをビルドします。

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. コンテナを起動します:

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   ターミナルに以下の出力が表示されたら、アプリケーションを使用する準備ができています。

   ```
   notes          |  * Debug mode: on
   notes          | INFO:werkzeug:WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
   notes          |  * Running on all addresses (0.0.0.0)
   notes          |  * Running on http://127.0.0.1:8080
   notes          |  * Running on http://192.168.32.3:8080
   notes          | INFO:werkzeug:Press CTRL+C to quit
   notes          | INFO:werkzeug: * Restarting with stat
   notes          | WARNING:werkzeug: * Debugger is active!
   notes          | INFO:werkzeug: * Debugger PIN: 143-375-699
   ```

   また、`docker ps`コマンドを使用して実行中のコンテナを表示し、動作していることを確認することもできます。

3. 別のターミナルを開き、APIリクエストを送信してアプリを操作します。このノートアプリケーションは、別のコンテナで実行されている Postgres データベースにデータを保存する REST API です。いくつかのコマンドを送信します:

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{”1”, "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### アプリケーションの停止 {#stop-the-application}

アプリケーションが実行されていることを確認したら、トレースを有効にできるように停止します。

1. コンテナの停止:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. コンテナの削除:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## トレースの有効化 {#enable-tracing}

Python アプリケーションが動作するようになったので、トレースを有効にするように設定します。

1. プロジェクトに Python トレースパッケージを追加します。ファイル `apm-tutorial-python/requirements.txt` を開き、リストに `ddtrace` が含まれていない場合は追加します:

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. ノートアプリケーションの Dockerfile `docker/containers/exercise/Dockerfile.notes` 内で、アプリケーションを起動する CMD 行を `ddtrace` パッケージを使用するように変更します:

   ```
   # Run the application with Datadog 
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   これにより、Datadog サービスを使用してアプリケーションが自動的にインスツルメントされます。

3. [ユニバーサルサービスタグ][10]を適用すると、異なるバージョンやデプロイ環境のトレース対象サービスを識別して Datadog 内で関連付け、検索やフィルタリングに使用できます。ユニファイドサービスタグ付けに使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、および `DD_VERSION` です。Dockerfile に以下の環境変数を追加します:

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. ユニバーサルサービスタグに対応する Docker ラベルを追加します。これにより、アプリケーションの実行後に Docker メトリクスも取得できるようになります。

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

設定が正しいことを確認するため、Dockerfile をサンプルリポジトリのソリューションファイル `docker/containers/solution/Dockerfile.notes` と比較します。

## Agent コンテナの追加 {#add-the-agent-container}

`docker/containers/exercise/docker-compose.yaml` ファイルのサービスセクションに Datadog Agent を追加します:

1. Agent の設定を追加し、独自の [Datadog API キー][3]と [サイト][6]を指定します:
   ```yaml
     datadog:
       container_name: dd-agent
       image: "registry.datadoghq.com/agent:latest"
       environment:
          - DD_API_KEY=<DD_API_KEY>
          - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
          - DD_APM_ENABLED=true    # Enable APM
       volumes: 
          - /var/run/docker.sock:/var/run/docker.sock:ro 
          - /proc/:/host/proc/:ro
          - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
   ```

2. 監視対象のコードを含む各コンテナ(この場合は `notes_app` コンテナ)のセクションに環境変数 `DD_AGENT_HOST` を追加し、その値に Agent コンテナのホスト名を指定します:
   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

設定が正しいことを確認するため、`docker-compose.yaml` ファイルをサンプルリポジトリのソリューションファイル `docker/containers/solution/docker-compose.yaml` と比較します。

## コンテナの起動と自動トレースの確認 {#launch-the-containers-to-see-automatic-tracing}

SDK がインストールされたので、アプリケーションを再起動してトレースの受信を開始します。以下のコマンドを実行します。

```
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
```

ターミナルで継続的な出力を確認するか、Datadog で [Events Explorer](イベントエクスプローラー) のページを開き、Agent の開始イベントを確認すると、Agent が動作していることがわかります。

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="[Events Explorer] に表示された Agent の開始イベント" style="width:100%;" >}}

アプリケーションが実行されている状態で、curl リクエストを送信します:

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

少し待ってから Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます:

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="[APM Trace Explorer] に表示されたサンプルアプリのトレース" style="width:100%;" >}}

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアしてください(使用していない `ENV` などの環境変数でフィルターされている場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレームグラフが表示されます。グラフ上部のバーは、前の画面で選択したスパンです(この場合は、ノートアプリケーションへの最初のエントリーポイントです)。

バーの幅は、完了までにかかった時間を示しています。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表しています。

`POST` トレースのフレームグラフは次のようになります:

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="POSTトレースのフレームグラフ。" style="width:100%;" >}}

`GET /notes` トレースは次のようになります:

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="GETトレースのフレームグラフ。" style="width:100%;" >}}


## Python アプリケーションへのカスタムインスツルメンテーションの追加 {#add-custom-instrumentation-to-the-python-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Python DD Trace API を使用すると、アノテーションやコードを使用してコード内のスパンを指定できます。

次の手順では、サンプルメソッドをトレースするためにコードにアノテーションを追加する方法を説明します。

1. `notes_app/notes_helper.py` を開きます。
2. 次のインポートを追加します:
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` クラス内で、`notes_helper.long_running_process` メソッドの動作をより詳しく確認できるよう、`notes_helper` というトレーサーラッパーを追加します:
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    これで、トレーサーはリソースに、ラップ対象の関数名(この場合は `long_running_process`)を自動的にラベルとして付けます。

4. 次のコマンドを実行してコンテナを再ビルドします:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
{{< /code-block >}}
4. HTTP リクエストをいくつか、特に `GET` リクエストを再送信します。
5. [Trace Explorer](トレースエクスプローラー) で新しい `GET` リクエストのいずれかをクリックすると、次のようなフレームグラフが表示されます:

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームグラフ。" style="width:100%;" >}}
   
   `get_notes` 関数にカスタムトレースが追加されたことで、スタックトレースの詳細度が高くなっています。

詳細については、[カスタムインスツルメンテーション][12]を参照します。

## 分散トレースを確認するための 2 つ目のアプリケーションの追加 {#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションのトレースはよい出発点ですが、トレースの真の価値は、リクエストがサービス間をどう流れるかを確認できることにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar_app` という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という名前の 2 つ目のクエリパラメータがあります。それが `y` に設定されると、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. 以前 Notes アプリで行ったように、Dockerfile の起動コマンドに `dd_trace` を追加して、カレンダーアプリのトレースを設定します。`docker/containers/exercise/Dockerfile.calendar` を開き、次のように CMD 行を更新します。
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"] 
   ```

3. Notes アプリで行ったのと同様に、ユニバーサルサービスタグを適用します。`Dockerfile.calendar`ファイルに以下の環境変数を追加します。

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. 同様に、ユニバーサルサービスタグに対応する Docker ラベルを追加し、アプリケーションの実行後に Docker メトリクスも取得できるようにします。

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. トレースを正しい場所に送信するため、Agent コンテナのホスト名 `DD_AGENT_HOST` をカレンダーアプリケーションコンテナに追加します。`docker/containers/exercise/docker-compose.yaml`を開き、`calendar_app`セクションに以下の行を追加します。

   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

   設定が正しいことを確認するには、設定内容をサンプルリポジトリの `docker/containers/solution` ディレクトリにある Dockerfile および `docker-config.yaml` ファイルと比較します。

5. コンテナを再起動して、マルチサービスアプリケーションをビルドします。まず、実行中のすべてのコンテナを停止します。
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml down
   ```

   次に、以下のコマンドを実行してそれらを起動します。
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

6. `add_date` パラメータを指定して POST リクエストを送信します。

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. [Trace Explorer](トレースエクスプローラー) で、この最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します。

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="分散トレースのフレームチャート" style="width:100%;" >}}

## カスタムインスツルメンテーションの追加{#add-more-custom-instrumentation}

コードを使用してカスタムインスツルメンテーションを追加できます。トレースをより詳細に確認するために、カレンダーサービスをさらにインスツルメントするとします。

1. `notes_app/notes_logic.py`を開きます。
2. 次のインポートを追加します

   ```python
   from ddtrace import tracer
   ```
3. `try` ブロック内の 28 行目付近に、次の `with` 文を追加します。

   ```python
   with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
   ```
   結果は次のようになります。
   {{< code-block lang="python" >}}
def create_note(self, desc, add_date=None):
        if (add_date):
            if (add_date.lower() == "y"):
                try:
                    with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
                        self.nh.another_process()
                    note_date = requests.get(f"http://localhost:9090/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        note.id = self.db.create_note(note){{< /code-block >}}

4. コンテナを再ビルドします。
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

5. `add_date` 引数を指定して、さらにいくつかの HTTP リクエスト、具体的には `POST` リクエストを送信します。
6. [Trace Explorer] で、これらの新しい `POST` トレースのいずれかをクリックして、複数のサービスにまたがるカスタムトレースを確認します。
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="カスタムインスツルメンテーションを使用した分散トレースのフレームチャート" style="width:100%;" >}}
   `notes_helper.another_process`というラベルの付いた新しいスパンに注目してください。

トレースを期待どおりに受信できない場合は、`ddtrace` Python パッケージでデバッグモードを設定します。詳細については、[デバッグモードの有効化][13]を参照します。


## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/python/
[3]: /ja/account_management/api-app-keys/
[4]: /ja/tracing/trace_collection/compatibility/python/
[6]: /ja/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /ja/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/python/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode