---
description: サンプリングルールとフィルタリングを使用して、ヘルスチェックなどの不要なリソースをトレースから除外する方法を学び、ノイズを減らしてコストを管理します。
title: APM での不要なリソースの無視
---
サービスでは、トラフィックをトレースしたくないエンドポイント (ヘルスチェックなど) を扱うことがよくあります。このガイドでは、そのようなトラフィックを除外するための以下の方法について説明します。

- **サンプリング**: リクエストをトレースメトリクスで表示したまま、トレースのインジェスト量を削減したい場合に使用します。
- **Datadog Agent でのフィルタリング**: Agent に報告するすべてのサービスで、リクエストを完全に (トレースメトリクスからも) 除外する場合に使用します。
- **トレーサー設定**: フィルタリングロジックをサービスごとに適用する必要がある場合、またはアプリケーション固有のコンテキスト (リクエスト属性やランタイム状態など) に依存する場合に使用します。

どのオプションがユースケースに最適か判断するためにサポートが必要な場合は、[Datadogサポート][1]までお問い合わせください。

## サンプリング {#sampling}

トレースメトリクスにスパンを含めたいが、インジェストはしたくない場合は、サンプリングルールを使用します。サンプリングの詳細については、[Ingestion Controls][4] を参照してください。

### サンプリングルールの使用 {#using-sampling-rules}

推奨されるアプローチは、リソース名、サービス名、タグ、オペレーション名に基づいてトレースをサンプリングできるサンプリングルールを使用することです: 

```shell
DD_TRACE_SAMPLING_RULES='[{"resource": "GET healthcheck", "sample_rate": 0.0}]'
```

または、HTTP URL タグに基づいてサンプリングします: 

```shell
DD_TRACE_SAMPLING_RULES='[{"tags": {"http.url": "http://.*/healthcheck$"}, "sample_rate": 0.0}]'
```

<div class="alert alert-info">サンプリングの決定は、トレース内の最初のスパンを使用して行われます。フィルタリング対象のタグを含むスパンが、 {{< tooltip glossary="trace_root_span" case="sentence" >}}ではない場合、このルールは適用されません。</div>

## Datadog Agent でのフィルタリング {#filtering-in-the-datadog-agent}

スパンのインジェストもトレースメトリクスへの反映も避けたい場合は、Datadog Agent でのフィルタリングを使用します。

Datadog Agent 内の Trace Agent コンポーネントには、特定のトレースが送信されないようにするための 2 つの方法 (スパンタグによるフィルタリングとリソースによるフィルタリング) があります。これらの設定によりトレースがドロップされた場合、トレースメトリクスにはこれらのリクエストは含まれません。

特定のトレースやリソースを無視するように Trace Agent を設定すると、この Datadog Agent にトレースを送信するすべてのサービスに適用されます。アプリケーション固有の要件がある場合は、代わりに [トレーサー設定](#tracer-configuration)を使用します。

<div class="alert alert-info">
このガイドのオプションが要件を満たさない場合は、アプリケーションに <a href="/tracing/trace_collection/custom_instrumentation/otel_instrumentation/">カスタムスパンタグ</a>を追加し、それを使用して Agent でトレースをドロップすることを検討してください。
</div>

### スパンタグに基づくトレースの無視 {#ignoring-traces-based-on-span-tags}

Datadog Agent 6.27.0/7.27.0 以降、**filter tags** オプションを使用すると、指定したスパンタグと一致するルートスパンを持つトレースがドロップされます。このオプションは、この Datadog Agent にトレースを送信するすべてのサービスに適用されます。filter tags によってドロップされたトレースは、トレースメトリクスに含まれません。

<div class="alert alert-info">
トレース内の個々のスパンを選択的にドロップすることはできません。ルートスパンがフィルタ条件に一致する場合、トレース全体が破棄されます。
</div>

**一致条件:**

filter tags オプションでは、文字列の完全一致が必要です。正規表現によるフィルタリングについては、[リソースに基づく無視](#ignoring-traces-based-on-resources)を参照してください。

複数のタグを指定した場合、フィルタは**ORロジック**を使用します。: ルートスパンがタグの**いずれか**に一致すると、トレースはドロップされます。複数の条件に同時に一致させるには、それらの条件を組み合わせたものを表すカスタムタグを追加します。

**設定:**

環境変数でスペース区切りのキーと値のリストを使用して、必須または除外するスパンタグを指定できます。

`DD_APM_FILTER_TAGS_REQUIRE`
: 指定されたスパンタグと値に完全に一致するルートスパンを持つトレースのみを収集します。このルールに一致しない場合、トレースはドロップされます。例: `DD_APM_FILTER_TAGS_REQUIRE="key1:value1 key2:value2"`。Datadog Agent 7.49 以降では、`DD_APM_FILTER_TAGS_REGEX_REQUIRE`を使用して正規表現を指定できます。

`DD_APM_FILTER_TAGS_REJECT`
: 指定されたスパンタグと値に完全に一致するルートスパンを持つトレースを拒否します。このルールに一致する場合、そのトレースはドロップされます。例: `DD_APM_FILTER_TAGS_REJECT="key1:value1 key2:value2"`。Datadog Agent 7.49 以降では、`DD_APM_FILTER_TAGS_REGEX_REJECT`を使用して正規表現を指定できます。

{{< tabs >}}

{{% tab "Kubernetes" %}}

#### Datadog Operator {#datadog-operator}

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      containers:
        trace-agent:
          env:
            - name: DD_APM_FILTER_TAGS_REJECT
              value: tag_key1:tag_val2 tag_key2:tag_val2
{{< /code-block >}}

{{% k8s-operator-redeploy %}}

#### Helm {#helm}

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
agents:
  containers:
    traceAgent:
      env:
        - name: DD_APM_FILTER_TAGS_REJECT
          value: tag_key1:tag_val2 tag_key2:tag_val2

{{< /code-block >}}

{{% k8s-helm-redeploy %}}

[1]: /ja/agent/kubernetes/?tab=helm#installation

{{% /tab %}}

{{% tab "datadog.yaml" %}}

これらの値は、カンマ区切りのリストを使用して Agent 設定ファイルに設定することもできます: 

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    require: ["db:sql", "db.instance:mysql"]
    reject: ["outcome:success", "key2:value2"]
{{< /code-block >}}

例えば、`http.url` がこのエンドポイントと一致するヘルスチェックを無視するには、次のようにします: 

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    reject: ["http.url:http://localhost:5050/healthcheck"]
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}


#### 利用可能なスパンタグ{#available-span-tags}

バックエンドでは、Datadog はインジェスト後にスパンに対して以下のスパンタグを作成します。

**注**: これらのタグは、Datadog Agent レベルでトレースをドロップするためには使用できません。エージェントは、インジェスト前に利用可能なタグに基づいてのみフィルタリングを行います。

| 名前                                    | 説明                                      |
|-----------------------------------------|--------------------------------------------------|
| `http.path_group`                       | `http.url` タグの完全な URL パス。       |
| `http.url_details.host`                 | `http.url`タグのホスト名部分。     |
| `http.url_details.path`                 | HTTPリクエスト行などで渡される完全なリクエストターゲット。|
| `http.url_details.scheme`               | `http.url` タグのリクエストスキーム。      |
| `http.url_details.queryString`          | `http.url`タグからのクエリ文字列部分。|
| `http.url_details.port`                 | `http.url` タグの HTTP ポート。           |
| `http.useragent_details.os.family`      | User-Agentによって報告されたOSファミリー。        |
| `http.useragent_details.browser.family` | User-Agentによって報告されたブラウザファミリー。   |
| `http.useragent_details.device.family`  | User-Agentによって報告されたデバイスファミリー。     |

<div class="alert alert-danger">2022-10-01 以降、Datadog バックエンドは、<a href="/tracing/trace_collection/tracing_naming_convention">Span Tags Semantics
</a> をすべてのトレーサーのすべての取り込み済みスパンに適用するため、リマッピングを行います。Datadog Agent レベルでルートスパンタグに基づいてトレースをドロップしたい場合は、{{< ui >}}Remap from{{< /ui >}} 列のタグを使用します。</div>

##### ネットワーク通信 {#network-communications}

| **名前**                   | **リマップ元**                                      |
|----------------------------|-----------------------------------------------------|
| `network.host.ip`          | `tcp.local.address` - Node.js                       |
| `network.destination.ip`   | `out.host` - すべての言語  |
| `network.destination.port` | `grpc.port` - Python<br>`tcp.remote.port` - Node.js<br>`out.port` - すべての言語  |

##### HTTP リクエスト {#http-requests}

| **名前**                       | **リマップ元**                                                                                        |
|--------------------------------|-------------------------------------------------------------------------------------------------------|
| `http.route`                   | `aspnet_core.route` - .NET<br>`aspnet.route` - .NET<br>`laravel.route` - PHP<br>`symfony.route` - PHP |
| `http.useragent`               | `user_agent` - Java、C++                                                                                   |
| `http.url_details.queryString` | `http.query.string` - Python                                                                          |

##### データベース {#database}

| **名前**                         | **リマップ元**                                                                                                                                                                                                                  |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `db.system`                      | `db.type` - Java、Python、Node.js、Go<br>`active_record.db.vendor` - Ruby<br>`sequel.db.vendor` - Ruby                                                                                                                          |
| `db.instance`                    | `mongodb.db` - Python<br> `sql.db` - Python<br> `db.name` - すべての言語                                           |
| `db.statement`                   | `cassandra.query` - Go<br>`consul.command` - Python<br>`memcached.query` - Python<br>`mongodb.query` - Python、.NET、Go<br>`redis.raw_command` - Python<br>`sql.query` - Python、PHP、Node.js、Java |
| `db.row_count`                   | `cassandra.row_count` - Python<br>`db.rowcount` - Python、PHP<br>`mongodb.rows` - Python<br>`sql.rows` - Python                                                                                                                 |
| `db.cassandra.cluster`           | `cassandra.cluster` - Python, Go                                                                                                                                                                                                |
| `db.cassandra.consistency_level` | `cassandra.consistency_level` - Python, Go                                                                                                                                                                                      |
| `db.cassandra.table`             | `cassandra.keyspace` - Python, Go                                                                                                                                                                                               |
| `db.redis.database_index`        | `db.redis.dbIndex` - Java<br>`out.redis_db` - Python, Ruby                                                                                                                                                                      |
| `db.mongodb.collection`          | `mongodb.collection` - Python, .NET, Ruby, PHP                                                                                                                                                                                  |
| `db.cosmosdb.container`          | `cosmosdb.container` - .NET                                                                                                                                                                                                     |

##### メッセージキュー {#message-queue}

| **名前**                               | **リマップ元**                                                                                             |
|----------------------------------------|------------------------------------------------------------------------------------------------------------|
| `messaging.destination`                | `amqp.destination` - Node.js<br>`amqp.queue` - .NET<br>`msmq.queue.path` - .NET<br>`aws.queue.name` - .NET |
| `messaging.url`                        | `aws.queue.url` - .NET, Java                                                                               |
| `messaging.message_id`                 | `server_id` - Go                                                                                           |
| `messaging.message_payload_size`       | `message.size` - .NET, Java                                                                                |
| `messaging.operation`                  | `amqp.command` - .NET<br>`msmq.command` - .NET                                                             |
| `messaging.rabbitmq.routing_key`       | `amqp.routing_key` - Java<br>`amqp.routingKey` - Nodes.js                                                  |
| `messaging.rabbitmq.delivery_mode`     | `messaging.rabbitmq.exchange` - .NET                                                                       |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |
| `messaging.msmq.queue.transactional`   | `msmq.queue.transactional` - .NET                                                                          |
| `messaging.kafka.consumer_group`       | `kafka.group` - Java                                                                                       |
| `messaging.kafka.tombstone`            | `kafka.tombstone` - .NET<br>`tombstone` - Java                                                             |
| `messaging.kafka.partition`            | `kafka.partition` - .NET<br>`partition` - Node.js, Go, Java                                                |
| `messaging.kafka.offset`               | `kafka.offset` - .NET                                                                                      |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |


##### リモートプロシージャコール {#remote-procedure-calls}

| **名前**                       | **リマップ元**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `rpc.service`                  | `grpc.method.service` - Python, .NET                                                                    |
| `rpc.method`                   | `grpc.method.name` - Python, .NET, Go                                                                   |
| `rpc.grpc.package`             | `grpc.method.package` - Python, .NET, Go                                                                |
| `rpc.grpc.status_code`         | `grpc.code` - Go<br>`status.code` - Python, .NET, Node.js<br>`grpc.status.code` - Python, .NET, Node.js |
| `rpc.grpc.kind`                | `grpc.method.kind` - Python, Node.js, Go, .NET                                                          |
| `rpc.grpc.path`                | `rpc.grpc.path` - Python, Node.js, Go, .NET                                                             |
| `rpc.grpc.request.metadata.*`  | `grpc.request.metadata.*` - Python, Node.js<br>`rpc.grpc.request.metadata` - Go                         |
| `rpc.grpc.response.metadata.*` | `grpc.response.metadata.*` - Python, Node.js

##### エラー {#errors}

| **名前**                       | **リマップ元**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `error.message`                  | `error.msg` - すべての言語                      |

### リソースに基づくトレースの無視 {#ignoring-traces-based-on-resources}

**ignore resources**オプションを使用すると、トレースのグローバルルートスパンが特定の基準に一致する場合に、リソースを除外できます。[リソースの収集除外][5] を参照してください。このオプションは、この特定の Datadog Agent にトレースを送信するすべてのサービスに適用されます。ignore resources によってドロップされたトレースは、トレースメトリクスに含まれません。

無視するリソースは、Agent 設定ファイル `datadog.yaml`、または `DD_APM_IGNORE_RESOURCES` 環境変数で指定できます。以下の例を参照してください。

`datadog.yaml`の使用:

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
## @param ignore_resources - list of strings - optional
## A list of regular expressions can be provided to exclude certain traces based on their resource name.
## All entries must be surrounded by double quotes and separated by commas.

  ignore_resources: ["(GET|POST) /healthcheck","API::NotesController#index"]
{{< /code-block >}}

`DD_APM_IGNORE_RESOURCES`の使用:

```shell
DD_APM_IGNORE_RESOURCES="(GET|POST) /healthcheck,API::NotesController#index"
```

**注記**:
- 環境変数形式 (`DD_APM_IGNORE_RESOURCES`) を使用する場合、値はカンマ区切りの文字列リストとして指定する必要があります。
- Trace Agent が受け入れる正規表現構文は、Go の [regexp][6] によって評価されます。
- デプロイ戦略によっては、特殊文字をエスケープして正規表現を調整する必要がある場合があります。
- Kubernetes で専用コンテナを使用している場合は、ignore resource オプションの環境変数が **trace-agent** コンテナに適用されていることを確認してください。

#### 例 {#example}

除外したい `/api/healthcheck` への呼び出しを含むトレースを考えてみます。

{{< img src="tracing/guide/ignoring_apm_resources/ignoreresources.png" alt="SDKに無視させたいリソースのフレームグラフ" style="width:90%;">}}

グローバルルートスパンのリソース名を控えます。

- オペレーション名: `rack.request`
- リソース名: `Api::HealthchecksController#index`
- Http.url: `/api/healthcheck`

ignore resource オプションを正しく使用するには、記述する正規表現ルールがリソース名 `Api::HealthchecksController#index` と一致する必要があります。いくつかの正規表現オプションが考えられますが、このリソースからのトレースをそのまま除外するには、`Api::HealthchecksController#index$` という正規表現を使用できます。

デプロイ方法によって、構文が少し異なります。

{{< tabs >}}
{{% tab "datadog.yaml" %}}

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  ignore_resources: Api::HealthchecksController#index$
{{< /code-block >}}

複数の値の場合:

{{< code-block lang="yaml" >}}
apm_config:
  ignore_resources: ["value1","Api::HealthchecksController#index$"]
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker Compose" %}}

Datadog Agent コンテナの環境変数リストに、以下の例のようなパターンで `DD_APM_IGNORE_RESOURCES` を追加します。Docker Compose には、`$` のような特殊文字を使用する際に考慮すべき独自の [変数置換][1] があります。

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES=Api::HealthchecksController#index$$
{{< /code-block >}}

複数の値の場合:

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES="value1","Api::HealthchecksController#index$$"
{{< /code-block >}}

[1]: https://docs.docker.com/compose/compose-file/compose-file-v3/#variable-substitution
{{% /tab %}}
{{% tab "Docker run" %}}

Datadog Agent を起動するための docker run コマンドに、`DD_APM_IGNORE_RESOURCES` を追加します。

{{< code-block lang="shell" >}}
docker run -d --name datadog-agent \
              --cgroupns host \
              --pid host \
              -v /var/run/docker.sock:/var/run/docker.sock:ro \
              -v /proc/:/host/proc/:ro \
              -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
              -e DD_API_KEY=<> \
              -e DD_APM_IGNORE_RESOURCES="Api::HealthchecksController#index$" \
              -e DD_APM_ENABLED=true \
              -e DD_APM_NON_LOCAL_TRAFFIC=true \
              registry.datadoghq.com/agent:latest
{{< /code-block >}}

複数の値の場合:

{{< code-block lang="yaml" >}}
              -e DD_APM_IGNORE_RESOURCES=["value1","Api::HealthchecksController#index$"] \
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes DaemonSet" %}}

専用の trace-agent コンテナに、環境変数 `DD_APM_IGNORE_RESOURCES` を追加します。

{{< code-block lang="yaml" >}}
    - name: trace-agent
        image: "registry.datadoghq.com/agent:latest"
        imagePullPolicy: IfNotPresent
        command: ["trace-agent", "-config=/etc/datadog-agent/datadog.yaml"]
        resources: {}
        ports:
        - containerPort: 8126
          hostPort: 8126
          name: traceport
          protocol: TCP
        env:
        - name: DD_API_KEY
          valueFrom:
            secretKeyRef:
              name: "datadog-secret"
              key: api-key
        - name: DD_KUBERNETES_KUBELET_HOST
          valueFrom:
            fieldRef:
              fieldPath: status.hostIP
        - name: KUBERNETES
          value: "yes"
        - name: DOCKER_HOST
          value: unix:///host/var/run/docker.sock
        - name: DD_LOG_LEVEL
          value: "INFO"
        - name: DD_APM_ENABLED
          value: "true"
        - name: DD_APM_NON_LOCAL_TRAFFIC
          value: "true"
        - name: DD_APM_RECEIVER_PORT
          value: "8126"
        - name: DD_KUBELET_TLS_VERIFY
          value: "false"
        - name: DD_APM_IGNORE_RESOURCES
          value: "Api::HealthchecksController#index$"
{{< /code-block >}}

複数の値の場合:

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: '"value1","Api::HealthchecksController#index$"'
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes Helm" %}}

`values.yaml` ファイルの `traceAgent` セクション内にある `env` セクションに `DD_APM_IGNORE_RESOURCES` を追加し、[通常どおり Helm を起動][1] します。

{{< code-block lang="yaml" filename="values.yaml" >}}
    traceAgent:
      # agents.containers.traceAgent.env -- Additional environment variables for the trace-agent container
      env:
        - name: DD_APM_IGNORE_RESOURCES
          value: Api::HealthchecksController#index$

{{< /code-block >}}

複数の値の場合:

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: value1, Api::HealthchecksController#index$
{{< /code-block >}}

あるいは、`helm install` コマンドで `agents.containers.traceAgent.env` を設定することもできます。

{{< code-block lang="shell" >}}
helm install dd-agent -f values.yaml \
  --set datadog.apiKeyExistingSecret="datadog-secret" \
  --set agents.containers.traceAgent.env[0].name=DD_APM_IGNORE_RESOURCES, \
    agents.containers.traceAgent.env[0].value="Api::HealthchecksController#index$" \
  datadog/datadog
{{< /code-block >}}

[1]: /ja/agent/kubernetes/?tab=helm#installation
{{% /tab %}}
{{% tab "Amazon ECSタスク定義" %}}

Amazon ECS (EC2 上など) を使用している場合は、Datadog Agent コンテナ定義に環境変数 `DD_APM_IGNORE_RESOURCES` を追加し、JSON が次のように評価されるような値を設定します。

{{< code-block lang="json" >}}
    "environment": [
	// other environment variables for the Datadog Agent
        {
          "name": "DD_APM_IGNORE_RESOURCES",
          "value": "Api::HealthchecksController#index$"
        }
     ]
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

### フィルタタグとリソースの無視の使い分け{#choosing-between-filter-tags-and-ignore-resources}

どちらのオプションも、トレースのルートスパンのみをチェックします。

- **フィルタタグ**は、ルートスパン上のタグキーと値に一致します。オペレーション名とリソース名はタグではないため、フィルタタグで一致させることはできません。
- **リソースの無視**は、ルートスパンのリソース名を正規表現と照合します。

例えば、ルートスパンが Redis の `SET` コマンドであるトレースを除外するには、まずトレースエクスプローラーでルートスパンを見つけ、そのオペレーション名、リソース名、およびタグを確認します。Python SDK の場合:

- オペレーション名は `redis.command` です。これはタグではないため、`DD_APM_FILTER_TAGS_REJECT="redis.command:SET"` はこれらのトレースを除外しません。
- デフォルトでは、リソース名はコマンド名の `SET` です。ignore resources を使用して照合します:

  ```shell
  DD_APM_IGNORE_RESOURCES="^SET$"
  ```

Redis 呼び出しが Web リクエストなどのより大きなトレースの子スパンである場合、どちらのオプションでも除外されません。

<div class="alert alert-danger">このようにトレースをフィルタリングすると、これらのリクエストが <a href="/tracing/guide/metrics_namespace/">トレースメトリクス</a> から削除されます。トレースメトリクスに影響を与えずにインジェストを削減する方法については、<a href="/tracing/trace_ingestion/ingestion_controls">インジェストコントロール</a> を参照してください。</div>

## トレーサーの設定{#tracer-configuration}

一部の言語トレーサーは、Datadog Agent に送信される前にトレースをドロップできます。アプリケーション固有の要件がある場合は、このオプションを使用します。

<div class="alert alert-warning">
1. リクエストが分散トレースに関連付けられている場合、これらのフィルタリングルールによってトレースの一部をドロップすると、結果として得られるトレースのサンプリング精度が低下する可能性があります。<br>
2. このようにトレースをフィルタリングすると、これらのリクエストが<a href="/tracing/guide/metrics_namespace/">トレースメトリクス</a>から削除されます。トレースメトリクスに影響を与えずにインジェストを削減する方法については、<a href="/tracing/trace_ingestion/ingestion_controls">インジェストコントロール</a> を参照してください。</div>


{{< programming-lang-wrapper langs="ruby,python,nodeJS,java" >}}

{{< programming-lang lang="ruby" >}}

Rubyトレーサーには、特定の基準を満たすトレースを削除するポストプロセッシングパイプラインがあります。詳細情報や例については、[トレースの後処理][1] を参照してください。

例えば、リソース名が `Api::HealthchecksController#index` の場合は、`Datadog::Tracing::Pipeline::SpanFilter` クラスを使用して、そのリソース名を含むトレースを削除します。このフィルタは、[スパンオブジェクト][2] で利用可能な他のメタデータを条件とした照合にも使用できます。

```
Datadog::Tracing.before_flush(
   Datadog::Tracing::Pipeline::SpanFilter.new { |span| span.resource =~ /Api::HealthchecksController#index/ }
)
```

[1]: /ja/tracing/trace_collection/custom_instrumentation/ruby/?tab=activespan#post-processing-traces
[2]: /ja/tracing/trace_collection/dd_libraries/ruby/#manual-instrumentation
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

Python トレーサーには、不要なトレースをフィルタリングするオプションが用意されています。

### カスタムフィルタの使用 {#using-custom-filters}

高度なユースケースでは、カスタムフィルタを作成できます。

```py
from ddtrace.trace import tracer
from ddtrace.trace import TraceFilter
import re

class CustomFilter(TraceFilter):
    def __init__(self, pattern):
        self.pattern = re.compile(pattern)

    def process_trace(self, trace):
        for span in trace:
            if span.get_tag('http.url') and self.pattern.match(span.get_tag('http.url')):
                return None  # Drop the trace
        return trace  # Keep the trace

# Configure the SDK with your custom filter
tracer.configure(trace_processors=[CustomFilter(r'http://.*/healthcheck$')])
```

{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

[Http][1] プラグインでブロックリストを設定します。ブロックリストの照合対象については、API ドキュメントを確認してください。例えば、受信した Http リクエストは URL パスを条件として照合されるため、トレースの `http.url` スパンタグが `http://<domain>/healthcheck` である場合は、URL `healthcheck` に一致するルールを作成します:


```
const tracer = require('dd-trace').init();
tracer.use('http', {
  // incoming http requests match on the path
  server: {
    blocklist: ['/healthcheck']
  },
  // outgoing http requests match on a full URL
  client: {
    blocklist: ['https://telemetry.example.org/api/v1/record']
  }
})

//import http

```
<div class="alert alert-info">インテグレーションの SDK 設定は、そのインストゥルメント化されたモジュールがインポートされる <em>前に</em> 行う必要があります。</div>

[1]: https://datadoghq.dev/dd-trace-js/interfaces/export_.plugins.connect.html#blocklist
{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

Java トレーサーには、特定のスパンをフィルタリングするためのカスタム `TraceInterceptor` のオプションがあります。[トレーサーの拡張][1] を参照してください。

例えば、リソース名が `GET /healthcheck` である場合、このリソース名を含むトレースを破棄するトレースインターセプターを作成します。ユースケースに合わせてロジックを調整します。

```
public class GreetingController {
   static {
       // In a class static block to avoid initializing multiple times.
       GlobalTracer.get().addTraceInterceptor(new TraceInterceptor() {
           @Override
           public Collection<? extends MutableSpan> onTraceComplete(Collection<? extends MutableSpan> trace) {
               for (MutableSpan span : trace) {
                   if ("GET /healthcheck".contentEquals(span.getResourceName())) {
                       return Collections.emptyList();
                   }
               }
               return trace;
           }
           @Override
           public int priority() {
               return 200;  // Some unique number
           }
       });
   }
}
```

[1]: /ja/tracing/trace_collection/custom_instrumentation/java/#extending-tracers
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}


[1]: /ja/help/
[2]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[3]: /ja/tracing/guide/metrics_namespace/
[4]: /ja/tracing/trace_ingestion/ingestion_controls
[5]: /ja/tracing/configure_data_security/?tab=mongodb#exclude-resources-from-being-collected
[6]: https://golang.org/pkg/regexp/