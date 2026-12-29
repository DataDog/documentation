---
description: ログパイプラインで Microsoft SQL Server ソースを使用する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: SQL Server ソース
---
{{< product-availability >}}

## 概要 {#overview}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
Microsoft SQL Server ソースはプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

{{% observability_pipelines/database_source/overview source="SQL Server" %}}

### このソースを使用するタイミング {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="SQL Server" %}}

## Worker がクエリを実行する方法 {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### 増分クエリ {#incremental-queries}

増分クエリの場合、結果の一貫性を保つために、SQL クエリに以下を含める必要があります。

- `WHERE <incremental_column> <operation> <placeholder>` 句。これにより、SQL Server ソースはスケジュールされた実行のたびに `placeholder` を [チェックポイント値](#checkpoint-values) に置き換え、最新の結果を取得できます。
  - `incremental_column`: 増分値を持つ列。この値は、SQL Server ソース構成で設定された列値と同じである必要があります。
  - `operation`: ユースケースに基づいて、`>`、`<`、`>=`、または `<=` を入力します。
  - `placeholder`: `@P1` を入力します。
- `ORDER BY <incremental_column>` 句。これにより、SQL Server ソースが最新の値を取得できるよう、データベースは想定された順序で行を返します。

たとえば、次のクエリはすべてのオプションを使用しています。

```sql
SELECT TOP 500 * FROM orders WHERE order_id > @P1 ORDER BY order_id;
```

最後のチェックポイント値が `7` の場合、このクエリは `order_id` 列の値が `7` より大きいすべての行を取得します。

**注**: 

- クエリでは `@P1` を正確に 1 回使用する必要があります。
- `@P1` を、`WHERE order_id > @P1` のように増分列と直接比較します。`@P1` を `COALESCE(@P1, 0)` のような式でラップすると、SQL Server がパラメータのデータ型を特定できないため、クエリは失敗します。
- `@region` のような他の名前付きパラメータはサポートされていません。

#### 増分列 {#incremental-columns}

Worker は増分列を使用して、各クエリの進行状況を追跡します。増分クエリでは、以下の列の型がサポートされています。

- `tinyint`, `smallint`, `int`, `bigint`
- `decimal`, `numeric`, `float`, `real`
- `char`, `varchar`, `nchar`, `nvarchar`
- `date`, `smalldatetime`, `datetime`, `datetime2`, `datetimeoffset`
- `rowversion` (`timestamp` は、この型に対する SQL Server の古い名称です)
    - 開始時の [チェックポイント値](#checkpoint-values) は、`0` のような非負の整数である必要があり、`0x00000000000007D1` のような 16 進数値であってはなりません。
    - `rowversion` 値はログでは整数として表示されます。行が更新されると新しい `rowversion` が割り当てられるため、Worker はその行を再度送信します。

Datadog では、増分列として `bigint IDENTITY` や `rowversion` 列のような一意の増分識別子を使用することを推奨しています。タイムスタンプのように一意ではない識別子を使用すると、以下の問題が発生する可能性があります。

- クエリで `>` や `<` のような厳密な演算子を使用した場合のデータ損失。
- `>=` のような包含演算子を使用した場合のデータ重複。

**注**: Worker はチェックポイントを浮動小数点数として保存します。2<sup>53</sup> より大きい整数値や、有効数字が 15 桁を超える 10 進数値では、精度が失われる可能性があります。精度が失われた場合、Worker が行を再送信したりスキップしたりする可能性があります。

#### チェックポイント値 {#checkpoint-values}

各増分クエリには独自のチェックポイントがあり、Worker が送信した最後の増分列値が記録されます。クエリの実行中、Worker は最大 1,000 行の各セットを送信した後、チェックポイントを更新します。実行が途中で失敗またはタイムアウトした場合、次の実行は Worker が送信した最後の行の後から再開されます。

Worker は、5 秒ごとおよび停止時に、データディレクトリにチェックポイント値を保存します。データディレクトリは `DD_OP_DATA_DIR` によって設定され、デフォルトは `/var/lib/observability-pipelines-worker` です。Worker が再起動するかパイプラインが更新された後、各クエリは開始チェックポイント値ではなく、保存されたチェックポイント値から再開されます。予期しないシャットダウンやクラッシュが発生した場合、Worker は保存されたチェックポイントから再開します。

**注**: 

- クエリの名前を変更したり、増分列や開始チェックポイント値を変更したりすると、クエリは開始チェックポイント値から再起動します。クエリを削除すると、その保存されたチェックポイント値は削除されます。
- Worker がデータディレクトリに書き込めない場合、チェックポイント値はメモリ内にのみ保持され、次の警告がログに記録されます: `Cannot store checkpoints in the data directory, keeping them in memory.`
- Kubernetes では、データディレクトリが永続ボリューム上にある場合にのみ、ポッドが再スケジュールされた後もチェックポイント値が保持されます。永続ボリュームを有効にするには、Observability Pipelines Helm チャートで `persistence.enabled: true` を設定します。詳細については、Install the Worker ページの[永続化とポッドのスケジューリング][8]セクションを参照します。

### 複数のクエリ {#multiple-queries}

{{% observability_pipelines/database_source/multiple_queries source="SQL Server" %}}

## 前提条件 {#prerequisites}

SQL Server ソースを設定する前に、Observability Pipelines が資格情報、接続性、およびクエリを使用前に検証できるよう、以下の前提条件を満たします。Observability Pipelines 以外のツール(SQL Server Management Studio (SSMS)やサードパーティ製ツールなど)を使用して、これらの手順を完了します。推奨ツールについては、[クエリを検証するための外部ツール](#external-tools-for-validating-queries)のセクションを参照します。

1. [データベースロールとユーザーを作成します](#create-a-database-role-and-user)。
1. [接続文字列を検証します](#validate-the-connection-string)。
1. [SQL クエリを作成、検証、およびテストします](#write-validate-and-test-sql-queries)。
1. [SQL クエリをローカルファイルに保存します](#store-the-sql-queries-in-local-files)。

### データベースロールとユーザーの作成{#create-a-database-role-and-user}

1. ログ収集用のデータベース[ロール][4]がまだない場合は、作成します。ロールは以下の要件を満たす必要があります: 
    - 読み取り専用アクセス権を持ち、データの変更や書き込み権限を持たないこと。
    - ログ収集に使用するターゲットクエリを実行する権限を持つこと。
    - アクセスできる範囲が、ログ収集に必要なデータベース、スキーマ、およびテーブルのみに限定されていること。

    例えば、次のステートメントでは、`dbo` スキーマへの読み取りアクセス権を持つロールを作成します: 

    ```sql
    CREATE ROLE opw_reader;
    GRANT SELECT ON SCHEMA::dbo TO opw_reader;
    ```
1. Worker 用のデータベースユーザーを作成します: 
    - **SQL Server 認証**: ログインを作成し、そのロールのメンバーであるデータベースユーザーを作成します。オンプレミスの SQL Server の場合、サーバーは SQL Server 認証と Windows 認証の混合モードを使用する必要があります。
    - **Microsoft Entra ID**: サーバーには Microsoft Entra 管理者が存在する必要があります。Microsoft Entra の ID に対応するデータベースユーザーを作成します: 

        ```sql
        CREATE USER [<identity>] FROM EXTERNAL PROVIDER;
        ```
1. ユーザーをロールに追加します: 

    ```sql
    ALTER ROLE opw_reader ADD MEMBER <user>;
    ```

### 接続文字列の検証 {#validate-the-connection-string}

接続文字列は、以下の条件を満たす必要があります: 

- [データベースロールとユーザーの作成](#create-a-database-role-and-user)の手順で作成したユーザーを使用して認証できること。
- Observability Pipelines Worker が実行されている環境から、データベースに正常に接続できること。
    - Worker ホストは、サーバーの TCP ポート(デフォルトは `1433`)に到達できる必要があります。Azure SQL Database の場合は、サーバーファイアウォールルールを追加するか、プライベートエンドポイントを使用します。
- `Server=myServerAddress;Database=myDataBase;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;` などの [ADO.NET 接続文字列][3]であること。
- 正しいサーバー、ポート、データベース名、および認証メカニズムを使用します。
- 実行時のエラーを回避するため、Observability Pipelines で設定する前にテストします。

**注**: 暗号化はデフォルトで有効になっているため、Worker ホストはサーバーの TLS 証明書を信頼する必要があります。ホストが証明書を信頼しない場合は、接続文字列の `Server Certificate` にサーバーの証明書へのパスを設定します。テスト目的の場合に限り、代わりに `TrustServerCertificate=True` を設定できます。詳細については、[サポートされている ADO.NET 接続文字列フィールド](#supported-adonet-connection-string-fields)を参照してください。

### SQL クエリの記述、検証、テスト {#write-validate-and-test-sql-queries}

SQL クエリを記述してテストします。Observability Pipelines でクエリを設定する前に、[外部ツール](#external-tools-for-validating-queries)を使用してクエリを検証します。[SQL クエリをローカルファイルに保存し](#store-the-sql-queries-in-local-files)、Worker が実行できるようにします。

**注**: 

- Worker は読み取り専用クエリ (`SELECT` ステートメント、`SELECT DISTINCT` ステートメント、共通テーブル式 (`WITH ... SELECT`)) のみを実行します。`INSERT`、`UPDATE`、`DELETE` などのデータを変更するクエリや、DDL (データ定義言語) ステートメントは拒否されます。
- 増分実行のために、パラメーター化されたクエリがサポートされています。詳細については、[増分クエリ](#incremental-queries)を参照してください。
- 読み取り専用ロールを使用して各クエリが正常に実行され、期待されるスキーマが返されることを確認します。
- 増分クエリの場合、Datadog では増分列にインデックスを作成することを推奨しています。インデックスがない場合、SQL Server は実行のたびにテーブル全体をスキャンするため、テーブルの増加に伴い処理時間が長くなり、データベースへの負荷が増大します。

#### クエリを検証するための外部ツール {#external-tools-for-validating-queries}

Datadog では、クエリの検証およびテストに以下のツールを推奨しています: 

- サードパーティ製ツール: 
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- ネイティブ SQL Server ツール: SQL Server Management Studio (SSMS)

### SQL クエリのローカルファイルへの保存 {#store-the-sql-queries-in-local-files}

Worker が実行する各 SQL クエリを、それぞれ個別のローカルファイルに保存します。

**注**: 

- 各 SQL クエリファイルには、ステートメントを 1 つだけ含める必要があり、末尾のセミコロン (`;`) は最大 1 つまでです。
- ファイルは `observability-pipelines-worker` グループおよび `observability-pipelines-worker` ユーザーが所有しているか、少なくともそのグループまたはユーザーが読み取り可能である必要があります。
- ファイルは設定データディレクトリ内に配置する必要があり、デフォルトでは `/var/lib/observability-pipelines-worker/config/` となります。詳細については、[Advanced Worker Configurations][2]を参照してください。

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: ADO.NET 接続文字列の識別子、および該当する場合は Azure 認証クライアントシークレットと証明書パスワードの識別子のみを入力します。実際の値は <b>入力しない</b>でください。</div>

最初に [前提条件の手順](#prerequisites)を完了します。次に、[パイプラインをセットアップする][1]際に、SQL Server ソースとその環境変数を設定します。このセクションの手順は、UI でソースをセットアップするためのものです。

パイプライン UI で SQL Server ソースを選択した後: 

1. ADO.NET 接続文字列の識別子を入力します。フィールドを空白のままにすると、[デフォルト](#secret-defaults)が使用されます。
    - 詳細については、[サポートされている ADO.NET 接続文字列フィールド](#supported-adonet-connection-string-fields)を参照してください。
    - パイプライン内に複数のデータベースソースがある場合、各ソースは一意の識別子を使用する必要があります。詳細については、[パイプラインで複数のデータベースソースを使用する](#using-multiple-database-sources-in-a-pipeline)を参照してください。
1. {{< ui >}}Authentication{{< /ui >}}ドロップダウンメニューで、{{< ui >}}SQL Server authentication{{< /ui >}}または{{< ui >}}Microsoft Entra ID{{< /ui >}}を選択します。以下を選択した場合: 
    - {{< ui >}}SQL Server authentication{{< /ui >}}: 接続文字列には、ユーザー名とパスワードを含める必要があります。
    - {{< ui >}}Microsoft Entra ID{{< /ui >}}: Worker が使用する Azure 認証方法を選択し、その資格情報を入力します。各方法で必要なフィールドについては、[Microsoft Entra ID 認証](#microsoft-entra-id-authentication)を参照してください。
        - **注**: 接続文字列には、`User ID` または `Password` を含めないでください。そうしないと、ソースでエラー `MSSQL auth strategy entra_id authenticates with the Azure credential: remove User ID and Password from the connection string` が発生します。
1. 各 SQL クエリのパラメーターを設定します。
    1. クエリの名前を入力します。クエリ名は、各 SQL Server ソース内で一意である必要があります。最大 64 文字までで、英数字、アンダースコア (`_`)、ハイフン (`-`) のみ使用できます。
    1. 検証済みの SQL クエリを含むローカルファイルへのパスを入力します。
        - **注**: ファイルパスは、設定データディレクトリからの相対パスです。例えば、SQL ファイルのパスが `/var/lib/observability-pipelines-worker/config/db_queries/query.sql` の場合、パス `db_queries/query.sql` を入力します。
    1. クエリタイプ ({{< ui >}}Batch{{< /ui >}} または {{< ui >}}Incremental{{< /ui >}}) を選択します。詳細については、[Worker がクエリを実行する方法](#how-the-worker-runs-queries)を参照してください。
        - {{< ui >}}Incremental{{< /ui >}} の場合: 
            1. [増分列](#incremental-columns)を定義します。
            1. 開始時の[チェックポイント値](#checkpoint-values)を設定します。例: タイムスタンプ列の場合は `2000-01-01T00:00:00`。
    1. cron 構文を使用してクエリのスケジュールを定義します。以下は、さまざまなクエリスケジュールの cron 構文の例です: 
        | クエリスケジュール             | Cron 式 |
        |----------------------------|-----------------|
        | 毎時 17 分 | `17 */1 * * *`  |
        | 毎時 45 分 | `45 * * * *`    |
        | 毎分               | `*/1 * * * *`   |
        | 毎日 08:00             | `0 8 * * *`     |
    1. {{< ui >}}Add query{{< /ui >}}をクリックして、別のクエリを追加します。詳細については、[複数のクエリ](#multiple-queries)セクションを参照してください。
1. (任意) {{< ui >}}Max connections{{< /ui >}} フィールドに、Worker がデータベースに対して開くことができる同時接続の最大数を入力します。空白のままにすると、ソースはクエリごとに 1 つの接続を使用します (最大 50 接続)。詳細については、[複数のクエリ](#multiple-queries)セクションを参照してください。

{{< img src="observability_pipelines/sources/sql_server_source_config.png" alt="接続文字列、認証、増分クエリ、最大接続数フィールドを含む SQL Server ソース設定。" style="width:50%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### サポートされている ADO.NET 接続文字列フィールド {#supported-adonet-connection-string-fields}

Worker は、ADO.NET 接続文字列に対して以下のフィールドをサポートしています: 

| フィールド                      | 同義語                                       | 注                                                                                         |
|----------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| `Data Source`              | `Server`、`Address`、`Addr`、`Network Address` |  は必須です。`host`、`host,port`、または `tcp:host,port` を使用します。ポートのデフォルトは `1433` です。           |
| `Initial Catalog`          | `Database`                                     |                                                                                               |
| `User ID`                  | `UID`、`User`                                  |  は SQL Server 認証に必須です。Microsoft Entra ID では設定できません。               |
| `Password`                 | `PWD`                                          | SQL Server 認証には必須です。Microsoft Entra ID では設定できません。              |
| `Encrypt`                  |                                                | `mandatory` (デフォルト。`true` または `yes` も可)、`optional` (`false` または `no` も可)、または `strict` (TDS 8.0)。|
| `Trust Server Certificate` | `TrustServerCertificate`                       | デフォルトは `false` です。`Encrypt` が `strict` の場合は無視されます。                                     |
| `Host Name In Certificate` | `HostNameInCertificate`                        |                                                                                               |
| `Server Certificate`       | `ServerCertificate`                            | サーバーの証明書ファイルへのパス。                                                       |
| `Application Name`         | `App`                                          | デフォルトは `Datadog Observability Pipelines Worker` です。                                        |
| `Application Intent`       | `ApplicationIntent`                            | `ReadWrite` (デフォルト) または `ReadOnly`。                                                         |
| `Multi Subnet Failover`    | `MultiSubnetFailover`                          | デフォルトは `false` です。                                                                         |
| `Workstation ID`           | `WSID`                                         |                                                                                               |
| `Packet Size`              |                                                | バイト単位。                                                                                    |

通常、Azure ポータルの接続文字列をそのまま使用できます。

Worker は警告をログに記録し、以下の接続文字列フィールドを無視します:
- `Persist Security Info` や `MultipleActiveResultSets` など、Worker が認識しないフィールド。
- Worker がソース設定から値を取得するフィールド。これらには、`Connect Timeout`、`Connection Timeout`、`Timeout`、`Command Timeout`、`Pooling`、`Min Pool Size`、`Max Pool Size`、`Authentication`、`Integrated Security`、および `Trusted_Connection` が含まれます。
  - ソース設定で {{< ui >}}Max connections{{< /ui >}} を使用して接続プールサイズを設定し、{{< ui >}}Authentication{{< /ui >}} ドロップダウンで認証方法を選択します。詳細については、[セットアップ](#setup)を参照してください。

接続文字列に `Encrypt`、`Trust Server Certificate`、`Application Intent`、`Multi Subnet Failover`、または `Packet Size` の無効な値が含まれている場合、Worker はエラーを返します。

### Microsoft Entra ID 認証{#microsoft-entra-id-authentication}

Microsoft Entra ID 認証の資格情報フィールドは、選択した Azure 認証方法によって異なります。

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

Azure CLI 認証方法では、Worker が実行されるホスト上の [Azure CLI][9] にサインインしているアカウントの資格情報を使用します。追加のフィールドは必要ありません。

{{% /collapse-content %}}

{{% collapse-content title="クライアント証明書" level="h4" expanded=false id="client-certificate" %}}

クライアント証明書認証方法では、[Microsoft Entra アプリケーション (サービスプリンシパル)][10] のクライアント ID と証明書を使用します。以下のフィールドを設定します。

- **[Client ID](クライアント ID)**: Microsoft Entra アプリケーションのクライアント ID を入力します。
- **[Tenant ID](テナント ID)**: Microsoft Entra テナント ID を入力します。
- **[Certificate Path](証明書のパス)**: RSA 秘密鍵を含む PKCS12 証明書ファイル (`.pfx`) へのパスを入力します (例: `path/to/certificate.pfx`)。
- (オプション) **[Certificate Password](証明書のパスワード)**: 証明書がパスワードで保護されている場合は、証明書のパスワードを参照する識別子を入力します。実際の値は入力**しない**でください。フィールドを空白のままにすると、[デフォルト](#secret-defaults)が使用されます。

{{% /collapse-content %}}

{{% collapse-content title="クライアントシークレット" level="h4" expanded=false id="client-secret" %}}

クライアントシークレット認証方法では、[Microsoft Entra アプリケーション (サービスプリンシパル)][10] のクライアント ID とクライアントシークレットを使用します。以下のフィールドを設定します。

- **[Client ID]**: Microsoft Entra アプリケーションのクライアント ID を入力します。
- **[Tenant ID]**: Microsoft Entra テナント ID を入力します。
- **[Client Secret](クライアントシークレット)**: Microsoft Entra アプリケーションのクライアントシークレットを参照する識別子を入力します。実際の値は入力**しない**でください。フィールドを空白のままにすると、[デフォルト](#secret-defaults)が使用されます。

{{% /collapse-content %}}

{{% collapse-content title="マネージドID" level="h4" expanded=false id="managed-identity" %}}

マネージド ID 認証方法では、Worker が実行されるリソースに割り当てられた [Azure マネージド ID][11] を使用します。以下のフィールドを設定します。

- (オプション) **[User-Assigned Managed Identity ID](ユーザー割り当てマネージド ID の ID)**: 使用するユーザー割り当てマネージド ID の ID を入力します。フィールドを空白のままにすると、システム割り当てマネージド ID が使用されます。
- (オプション) **[User-Assigned Managed Identity ID Type](ユーザー割り当てマネージド ID の ID タイプ)**: ユーザー割り当てマネージド ID に入力した ID のタイプを選択します: **[Client ID]**、**[Object ID](オブジェクト ID)**、または **[Resource ID](リソース ID)**。デフォルトは **[Client ID]** です。

{{% /collapse-content %}}

{{% collapse-content title="マネージド ID (クライアントアサーション)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

マネージド ID (クライアントアサーション) 認証方法では、マネージド ID を使用してクライアントアサーションを取得します。クライアントアサーションは、ターゲットアプリケーションのアクセストークンと交換されます。以下のフィールドを設定します。

- **[Client Assertion Client ID](クライアントアサーションのクライアント ID)**: 対象アプリケーションのクライアント ID を入力します。
- **[Client Assertion Tenant ID](クライアントアサーションのテナント ID)**: 対象アプリケーションのテナント ID を入力します。
- (オプション) **[User-Assigned Managed Identity ID]**: 使用するユーザー割り当てマネージド ID の ID を入力します。フィールドを空白のままにすると、システム割り当てマネージド ID が使用されます。
- (オプション) **[User-Assigned Managed Identity ID Type]**: ユーザー割り当てマネージド ID に入力した ID のタイプを選択します: **[Client ID]**、**[Object ID]**、または **[Resource ID]**。デフォルトは **[Client ID]** です。

{{% /collapse-content %}}

{{% collapse-content title="ワークロード ID" level="h4" expanded=false id="workload-identity" %}}

ワークロード ID 認証方法では、[Microsoft Entra Workload ID][12] のフェデレーショントークン (Kubernetes サービスアカウントトークンなど) を使用して認証します。以下のフィールドを設定します。

- (オプション) **[Client ID]**: Microsoft Entra アプリケーションまたはマネージド ID のクライアント ID を入力します。フィールドを空白のままにすると、`AZURE_CLIENT_ID` 環境変数が使用されます。
- (オプション) **[Tenant ID]**: Microsoft Entra テナント ID を入力します。フィールドを空白のままにすると、`AZURE_TENANT_ID` 環境変数が使用されます。
- (オプション) **[Token File Path](トークンファイルのパス)**: Kubernetes サービスアカウントトークンを含むファイルへのパス (`/var/run/secrets/azure/tokens/azure-identity-token` など) を入力します。フィールドを空白のままにすると、`AZURE_FEDERATED_TOKEN_FILE` 環境変数が使用されます。

{{% /collapse-content %}}

## パイプラインでの複数のデータベースソースの使用{#using-multiple-database-sources-in-a-pipeline}

パイプラインには、複数の SQL Server ソースやその他のデータベースソースを追加できます。各データベースソースの接続文字列には、一意の識別子を使用する必要があります。2 つのデータベースソースが同じ識別子を使用する場合、または両方がデフォルトの識別子 `SOURCE_DATABASE_CONNECTION_STRING` を使用する場合、同じ接続文字列を使用します。

各データベースソースの接続文字列フィールドに、それぞれ異なる識別子を入力します。次に、各接続文字列をそれぞれの識別子で保存します: 

- **シークレット管理**: `SQLSERVER_ORDERS_CONNECTION_STRING` や `SQLSERVER_BILLING_CONNECTION_STRING` など、入力した識別子を使用して、各接続文字列をシークレットマネージャーに保存します。
- **環境変数**: 各接続文字列の環境変数を設定します。環境変数は、入力した識別子の先頭に `DD_OP_` を付加したものになります。たとえば、識別子として `SQLSERVER_ORDERS_CONNECTION_STRING` および `SQLSERVER_BILLING_CONNECTION_STRING` を入力した場合は、これらの環境変数を設定します。

  ```
  DD_OP_SQLSERVER_ORDERS_CONNECTION_STRING=Server=orders-db.example.com;Database=orders;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  DD_OP_SQLSERVER_BILLING_CONNECTION_STRING=Server=billing-db.example.com;Database=billing;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  ```

SQL Server ソースが異なる Microsoft Entra ID 資格情報を使用する場合は、各ソースのクライアントシークレットまたは証明書のパスワードにも一意の識別子を使用します。それ以外の場合、ソースは同じクライアントシークレットまたは証明書のパスワードを使用します。

## シークレットのデフォルト値 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- ADO.NET 接続文字列の識別子:
	- データベースへの接続に必要なホスト、ポート、データベース名、資格情報などのパラメータを含む ADO.NET 接続文字列を参照します。
	- デフォルトの識別子は `SOURCE_DATABASE_CONNECTION_STRING` です。
- [クライアント証明書](#client-certificate)認証方式で使用する Azure クライアント証明書のパスワード識別子:
	- 証明書がパスワードで保護されている場合、PKCS12 証明書ファイルのパスワードを参照します。
	- デフォルトの識別子は `SOURCE_DATABASE_CERTIFICATE_PASSWORD` です。
- [クライアントシークレット](#client-secret)認証方式で使用する Azure クライアントシークレット識別子:
	- Microsoft Entra アプリケーションのクライアントシークレットを参照します。
	- デフォルトの識別子は `SOURCE_DATABASE_CLIENT_SECRET` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{< /tabs >}}

## 制限と要件 {#limits-and-requirements}

### ワーカーとパイプライン {#worker-and-pipelines}

#### シングルノード実行の要件 {#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="SQL Server" %}}

### 資格情報と IAM(アイデンティティとアクセス管理) の外部管理 {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## ヘルス指標 {#health-metrics}

すべてのソースから出力される[コンポーネント指標][5]および[ソースバッファ指標][6]については、[パイプライン使用状況指標][7]のドキュメントを参照してください。データベースソースの指標でフィルタリングまたはグループ化するには、タグ `component_type:database` を使用します。

### チェックポイント指標 {#checkpoint-metrics}

SQL Server ソースも、各増分クエリに対してこれらの指標を出力し、`query_name` でタグ付けします。

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### チェックポイントの進行状況の監視 {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[3]: https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/connection-string-syntax
[4]: https://learn.microsoft.com/en-us/sql/t-sql/statements/create-role-transact-sql
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /ja/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[10]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[11]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[12]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview