---
aliases:
- /ja/database_monitoring/parameterized_queries
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: データベースモニタリング
- link: /database_monitoring/setup_sql_server/
  tag: ドキュメント
  text: SQL Server のセットアップ
- link: /database_monitoring/setup_mysql/
  tag: ドキュメント
  text: MySQL のセットアップ
- link: /database_monitoring/troubleshooting/
  tag: ドキュメント
  text: データベースモニタリングのトラブルシューティング
title: データベースモニタリングによる SQL クエリパラメータ値のキャプチャ
---
データベースモニタリングインテグレーションは、データベース全体で集計されたクエリメトリクス、実行中のクエリ、およびクエリの実行計画を収集します。デフォルトでは、クエリパラメータに含まれる可能性のある機密データを保護するため、クエリの SQL テキストと実行計画は、Datadog に送信される前に Agent 内で難読化および正規化されます。

しかし、実際のパラメータ値を含むクエリステートメントを表示することで、可観測性とデバッグ機能が向上します。データベースモニタリングは、PostgreSQL、SQL Server、MySQL の各インテグレーションで、パラメータ値を含むクエリのキャプチャをサポートしています。

クエリパラメータにアクセスすることで、以下が可能になります。

- **パフォーマンス分析**: 実行計画を特定のパラメータ値にマッピングし、特定の実行計画が選択される理由を理解します
- **根本原因の特定**: パフォーマンスの低下を引き起こすパラメータ値やクエリパターンを特定します
- **ホットスポットの検出**: 問題のあるパラメータを発見します(例: 低速クエリの 90% が `org_id:12345` によって引き起こされている場合)
- **クエリの最適化**: 実際のパラメータを使用して実行計画を調査し、実行統計を取得して最適化の機会を特定します
- **インデックスのチューニング**: 実際のパラメータ値に基づいて、インデックスの微調整、クエリの書き換え、またはクエリヒントの調整を行います

## 始める前に {#before-you-begin}

<div class="alert alert-danger">パラメータ化された値を含むクエリステートメントや実行計画には、機密情報(例: クエリパラメータ内のパスワード)や個人を特定できる情報が含まれている可能性があります。このオプションを有効にすると、Datadog はクエリサンプルや実行計画に表示される生のクエリステートメントと実行計画を収集および取り込むことができます。このオプションはデフォルトで無効になっています。</div>

このガイドを続ける前に、データベースインスタンスのデータベースモニタリングを設定する必要があります。

サポートされているデータベース
: PostgreSQL, SQL Server, MySQL

サポートされているデプロイメント
: すべてのデプロイメントタイプ。

## 権限 {#permissions}

データベースモニタリング UI でクエリパラメータ値を表示するには、ユーザーに [**Database Monitoring Parameterized Queries Read**] 権限が必要です。この権限は、[Roles page][2](ロールページ)の [**Database Monitoring**] セクションにあります。この権限は、Datadog Admin Role、Datadog Standard Role、および Datadog Read Only Role でデフォルトで有効になっています。組織でカスタムロールを使用している場合は、適切なロールにこの権限を追加します。権限の管理について詳しくは、[RBAC ドキュメント][3]を参照します。

## セットアップ {#setup}
パラメータ値を含む SQL クエリテキストと実行計画をキャプチャするには、データベースの種類に応じて適切なインテグレーション `conf.yaml` ファイルを更新します:
- For PostgreSQL: edit `postgres.d/conf.yaml`
- For SQL Server: edit `sqlserver.d/conf.yaml`
- For MySQL: edit `mysql.d/conf.yaml`

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">
SQL Server の場合、プリペアドステートメントからパラメータ値をキャプチャするには、拡張イベントを通じてクエリ完了キャプチャを有効にする必要があります。データベースのセットアップを完了するには、<a href="/database_monitoring/guide/sql_extended_events/">SQL Server インスタンスとインテグレーションを設定してクエリ完了をキャプチャする</a>を参照します。 </div>

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```

プリペアドステートメントのサポートは SQL Server で利用でき、MySQL でも制限付きで利用できます。詳細については、[プリペアドステートメントのパラメータ値が制限される理由](#why-prepared-statement-parameter-values-are-limited)を参照します。

## DBMSタイプ別のクエリパラメータ値のキャプチャ {#query-parameter-value-capture-by-dbms-type}

### PostgreSQL {#postgresql}

| クエリ実行方法 | サポート | 説明 | 例 | サポートされている Agent バージョン |
|------------|---------|-------------|---------|---------------|
| 直接実行 | {{< X >}} | クエリテキストにリテラル値を含む、直接実行されるアドホック SQL ステートメント。| `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| 関数 | {{< X >}} | SELECT で呼び出されるスカラー関数またはテーブル値関数。| `SELECT get_user_name(123);` | 7.64.0+ |
| ストアドプロシージャ | {{< X >}} | CALL で呼び出されるプロシージャ。| `CALL procname(123)` | 7.64.0+ |
| プリペアドステートメント |  | 現在サポートされていません。[プリペアドステートメントのパラメータ値が制限される理由](#why-prepared-statement-parameter-values-are-limited)を参照してください。プリペアドステートメントを通じて実行されるパラメータ化されたクエリ。明示的に、またはドライバーを通じて作成できます。| `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server {#sql-server}

| クエリ実行方法 | サポート | 説明 | 例 | Agent バージョン |
|------------|---------|-------------|---------|---------------|
| 直接実行 | {{< X >}} | クエリテキストにリテラル値を含む、直接実行されるアドホック SQL ステートメント。| `SELECT * FROM users WHERE id = 123` | 7.64.0+
| 関数 | {{< X >}} | SELECT で呼び出されるスカラー関数またはテーブル値関数。| `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| ストアドプロシージャ | {{< X >}} |  EXEC で呼び出されるプロシージャ。| `EXEC GetUser @id = 123;` | 7.64.0+ |
| プリペアドステートメント | {{< X >}} | サポートには[クエリ完了][1]の設定が必要です。プリペアドステートメントを通じて実行されるパラメータ化されたクエリ。明示的に、またはドライバーを通じて作成できます。| `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### MySQL {#mysql}

| クエリ実行方法 | サポート | 説明 | 例 | サポートされている Agent バージョン |
|------------|---------|-------------|---------|---------------|
| 直接実行 | {{< X >}} | クエリテキストにリテラル値を含むアドホック SQL ステートメント。デフォルト設定の Connector/J (JDBC)、PyMySQL、mysql2 を含むほとんどのドライバーは、クライアント側で値を設定します。クエリサンプルと実行計画には、これらの値が表示されます。| `SELECT * FROM users WHERE id = 123` | 7.87.0+ |
| 関数 | {{< X >}} | SELECT で呼び出されるストアドファンクション。| `SELECT get_user_name(123);` | 7.87.0+ |
| ストアドプロシージャ | {{< X >}} | CALL で呼び出されるプロシージャ。| `CALL procname(123)` | 7.87.0+ |
| プリペアドステートメント (バイナリプロトコル) | {{< X >}} | バイナリプロトコル経由のサーバー側プリペアドステートメント(例: `useServerPrepStmts=true` または `go-sql-driver/mysql` を使用する Connector/J)。MySQL 8.0 以降では、値はクエリアクティビティからのクエリサンプルにのみ表示されます。実行計画は収集されません。| `SELECT * FROM users WHERE id = ?` がバインド値 `123` で実行された場合 | 7.87.0+ |
| プリペアドステートメント (SQL) |  | サポートされていません。SQL `PREPARE` および `EXECUTE ... USING @var` で実行されるプリペアドステートメントは、パラメータ値を記録しません。| `PREPARE stmt FROM 'SELECT * FROM users WHERE id = ?'; EXECUTE stmt USING @id;` | |

Agent は、読み取ったクエリテキストからパラメータ値をキャプチャしますが、以下の制限があります:

- **リテラル値が必要**: リテラル値を含まないクエリテキスト(`?` プレースホルダーまたはユーザー変数のみ)は、生のテキストとして収集されません。
- **切り捨て**: クエリテキストは [`performance_schema_max_sql_text_length`][4](デフォルトは `1024` バイト)によって制限されます。[クエリサンプルが切り捨てられる][5]を参照します。クエリアクティビティからのサーバー側プリペアドステートメントのテキストは、その設定に関係なく `1024` バイトに制限されます。切り捨てられたテキストも収集されますが、制限を超えた値は失われます。
- **Azure Database for MySQL Flexible Server**: クエリアクティビティは収集されないため、クエリアクティビティからのパラメータ値は利用できません。[クエリアクティビティが見つからない][6] を参照します。

### プリペアドステートメントのパラメータ値が制限される理由 {#why-prepared-statement-parameter-values-are-limited}

Datadog は、アクティビティサンプリングを使用して、現在実行中の SQL クエリをキャプチャします。しかし、プリペアドステートメントの場合、データベース管理システムは実行時にパラメータ値をプレースホルダーに置き換えます。その結果、アクティビティサンプリングでは実際の値を観測できません。

SQL Server でパラメータ値を含むプリペアドステートメントをキャプチャするには、[SQL Server インスタンスとインテグレーションを構成してクエリの完了をキャプチャする][1] 必要があり、これにより Datadog Agent はプリペアドステートメントの実行を詳細に把握できます。

MySQL 8.0 以降では、バイナリプロトコルのプリペアドステートメントの実行中のクエリテキストにバインド値が含まれるため、アクティビティサンプリングでそれらをキャプチャできます。制限事項については、[MySQL](#mysql) を参照します。

現時点では、PostgreSQL のプリペアドステートメントのパラメータ値のキャプチャはサポートされていません。

[1]: /ja/database_monitoring/guide/sql_extended_events/
[2]: /ja/account_management/rbac/permissions/
[3]: /ja/account_management/rbac/
[4]: https://dev.mysql.com/doc/refman/8.0/en/performance-schema-system-variables.html#sysvar_performance_schema_max_sql_text_length
[5]: /ja/database_monitoring/setup_mysql/troubleshooting/#query-samples-are-truncated
[6]: /ja/database_monitoring/setup_mysql/troubleshooting/#query-activity-is-missing