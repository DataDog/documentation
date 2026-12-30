---
description: ホスト上の Datadog Agent を使用してコンテナ化された Python アプリケーションの分散トレーシングを有効にするためのステップバイステップチュートリアル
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
title: ホスト上の Agent を使用してコンテナ内の Python アプリケーションのトレーシングを有効にするチュートリアル
---
## 概要 {#overview}

このチュートリアルでは、コンテナにインストールされたサンプル Python アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、Datadog Agent はホストにインストールされています。

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-host-overview.png" alt="このチュートリアルのインストールシナリオを示す図" style="width:100%;" >}}

アプリケーションと Agent がホスト上にある場合、アプリケーションと Agent がコンテナ内にある場合、異なる言語で書かれたアプリケーションなど、その他のシナリオについては、他の [トレーシング有効化チュートリアル][1] を参照します。

Python のトレーシング設定に関する包括的なドキュメントについては、[Python アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- [SDK 要件][4] を満たす Python

## Agent のインストール {#install-the-agent}

マシンに Datadog Agent をインストールしていない場合は、[{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] にアクセスし、オペレーティングシステムを選択します。例えば、ほとんどの Linux プラットフォームでは、`<YOUR_API_KEY>` を [Datadog API キー][3] に置き換え、以下のスクリプトを実行して Agent をインストールできます。

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

`datadoghq.com` 以外の Datadog サイトにデータを送信するには、`DD_SITE` 環境変数の値を [ご利用の Datadog サイト][6] に変更します。

コンテナからトレースデータを受信するように Agent が構成されていることを確認してください。[構成ファイル][15] を開き、`apm_config:` のコメントアウトが解除され、`apm_non_local_traffic` のコメントアウトが解除されて `true` に設定されていることを確認します。


ホストに Agent が既にインストールされている場合は、バージョン 7.28 以上であることを確認してください。Python アプリケーションのトレースに `ddtrace` を使用するために必要な Datadog Agent の最小バージョンは、[SDK 開発者ドキュメント][7] に記載されています。


## Docker 化されたサンプル Python アプリケーションのインストール {#install-the-sample-dockerized-python-application}

このチュートリアルのコードサンプルは、GitHub の [github.com/Datadog/apm-tutorial-python][9] にあります。開始するには、リポジトリをクローンします。

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

このリポジトリには、Docker コンテナ内で実行するように事前構成されたマルチサービスの Python アプリケーションが含まれています。このサンプルアプリは、データの追加や変更を行うための REST API を備えた基本的なメモアプリです。

### サンプルアプリケーションの起動と動作確認 {#starting-and-exercising-the-sample-application}

1. 以下のコマンドを実行して、アプリケーションのコンテナをビルドします。

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. コンテナを起動します。

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   ターミナルに以下の出力が表示されたら、アプリケーションを使用する準備が整っています。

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

   `docker ps`コマンドを使用してコンテナを表示し、実行中であることを確認することもできます。

3. 別のターミナルを開き、API リクエストを送信してアプリの動作を確認します。このメモアプリケーションは、別のコンテナで実行されている Postgres データベースにデータを保存する REST API です。いくつかのコマンドを送信します。

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{"1", "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### アプリケーションの停止 {#stop-the-application}

アプリケーションが実行されていることを確認したら、トレースを有効にするために停止します。

1. コンテナを停止します。
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. コンテナを削除します。
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## トレースの有効化 {#enable-tracing}

Python アプリケーションが動作するようになったので、トレースを有効にするように設定します。

1. Python トレースパッケージをプロジェクトに追加します。ファイル `apm-tutorial-python/requirements.txt` を開き、リストに `ddtrace` がまだない場合は追加します。

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. メモアプリケーションの Dockerfile (`docker/host-and-containers/exercise/Dockerfile.notes`) 内で、アプリケーションを起動する CMD 行を変更し、`ddtrace` パッケージを使用するようにします。

   ```
   # Run the application with Datadog
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   これにより、Datadog のサービスを使用してアプリケーションが自動的にインスツルメントされます。

3. 異なるバージョンやデプロイ環境間でトレースされたサービスを識別する [Universal Service Tags][10] を適用すると、Datadog 内でサービスを関連付け、検索やフィルタリングに使用できます。Unified Service Tagging に使用される 3 つの環境変数は、`DD_SERVICE`、`DD_ENV`、および `DD_VERSION` です。Dockerfile に以下の環境変数を追加します。

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Universal Service Tags に対応する Docker ラベルを追加します。これにより、アプリケーションの実行中に Docker メトリクスも取得できるようになります。

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

設定が正しいことを確認するには、Dockerfile をサンプルリポジトリのソリューションファイル `docker/host-and-containers/solution/Dockerfile.notes` にある Dockerfile と比較します。

## Agent にトレースを送信するためのコンテナの設定 {#configure-the-container-to-send-traces-to-the-agent}

1. コンテナの compose ファイル `docker/host-and-containers/exercise/docker-compose.yaml` を開きます。

2. `notes_app` コンテナのセクションに環境変数 `DD_AGENT_HOST` を追加し、Agent コンテナのホスト名を指定します:
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```

3. **Linux の場合**: Docker の内部ネットワークでの通信を許可するために、compose ファイルに `extra_host` も追加します。compose ファイルの `notes-app` セクションは、以下のようになります。

   ```yaml
     notes_app:
       container_name: notes
       restart: always
       build:
          context: ../../..
          dockerfile: docker/host-and-containers/exercise/Dockerfile.notes
       ports:
          - "8080:8080"
       depends_on:
          - db
       extra_hosts:                             # Linux only configuration
         - "host.docker.internal:host-gateway"  # Linux only configuration
      environment:
         - DB_HOST=test_postgres                 # the Postgres container
         - CALENDAR_HOST=calendar                # the calendar container
         - DD_AGENT_HOST=host.docker.internal    # the Agent running on the local machine using docker network
   ```


設定が正しいことを確認するには、`docker-compose.yaml` ファイルをサンプルリポジトリのソリューションファイル `docker/host-and-containers/solution/docker-compose.yaml` にあるファイルと比較します。

## Agent の起動 {#start-the-agent}

ホスト上で Agent サービスを起動します。コマンドは[オペレーティングシステムによって異なります][14]。例：

MacOS
: `launchctl start com.datadoghq.agent`

Linux
: `sudo service datadog-agent start`

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8] に移動し、必要に応じて `Datadog` Source ファセットでフィルタリングして、ホストに Agent がインストールされたことを確認するイベントを探し、Agent が実行されて Datadog にデータを送信していることを確認します。

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="ホストに Agent がインストールされたことを示す Datadog からのメッセージを表示する Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">数分経っても Datadog にホストが表示されない場合 ({{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}} の下)、<a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a> で確認できる、組織の正しい API キーを使用したことを確認してください。</div>


## コンテナの起動と自動トレースの確認 {#launch-the-containers-to-see-automatic-tracing}

SDK がインストールされ、Agent が実行中になったので、アプリケーションを再起動してトレースの受信を開始します。次のコマンドを実行します。

```
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
```

アプリケーションが実行されている状態で、curl リクエストをいくつか送信します。

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

少し待ってから Datadog の [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動すると、API 呼び出しに対応するトレースのリストが表示されます。

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="APM Trace Explorer に表示されたサンプルアプリのトレース" style="width:100%;" >}}

数分経ってもトレースが表示されない場合は、[Traces Search](トレース検索) フィールドのフィルターをクリアしてください (使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの調査 {#examine-a-trace}

[Traces](トレース) ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了するまでに発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです（この場合は、ノートアプリケーションへの最初のエントリポイント）。

バーの幅は、完了までにかかった時間を示しています。より深い階層のバーは、より浅い階層のバーの存続期間中に完了するスパンを表します。

`POST` トレースのフレイムチャートは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="POST トレースのフレイムチャート。" style="width:100%;" >}}

`GET /notes`トレースは、次のようになります。

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="GET トレースのフレイムチャート。" style="width:100%;" >}}


## Python アプリケーションにカスタムインスツルメンテーションを追加{#add-custom-instrumentation-to-the-python-application}

自動インスツルメンテーションは便利ですが、よりきめ細かいスパンが必要になる場合があります。Datadog の Python DD Trace API を使用すると、アノテーションやコードでコード内のスパンを指定できます。

以下の手順では、サンプルメソッドをトレースするためにコードにアノテーションを追加する方法を説明します。

1. `notes_app/notes_helper.py`を開きます。
2. 以下のインポートを追加します。
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` クラス内で、`notes_helper.long_running_process` メソッドの動作を詳しく確認できるように、`notes_helper` というトレーサーラッパーを追加します。
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    これで、トレーサーはラップした関数の名前(この場合は `long_running_process`)をリソースに自動的に付けます。

4. 以下のコマンドを実行して、コンテナを再ビルドします。
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}
4. HTTP(ハイパーテキスト転送プロトコル)リクエスト、特に `GET` リクエストをいくつか再送信します。
5. [Trace Explorer](トレースエクスプローラー)で新しい `GET` リクエストのいずれかをクリックすると、次のようなフレイムチャートが表示されます。

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="カスタムインスツルメンテーションを追加した GET トレースのフレイムチャート。" style="width:100%;" >}}

   `get_notes`関数にカスタムトレースが追加されたことで、スタックトレースの詳細レベルが向上したことに注目してください。

詳細については、[カスタムインスツルメンテーション][12]を参照してください。

## 分散トレースを確認するための 2 つ目のアプリケーションの追加{#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションをトレースすることは素晴らしい第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認することにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す `calendar_app` という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの `POST` エンドポイントには、`add_date` という 2 つ目のクエリパラメータがあります。これを `y` に設定すると、Notes はカレンダーアプリケーションを呼び出し、ノートに追加する日付を取得します。

1. 以前 notes アプリで行ったように、Dockerfile の起動コマンドに `dd_trace` を追加して、カレンダーアプリのトレースを設定します。`docker/host-and-containers/exercise/Dockerfile.calendar` を開き、CMD 行を次のように更新します。
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"]
   ```

3. notes アプリで行ったのと同様に、Universal Service Tags を適用します。`Dockerfile.calendar` ファイルに以下の環境変数を追加します。

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. 以前と同様に、Universal Service Tags に対応する Docker ラベルを追加し、アプリケーションの実行時に Docker メトリクスも取得できるようにします。

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. 以前 notes アプリで行ったように、Agent コンテナのホスト名 `DD_AGENT_HOST` をカレンダーアプリケーションのコンテナに追加し、トレースが正しい場所に送信されるようにします。`docker/host-and-containers/exercise/docker-compose.yaml` を開き、`calendar_app` セクションに以下の行を追加します。

   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   また、Linux を使用している場合は `extra_host` も追加します。

   ```yaml
       extra_hosts:
         - "host.docker.internal:host-gateway"
   ```


   設定が正しいことを確認するため、設定内容をサンプルリポジトリの `docker/host-and-containers/solution` ディレクトリにある Dockerfile および `docker-config.yaml` ファイルと比較します。

5. コンテナを再起動して、マルチサービスアプリケーションをビルドします。まず、実行中のすべてのコンテナを停止します。
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
   ```

   次に、以下のコマンドを実行してコンテナを起動します。
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
   ```

6. `add_date` パラメータを指定して POST リクエストを送信します。

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. [Trace Explorer] で最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します。

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="分散トレースのフレイムチャート。" style="width:100%;" >}}

## カスタムインスツルメンテーションの追加{#add-more-custom-instrumentation}

コードを使用してカスタムインスツルメンテーションを追加できます。トレースを詳しく確認できるように、カレンダーサービスにさらにインスツルメンテーションを追加するとします:

1. `notes_app/notes_logic.py`を開きます。
2. 以下のインポートを追加します

   ```python
   from ddtrace import tracer
   ```
3. `try` ブロック内の 28 行目付近に、次の `with` ステートメントを追加します:

   ```python
   with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
   ```
   結果は次のようになります:
   {{< code-block lang="python" >}}
def create_note(self, desc, add_date=None):
        if (add_date):
            if (add_date.lower() == "y"):
                try:
                    with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
                        self.nh.another_process()
                    note_date = requests.get(f"https://{CALENDAR_HOST}/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        return self.db.create_note(note){{< /code-block >}}

4. コンテナを再ビルドします:
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
   ```

5. `add_date` 引数を指定して、さらに HTTP リクエスト、特に `POST` リクエストをいくつか送信します。
6. [Trace Explorer] で、これらの新しい `POST` トレースのいずれかをクリックして、複数のサービスにまたがるカスタムトレースを確認します:
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="カスタムインスツルメンテーションを追加した分散トレースのフレイムチャート。" style="width:100%;" >}}
   `notes_helper.another_process`とラベル付けされた新しいスパンに注目してください。

トレースを期待どおりに受信できない場合は、`ddtrace` Python パッケージでデバッグモードを設定します。詳細については、[デバッグモードの有効化][13]を参照してください。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/#enabling-tracing-tutorials
[2]: /ja/tracing/trace_collection/dd_libraries/python/
[3]: /ja/account_management/api-app-keys/
[4]: /ja/tracing/trace_collection/compatibility/python/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ja/getting_started/site/
[7]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /ja/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/python/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /ja/agent/configuration/agent-configuration-files/?tab=agentv6v7