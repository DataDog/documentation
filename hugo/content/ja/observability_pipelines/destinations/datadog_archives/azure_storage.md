---
aliases:
- /ja/observability_pipelines/destinations/azure_storage/
code_lang: azure_storage
code_lang_weight: 2
description: Azure Storage バケットにログを送信し、必要に応じて Datadog でアーカイブやリハイドレーションに利用する方法を説明します。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Azure Storage (Datadog Archives) 送信先
type: multi-code-lang
---
{{< product-availability >}}

## 概要 {#overview}

Azure Storage 送信先を使用して、Azure Storage バケットにログを送信します。[アーカイブ][1]および[リハイドレーション][2]については、[ログアーカイブの構成](#configure-log-archives)セクションを参照してください。[Archive Search][18] でそれらのログを検索するには、[Archive Search](#archive-search) セクションを参照します。プラットフォーム全体から結果にアクセスするために再インデックスが必要な場合は、Archive Search の {{< ui >}}Search & Rehydration{{< /ui >}} モードを使用します。

## ログアーカイブの構成 {#configure-log-archives}

この手順が必要なのは、[アーカイブ][1]と[リハイドレーション][2]のために Datadog でリハイドレート可能な形式で Azure Storage にログを送信し、Observability Pipelines 用の Datadog Log Archive をまだ構成していない場合のみです。Datadog Log Archive を既に構成している場合、または Datadog でログをリハイドレートしない場合は、[パイプラインの送信先を設定する](#set-up-the-destination-for-your-pipeline)に進みます。

Datadog Log Archives を設定するには、Datadog の [Azure インテグレーション][3]をインストールしておく必要があります。

#### ストレージアカウントの作成 {#create-a-storage-account}

[Azure ストレージアカウント][13]がまだない場合は、作成します。

1. [[Storage accounts][14]](ストレージアカウント)に移動します。
1. [**Create**](作成)をクリックします。
1. 使用するサブスクリプション名とリソース名を選択します。
1. ストレージアカウントの名前を入力します。
1. ドロップダウンメニューからリージョンを選択します。
1. [**Standard**](標準)パフォーマンスまたは[**Premium**](プレミアム)アカウントタイプを選択します。
1. [**Next**](次へ)をクリックします。
1. [**Blob storage**](Blob ストレージ)セクションで、[**Hot**](ホット)または[**Cool**](クール)ストレージを選択します。
1. [**Review + create**](確認と作成)をクリックします。

#### ストレージバケットの作成 {#create-a-storage-bucket}

1. ストレージアカウントの左側のナビゲーションメニューで、[**Data storage**](データストレージ)の下にある[**Containers**](コンテナ)をクリックします。
1. 上部の[**+ Container**](+ コンテナ)をクリックして、コンテナを作成します。
1. 新しいコンテナの名前を入力します。この名前は、後で Observability Pipelines の Azure Storage 送信先を設定するときに使用します。

**注**: まれに(通常はタイムアウト時)、最新のデータを書き換える必要があるため、[不変性ポリシー][15]は設定しないでください。

#### Azure コンテナと Datadog Log Archives の接続 {#connect-the-azure-container-to-datadog-log-archives}

送信先で Archive Search を有効にし、Observability Pipelines UI からパイプラインをデプロイする場合は、このセクションをスキップします。

1. Datadog の [[Log Forwarding][16]](ログ転送)に移動します。
1. [**New archive**](新規アーカイブ)をクリックします。
1. わかりやすいアーカイブ名を入力します。
1. ログパイプラインを通過するすべてのログを除外するクエリを追加して、それらのログがこのアーカイブに入らないようにします。たとえば、パイプラインを通過するログにそのタグが追加されていないと仮定して、クエリ`observability_pipelines_read_only_archive`を追加します。
1. [**Azure Storage**]を選択します。
1. ストレージアカウントが存在するAzureテナントとクライアントを選択します。
1. ストレージアカウントの名前を入力します。
1. 先ほど作成したコンテナの名前を入力します。
1. 必要に応じて、パスを入力します。
    - **注**: このパスは静的文字列である必要があります。` などのテンプレート構文には対応していません。{{tag_name}}`.詳細については、[動的パーティショニングのためのテンプレート構文の使用](#using-template-syntax-for-dynamic-partitioning)セクションを参照してください。
1. 必要に応じて、権限を設定し、タグを追加して、リハイドレーションの最大スキャンサイズを定義します。詳細については、[詳細設定][17]を参照してください。
1. [**Save**](保存)をクリックします。

詳細については、[ログアーカイブのドキュメント][1]を参照してください。

## パイプラインの送信先の設定 {#set-up-the-destination-for-your-pipeline}

<div class="alert alert-danger">Secrets Management の場合: Azure 接続文字列の識別子のみを入力してください。実際の値は入力<b>しないで</b>ください。</div>

[パイプラインを設定する][4]際に、Datadog Archives - Azure Storage 送信先を構成します。パイプラインは、[UI][7]、[API][8]、または [Terraform][9]を使用して設定できます。このセクションでは、UI での設定手順を説明します。

パイプライン UI で Datadog Archives - Azure Storage 送信先を選択したら、次の操作を行います。

1. Azure接続文字列の識別子を入力します。空欄の場合は、[[default](#secret-defaults)](デフォルト)が使用されます。
1. 先ほど作成した Azure コンテナの名前を入力します。

{{% observability_pipelines/secrets_env_var_note %}}

### オプション設定 {#optional-settings}

#### すべてのキーオブジェクトに適用するプレフィックス {#prefix-to-apply-to-all-key-objects}

すべてのキーオブジェクトに適用するプレフィックスを入力します。

- プレフィックスは、オブジェクトをパーティショニングするのに役立ちます。たとえば、プレフィックスをオブジェクトキーとして使用して、特定のディレクトリの下にオブジェクトを保存できます。この目的でプレフィックスを使用する場合は、ディレクトリパスとして機能するよう `/` で終わる必要があり、末尾の `/` は自動的には追加されません。
- [テンプレート構文][6]を使用して、ログ内の特定のフィールドに基づいてログを異なるオブジェクトキーにルーティングします。詳細については、[動的パーティショニングのためのテンプレート構文の使用](#using-template-syntax-for-dynamic-partitioning)を参照してください。
	- **注**: Datadog では、プレフィックスをディレクトリ名で始め、先頭にスラッシュ(`/`)を付けないことを推奨します。たとえば、`app-logs/`や`service-logs/`などです。

#### 圧縮 {#compression}

1. {{< ui >}}Compression - Algorithm{{< /ui >}} ドロップダウンメニューで、アーカイブ済みログの圧縮アルゴリズム({{< ui >}}gzip{{< /ui >}} または {{< ui >}}zstd{{< /ui >}})を選択します。各 gzip または zstd ファイルは、1 つのオブジェクトとして保存されます。
    - **注**: 圧縮アルゴリズムを指定しない場合は、圧縮レベル `6` の gzip が使用されます。
1. {{< ui >}}Compression - Level {{< /ui >}}フィールドに、圧縮レベルを入力する必要があります。Datadog では、gzip に `6`、zstd に `3` を推奨します。

#### バッファリング {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

{{< ui >}}Enable for Archive Search{{< /ui >}} をオンにして、[Archive Search][18]で保存されたログを検索し、Datadog が[コンテナを読み取る][19]ために使用する Azure クライアントを選択します。Datadog は、Observability Pipelines UI からパイプラインをデプロイするときに Log Archive を作成します。

**注**: [テンプレートプレフィックス](#using-template-syntax-for-dynamic-partitioning)には、トップレベルのログフィールドを使用する必要があります。

## 動的パーティショニングにテンプレート構文を使用する {#using-template-syntax-for-dynamic-partitioning}

Azure Storage 送信先を設定する際、{{< ui >}}Prefix{{< /ui >}} フィールドで [テンプレート構文][6] を使用できます。これにより、ログ属性に基づいてログが特定のパーティションにルーティングされます。例えば、ログに `service` 属性があり、その値が `requests`、`web-store`、`orders-app` のいずれかであるとします。`{{service}}/` を {{< ui >}}Prefix{{< /ui >}} フィールドに入力すると、特定の属性値に対応するログアーカイブにログがルーティングされます。

{{< img src="observability_pipelines/destinations/azure_storage_prefix_template.png" alt="[Prefix](プレフィックス) フィールドが {{service}}/ に設定された Azure Storage 送信先。" style="width:60%;" >}}

テンプレートプレフィックス用の Archive Search はプレビュー版です。これを使用するには、{{< ui >}}Enable for Archive Search{{< /ui >}} を有効にし、UI からパイプラインをデプロイします。[動的パスによるアーカイブの検索][21] を参照します。

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- Azure 接続文字列識別子: 
	- Worker が Azure Storage バケットにアクセスするために使用する接続文字列を参照します。
	- デフォルトの識別子は `DESTINATION_DATADOG_ARCHIVES_AZURE_BLOB_CONNECTION_STRING` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{< /tabs >}}

## ヘルス指標 {#health-metrics}

すべての送信先から出力される [コンポーネント指標][10] および [送信先バッファ指標][11] については、[パイプライン使用状況指標][12] のドキュメントを参照します。Datadog Archives - Azure Storage 送信先の指標をフィルタリングまたはグループ化するには、タグ `component_type:datadog_archives_azure_blob` を使用します。

## 送信先の仕組み {#how-the-destination-works}

### イベントのバッチ処理 {#event-batching}

これらのパラメータのいずれかが満たされると、イベントのバッチがフラッシュされます。詳細については、[Destinations event batching][5] を参照してください。

| 最大イベント数 | 最大サイズ (MB) | タイムアウト (s)   |
|----------------|-------------------|---------------------|
| なし           | 100               | 900                 |

[1]: /ja/logs/log_configuration/archives/
[2]: /ja/logs/log_configuration/rehydrating/
[3]: /ja/integrations/azure/#setup
[4]: /ja/observability_pipelines/configuration/set_up_pipelines/
[5]: /ja/observability_pipelines/destinations/#event-batching
[6]: /ja/observability_pipelines/destinations/#template-syntax
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /ja/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[11]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[12]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[13]: https://learn.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[14]: https://portal.azure.com/#browse/Microsoft.Storage%2FStorageAccounts
[15]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
[16]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[17]: /ja/logs/log_configuration/archives/?tab=awss3#advanced-settings
[18]: /ja/logs/explorer/archive_search/
[19]: /ja/logs/explorer/archive_search/?tab=azurestorage#cloud-specific-permissions
[21]: /ja/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths