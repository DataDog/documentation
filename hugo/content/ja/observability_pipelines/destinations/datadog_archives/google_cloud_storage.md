---
aliases:
- /ja/observability_pipelines/destinations/google_cloud_storage/
code_lang: google_cloud_storage
code_lang_weight: 3
description: Google Cloud Storage バケットにログを送信し、必要に応じて Datadog でのアーカイブとリハイドレーションに利用する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Google Cloud Storage (Datadog Archives) 送信先
type: multi-code-lang
---
{{< product-availability >}}

## 概要 {#overview}

<div class="alert alert-info">Worker バージョン 2.7 以降では、Datadog Archives - Google Cloud Storage 送信先は <a href = "https://cloud.google.com/storage/docs/uniform-bucket-level-access">均一なバケットレベルのアクセス</a>をサポートしています。Google は、均一なバケットレベルのアクセスの使用を<a href = "https://cloud.google.com/storage/docs/uniform-bucket-level-access#should-you-use">推奨しています</a>。<br>Worker バージョン 2.7 より前では、<a href = "https://cloud.google.com/storage/docs/access-control/lists">アクセス制御リスト</a>のみがサポートされています。</div>

Google Cloud Storage 送信先を使用して、Google Cloud Storage バケットにログを送信します。[アーカイブ][1]と[リハイドレーション][2]については、[ログアーカイブの設定](#configure-log-archives)セクションを参照します。[Archive Search][21] でこれらのログをクエリするには、[Archive Search](#archive-search) セクションを参照します。プラットフォーム全体で結果にアクセスするために再インデックスする必要がある場合は、Archive Search の {{< ui >}}Search & Rehydration{{< /ui >}} モードを使用します。

Observability Pipelines Worker は、標準的な Google の認証方法を使用します。ユースケースに適した認証方法の選択について詳しくは、[Authentication methods at Google][6] を参照します。

## ログアーカイブの設定 {#configure-log-archives}

この手順は、[アーカイブ][1]と[リハイドレーション][2]のために Google Cloud Storage にログを送信する場合で、Observability Pipelines 用の Datadog Log Archive をまだ設定していない場合にのみ必要です。Datadog Log Archive をすでに設定している場合、または Datadog でログをリハイドレーションしたくない場合は、[パイプラインの送信先の設定](#set-up-the-destinations)に進みます。

Observability Pipelines 用の Datadog Log Archive をすでに設定している場合は、[パイプラインの送信先の設定](#set-up-the-destination-for-your-pipeline)に進みます。

Datadog Log Archives を設定するには、Datadog の [Google Cloud Platform インテグレーション][3]をインストールしておく必要があります。

### ストレージバケットの作成 {#create-a-storage-bucket}

1. [Google Cloud Storage][16] に移動します。
1. [Buckets](バケット) ページで **[Create](作成)** をクリックして、アーカイブ用のバケットを作成します。
1. バケット名を入力し、データの保存先を選択します。
1. **[Choose how to control access to objects](オブジェクトへのアクセス制御方法を選択)** セクションで **[Fine-grained](きめ細かい)** を選択します。
1. まれなケース（通常はタイムアウトのケース）では最新のデータを書き換える必要があるため、保持ポリシーは追加しないでください。
1. **[Create]** をクリックします。

### Workers がバケットに書き込むためのサービスアカウントの作成 {#create-a-service-account-to-allow-workers-to-write-to-the-bucket}

1. Google Cloud Storage の[サービスアカウント][17]を作成します。
    - サービスアカウントに、バケットに対する `Storage Admin` と `Storage Object Admin` の権限を付与します。
    - 認証情報ファイルで認証を行う場合は、サービスアカウントキーファイルをダウンロードし、`DD_OP_DATA_DIR/config`の下に配置します。このファイルは、後で [Datadog Archives - Google Cloud Storage destination](#set-up-the-destinations) を設定する際に参照します。
1. サービスアカウントキーを作成するには、[手順][18]に従います。キータイプとして`json`を選択します。

### ストレージバケットと Datadog Log Archives の接続 {#connect-the-storage-bucket-to-datadog-log-archives}

送信先で Archive Search を有効にし、Observability Pipelines UI からパイプラインをデプロイする場合は、このセクションをスキップします。

1. Datadog の [Log Forwarding][19] に移動します。
1. **[New archive](新しいアーカイブ)** をクリックします。
1. わかりやすいアーカイブ名を入力します。
1. ログパイプラインを通過するすべてのログを除外するクエリを追加し、それらのログがこのアーカイブに入らないようにします。例えば、パイプラインを通過するログにそのタグが付加されていないと仮定して、クエリ`observability_pipelines_read_only_archive`を追加します。
1. **[Google Cloud Storage]** を選択します。
1. ストレージバケットが存在するサービスアカウントを選択します。
1. プロジェクトを選択します。
1. 以前に作成したストレージバケットの名前を入力します。
1. 必要に応じて、パスを入力します。
    - **注**: このパスは静的文字列である必要があります。これは、テンプレート構文（例: `{{tag_name}}`.詳細については、[動的パーティショニングにテンプレート構文を使用する](#using-template-syntax-for-dynamic-partitioning)セクションを参照します。
1. 必要に応じて、権限を設定し、タグを追加して、リハイドレーションの最大スキャンサイズを定義します。詳細については、[詳細設定][20]を参照します。
1. **[Save](保存)** をクリックします。

詳しくは、[ログアーカイブのドキュメント][1]を参照します。

## パイプラインの送信先の設定 {#set-up-the-destinations}

[パイプラインを設定する][4]際に、Datadog Archives - Google Cloud Storage 送信先を設定します。パイプラインは、[UI][10]、[API][11]、または[Terraform][12]を使用して設定できます。このセクションの手順は、UIで設定します。

パイプライン UI で Datadog Archives - Google Cloud Storage 送信先を選択したら、

1. Google Cloud ストレージバケットの名前を入力します。Log Archivesを設定済みの場合は、以前に作成したバケットを指定します。
1. 認証情報の JSON ファイルがある場合は、その JSON ファイルのパスを入力します。Log Archivesを設定している場合は、[以前](#create-a-service-account-to-allow-workers-to-write-to-the-bucket)にダウンロードした認証情報を使用します。認証情報ファイルは`DD_OP_DATA_DIR/config`の下に配置する必要があります。または、`GOOGLE_APPLICATION_CREDENTIALS`環境変数を使用して認証情報のパスを指定することもできます。
    - Google Kubernetes Engine (GKE) で [ワークロード ID][9] を使用している場合、`GOOGLE_APPLICATION_CREDENTIALS` は自動的に提供されます。
    - Worker は標準の [Google 認証方法][8]を使用します。
1. 作成されるオブジェクトのストレージクラスを選択します。
1. 作成されるオブジェクトのアクセスレベルを選択します。

### オプション設定{#optional-settings}

#### すべてのキーオブジェクトに適用するプレフィックス{#prefix-to-apply-to-all-key-objects}

すべてのキーオブジェクトに適用するプレフィックスを入力します。

- プレフィックスは、オブジェクトをパーティショニングする際に役立ちます。例えば、プレフィックスをオブジェクトキーとして使用して、特定のディレクトリの下にオブジェクトを保存できます。この目的でプレフィックスを使用する場合、ディレクトリパスとして機能させるには末尾を `/` にする必要があり、末尾の `/` は自動的には追加されません。
- [テンプレート構文][7]を使用して、ログ内の特定のフィールドに基づいてログを異なるオブジェクトキーにルーティングします。詳細については、[動的パーティショニングにテンプレート構文を使用する](#using-template-syntax-for-dynamic-partitioning)を参照します。
  - **注**: Datadog は、プレフィックスをディレクトリ名で始め、先頭にスラッシュ (`/`) を付けないことを推奨しています。例: `app-logs/`または`service-logs/`。

#### メタデータ{#metadata}

1. {{< ui >}}Add Header{{< /ui >}} をクリックしてメタデータを追加します。
1. ヘッダー名と値を入力します。

#### 圧縮 {#compression}

1. {{< ui >}}Compression - Algorithm{{< /ui >}}ドロップダウンメニューで、アーカイブされたログの圧縮アルゴリズム（{{< ui >}}gzip{{< /ui >}}または{{< ui >}}zstd{{< /ui >}}）を選択します。各 gzip または zstd ファイルは、1 つのオブジェクトとして保存されます。
    - **注**: 圧縮アルゴリズムが指定されていない場合は、圧縮レベル `6` の gzip が使用されます。
1. {{< ui >}}Compression - Level {{< /ui >}}フィールドには、圧縮レベルを入力する必要があります。Datadog では、gzip には `6`、zstd には `3` を推奨しています。

#### バッファリング {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

{{< ui >}}Enable for Archive Search{{< /ui >}} をオンにして [Archive Search][21] で保存されたログを検索し、Datadog が [バケットを読み取る][22] ために使用するサービスアカウントとプロジェクトを選択します。Datadog は、Observability Pipelines UI からパイプラインをデプロイする際に、Log Archive を作成します。

**注**: [テンプレートプレフィックス](#using-template-syntax-for-dynamic-partitioning)には、トップレベルのログフィールドを使用する必要があります。

## テンプレート構文を使用した動的パーティショニング {#using-template-syntax-for-dynamic-partitioning}

Datadog Archives - Google Cloud Storage の送信先を設定する際、{{< ui >}}Prefix{{< /ui >}} フィールドで [テンプレート構文][7] を使用できます。これにより、ログ属性に基づいてログが特定のパーティションにルーティングされます。例えば、ログに`service`属性があり、その値が`requests`、`web-store`、`orders-app`のいずれかであるとします。`{{service}}/` を {{< ui >}}Prefix{{< /ui >}} フィールドに入力すると、特定の属性値に対応する Log Archive にログがルーティングされます。

{{< img src="observability_pipelines/destinations/google_cloud_storage_prefix_template.png" alt="[Prefix](プレフィックス) フィールドを {{service}}/ に設定した Datadog Archives - Google Cloud Storage の送信先です。" style="width:60%;" >}}

テンプレートプレフィックスの Archive Search はプレビュー版です。これを使用するには、{{< ui >}}Enable for Archive Search{{< /ui >}} をオンにして、UI からパイプラインをデプロイします。[動的パスによるアーカイブの検索][24] を参照します。

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

設定するシークレット識別子はありません。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}

{{% /tab %}}
{{< /tabs >}}

## ヘルス指標 {#health-metrics}

すべての送信先から出力される [コンポーネント指標][13] および [送信先バッファ指標][14] については、[パイプライン使用状況指標][15] のドキュメントを参照します。Datadog Archives - Google Cloud Storage の送信先の指標でフィルタリングまたはグループ化するには、タグ `component_type:datadog_archives_gcs` を使用します。

## 送信先の仕組み {#how-the-destination-works}

### イベントのバッチ処理 {#event-batching}

以下のいずれかの条件を満たすと、イベントのバッチがフラッシュされます。詳細については、[送信先のイベントバッチ処理][5] を参照します。

| 最大イベント数 | 最大サイズ (MB) | タイムアウト (s)   |
|----------------|-------------------|---------------------|
| なし           | 100               | 900                 |

[1]: /ja/logs/log_configuration/archives/
[2]: /ja/logs/log_configuration/rehydrating/
[3]: /ja/integrations/google_cloud_platform/#setup
[4]: /ja/observability_pipelines/configuration/set_up_pipelines/
[5]: /ja/observability_pipelines/destinations/#event-batching
[6]: https://cloud.google.com/docs/authentication#auth-flowchart
[7]: /ja/observability_pipelines/destinations/#template-syntax
[8]: https://cloud.google.com/docs/authentication#auth-flowchart
[9]: https://cloud.google.com/kubernetes-engine/docs/concepts/workload-identity
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ja/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[13]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[14]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[15]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[16]: https://console.cloud.google.com/storage
[17]: https://console.cloud.google.com/iam-admin/serviceaccounts
[18]: https://cloud.google.com/iam/docs/keys-create-delete#creating
[19]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[20]: /ja/logs/log_configuration/archives/?tab=awss3#advanced-settings
[21]: /ja/logs/explorer/archive_search/
[22]: /ja/logs/explorer/archive_search/?tab=googlecloudstorage#cloud-specific-permissions
[24]: /ja/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths