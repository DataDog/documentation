---
further_reading:
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
title: OpenTelemetry トレースと DBM を関連付ける
---
## 概要 {#overview}

Datadog Database Monitoring (DBM) は、OpenTelemetry でインスツルメンテーションされたアプリケーションからのバックエンドトレースと、詳細なデータベースパフォーマンスデータを関連付けます。これにより、アプリケーションからのスパンを関連するクエリメトリクスや実行プランにリンクできるため、サービスを遅くしている具体的なクエリを特定するのに役立ちます。

## 要件 {#requirements}

開始する前に、[統合サービスタグ付け][1] が設定されていることを確認してください。これは、Datadog でのすべてのデータの関連付けに必要です。

## セットアップ {#setup}

トレースとメトリクスを関連付けるには、次の手順が必要です。

1. **データベーススパンのインスツルメンテーション**: データベーススパンに特定の OpenTelemetry 属性を追加して、DBM との関連付けを有効にします。

2. **トレースインジェストパスの設定**: コレクターまたはエージェントで適切な機能ゲートを有効にして、データベーススパンが DBM 用に適切に処理されるようにします。

### ステップ 1: データベーススパンのインスツルメンテーション {#step-1-instrument-your-database-spans}

DBM の関連付けを機能させるには、データベーススパンに以下の属性を含める必要があります。


| 属性      | 必須？| 説明                                                                                                       | 例                                 |
|----------------|-----------|:------------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| `db.system`    | はい       | データベース技術。                                                                                          | `postgres`, `mysql`, `sqlserver`        |
| `db.statement` | はい       | 生の SQL クエリテキスト。Datadog はこれを使用して、難読化および正規化の後にスパンのリソース名を設定します。   | `SELECT * FROM users WHERE id = ?`      |
| `span.type`    | はい*      | **(Datadog 固有)** データベーススパンを識別します。* [スパンタイプマッピングルール][6] に従って、他の OpenTelemetry 属性から自動的に導出されます。SDK を使用して直接スパンを作成する場合にのみ、手動で設定します。 | `sql`, `postgres`, `mysql`, `sql.query` |
| `db.name`      | いいえ        | クエリ対象の論理データベースまたはスキーマ名。                                                                | `user_accounts`                         |

<div class="alert alert-info">
この <code>span.type</code> 属性は、データベーススパンを識別および処理するためのDatadog固有の規則です。
OpenTelemetry の自動インスツルメンテーションまたは Datadog Agent を使用している場合、この属性は自動的に設定されます。
SDK を使用して直接スパンをインスツルメンテーションしている場合にのみ、手動で追加します。
</div>

#### 自動インスツルメンテーションの使用 {#using-auto-instrumentation}

開始するには、使用する言語に適した OpenTelemetry の自動インスツルメンテーションライブラリを使用してアプリケーションをインスツルメンテーションします。セットアップ手順については、公式の [OpenTelemetry インスツルメンテーションドキュメント][4] を参照してください。

これらのライブラリは、必要な `db.system` および `db.statement` 属性を自動的に追加します。Datadog Agent または SDK が `span.type` を自動的に導出するため、手動での属性設定は不要です。

{{% collapse-content title="属性を手動で設定する（上級者向け）" level="h5" %}}
環境にカスタムデータベースクライアントが含まれている場合や、ライブラリで認識されないスパンがある場合は、OpenTelemetry Collector の `attributes` プロセッサを使用して、それらのスパンに情報を追加できます。

例えば、`db.system` 属性を持つ任意のスパンに `span.type: sql` を追加できます。

```yaml
processors:
  attributes/add_span_type:
    actions:
      - key: span.type
        value: "sql"
        action: insert
        # Apply this action only to spans that have the db.system attribute
        from_context: span
        when:
          - span.attributes["db.system"] != nil

service:
  pipelines:
    traces:
      # Add the processor to your traces pipeline
      processors: [..., attributes/add_span_type, ...]
```
{{% /collapse-content %}}

#### 手動インスツルメンテーションの使用 {#using-manual-instrumentation}

OpenTelemetry SDK を使用して手動でスパンを作成する場合は、コード内で直接属性を設定できます。詳細については、[OpenTelemetry ドキュメント][4] を参照してください。

以下は、Python の OpenTelemetry SDK を使用した手動インスツルメンテーションの概念的な例です。

```python
from opentelemetry import trace

tracer = trace.get_tracer("my-app.instrumentation")

# When making a database call, create a span and set attributes
with tracer.start_as_current_span("postgres.query") as span:
    # Set attributes required for DBM correlation
    span.set_attribute("span.type", "sql")
    span.set_attribute("db.system", "postgres")
    span.set_attribute("db.statement", "SELECT * FROM users WHERE id = ?")
    span.set_attribute("db.name", "user_accounts")

    # Your actual database call would go here
    # db_cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
```

### ステップ 2: インジェストパスを設定する {#step-2-configure-your-ingest-path}

Datadogへのトレースの送信方法によっては、データベーススパンが正しく処理されるように、特定の機能ゲートを有効にする必要がある場合があります。

{{< tabs >}}
{{% tab "Datadog Agent（Agent内蔵のコレクター）" %}}


Datadog Helm チャート (v3.107.0 以降) を使用している場合は、`values.yaml` で機能ゲートを設定します。

```yaml
datadog:
  otelCollector:
    featureGates: "datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2"
```

{{% /tab %}}
{{% tab "OTel コレクター" %}}

コレクターを起動する際は、バージョンに適した機能ゲートを有効にする必要があります。

#### コレクター v0.124.0 以降 {#collector-v01240-and-later}

最近のバージョンのコレクターでは、`datadog.EnableOperationAndResourceNameV2` 機能ゲートを有効にします。

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableOperationAndResourceNameV2
```
#### コレクター v0.118.0 - v0.123.0 {#collector-v01180-v01230}

以前のバージョンのコレクターでは、以下の両方の機能ゲートが必要です。

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}

{{% tab "Datadog Agent (OTLP インジェスト)" %}}

Datadog Agent の設定で、`DD_APM_FEATURES` 環境変数に `enable_operation_and_resource_name_logic_v2` が含まれていることを確認します。

{{% /tab %}}

{{< /tabs >}}

### Datadog で相関データを表示する {#view-correlated-data-in-datadog}

アプリケーションからトレースが送信されたら、APM トレースビューで相関関係を確認できます。

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3] に移動します。
2. インスツルメンテーションされたサービスからのトレースを見つけてクリックします。
3. トレースのフレームチャートで、データベーススパン（例: `span.type: sql` を含むスパン）を選択します。
4. 詳細パネルで、{{< ui >}}SQL Queries{{< /ui >}} タブをクリックします。クエリのパフォーマンスメトリクスと実行計画が表示されるはずです。

## 相関レベル {#correlation-levels}

OpenTelemetry トレースの DBM 相関は、2 つのレベルで機能します。

- **ステートメントレベルの相関**: クエリサンプルまたは実行計画を、`db.statement` から計算されたクエリシグネチャにリンクします。これは、上記のセットアップ手順を完了すると自動的に機能します。
- **サービスレベルの相関**: データベースインスタンスページの {{< ui >}}Databases{{< /ui >}} タブと {{< ui >}}Calling Services{{< /ui >}} リストに情報を表示し、クエリとその発行元のサービスを関連付けます。これには、サービスメタデータを含む SQL コメントをクエリに追加する必要があります。

Datadog SDK は、このコメントを自動的に追加します。OpenTelemetry の自動インスツルメンテーションではこのコメントは追加されないため、サービスレベルの相関には手動でコメントを追加する必要があります。

```sql
/*dddbs='<service>',dde='<env>',ddps='<service>',ddpv='<version>'*/ SELECT * FROM users WHERE id = ?
```

| フィールド   | 説明                       |
|---------|------------------------------------|
| `dddbs` | クエリを発行するサービスの名前。|
| `dde`   | サービスの環境。   |
| `ddps`  | 親サービス名。          |
| `ddpv`  | サービスのバージョン。       |

このコメントがない場合、データベースインスタンスには呼び出し元のサービスが表示されません。ステートメントレベルの相関が機能している場合でも、APM サービスページにはデータベースセクションが表示されません。

### ストアドプロシージャ{#stored-procedures}

ストアドプロシージャの呼び出し（例: `CALL my_procedure()`）については、相関関係はサポートされていません。スパンはプロシージャ呼び出し自体を記録しますが、DBM はプロシージャが内部で実行する個々の SQL ステートメントをキャプチャします。これら 2 つの表現は一致しないため、DBM はスパンをプロシージャが実行するステートメントにリンクできません。

## トラブルシューティング {#troubleshooting}

APM トレースと DBM の間に期待される相関関係が見られない場合は、通常、設定の欠落または誤りが原因です。以下の一般的な原因を確認してください。

- **属性の欠落**: データベーススパンには `db.system` と `db.statement` が含まれている必要があります。`span.type` 属性も必須ですが、通常は Datadog によって自動的に導出されます。
- **統合サービスタグ付けが正しくない**: データベーススパンの `service` タグを設定する必要があります。[統合サービスタグ付け][1] が正しく設定されていることを確認してください。
- **SQL クエリが解析できない可能性がある**: 相関関係は、`db.statement` 属性から SQL クエリを解析する Datadog の機能に依存しています。クエリが標準外または複雑な構文を使用している場合、解析に失敗することがあります。これが原因と思われる場合は、[Datadog サポート][5]にお問い合わせください。
- **セットアップ手順の説明に従い、対象のトレース取り込み経路に適した機能ゲートを有効にする必要があります**。
- **呼び出し元サービスが表示されない、または APM(アプリケーションパフォーマンスモニタリング) のサービスページでデータベースセクションが空になる**: OpenTelemetry は SQL(構造化クエリ言語) コメントを自動的に挿入しません。手動で追加するには、[相関レベル](#correlation-levels)を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /ja/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces
[4]: https://opentelemetry.io/docs/languages/
[5]: /ja/help
[6]: /ja/opentelemetry/mapping/semantic_mapping/#span-type-mapping