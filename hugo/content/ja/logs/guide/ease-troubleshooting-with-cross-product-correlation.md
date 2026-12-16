---
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: ドキュメント
  text: Unified Service Tagging について学ぶ
- link: /tracing/other_telemetry/connect_logs_and_traces
  tag: ドキュメント
  text: ログとトレースを接続する
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: ドキュメント
  text: RUM & Session Replay とトレースを接続する
- link: /synthetics/apm/
  tag: ドキュメント
  text: Synthetic Tests とトレースを接続する
title: 製品間の関連付けでトラブルシューティングを簡素化
---
## 概要 {#overview}

[Unified service tagging][1] により、高度な関連付けが可能になります。調査の開始点が単一のログ、トレース、ビュー、または Synthetic テストである場合があります。ログ、トレース、ビューを他のデータと関連付けることで、ビジネスへの影響を推定し、問題の根本原因を迅速に特定するための有益なコンテキストが得られます。

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/full-stack-cover.png" alt="フルスタックの関連付け" style="width:100%;" >}}

このガイドでは、フルスタックデータを関連付ける方法について説明します。ユースケースによっては、以下の手順の一部をスキップできます。他の手順に依存するステップについては、その旨を明記しています。

1. [サーバーサイドのログとトレースを関連付ける](#correlate-server-side-logs-with-traces)
   * [アプリケーションログを関連付ける](#correlate-application-logs)
   * [プロキシログを関連付ける](#correlate-proxy-logs)
   * [データベースログを関連付ける](#correlate-database-logs)
2. [フロントエンド製品を関連付ける](#correlate-frontend-products)
   * [ブラウザログと RUM を関連付ける](#correlate-browser-logs-with-rum)
3. [ユーザーエクスペリエンスとサーバーの動作を関連付ける](#correlate-user-experience-with-server-behavior)
   * [RUM ビューとトレースを関連付ける](#correlate-rum-views-with-traces)
   * [トレースの関連付けを活用して Synthetic テストのトラブルシューティングを行う](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

## サーバーサイドのログとトレースを関連付ける {#correlate-server-side-logs-with-traces}

ユーザーがアプリケーションでエラーや高レイテンシーに遭遇している場合、問題のあるリクエストの特定のログを表示することで、何が問題だったのかを正確に明らかにできます。特定のリクエストに関連するすべてのログをまとめることで、そのリクエストが最初から最後までどのように処理されたかを詳細に確認できるため、問題を迅速に診断できます。

ログとトレースを関連付けることは、`trace_id`を使用して[エンティティレベルの一貫性を失うことなく積極的なサンプリング戦略][2]を実行する際にも役立ちます。トレースとログは個別にサンプリングされるため、ログには保持されなかったトレースを参照するトレース ID が含まれている場合があります。詳細については、[ログにトレース ID があるが、関連するトレースが見つからない][21]を参照してください。

[アプリケーションログの関連付け](#correlate-application-logs)により、スタック全体を幅広く把握できますが、特定のユースケースでは、スタックのより深いレベルでの関連付けが必要です。ユースケースごとの設定を完了するには、リンクを参照します。

* [プロキシログを関連付ける](#correlate-proxy-logs)
* [データベースログを関連付ける](#correlate-database-logs)

### アプリケーションログを関連付ける{#correlate-application-logs}

#### 理由{#why}

アプリケーションログは、ほとんどのコードやビジネスロジックの問題に関する最も多くのコンテキストを提供します。他のサービスの問題を解決するのにも役立ちます。たとえば、ほとんどの ORM (オブジェクト関係マッピング) はデータベースエラーをログに記録します。

#### 方法{#how}

[さまざまな OOTB (Out of the Box) の関連付け][3]のいずれかを使用します。カスタムトレーサーを使用する場合や問題が発生した場合は、[関連付けに関する FAQ (よくある質問)][4]を参照します。

### プロキシログを関連付ける {#correlate-proxy-logs}

#### 理由{#why-1}

プロキシログは、より多くのエントリポイントをカバーし、静的コンテンツやリダイレクトに関する情報を提供するため、アプリケーションログよりも多くの情報を提供します。

#### 方法{#how-1}

アプリケーショントレーサーは、デフォルトでトレース ID を生成します。これは、HTTP (ハイパーテキスト転送プロトコル) リクエストヘッダーに `x-datadog-trace-id` を挿入することで変更できます。

#### NGINX {#nginx}

NGINX ログをトレースと関連付けるには、トレース ID を含めるように NGINX `log_format` を設定し、ログからその ID を解析するように Datadog パイプラインを設定する必要があります。

エンドツーエンドの設定手順については、[NGINX のインスツルメンテーション][20]を参照します。

### データベースログを関連付ける {#correlate-database-logs}

#### 理由{#why-2}

データベースログは、クエリの類似性、変数の匿名化、使用頻度の高さにより、状況を把握しにくいことがよくあります。

例えば、本番環境の低速クエリは、多くの時間とリソースを費やさなければ再現や分析が困難です。以下に、低速クエリ分析とトレースを相関付ける方法の例を示します。

#### 方法{#how-2}

#### PostgreSQL {#postgresql}

##### データベースログをエンリッチする{#enrich-your-database-logs}

PostgreSQL のデフォルトのログには、詳細な情報が記録されません。ログに情報を追加するには、[このインテグレーションガイド][8]を参照します。

低速クエリのベストプラクティスでは、低速なステートメントの実行計画を自動的にログに記録することも推奨されているため、`EXPLAIN` を手動で実行する必要はありません。`EXPLAIN` を自動的に実行するには、`/etc/postgresql/<VERSION>/main/postgresql.conf` を次のように更新します: 

```conf
session_preload_libraries = 'auto_explain'
auto_explain.log_min_duration = '500ms'
```

500 ms を超えるクエリの実行計画がログに記録されます。

**注**: `auto_explain.log_analyze = 'true'` はさらに多くの情報を提供しますが、パフォーマンスに大きな影響を与えます。詳細については、[公式ドキュメント][9]を参照します。

##### データベースログに trace_id を挿入する {#inject-trace-id-into-your-database-logs}

[SQL コメント][10]を使用して、ほとんどのデータベースログに `trace_id` を挿入します。Flask と SQLAlchemy を使用した例を次に示します: 

```python
if os.environ.get('DD_LOGS_INJECTION') == 'true':
    from ddtrace import tracer
    from sqlalchemy.engine import Engine
    from sqlalchemy import event

    @event.listens_for(Engine, "before_cursor_execute", retval=True)
    def comment_sql_calls(conn, cursor, statement, parameters, context, executemany):
        trace_ctx = tracer.get_log_correlation_context()
        statement = f"{statement} -- dd.trace_id=<{trace_ctx['trace_id']}>"
        return statement, parameters
```

**注**: これは、クエリステートメントを含むログのみを関連付けます。`ERROR:  duplicate key value violates unique constraint "<TABLE_KEY>"` のようなエラーログは関連付けられません。ほとんどの場合、アプリケーションログを通じてエラー情報を取得できます。

PostgreSQL パイプラインを複製してカスタマイズします: 

1. 新しい [grok パーサー][6]を追加します: 
   ```text
   extract_trace %{data}\s+--\s+dd.trace_id=<%{notSpace:dd.trace_id}>\s+%{data}
   ```

2. `dd.trace_id` 属性に [トレース ID リマッパー][7]を追加します。

低速トレースから得られた低速クエリの実行計画の例を次に示します: 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/slow-query-root-cause.png" alt="低速クエリログの関連付け" style="width:100%;" >}}

## フロントエンド製品を関連付ける {#correlate-frontend-products}

### ブラウザログと RUM & Session Replay を関連付ける {#correlate-browser-logs-with-rum-session-replay}

#### 理由{#why-3}

RUM イベント内の [ブラウザログ][11]は、問題に関するコンテキストと洞察を提供します。次の例では、ブラウザログから、問題のあるクエリの根本原因が無効なユーザー ID であることがわかります。

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/browser-logs-in-rum.png" alt="RUM アクション内のブラウザログ" style="width:100%;" >}}

ブラウザログと RUM を関連付けることで、`session_id` や `view.id` のような属性を使用した[エンティティレベルの一貫性を損なわない積極的なサンプリング戦略][2]も容易になります。

#### 方法{#how-3}

ブラウザログと RUM イベントは自動的に関連付けられます。詳細については、[RUM & Session Replay の課金][12]を参照します。[RUM Browser SDK と Logs SDK の設定を一致させる][13]必要があります。

## ユーザーエクスペリエンスとサーバーの動作を関連付ける {#correlate-user-experience-with-server-behavior}

従来のバックエンドおよびフロントエンドの監視はサイロ化されており、スタック全体でトラブルシューティングを行うには個別のワークフローが必要になる場合があります。Datadog のフルスタックの関連付け機能を使用すると、ブラウザの問題であれデータベースのダウンタイムであれ、根本原因を特定し、ユーザーへの影響を推定できます。

このセクションでは、これらの関連付けを有効にする方法を説明します。

* [RUM ビューとトレースを関連付ける](#correlate-rum-views-with-traces)
* [トレースの関連付けを活用して Synthetic テストのトラブルシューティングを行う](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

### RUM ビューとトレースを関連付ける {#correlate-rum-views-with-traces}

#### 理由{#why-4}

RUM およびセッションリプレイとの APM 統合により、フロントエンドとバックエンドのデータを一元的に確認できるほか、以下のことが可能になります。

* フロントエンドを含むスタック内のあらゆる場所の問題を迅速に特定する
* ユーザーが何を体験しているかを完全に理解する

#### 方法{#how-4}

[Trace Explorer][14] で RUM ビューに、[RUM Explorer][15] で APM トレースにアクセスできます。詳細については、[RUM とトレースの接続][16]を参照してください。

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/trace-details-rum.png" alt="トレース内の RUM 情報" style="width:100%;" >}}

RUM ビューとサーバーログの間に直接的な相関関係はありません。ログで RUM イベントを確認したり、RUM イベントでログを確認したりするには、{{< ui >}}Traces{{< /ui >}} タブをクリックします。

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/rum-action-server-logs.png" alt="RUM アクショントレースプレビュー内のログ" style="width:100%;" >}}

### トレース相関を活用して Synthetic テストのトラブルシューティングを行う {#leverage-trace-correlation-to-troubleshoot-synthetic-tests}

#### 理由{#why-5}

Synthetic Monitoring との APM 統合により、失敗したテスト実行から、そのテストによって生成されたトレースを使用して問題の根本原因まで移動できます。

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/synthetic-trace-root-cause.png" alt="Synthetic テスト失敗の根本原因" style="width:100%;" >}}

テストで得られたネットワーク関連の詳細情報に加え、トレースから得られたバックエンド、インフラストラクチャ、ログの情報と RUM イベント([ブラウザテスト][17]のみ)により、アプリケーションの動作とユーザーエクスペリエンスについて、さらに詳しい情報を確認できます。

#### 方法{#how-5}

アプリケーションのエンドポイントで APM を有効にすると、[Synthetic Monitoring & Continuous Testing page][18] で APM トレースにアクセスできるようになります。

詳細については、[Synthetic テストとトレースの接続][19]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/tagging/unified_service_tagging
[2]: /ja/logs/indexes/#sampling-consistently-with-higher-level-entities
[3]: /ja/tracing/other_telemetry/connect_logs_and_traces
[4]: /ja/tracing/faq/why-cant-i-see-my-correlated-logs-in-the-trace-id-panel
[5]: /ja/tracing/trace_collection/proxy_setup/?tab=nginx
[6]: /ja/logs/log_configuration/processors/grok_parser/
[7]: /ja/logs/log_configuration/processors/trace_remapper/
[8]: /ja/integrations/postgres/?tab=host#log-collection
[9]: https://www.postgresql.org/docs/13/auto-explain.html
[10]: https://www.postgresql.org/docs/13/sql-syntax-lexical.html#SQL-SYNTAX-COMMENTS
[11]: /ja/logs/log_collection/javascript/
[12]: /ja/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[13]: /ja/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/rum/explorer
[16]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[17]: /ja/synthetics/browser_tests/
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /ja/synthetics/apm
[20]: /ja/tracing/trace_collection/proxy_setup/nginx
[21]: /ja/logs/troubleshooting/#log-has-a-trace-id-but-the-associated-trace-is-missing