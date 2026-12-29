---
algolia:
  tags:
  - apm issues
  - apm faq
  - tracing troubleshooting
  - apm common issues
aliases:
- /ja/tracing/faq/my-trace-agent-log-renders-empty-service-error/
- /ja/tracing/troubleshooting/faq_apm/
description: トレースの保持、サービス構成、接続エラーを含む APM の問題に関する包括的なトラブルシューティングガイド
further_reading:
- link: /tracing/troubleshooting/connection_errors
  tag: ドキュメント
  text: 接続エラー
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: ドキュメント
  text: Datadog SDK の起動ログ
- link: /tracing/troubleshooting/tracer_debug_logs/
  tag: ドキュメント
  text: Datadog SDK のデバッグログ
- link: /tracing/troubleshooting/agent_apm_metrics/
  tag: ドキュメント
  text: Datadog Agent によって送信される APM メトリクス
- link: /tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
  tag: ドキュメント
  text: カスタム保持フィルター
- link: /tracing/trace_pipeline/ingestion_mechanisms/?tab=java
  tag: ドキュメント
  text: トレースの取り込みサンプリング
- link: /tracing/troubleshooting/#data-volume-guidelines
  tag: ドキュメント
  text: データ量のガイドライン
- link: /integrations/
  tag: ドキュメント
  text: Datadogのすべてのインテグレーションの一覧
- link: /tracing/services/inferred_services
  tag: ドキュメント
  text: Inferred Service dependencies
- link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
  tag: ラーニングセンター
  text: ホスト上の APM インスツルメンテーションのトラブルシューティング
title: APM のトラブルシューティング
---
Datadog APM の使用中に予期しない動作が発生した場合は、このページの情報を参照して問題を解決します。Datadog では、各リリースに改善や修正が含まれているため、使用している Datadog SDK を定期的に最新バージョンに更新することを推奨しています。問題が解決しない場合は、[Datadog サポート][1]までお問い合わせください。

APM データを Datadog に送信する際には、以下のコンポーネントが関与します。

{{< img src="tracing/troubleshooting/troubleshooting_pipeline_info_1.png" alt="APM トラブルシューティングパイプライン">}}

詳細については、[追加サポート](#additional-support)をご覧ください。

## トレースの保持 {#trace-retention}

このセクションでは、Datadog全体でのトレースデータの保持とフィルタリングに関連する問題について説明します。

{{% collapse-content title="[Trace Explorer](トレースエクスプローラー) のスパン数が [Monitors](モニター) ページのスパン数より多い" level="h3" %}}

[カスタム保持フィルター][19]を設定していない場合、これは想定される動作です。その理由は以下の通りです。

[Trace Explorer][20] ページでは、任意のタグを使用して、取り込まれた、またはインデックス化されたすべてのスパンを検索できます。ここでは、任意のトレースをクエリできます。

デフォルトでは、取り込まれたスパンは [Datadog intelligent filter][21] によって保持されます。Datadogには、サービス、エンドポイント、エラー、高レイテンシのトレースを可視化するために、デフォルトで有効になっている他の[保持フィルター][22]もあります。

ただし、これらのトレースをモニターで使用するには、[カスタム保持フィルター][19]を設定する必要があります。

カスタム保持フィルターを使用すると、タグに基づいて追加のフィルターを作成、変更、無効化することで、どのスパンをインデックス化して[保持][23]するかを決定できます。また、各フィルターに一致するスパンのうち、保持する割合を設定することも可能です。これらのインデックス化されたトレースは、モニターで使用できるようになります。

| 製品                                                | スパンソース                                                      |
|--------------------------------------------------------|------------------------------------------------------------------|
| モニター                                               | カスタム保持フィルターからのスパン                              |
| その他の製品 <br> <i> (ダッシュボード、ノートブックなど)</i> | カスタム保持フィルター + Datadog intelligent filter からのスパン |

{{% /collapse-content %}}

## トレースメトリクス {#trace-metrics}

このセクションでは、トレースメトリクスの不一致や矛盾のトラブルシューティングについて説明します。

{{% collapse-content title="トレースメトリクスとカスタムスパンベースのメトリクスの値が異なる" level="h3" %}}

トレースメトリクスとカスタムスパンベースのメトリクスは、計算の基となるデータセットが異なるため、値が異なる場合があります。

- [トレースメトリクス][24]は、[トレース取り込みサンプリング][25]の設定に関係なく、アプリケーションのトラフィックの 100% に基づいて計算されます。トレースメトリクスの名前空間は、`trace.<SPAN_NAME>.<METRIC_SUFFIX>`の形式に従います。
- [カスタムスパンベースメトリクス][26]は、[トレース取り込みサンプリング][25]に依存する、取り込まれたスパンに基づいて生成されます。例えば、トレースの 50% を取り込んでいる場合、カスタムスパンベースメトリクスは取り込まれた 50% のスパンに基づきます。

トレースメトリクスとカスタムスパンベースメトリクスの値を一致させるには、アプリケーションまたはサービスの取り込み率を 100% に設定します。

<div class="alert alert-info">メトリクス名は、<a href="/metrics/custom_metrics/#naming-custom-metrics">メトリクス命名規則</a>に従う必要があります。で始まるメトリクス名は <code>trace.*</code> 許可されておらず、保存されません。</div>

{{% /collapse-content %}}

## サービス {#services}

このセクションでは、サービス関連の問題をトラブルシューティングするための戦略について説明します。

{{% collapse-content title="1 つのサービスが Datadog 上で複数のサービスとして表示される" level="h3" %}}

これは、サービス名がすべてのスパンで一貫していない場合に発生する可能性があります。

例えば、`service:test` のような単一のサービスが Datadog 上で複数のサービスとして表示される場合があります。
- `service:test`
- `service:test-mongodb`
- `service:test-postgresdb`

[Inferred Service dependencies (Preview)][30] を使用できます。推定された外部 API は、デフォルトの命名スキーム`net.peer.name`を使用します。例：`api.stripe.com`、`api.twilio.com`、および`us6.api.mailchimp.com`。推定されたデータベースには、デフォルトの命名規則 `scheme db.instance` が適用されます。

または、言語に応じて、`DD_SERVICE_MAPPING`や`DD_TRACE_SERVICE_MAPPING`などの環境変数を使用してサービス名をマージすることもできます。

詳細については、[Datadog SDK の設定][27]を参照するか、こちらから言語を選択します。

{{< tabs >}}
{{% tab "Java" %}}

`dd.service.mapping`
: **環境変数**: `DD_SERVICE_MAPPING`<br>
**デフォルト**: `null`<br>
**例**: `mysql:my-mysql-service-name-db, postgresql:my-postgres-service-name-db`<br>
設定を使用してサービス名を動的に変更します。異なるサービス間でデータベースに個別の名前を付ける場合に便利です。

{{% /tab %}}

{{% tab "Python" %}}

`DD_SERVICE_MAPPING`
: トレース内のサービス名を変更できるように、サービス名のマッピングを定義します。例: `postgres:postgresql,defaultdb:postgresql`。バージョン 0.47 以降で利用可能です。

{{% /tab %}}
{{% tab "Go" %}}

`DD_SERVICE_MAPPING`
: **デフォルト**: `null` <br>
設定を通じてサービス名を動的に変更します。サービスはカンマまたはスペースで区切ることができます。例: `mysql:mysql-service-name,postgres:postgres-service-name`、`mysql:mysql-service-name postgres:postgres-service-name`。

{{% /tab %}}
{{% tab "Node.js" %}}

`DD_SERVICE_MAPPING`
: **設定**: `serviceMapping`<br>
**デフォルト**: 該当なし<br>
**例**: `mysql:my-mysql-service-name-db,pg:my-pg-service-name-db`<br>
各プラグインのサービス名を提供します。カンマ区切りの `plugin:service-name` ペアを受け付けます(スペースの有無は問いません)。

{{% /tab %}}
{{% tab ".NET" %}}

`DD_TRACE_SERVICE_MAPPING`
: 設定を使用してサービス名を変更します。変更対象のサービス名キーと、代わりに使用する名前のキーと値のペアをカンマ区切りリストで受け付けます。形式は `[from-key]:[to-name]` です。<br>
**例**: `mysql:main-mysql-db, mongodb:offsite-mongodb-service`<br>
`from-key`の値はインテグレーションの種類に固有のものであり、アプリケーション名のプレフィックスを含めないでください。例えば、`my-application-sql-server`の名前を`main-db`に変更するには、`sql-server:main-db`を使用します。バージョン 1.23.0 で追加

{{% /tab %}}
{{% tab "PHP" %}}

`DD_SERVICE_MAPPING`
: **INI**: `datadog.service_mapping`<br>
**デフォルト**: `null`<br>
APMインテグレーションのデフォルト名を変更します。一度に 1 つ以上のインテグレーションの名前を変更します。例: `DD_SERVICE_MAPPING=pdo:payments-db,mysqli:orders-db` ([インテグレーション名][1000]を参照)。

[1000]: https://docs.datadoghq.com/ja/tracing/trace_collection/library_config/php#integration-names

{{% /tab %}}
{{% tab "Ruby" %}}

Ruby は `DD_SERVICE_MAPPING` または `DD_TRACE_SERVICE_MAPPING` をサポートしていません。サービス名を変更するためのコードオプションについては、[Ruby の追加設定][2000]を参照してください。

[2000]: https://docs.datadoghq.com/ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#advanced-configuration

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="[Plan and Usage](プランと使用量) ページで取り込み済み/インデックス済みのスパンが予期せず増加する" level="h3" %}}

データ取り込みとインデックス作成の急増は、さまざまな要因によって引き起こされる可能性があります。増加の原因を調査するには、[APM Traces Estimated Usage metrics][31] を使用します:

| 使用タイプ | メトリクス | 説明 |
| ------- | ------------ |------------ |
| APM Indexed Spans     | `datadog.estimated_usage.apm.indexed_spans` | タグベースの保持フィルターによってインデックスが作成されたスパンの総数。|
| APM 取り込み済みスパン     | `datadog.estimated_usage.apm.ingested_spans`| 取り込まれたスパンの総数|

[APM Traces Usage dashboard][28] には、高レベルの KPI と追加の使用量情報を表示する複数のウィジェットグループがあります。

{{% /collapse-content %}}

{{% collapse-content title="エラーメッセージとスタックトレースがありません" level="h3" %}}

エラー状態のトレースの一部では、{{< ui >}}Errors{{< /ui >}} タブに例外の詳細ではなく `Missing error message and stack trace` が表示されます。

スパンにこのメッセージが表示される理由として、次の 2 つが考えられます: 
- スパンに未処理の例外が含まれています。
- スパン内の HTTP レスポンスが、400 から 599 までの HTTP ステータスコードを返しました。

例外が try/catch ブロックで処理される場合、`error.message`、`error.type`、および `error.stack` のスパンタグは設定されません。詳細なエラースパンタグを設定するには、[Custom Instrumentation][18] コードを使用します。

{{% /collapse-content %}}

## データ量のガイドライン {#data-volume-guidelines}

以下の問題が発生している場合、[Datadog's volume guidelines][29] を超えている可能性があります: 

- トレースメトリクスが Datadog プラットフォームで期待どおりに報告されていません。
- Datadog プラットフォームで表示されるはずのリソースの一部が表示されていません。
- サービスのトレースは確認できますが、[Catalog page][32] でこのサービスが見つかりません。
- 推定されたエンティティ(データベースや外部 API など)が Catalog に表示されないか、サービスマップの統計が正しく表示されません。

{{% collapse-content title="データ量のガイドライン" level="h3" %}}

計装されたアプリケーションは、現在時刻から過去 18 時間、未来 2 時間までのタイムスタンプを持つスパンを送信できます。

Datadog は、特定の 40 分間隔について以下の組み合わせを受け入れます: 

- 5,000 個の一意の `environments` と `service` の組み合わせ
- 追加のプライマリタグごとに 100 個の一意の `primary tag values`
- 環境およびサービスごとに 100 個の一意の `operation names`
- 環境、サービス、およびオペレーション名ごとに 1000 個の一意の `resources`
- 環境およびサービスごとに 30 個の一意の `versions`
- 環境、サービス、およびオペレーション名ごとに 100 個の一意の `inferred entities`(ピアタグの組み合わせ)

より多くのデータ量に対応する必要がある場合は、ユースケースを添えて [Datadog support][1] にお問い合わせください。

Datadogは、以下の文字列が指定された文字数を超えた場合に切り詰めます。

| 名前            | 文字数 |
|-----------------|------------|
| [service][6]    |  100       |
| operation       |  100       |
| type            |  100       |
| [resource][7]   |  5000      |
| [tag key][8]    |  200       |
| [tag value][8]  |  25000     |

さらに、どのスパンでも [スパンタグ][8] の数は 1024 を超えることはできません。

{{% /collapse-content %}}

{{% collapse-content title="サービス数がデータ量のガイドラインで指定されている数を超えています" level="h3" %}}

サービス数が[データ量のガイドライン](#data-volume-guidelines)で指定されている数を超える場合は、サービス命名規則に関する以下のベストプラクティスに従ってください。

### サービス名から環境タグの値を除外 {#exclude-environment-tag-values-from-service-names}

デフォルトでは、環境（`env`）が[Datadog APM][17]のプライマリタグとなります。

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-3.png" alt="環境はデフォルトのプライマリタグ" style="width:100%;" >}}

サービスは通常、`prod`、`staging`、`dev`など、複数の環境にデプロイされます。リクエスト数、レイテンシー、エラー率などのパフォーマンスメトリクスは、環境ごとに異なります。Catalog の環境ドロップダウンを使用すると、{{< ui >}}Performance{{< /ui >}} タブのデータを特定の環境に絞り込むことができます。

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-2.png" alt="Catalog の `env` ドロップダウンを使用した特定の環境の選択" style="width:100%;" >}}

サービス数が過剰になる問題を引き起こす一般的なパターンとして、サービス名に環境値を含めることが挙げられます。例えば、2 つの異なる環境(`prod-web-store` と `dev-web-store`)で動作しているために、1 つではなく 2 つの別個のサービスが存在する可能性があります。

Datadog は、サービス名を変更して計装を調整することを推奨しています。

トレースメトリクスはサンプリングされないため、計装されたアプリケーションは、データの一部ではなくすべてを表示します。[データ量のガイドライン](#data-volume-guidelines)も適用されます。

### メトリクスの分割条件やグループ化変数をサービス名に含めず、追加のプライマリタグを使用 {#use-additional-primary-tags-instead-of-putting-metric-partitions-or-grouping-variables-into-service-names}

追加のプライマリタグを使用して、トレースメトリクスをグループ化および集計できます。ドロップダウンを使用して、パフォーマンスデータのスコープを特定のクラスター名またはデータセンター値に絞り込みます。

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-1.png" alt="ドロップダウンメニューを使用した特定のクラスターまたはデータセンターの値の選択" style="width:100%;" >}}

メトリクスの分割条件やグループ化変数をサービス名に含めると、追加のプライマリタグを適用する場合と比較して、アカウント内の固有のサービス数が必要以上に増加し、遅延やデータ損失が発生する可能性があります。

例えば、これらのパーティションのパフォーマンスメトリクスを並べて確認するために、サービス名を `web-store` とする代わりに、サービスの異なるインスタンスに `web-store-us-1`、`web-store-eu-1`、`web-store-eu-2` という名前を付けることが考えられます。Datadog は、**リージョン値** (`us-1`、`eu-1`、`eu-2`)をプライマリタグとして実装することを推奨しています。

{{% /collapse-content %}}

## 接続エラー{#connection-errors}

このセクションでは、アプリケーションと Datadog Agent 間の接続および通信の問題を診断・解決するための情報を提供します。

{{% collapse-content title="計装されたアプリケーションが Datadog Agent と通信しない場合" level="h3" %}}

これらの問題の特定および修正方法については、[Connection Errors][4] をご覧ください。

{{% /collapse-content %}}

## リソース使用量{#resource-usage}

このセクションには、リソース使用率に関連するパフォーマンス問題のトラブルシューティングに関する情報が含まれています。

{{% collapse-content title="メモリ不足エラー" level="h3" %}}

トレース収集時の CPU 使用率の検出や、Agent の適切なリソース制限の計算については、[Agent Resource Usage][10] をご覧ください。

{{% /collapse-content %}}

{{% collapse-content title="レート制限または最大イベント数に関するエラーメッセージ" level="h3" %}}

Datadog Agent のログにレート制限や 1 秒あたりの最大イベント数に関するエラーメッセージが表示される場合は、[これらの手順][9] に従って制限を変更できます。制限を変更する前に質問がある場合は、Datadog の [support team][1] にご相談ください。

{{% /collapse-content %}}

## セキュリティ{#security}

このセクションでは、機密データの保護やトラフィックの管理など、APM におけるセキュリティ上の懸念に対処するための方法について説明します。

{{% collapse-content title="スパンの変更、破棄、または難読化" level="h3" %}}

機密データの除去や、ヘルスチェックなどの不要なトラフィックに対応するトレースの破棄に使用できる構成オプションがいくつかあり、Datadog Agent 内、または一部の言語ではトレーシングクライアント内で設定できます。利用可能なオプションの詳細については、[Security and Agent Customization][11] を参照します。参照先には代表的な例が示されていますが、これらのオプションをお客様の環境に適用する際にサポートが必要な場合は、[Datadog Support][1] までお問い合わせください。

{{% /collapse-content %}}

## デバッグとログ記録{#debugging-and-logging}

このセクションでは、デバッグログとスタートアップログを使用して、Datadog SDK の問題を特定して解決する方法を説明します。

{{% collapse-content title="デバッグログ" level="h3" %}}

Datadog SDK に関する詳細をすべて取得するには、環境変数 `DD_TRACE_DEBUG` を使用して SDK のデバッグモードを有効にします。

これらのログから、インスツルメンテーションのエラーやインテグレーション固有のエラーを確認できます。これらのデバッグログを有効にして取得する方法の詳細については、[デバッグモードのトラブルシューティングページ][5] を参照します。

{{% /collapse-content %}}

{{% collapse-content title="スタートアップログ" level="h3" %}}

起動時、Datadog SDK は、適用された構成を JSON オブジェクトとして示すログに加え、発生したエラーや、確認可能な言語では Agent に到達できるかどうかを示すログを出力します。一部の言語では、これらのスタートアップログを環境変数 `DD_TRACE_STARTUP_LOGS=true` で有効にする必要があります。詳細については、[スタートアップログ][3] を参照します。

{{% /collapse-content %}}

{{% collapse-content title="SDK構成" level="h3" %}}

構成値は SDK によって自動的に報告され、UI で確認できます。これは、構成ミスが原因のインスツルメンテーションの問題をトラブルシューティングする際に使用できます。詳細については、[SDK 構成ページ][33] を参照します。

{{% /collapse-content %}}

## 追加サポート {#additional-support}

それでも追加のサポートが必要な場合は、Datadog Support にチケットを起票してください。

{{% collapse-content title="Datadog Support チケットの起票" level="h3" %}}

[サポートチケット][1] を起票する際、Datadog Support チームから次の情報を求められることがあります。

1. **トレースへのリンクまたは問題のスクリーンショット**: トラブルシューティングのために問題を再現する際に役立ちます。

2. **SDK のスタートアップログ**: スタートアップログは、トレーサーの構成ミスや、SDK と Datadog Agent 間の通信の問題を特定するのに役立ちます。SDK の構成とアプリケーションまたはコンテナの設定を比較することで、サポートチームは適切に適用されていない設定を特定できます。

3. **SDK のデバッグログ**: SDK のデバッグログからは、スタートアップログよりも詳しい次の情報を確認できます。
   - アプリケーションのトラフィック処理中にインテグレーションが適切にインスツルメントされているかどうか
   - SDK によって作成されたスパンの内容
   - Agent にスパンを送信する際の接続エラー

4. **Datadog Agent フレア**: [Datadog Agent フレア][12] を使用すると、トレースが拒否されているか、形式が正しくないかなど、Datadog Agent 内で何が起きているかを確認できます。これは、トレースが Datadog Agent に到達していない場合には役立ちませんが、問題の発生源やメトリクスの不一致を特定するのに役立ちます。

5. **環境の説明**: アプリケーションのデプロイ構成を把握することで、サポートチームはトレーサーと Agent 間の潜在的な通信の問題や構成ミスを特定できます。複雑な問題の場合、サポートから Kubernetes マニフェスト、ECS タスク定義、または同様のデプロイ構成ファイルの提供を依頼されることがあります。

6. **カスタムトレースコード**: カスタムインスツルメンテーション、構成、スパンタグの追加は、Datadog でのトレースの可視化に大きな影響を与える可能性があります。

7. **バージョン情報**: 使用している言語、フレームワーク、Datadog Agent、Datadog SDK のバージョンが分かれば、サポートチームは [互換性要件][15] の確認、既知の問題の調査、バージョンのアップグレードの推奨を行えます。例えば:
    
{{% /collapse-content %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/tracing/metrics/metrics_namespace/
[3]: /ja/tracing/troubleshooting/tracer_startup_logs/
[4]: /ja/tracing/troubleshooting/connection_errors/
[5]: /ja/tracing/troubleshooting/tracer_debug_logs/
[6]: /ja/tracing/glossary/#services
[7]: /ja/tracing/glossary/#resources
[8]: /ja/glossary/#span-tag
[9]: /ja/tracing/troubleshooting/agent_rate_limits
[10]: /ja/tracing/troubleshooting/agent_apm_resource_usage/
[11]: /ja/tracing/custom_instrumentation/agent_customization
[12]: /ja/agent/troubleshooting/send_a_flare/?tab=agentv6v7
[13]: /ja/agent/troubleshooting/debug_mode/?tab=agentv6v7
[14]: /ja/tracing/custom_instrumentation/
[15]: /ja/tracing/compatibility_requirements/
[16]: /ja/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[17]: /ja/tracing/guide/setting_primary_tags_to_scope/
[18]: /ja/tracing/trace_collection/custom_instrumentation/?tab=datadogapi
[19]: /ja/tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
[20]: https://app.datadoghq.com/apm/traces
[21]: /ja/tracing/trace_pipeline/trace_retention/#datadog-intelligent-retention-filter
[22]: /ja/tracing/trace_pipeline/trace_retention/#retention-filters
[23]: /ja/data_security/data_retention_periods/
[24]: /ja/tracing/metrics/metrics_namespace/
[25]: /ja/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[26]: /ja/tracing/trace_pipeline/generate_metrics/
[27]: /ja/tracing/trace_collection/library_config/
[28]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[29]: /ja/tracing/troubleshooting/#data-volume-guidelines
[30]: /ja/tracing/services/inferred_services
[31]: /ja/tracing/trace_pipeline/metrics/#apm-traces-estimated-usage-dashboard
[32]: https://app.datadoghq.com/services
[33]: /ja/tracing/troubleshooting/sdk_configurations/