---
description: Observability Pipelines Worker を使用して Azure Data Explorer にログを送信する方法を学びます。
disable_toc: false
further_reading:
- link: /observability_pipelines/
  tag: ドキュメント
  text: Observability Pipelines
- link: https://www.datadoghq.com/blog/adx-observability-pipelines/
  tag: ブログ
  text: Datadog Observability Pipelines を使用して、クエリ可能なログを Azure Data Explorer に送信する
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Azure Data Explorer送信先
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の Azure Data Explorer 送信先を使用して、ログを [Azure Data Explorer][1] (ADX) に送信します。この送信先は、ストリーミングインジェストまたはキューを使用したインジェストによって、ADX クラスターにログを送信します。詳細については、[インジェストモード](#ingestion-modes)のセクションを参照してください。

## 前提条件 {#prerequisites}

Azure Data Explorer 送信先を設定する前に、以下が必要です。

- ADX クラスター。詳細については、[クラスターの作成][2]を参照してください。
- ADX データベースおよびログの送信先となるテーブル。詳細については、[データベースの作成][3]および[Azure Data Explorerでのテーブルの作成][4]を参照してください。
- ストリーミングインジェストモードを使用する場合、以下が必要です。
    - クラスターでストリーミングインジェストが有効になっていること。詳細については、[Azure Data Explorerクラスターでのストリーミングインジェストの構成][5]を参照してください。
    - ターゲットテーブルまたはデータベースで有効になっているストリーミングインジェストポリシー。例えば、次のコマンドを実行して、テーブルでストリーミングインジェストを有効にします。
        ```bash
        .alter table ['<TABLE_NAME>'] policy streamingingestion enable
        ```
        See [Streaming ingestion policy][6] for more information.
- （オプション）ログフィールドをテーブル列にマッピングする場合の、ターゲットテーブル上のインジェストマッピング。詳細については、[インジェストマッピング][7]を参照してください。
- Worker が ADX への認証に使用する Azure ID。この ID には、Worker がログを送信する各データベースに対する、[データベース取り込み担当者][8] ロールなどのインジェスト権限が必要です。

## セットアップ {#setup}

<div class="alert alert-danger">Azure Data Explorer のインジェストエンドポイントと、該当する場合は Azure 認証のクライアントシークレットおよび証明書パスワードについて、識別子のみを入力します。実際の値は<b>入力しない</b>でください。</div>

[パイプラインを設定する][9]際に、Azure Data Explorer の送信先を設定します。[UI][10]、[API][11]、または [Terraform][12] を使用してパイプラインを設定できます。このセクションの手順は、UI で設定します。

パイプライン UI で Azure Data Explorer の送信先を選択した後: 

1. [**Ingestion Mode**](インジェストモード) ドロップダウンメニューで、以下から 1 つを選択します。
    [- **Streaming**](ストリーミング) (デフォルト): インジェストからクエリまでの低レイテンシが必要な場合は、ストリーミングインジェストを使用します。詳細については、[ストリーミングインジェスト](#streaming-ingestion)のセクションを参照してください。
    [- **Queued**](キューイング): 各テーブルへのデータストリームが 1 時間あたり 4 GB を超える場合は、キューを使用したインジェストを使用します。詳細については、[キューを使用したインジェスト](#queued-ingestion)のセクションを参照してください。
1. Azure Data Explorer のインジェストエンドポイントの識別子を入力します。識別子フィールドを空白のままにすると、[デフォルト値](#secret-defaults)が使用されます。識別子が参照するエンドポイントは、選択した取り込みモードによって異なります。
    [- **Streaming**]: Azure ポータルに表示されるクラスター URI (例: `https://<CLUSTER>.<REGION>.kusto.windows.net`)。
    [- **Queued**]: Azure ポータルに表示されるデータインジェスト URI (例: `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`)。
1. [**Database**](データベース) フィールドに、ADX データベースの名前を入力します (例: `logs_db`)。
1. [**Table**](テーブル) フィールドに、ログの送信先となる ADX テーブルの名前を入力します (例: `application_logs`)。このフィールドは[テンプレート構文][13]をサポートしており、例えば`{{ adx.table }}` のように記述することで、ログフィールドに基づいてログを異なるテーブルにルーティングできます。
    - **注**: 解決されたテーブルは、クラスター内に既に存在している必要があります。テーブルが存在しない場合、またはテンプレートが空の値や null 値に解決された場合、Worker はそのログのバッチを破棄します。
1. (オプション) [**Mapping Reference**](マッピング参照) フィールドに、使用するインジェストマッピングの名前を入力します (例: `logs_json_mapping`)。このフィールドは[テンプレート構文][13]をサポートしており、例えば`{{ adx.mapping }}`。
    - **注**: 
        - 解決されたマッピングは、クラスター内に既に存在している必要があります。
        - フィールドが空白のままの場合、またはテンプレートが値に解決されない場合、Worker はマッピング参照なしでログを送信します。その場合、ADX はログをそのまま取り込みます。
        - 詳細については、[Mapping with ingestionMappingReference][14] を参照してください。
1. [**Azure Authentication**](Azure 認証) ドロップダウンメニューで、Worker が使用する認証方法を選択します。
1. 選択した認証方法の資格情報を入力します。各方法で必要なフィールドについては、[Azure authentication](#azure-authentication) セクションを参照してください。

{{% observability_pipelines/secrets_env_var_note %}}

{{< img src="observability_pipelines/destinations/azure_data_explorer_settings.png" alt="サンプル値とWorkload identity認証方法を使用したAzure Data Explorerの送信先。" style="width:50%;" >}}

### Azure 認証 {#azure-authentication}

入力する資格情報のフィールドは、[**Azure Authentication**] ドロップダウンメニューで選択する認証方法によって異なります。

{{< img src="observability_pipelines/destinations/azure_data_explorer_client_secret.png" alt="[Client secret](クライアントシークレット) が選択された状態で強調表示されている Azure 認証設定。" style="width:50%;" >}}

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

Azure CLI 認証方式では、Worker が実行されているホスト上で [Azure CLI][17] にサインインしているアカウントの資格情報を使用します。Azure Data Explorer 送信先に対して Azure 認証を構成するために必要な追加フィールドはありません。

{{% /collapse-content %}}

{{% collapse-content title="クライアント証明書" level="h4" expanded=false id="client-certificate" %}}

クライアント証明書認証方式では、[Microsoft Entra アプリケーション (サービスプリンシパル)][18] のクライアント ID と証明書を使用します。以下のフィールドを設定します。

[- **Client ID**](クライアント ID): Microsoft Entra アプリケーションのクライアント ID を入力します。
[- **Tenant ID**](テナント ID): Microsoft Entra テナント ID を入力します。
[- **Certificate Path**](証明書パス): RSA 秘密鍵を含む PKCS12 証明書ファイル (`.pfx`) へのパスを入力します (例: `path/to/certificate.pfx`)。
- (オプション) [**Certificate Password**](証明書パスワード): 証明書がパスワードで保護されている場合は、証明書パスワードを参照する識別子を入力します。実際の値は**入力しない**でください。フィールドを空白のままにすると、[デフォルト値](#secret-defaults)が使用されます。

{{% /collapse-content %}}

{{% collapse-content title="クライアントシークレット" level="h4" expanded=false id="client-secret" %}}

クライアントシークレット認証方式では、[Microsoft Entra アプリケーション (サービスプリンシパル)][18] のクライアント ID とクライアントシークレットを使用します。以下のフィールドを設定します。

[- **Client ID**]: Microsoft Entra アプリケーションのクライアント ID を入力します。
[- **Tenant ID**]: Microsoft Entra テナント ID を入力します。
[- **Client Secret**](クライアントシークレット): Microsoft Entra アプリケーションのクライアントシークレットを参照する識別子を入力します。実際の値は**入力しない**でください。フィールドを空白のままにすると、[デフォルト値](#secret-defaults)が使用されます。

{{% /collapse-content %}}

{{% collapse-content title="マネージド ID" level="h4" expanded=false id="managed-identity" %}}

マネージド ID 認証方式では、Worker が実行されるリソースに割り当てられた [Azure マネージド ID][19] を使用します。以下のフィールドを設定します: 

- (オプション) [**User-Assigned Managed Identity ID**](ユーザー割り当てマネージド ID の ID): 使用するユーザー割り当てマネージド ID の ID を入力します。空白のままにすると、システム割り当てマネージド ID が使用されます。
- (任意) [**User-Assigned Managed Identity ID Type**](ユーザー割り当てマネージド ID の ID タイプ): ユーザー割り当てマネージド ID に入力した ID の種類を [**Client ID**](クライアント ID)、[**Object ID**](オブジェクト ID)、[**Resource ID**](リソース ID) から選択します。デフォルトは [**Client ID**] です。

{{% /collapse-content %}}

{{% collapse-content title="マネージド ID (クライアント アサーション)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

マネージド ID (クライアント アサーション) 認証メソッドは、マネージド ID を使用してクライアント アサーションを取得します。クライアント アサーションは、ターゲット アプリケーションのアクセス トークンと交換されます。以下のフィールドを構成します: 

[- **Client Assertion Client ID**](クライアント アサーション クライアント ID): 対象アプリケーションのクライアント ID を入力します。
[- **Client Assertion Tenant ID**](クライアント アサーション テナント ID): 対象アプリケーションのテナント ID を入力します。
- (任意) [**User-Assigned Managed Identity ID**](ユーザー割り当てマネージド ID の ID): 使用するユーザー割り当てマネージド ID の ID を入力します。空白のままにすると、システム割り当てマネージド ID が使用されます。
- (任意) [**User-Assigned Managed Identity ID Type**]: ユーザー割り当てマネージド ID に入力した ID の種類を [**Client ID**]、[**Object ID**]、[**Resource ID**] から選択します。デフォルトは [**Client ID**] です。

{{% /collapse-content %}}

{{% collapse-content title="ワークロード ID" level="h4" expanded=false id="workload-identity" %}}

ワークロード ID 認証メソッドは、Kubernetes サービス アカウント トークンなどの [Microsoft Entra Workload ID][20] のフェデレーション トークンを使用して認証します。以下のフィールドを構成します。

- (任意) [**Client ID**]: Microsoft Entra アプリケーションまたはマネージド ID のクライアント ID を入力します。空白のままにすると、`AZURE_CLIENT_ID` 環境変数が使用されます。
- (任意) [**Tenant ID**](テナント ID): Microsoft Entra テナント ID を入力します。空白のままにすると、`AZURE_TENANT_ID` 環境変数が使用されます。
- (任意) [**Token File Path**](トークン ファイル パス): Kubernetes サービス アカウント トークンを含むファイルのパスを入力します。例: `/var/run/secrets/azure/tokens/azure-identity-token`。空白のままにすると、`AZURE_FEDERATED_TOKEN_FILE` 環境変数が使用されます。

{{% /collapse-content %}}

### オプション設定 {#optional-settings}

#### トークンスコープ {#token-scope}

[**Token Scope**](トークン スコープ) フィールドに、ADX のアクセス トークンを要求するために使用するスコープを入力します。デフォルトは `https://kusto.kusto.windows.net/.default` です。クラスターが Azure Government や Azure China などのソブリン クラウドまたはナショナル クラウドにある場合にのみ、別のスコープを使用します。

#### 圧縮 {#compression}

[**Enable Compression**](圧縮を有効にする) を切り替えて、リクエストを gzip で圧縮します。オプションで、圧縮レベルを選択します。設定しない場合、デフォルトは 3 です。

#### バッチ処理 {#batching}

Worker がログを ADX に送信する前にログをバッチ処理する方法を設定できます。デフォルト値と制限は、取り込みモードによって異なります。

1. [**Batch Max Bytes**](バッチの最大バイト数) フィールドに、バイト単位の最大バッチサイズを入力します。
    - **ストリーミング**:
        - デフォルトは 2 MB です。最大値は 4 MB で、これは ADX ストリーミング取り込みのデータサイズ制限です。詳細については、[パフォーマンスと運用上の考慮事項][15] を参照します。
        - **注**: [更新ポリシー][16] によって作成されたデータは、取り込みデータサイズ制限に含まれます。Datadog では、この追加データのための余地を残すため、デフォルトのバッチサイズである 2 MB を維持することを推奨します。
    - **キューイング**: デフォルトは 100 MB です。最大値は 1 GB です。
1. [**Batch Max Events**](バッチ最大イベント数) フィールドに、バッチ内のログの最大数を入力します。デフォルト値については、[イベントのバッチ処理](#event-batching) セクションを参照します。
1. [**Batch Timeout**](バッチタイムアウト) フィールドに、バッチがフラッシュされるまでの最大秒数を入力します。デフォルト値については、[イベントのバッチ処理](#event-batching) セクションを参照します。

#### バッファリング {#buffering}

{{% observability_pipelines/destination_buffer %}}

## シークレットのデフォルト値 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- Azure Data Explorer 取り込みエンドポイント識別子: 
    - 選択した取り込みモードの ADX エンドポイントを参照します: 
        - ストリーミング: `https://<CLUSTER>.<REGION>.kusto.windows.net` などのクラスター URI。
        - キューイング: `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net` などのデータ取り込み URI。
    - デフォルトの識別子は `DESTINATION_AZURE_DATA_EXPLORER_INGESTION_ENDPOINT` です。
- [クライアント証明書](#client-certificate)認証方式の Azure クライアント証明書パスワード識別子: 
    - 証明書がパスワードで保護されている場合、PKCS12 証明書ファイルのパスワードを参照します。
    - デフォルトの識別子は `DESTINATION_AZURE_DATA_EXPLORER_CERTIFICATE_PASSWORD` です。
- [クライアントシークレット](#client-secret)認証方式の Azure クライアントシークレット識別子: 
    - Microsoft Entra アプリケーションのクライアントシークレットを参照します。
    - デフォルトの識別子は `DESTINATION_AZURE_DATA_EXPLORER_CLIENT_SECRET` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{< /tabs >}}

## トラブルシューティング {#troubleshooting}

### 不正なリクエストエラーで破棄されたリクエスト {#requests-dropped-with-a-bad-request-error}

Worker が以下のようなエラーをログに記録した場合、ADX は `400 Bad Request` 応答でリクエストを拒否しました。

```
Not retriable; dropping the request. reason="Default retry strategy: Bad Request"
```

```
Internal log [Service call failed. No retries or retries exhausted.] has been suppressed 63 times.
```

Worker は `400` 応答に対して再試行しないため、バッチは破棄されます。このエラーは通常、[**Table**](テーブル) フィールドのテーブルが ADX データベースに存在しない場合に発生します。テンプレート構文を使用している場合は、テンプレートの評価結果が指すテーブルが存在しないと、このエラーが発生します。この問題を解決するには: 

- テーブル名のスペルが正しいことと、[**Database**](データベース) フィールドで指定されたデータベースにテーブルが存在することを確認します。
- テンプレート構文を使用している場合は、ログ内の値がデータベース内に存在するテーブルに解決されることを確認します。

### テンプレートのレンダリング失敗 {#failed-to-render-template}

Worker が以下のようなエラーをログに記録した場合、Worker は [**Table**] フィールドのテンプレート構文を解決できませんでした。

```
Failed to render template for "table". error=Missing fields on event: ["adx.table"] error_type="template_failed" stage="processing"
```

このエラーは、ログにテンプレートで参照されているフィールドが含まれていない場合に発生します。Worker は、テーブルのテンプレート構文を解決できないログを破棄します。この問題を解決するには、送信先に送信されるすべてのログに、テンプレートで参照されているフィールドが含まれていることを確認します。詳細については、[テンプレート構文][13] を参照します。

### 多数のテーブルにログを送信する際のスロットリング {#throttling-when-sending-logs-to-many-tables}

Worker が以下のような警告を多数ログに記録した場合、ADX は `429` 応答を返して Worker のリクエストをスロットリングしています。

```
Retrying after response.
```

```
Internal log [Retrying after response.] has been suppressed 132 times.
```

Worker は、解決されたテーブルとマッピング参照の組み合わせごとに個別のバッチを作成します。ログが多数の異なるテーブルやマッピング参照に解決される場合、Worker は同時に多数の小さなリクエストを ADX に送信します。クラスターのサイズによっては、ADX がこれらのリクエストをスロットルする可能性があります。

ADX クラスターが利用可能な状態である限り、スロットルされたリクエストは再試行されるため、データが失われる可能性は低いです。ただし、スロットルが頻繁に発生すると、以下の問題を引き起こす可能性があります。

- パイプラインを毎秒通過するログの数を示す、パイプラインのスループットの大幅な低下。
- バッファ使用率の上昇。送信待ちのログが送信先バッファを埋め尽くし、バックプレッシャーがソースに伝播します。ソースバッファがいっぱいになると、HTTP Server や Datadog Agent などのプッシュベースのソースは、新しいログを拒否します。プルベースのソースは、新しいログのプルを停止します。

パイプラインから多数のテーブルにログを送信することが予想される場合は、次の対応を行います: 

- リクエスト量に対応できるように [ADX クラスターをスケーリング][21]します。
- ソースのバッファメトリクスと[送信先バッファメトリクス][22]を監視し、ソースでログが拒否される原因となるバッファの満杯状態を防ぎます。

## ヘルスメトリクス {#health-metrics}

すべての送信先から出力されるメトリクスの詳細については、[送信先バッファメトリクス][22]を参照します。Azure Data Explorer の送信先メトリクスでフィルタリングまたはグループ化を行うには、タグ `component_type:azure_data_explorer` を使用します。

## 送信先の仕組み {#how-the-destination-works}

### インジェストモード {#ingestion-modes}

Azure Data Explorer の送信先は、[ストリーミング](#streaming-ingestion)と[キューイング](#queued-ingestion)の 2 つのインジェストモードをサポートしています。どちらのモードでも、Worker はログがインジェストされた時点ではなく、ADX がリクエストを受け入れた時点でバッチが配信されたとみなします。バッチが配信されたことは、ログが正常にインジェストされたことも、クエリ可能であることも意味しません。ADX メトリクスを使用して、インジェストのステータスを監視します。詳細については、[Kusto.Ingest インジェスト状態レポート][23]を参照します。

#### ストリーミングインジェスト {#streaming-ingestion}

ストリーミングインジェストがデフォルトのモードです。インジェストからクエリまでのレイテンシを低く抑える必要がある場合に使用します。Worker は、各ログバッチを ADX クラスターエンドポイントに直接送信します。ストリーミングインジェストは、クラスターおよびターゲットテーブルまたはデータベースで有効にする必要があります。詳細については、[Azure Data Explorer クラスターでのストリーミングインジェストの構成][5]を参照します。

#### キューイングインジェスト {#queued-ingestion}

各テーブルへのデータストリームが 1 時間あたり 4 GB を超える場合は、キューイングインジェストを使用します。ログの各バッチについて、Worker はバッチを圧縮し、Azure Blob Storage にアップロードします。その後、Worker は ADX データインジェストエンドポイントにインジェストリクエストを送信します。詳細については、[Azure Data Explorer データインジェストの概要][24]を参照します。

Worker は、バッチが Azure Blob Storage にアップロードされ、インジェストリクエストが送信された後に、バッチが配信されたとみなします。キューイングインジェストで送信されたログがクエリ可能になるまで、約 5 分かかる場合があります。

### イベントのバッチ処理 {#event-batching}

ログのバッチは、これらのパラメータのいずれかが満たされたときにフラッシュされます。バッチ処理は、この送信先に対しても構成可能です。詳細については、[送信先のイベントバッチ処理][25]を参照します。

| インジェストモード | 最大イベント数 | 最大サイズ (MB) | タイムアウト (秒) |
|----------------|----------------|-------------------|-------------------|
| ストリーミング      | 1,000          | 2                 | 1                 |
| キューイング         | なし           | 100               | 10                |

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/en-us/azure/data-explorer/data-explorer-overview
[2]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-cluster
[3]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-database
[4]: https://learn.microsoft.com/en-us/azure/data-explorer/create-table-wizard
[5]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming
[6]: https://learn.microsoft.com/en-us/kusto/management/streaming-ingestion-policy?view=azure-data-explorer
[7]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer
[8]: https://learn.microsoft.com/en-us/kusto/access-control/role-based-access-control?view=azure-data-explorer
[9]: /ja/observability_pipelines/configuration/set_up_pipelines/
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ja/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[13]: /ja/observability_pipelines/destinations/#template-syntax
[14]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer#mapping-with-ingestionmappingreference
[15]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming?tabs=azure-portal%2Ccsharp#performance-and-operational-considerations
[16]: https://learn.microsoft.com/en-us/kusto/management/update-policy?view=azure-data-explorer
[17]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[18]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[19]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[20]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
[21]: https://learn.microsoft.com/en-us/azure/data-explorer/manage-cluster-horizontal-scaling
[22]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=destinations#component-metrics
[23]: https://learn.microsoft.com/en-us/kusto/api/netfx/kusto-ingest-client-status?view=azure-data-explorer
[24]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-overview
[25]: /ja/observability_pipelines/destinations/#event-batching