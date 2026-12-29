---
aliases:
- /ja/opentelemetry/guide/migrate_operation_names/
- /ja/opentelemetry/guide/migrate/migrate_operation_names/
further_reading:
- link: /opentelemetry/schema_semantics/
  tag: ドキュメント
  text: Datadog と OpenTelemetry の規約のマッピング
title: 新しい操作名のマッピングへの移行
---
## 概要 {#overview}

Datadog でアップストリームの OpenTelemetry SDK を使用する場合、トレース内の操作名が不明瞭または長くなることがあり、一部のトレースがサービスページに表示されないことがあります。これは、OpenTelemetry SDK の情報と、[サービスへのエントリポイント][1]を分類するスパン属性である Datadog APM の操作名との間のマッピングが欠落しているために発生します。

Datadog は、`enable_operation_and_resource_name_logic_v2` 機能フラグによって制御される、OpenTelemetry トレースの操作名を生成するための新しいロジックを導入しました。この新しいロジックにより、APM サービスページでのトレースの可視性が向上し、以下に示すルールに従って操作名が標準化されます。

<div class="alert alert-warning">
<strong>破壊的変更:</strong>   この新しいロジックが有効な場合(オプトインまたは将来のデフォルト設定による)、古い規約に基づく操作名を参照するモニターやダッシュボードにとって破壊的変更となります。<a href="#new-mapping-logic">新しいマッピングロジック</a> で説明されている新しい命名規則を使用するように、モニターとダッシュボードを更新する必要があります。まだ更新できない場合は、<a href="#disabling-the-new-logic-opt-out">オプトアウト</a> できます。
</div>

## デフォルトのロールアウトスケジュール {#default-rollout-schedule}

`enable_operation_and_resource_name_logic_v2` 機能フラグがこの新しいロジックを制御します。以下のバージョンからデフォルトで有効になります。

- **Agent's Collector**: Datadog Agent v7.65 以降
- **Upstream OpenTelemetry Collector**: v0.126.0+
- **Datadog Agent's OTLP endpoint**: Datadog Agent v7.66 以降

以前のバージョンを使用していて、アップグレードせずに新しいロジックを使用したい場合は、[新しいロジックを明示的に有効にする](#enabling-the-new-logic-opt-in) ことができます。

## 新しいマッピングロジック {#new-mapping-logic}

`enable_operation_and_resource_name_logic_v2` フラグが有効な場合、次の表に、スパン属性と種類に基づいて操作名がどのように決定されるかを示します。システムは条件を上から順に処理し、最初に一致したルールを使用します。

例えば、新しいロジックが有効な場合、以前は `go.opentelemetry.io_contrib_instrumentation_net_http_otelhttp.server` という名前だったスパンには、`http.server.request` という名前が付けられます。

| スパン属性の条件                         | スパンの種類                       | 結果の操作名      |
|-------------------------------------------------------|---------------------------------|-------------------------------|
| `operation.name`が設定されている                               | 任意                             | `operation.name`     |の値
| `http.request.method`または`http.method`が設定されている         | サーバー                          | `http.server.request`         |
| `http.request.method`または`http.method`が設定されている         | クライアント                          | `http.client.request`         |
| `db.system`が設定されている                                    | クライアント                          | `<db.system>.query`           |
| `messaging.system`および`messaging.operation`が設定されている  | クライアント/サーバー/コンシューマー/プロデューサー | `<system>.<operation>`        |
| `rpc.system == "aws-api"`および`rpc.service`が設定されている   | クライアント                          | `aws.<service>.request`       |
| `rpc.system == "aws-api"`                             | クライアント                          | `aws.client.request`          |
| `rpc.system`が設定されている                                   | クライアント                          | `<rpc.system>.client.request` |
| `rpc.system`が設定されている                                   | サーバー                          | `<rpc.system>.server.request` |
| `faas.invoked_provider`および`faas.invoked_name`が設定されている | クライアント                          | `<provider>.<name>.invoke`    |
| `faas.trigger`が設定されている                                 | サーバー                          | `<trigger>.invoke`            |
| `graphql.operation.type`が設定されている                       | 任意                             | `graphql.server.request`      |
| `network.protocol.name`が設定されている                        | サーバー                          | `<protocol>.server.request`   |
| `network.protocol.name`が設定されている                        | クライアント                          | `<protocol>.client.request`   |
| 一致する属性なし                                | サーバー                          | `server.request`              |
| 一致する属性なし                                | クライアント                          | `client.request`              |
| 一致する属性なし                                | 指定なし以外の任意の種類        | `<spanKind>.String()`         |
| 一致する属性なし                                | 未指定                     | `internal`                    |

**注**: `<attribute>` プレースホルダー(例: `<db.system>`)は、対応するスパン属性の値を表します。

**注**: 現在の OpenTelemetry セマンティック規約では、`db.system` は `db.system.name` に名称変更されています。Datadog OTLP インテークにトレースを送信する場合、操作名とリソース名の命名において `db.system.name` は `db.system` と同じように扱われます。スパンに両方の属性がある場合、`db.system.name` が優先されます。

## 前提条件 {#prerequisites}

新しいロジックを(オプトインするか、デフォルトで有効になるバージョンにアップグレードして)有効にする前に、競合する可能性のある既存のレガシースパン名の設定をすべて削除します: 

{{< tabs >}}
{{% tab "アップストリームの OpenTelemetry Collector" %}}

Datadog エクスポーターおよびコネクターの設定から `span_name_as_resource_name` と `span_name_remappings` を削除します: 

{{< highlight py "hl_lines=4-7 11-12" >}}
# Remove the highlighted lines if they exist in your configuration
exporters:
  datadog:
    traces:
      span_name_as_resource_name: true
      span_name_remappings:
        "old_name1": "new_name"

connectors:
  datadog/connector:
    traces:
      span_name_as_resource_name: true
{{< /highlight >}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

1. Datadog Agent の OTLP インジェスト設定(`datadog.yaml` 内の `otlp_config`)から `span_name_as_resource_name` と `span_name_remappings` を削除します: 
{{< highlight py "hl_lines=4-6" >}}
# Remove the highlighted lines if they exist in your configuration
otlp_config:
  traces:
    span_name_as_resource_name: true
    span_name_remappings:
      "old_name1": "new_name"
{{< /highlight >}}

2. 以前に Datadog Agent に対して設定していた場合は、これらの環境変数を削除します: 
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_AS_RESOURCE_NAME`
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_REMAPPINGS`

{{% /tab %}}
{{< /tabs >}}

## 新しいロジックの有効化(オプトイン) {#enabling-the-new-logic-opt-in}

[ロールアウトスケジュール](#default-rollout-schedule) に記載されているバージョンより前の Datadog Agent またはアップストリームの OpenTelemetry Collector を使用している場合は、以下の方法で新しいロジックを有効にできます。Datadog では、このロジックを有効にし、モニターとダッシュボードを調整することを強く推奨します。

{{< tabs >}}
{{% tab "アップストリームの OpenTelemetry Collector" %}}

機能ゲートを使用してアップストリームの OpenTelemetry Collector を起動します(Collector v0.98.0 以降が必要です): 

```shell
otelcol --config=config.yaml --feature-gates=datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

以下のいずれかの方法を使用して、OTLP インジェストの機能を有効にします: 

- Datadog Agent の設定(`datadog.yaml`)に機能フラグを追加します: 

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["enable_operation_and_resource_name_logic_v2"]
   ```
- Datadog Agent プロセスに環境変数を設定します: 

   ```shell
   export DD_APM_FEATURES="enable_operation_and_resource_name_logic_v2"
   ```
   **注:**   既存の機能に追加する場合は、カンマ区切りのリストを使用します。例: `export DD_APM_FEATURES="existing_feature:true,enable_operation_and_resource_name_logic_v2"`

{{% /tab %}}
{{< /tabs >}}

## 新しいロジックの無効化(オプトアウト) {#disabling-the-new-logic-opt-out}

このロジックがデフォルトで有効になっているバージョンを使用している場合([ロールアウトスケジュール](#default-rollout-schedule) を参照)、または手動でオプトインした場合は、以下の方法で無効にし、以前の操作名の動作を維持できます: 

{{< tabs >}}
{{% tab "アップストリームの OpenTelemetry Collector" %}}

マイナス記号(`-`)を使用して機能ゲートを明示的に無効にし、アップストリームの OpenTelemetry Collector を起動します: 

```shell
otelcol --config=config.yaml --feature-gates=-datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

以下のいずれかの方法を使用して、OTLP インジェストの機能を無効にします: 

- Datadog Agent の設定(`datadog.yaml`)に無効化フラグを追加します: 

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["disable_operation_and_resource_name_logic_v2"]
   ```

- Datadog Agent プロセスに環境変数を設定します: 

   ```shell
   export DD_APM_FEATURES="disable_operation_and_resource_name_logic_v2"
   ```

   **注**: この変数ですでに機能を設定している場合は、カンマ区切りのリストを使用し、正しいフラグが無効になっていることを確認します: 

   ```shell
   export DD_APM_FEATURES="existing_feature:true,disable_operation_and_resource_name_logic_v2"
   ```

{{% /tab %}}
{{% tab "Agent の Collector" %}}

Agent の Collector ではこのロジックがデフォルトで有効になっているため、無効にする必要がある場合があります: 

### Helm {#helm}

Helm の値を使用して、機能ゲートフラグを Agent の Collector に渡します: 

```shell
helm upgrade -i <RELEASE_NAME> datadog/datadog \
  -f datadog-values.yaml \
  --set datadog.otelCollector.featureGates="-datadog.EnableOperationAndResourceNameV2"
```

### Datadog Operator {#datadog-operator}

Datadog Operator を使用している場合は、`datadog-agent.yaml` で `DD_APM_FEATURES` 環境変数のオーバーライドを使用します: 

```yaml
# datadog-agent.yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent: # Or clusterAgent depending on where the Collector runs
      env:
        - name: DD_APM_FEATURES
          value: "disable_operation_and_resource_name_logic_v2" # Add comma-separated existing features if needed
```

{{% /tab %}}
{{< /tabs >}}

## モニター、ダッシュボード、カスタム設定の調整 {#adapting-monitors-dashboards-and-custom-configuration}

新しい命名ロジックが有効になったら、次の手順を実行します。

1.  **(必須) モニターとダッシュボードの更新:**
    - 操作名がどのように変わるかを予測するために、[新しいマッピングロジック](#new-mapping-logic)の表を確認します。
    - `operation_name`を使ってクエリ、フィルタリング、グループ化を行うモニターやダッシュボードを、新しく想定される名前を使用するよう更新します。
    - 新しい操作名によって変わる可能性がある、トレースから派生したメトリクスを監視するメトリクスモニターやダッシュボードを更新します(例: 操作名でタグ付けされた `trace.*` で始まるメトリクス)。
2.  **(任意) 以前のカスタマイズの再現:**
    [前提条件](#prerequisites)で削除した `span_name_as_resource_name` または `span_name_remappings` を使用していた場合は、次のように置き換えます。

{{< tabs >}}
{{% tab "アップストリームの OpenTelemetry Collector" %}}

Collector パイプラインで `transform` プロセッサを使用します。

- **`span_name_as_resource_name`** を再現するには、`operation.name` をスパン名に設定します。Datadogでは、すべてのスパンの新しい命名ロジックが置き換えられてしまうため、この方法は推奨していません。スパン名を操作名として使用する必要がある場合にのみ使用します。
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **`span_name_remappings`** を再現するには、条件に一致するスパンに対してのみ `operation.name` を設定します。新しい命名ロジックは、他のすべてのスパンに引き続き適用されます。
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

この方法は、アプリケーションが Collector を使用せずに Datadog Agent の OTLP エンドポイントに OTLP データを送信する場合にのみ使用します。Collector パイプラインがない場合、`transform` プロセッサやその他の OpenTelemetry Transformation Language (OTTL) の機能は使用できません。Agent の Collector を使用している場合は、**[Agent's Collector](Agent の Collector)** タブを参照します。

`span_name_as_resource_name` または `span_name_remappings` を再現するには、SDK がスパンをエクスポートする前に、アプリケーションコードで `operation.name` スパン属性を設定します。スパン属性の設定方法については、使用する言語の OpenTelemetry SDK ドキュメントを参照します。

{{% /tab %}}
{{% tab "Agent の Collector" %}}

Agent の Collector には `transform` プロセッサが含まれています。アップストリームの OpenTelemetry Collector と同じ方法で使用します。

- **`span_name_as_resource_name`** を再現するには、`operation.name` をスパン名に設定します。Datadogでは、すべてのスパンの新しい命名ロジックが置き換えられてしまうため、この方法は推奨していません。スパン名を操作名として使用する必要がある場合にのみ使用します。
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **`span_name_remappings`** を再現するには、条件に一致するスパンに対してのみ `operation.name` を設定します。新しい命名ロジックは、他のすべてのスパンに引き続き適用されます。
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

次に、`traces` パイプラインの `processors` リストに `transform` を追加します。例として、デフォルト設定の場合は次のとおりです。

```yaml
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, transform]
      exporters: [datadog, datadog/connector]
```

Helm または Datadog Operator を使用してカスタム Collector 設定を提供する方法については、[OpenTelemetry Collector の設定][2]を参照します。

[2]: /ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/#configure-the-opentelemetry-collector

{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/guide/configuring-primary-operation/#primary-operations