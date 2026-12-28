---
description: Datadog Agent と同じホストで実行されている Python アプリケーションの分散トレーシングを有効にするためのステップバイステップチュートリアル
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
title: Datadog Agent と同じホスト上の Python アプリケーションでトレーシングを有効にするチュートリアル
---
## 概要 {#overview}

このチュートリアルでは、ホストにインストールされたサンプル Python アプリケーションでトレーシングを有効にする手順を説明します。このシナリオでは、アプリケーションと同じホストに Datadog Agent をインストールします。

{{< img src="tracing/guide/tutorials/tutorial-python-host-overview.png" alt="このチュートリアルのインストールシナリオを示す図" style="width:100%;" >}}

コンテナ内のアプリケーション、コンテナ内の Agent、異なる言語で記述されたアプリケーションなど、その他のシナリオについては、他の [トレーシングの有効化チュートリアル][1] を参照します。

Python のトレーシング設定に関する包括的なドキュメントについては、[Python アプリケーションのトレーシング][2] を参照します。

### 前提条件 {#prerequisites}

- Datadog アカウントおよび [組織の API キー][3]
- Git
- [SDK 要件][4] を満たす Python

## Agent のインストール {#install-the-agent}

お使いのコンピューターに Datadog Agent をインストールしていない場合は、[{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] にアクセスし、オペレーティングシステムを選択します。例えば、ほとんどの Linux プラットフォームでは、`<YOUR_API_KEY>` を [Datadog API キー][3] に置き換えて、以下のスクリプトを実行することで Agent をインストールできます。

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

`datadoghq.com` 以外の Datadog サイトにデータを送信するには、`DD_SITE` 環境変数を [Datadog サイト][6] に置き換えます。

ホストに Agent が既にインストールされている場合は、バージョン 7.28 以上であることを確認します。`ddtrace` を使用して Python アプリケーションをトレースするために必要な Datadog Agent の最小バージョンは、[SDK 開発者ドキュメント][7] に記載されています。

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8] にアクセスし、必要に応じて `Datadog` ソースファセットでフィルタリングして、ホストへの Agent のインストールを確認するイベントを探し、Agent が実行中で Datadog にデータを送信していることを確認します。

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Agent がホストにインストールされたことを示す Datadog からのメッセージを表示するイベントエクスプローラー" style="width:70%;" >}}

<div class="alert alert-info">数分経っても Datadog の [Infrastructure > Host map] (<strong>Infrastructure > Host map</strong>) にホストが表示されない場合は、組織の正しい API キーを使用していることを確認します。API キーは <a href="https://app.datadoghq.com/organization-settings/api-keys">[<strong>Organization Settings > API Keys</strong>]</a> で確認できます。</div>


## サンプル Python アプリケーションのインストールと実行 {#install-and-run-a-sample-python-application}

次に、トレースするサンプルアプリケーションをインストールします。このチュートリアルのコードサンプルは、[github.com/Datadog/apm-tutorial-python][9] で確認できます。以下のコマンドを実行して、Git リポジトリをクローンします。

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Poetry または pip を使用して、サンプルの Python 依存関係をセットアップ、構成、インストールします。以下のいずれかを実行します。

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry install
```

{{% /tab %}}
{{% tab "pip" %}}

```shell
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

{{% /tab %}}
{{< /tabs >}}

以下のコマンドを実行して、アプリケーションを起動します。

{{% tabs %}}
{{% tab "Poetry" %}}

```shell
poetry run python -m notes_app.app
```

{{% /tab %}}

{{% tab "pip" %}}

```shell
python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

サンプル `notes_app` アプリケーションは、インメモリデータベースにデータを保存する基本的な REST API です。別のターミナルを開き、`curl` を使用していくつかの API リクエストを送信します。

`curl -X GET 'localhost:8080/notes'`
: データベースにまだデータがないため、`{}` が返されます

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 説明が `hello`、ID 値が `1` のノートを追加します。`( 1, hello)` を返します。

`curl -X GET 'localhost:8080/notes?id=1'`
: `id` の値が `1`: `( 1, hello)` であるノートを返します。

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 説明が `otherNote` で ID 値が `2` のノートを追加します。`( 2, otherNote)` を返します。

`curl -X GET 'localhost:8080/notes'`
: データベースの内容を返します: `{ "1": "hello", "2": "otherNote" }`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: 最初のノートの説明値を`UpdatedNote`に更新します。

`curl -X DELETE 'localhost:8080/notes?id=1'`
: データベースから最初のノートを削除します。

さらに API 呼び出しを実行して、アプリケーションの動作を確認します。終了したら、Ctrl+C を入力してアプリケーションを停止します。

## Datadog のトレーシングのインストール {#install-datadog-tracing}

次に、Poetry または pip (最小バージョン 18) を使用して SDK をインストールします。`apm-tutorial-python` ディレクトリから、以下を実行します。

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry add ddtrace
poetry install

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
pip install ddtrace
```

{{% /tab %}}
{{< /tabs >}}

## 自動インスツルメンテーションを使用した Python アプリケーションの起動 {#launch-the-python-application-with-automatic-instrumentation}

トレースの生成と収集を開始するには、以前とは少し異なる方法でサンプルアプリケーションを再起動します。以下を実行します:

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 poetry run ddtrace-run python -m notes_app.app

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 ddtrace-run python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

このコマンドでは、`DD_SERVICE`、`DD_VERSION`、`DD_ENV` の環境変数を設定して [Unified Service Tagging][10] を有効にし、Datadog 全体でデータを関連付けられるようにします。

`curl` を使用して、アプリケーションに再度リクエストを送信します: 

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `( 1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=newNote'`
: `( 2, newNote)`

`curl -X GET 'localhost:8080/notes'`
: `{ "1": "hello", "2": "newNote" }`

少し待ってから、Datadog UI を確認します。[{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] に移動します。[Traces] リストには、次のような内容が表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-python-host-traces.png" alt="[Traces] ビューには、ホストから送信されたトレースデータが表示されます。" style="width:100%;" >}}

トレースが表示されない場合は、[Traces Search] (トレース検索) フィールドのフィルターをすべてクリアします (使用していない `ENV` などの環境変数でフィルタリングされている場合があります)。

### トレースの確認 {#examine-a-trace}

[Traces] ページで `POST /notes` トレースをクリックすると、各スパンの所要時間と、そのスパンが完了する前に発生した他のスパンを示すフレームチャートが表示されます。グラフ上部のバーは、前の画面で選択したスパンです (この場合は、ノートアプリケーションへの最初のエントリーポイントです)。

バーの幅は、完了までにかかった時間を示します。下の階層にあるバーは、上の階層にあるバーの存続期間中に完了するスパンを表します。

`POST` トレースのフレームチャートは次のようになります: 

{{< img src="tracing/guide/tutorials/tutorial-python-host-post-flame.png" alt="POST トレースのフレームチャート" style="width:100%;" >}}

`GET /notes` トレースは次のように表示されます: 

{{< img src="tracing/guide/tutorials/tutorial-python-host-get-flame.png" alt="GET トレースのフレームチャート" style="width:100%;" >}}


## Python アプリケーションへのカスタムインスツルメンテーションの追加 {#add-custom-instrumentation-to-the-python-application}

自動インスツルメンテーションは便利ですが、より詳細なスパンが必要になる場合があります。Datadog の Python DD Trace API を使用すると、アノテーションやコードを使用してコード内のスパンを指定できます。

以下の手順では、サンプルメソッドをトレースするためにコードにアノテーションを追加する方法を説明します。

1. `notes_app/notes_helper.py` を開きます。
2. 以下のインポートを追加します: 
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` クラス内で、`notes_helper.long_running_process` メソッドの動作をより詳細に確認するために、`notes_helper` というトレーサーラッパーを追加します: 
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    これで、トレーサーはラップされた関数名 (この場合は `long_running_process`) でリソースを自動的にラベル付けします。

4. HTTP リクエスト、特に `GET` リクエストを再送信します。
5. [Trace Explorer] (トレースエクスプローラー) で、新しい `GET` リクエストのいずれかをクリックすると、次のようなフレームチャートが表示されます: 

   {{< img src="tracing/guide/tutorials/tutorial-python-host-custom-flame.png" alt="カスタムインスツルメンテーションを使用した GET トレースのフレームチャート" style="width:100%;" >}}

   `get_notes` 関数にカスタムトレースが追加されたことで、スタックトレースの詳細度が増した点に注目してください。

詳細については、[Custom Instrumentation][12] を参照します。

## 分散トレースを確認するための 2 つ目のアプリケーションの追加 {#add-a-second-application-to-see-distributed-traces}

単一のアプリケーションのトレースは第一歩ですが、トレースの真の価値は、リクエストがサービス間をどのように流れるかを確認できることにあります。これは_分散トレース_と呼ばれます。

サンプルプロジェクトには、呼び出されるたびにランダムな日付を返す`calendar_app`という 2 つ目のアプリケーションが含まれています。Notes アプリケーションの`POST`エンドポイントには、`add_date`という 2 つ目のクエリパラメーターがあります。`y`に設定すると、Notes はカレンダーアプリケーションを呼び出して、ノートに追加する日付を取得します。

1. 以下のコマンドを実行して、カレンダーアプリケーションを起動します。

   {{< tabs >}}
   {{% tab "Poetry" %}}

   ```shell
   DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
   poetry run ddtrace-run python -m calendar_app.app

   ```

   {{% /tab %}}
   {{% tab "pip" %}}

   ```shell
   DD_SERVICE=calendar DD_ENV=dev DD_VERSION=0.1.0 \
   ddtrace-run python -m calendar_app.app
   ```
   
   {{% /tab %}}
   {{< /tabs >}}

2. `add_date`パラメーターを指定して POST リクエストを送信します。

   `curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
   : `(2, hello_again with date 2022-11-06)`


3. [Trace Explorer](トレースエクスプローラー) で、この最新のトレースをクリックして、2 つのサービス間の分散トレースを確認します。

   {{< img src="tracing/guide/tutorials/tutorial-python-host-distributed.png" alt="分散トレースのフレームチャート。" style="width:100%;" >}}

## カスタムインスツルメンテーションを追加する{#add-more-custom-instrumentation}

コードを使用してカスタムインスツルメンテーションを追加できます。トレースをより詳細に確認するために、カレンダーサービスをさらにインスツルメントしたいとします。

1. `notes_app/notes_logic.py`を開きます。
2. 以下のインポートを追加します。

   ```python
   from ddtrace import tracer
   ```
3. `try`ブロック内の 28 行目付近に、次の`with`ステートメントを追加します。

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

4. `add_date`引数を指定して、さらに HTTP リクエスト、具体的には`POST`リクエストを送信します。
5. [Trace Explorer] で、これらの新しい`POST`トレースのいずれかをクリックして、複数のサービスにまたがるカスタムトレースを確認します。
   {{< img src="tracing/guide/tutorials/tutorial-python-host-cust-dist.png" alt="カスタムインスツルメンテーションを使用した分散トレースのフレームチャート。" style="width:100%;" >}}
   `notes_helper.another_process`とラベル付けされた新しいスパンに注目してください。

トレースが期待どおりに受信されない場合は、`ddtrace` Python パッケージでデバッグモードを設定します。詳細については、[デバッグモードを有効にする][13] を参照します。


## 関連資料 {#further-reading}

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
[10]: /ja/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ja/tracing/trace_collection/custom_instrumentation/python/
[13]: /ja/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode