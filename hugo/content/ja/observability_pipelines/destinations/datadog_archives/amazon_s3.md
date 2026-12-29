---
aliases:
- /ja/observability_pipelines/destinations/datadog_archives/
code_lang: amazon_s3
code_lang_weight: 1
description: アーカイブとリハイドレーションのために、Datadog でリハイドレート可能な形式で Amazon S3 にログを送信する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Amazon S3 (Datadog Archives) 送信先
type: multi-code-lang
---
{{< product-availability >}}

## 概要 {#overview}

Datadog Archives 送信先を使用して、[アーカイブ][1]のために Datadog でリハイドレート可能な形式で Amazon S3 にログを送信します。[Archive Search][16] でこれらのログを検索するには、送信先で有効にします。[Archive Search](#archive-search) セクションを参照します。結果を再インデックスしてプラットフォームのすべての機能からアクセスする必要がある場合は、Archive Search の {{< ui >}}Search & Rehydration{{< /ui >}} モードを使用します。

**注**: [Amazon S3][12] 送信先を使用して、JSON または Parquet 形式で Amazon S3 にログを送信します。

[Datadog Archives - Amazon S3 送信先を使用してログを Snowflake にルーティング](#route-logs-to-snowflake-using-the-datadog-archives-destination)することもできます。

## 前提条件 {#prerequisites}

Datadog Archives - Amazon S3 送信先を使用するには、Datadog の [AWS integration][3] をインストールして、[Datadog Log Archives](#configure-log-archives) を構成できるようにする必要があります。

## ログアーカイブの構成 {#configure-log-archives}

Datadog Log Archives を既に構成している場合は、[パイプラインの送信先の設定](#set-up-the-destination-for-your-pipeline)に進みます。

{{% observability_pipelines/configure_log_archive/amazon_s3/instructions %}}

### Workers が S3 バケットに書き込めるように IAM ポリシーを設定する {#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket}

1. [IAMコンソール][11]に移動します。
1. 左側のメニューで [**Policies**](ポリシー) を選択します。
1. [**Create policy**](ポリシーを作成) をクリックします。
1. [**Specify permissions**](アクセス許可を指定) セクションで [**JSON**] をクリックします。
1. 以下のポリシーをコピーし、[**Policy editor**](ポリシーエディタ) に貼り付けます。`<MY_BUCKET_NAME_1>` と `<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>` を、前のセクションで作成した S3 バケットの情報に置き換えます。
    ```json
    {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "DatadogUploadAndRehydrateLogArchives",
                "Effect": "Allow",
                "Action": ["s3:PutObject", "s3:GetObject"],
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>/*"
            },
            {
                "Sid": "DatadogRehydrateLogArchivesListBucket",
                "Effect": "Allow",
                "Action": "s3:ListBucket",
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>"
            }
        ]
    }
    ```
1. [**Next**](次へ) をクリックします。
1. わかりやすいポリシー名を入力します。
1. 必要に応じて、タグを追加します。
1. [**Create policy**] をクリックします。

{{< tabs >}}
{{% tab "Docker" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/docker %}}

{{% /tab %}}
{{% tab "Amazon EKS" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/amazon_eks %}}

{{% /tab %}}
{{% tab "Linux (APT)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_apt %}}

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_rpm %}}

{{% /tab %}}
{{< /tabs >}}

### S3 バケットを Datadog Log Archives に接続する {#connect-the-s3-bucket-to-datadog-log-archives}

送信先で Archive Search を有効にし、Observability Pipelines UI からパイプラインをデプロイする場合は、このセクションをスキップします。

1. Datadog の [Log Forwarding][17](ログ転送) に移動します。
1. [**New archive**](新規アーカイブ) をクリックします。
1. わかりやすいアーカイブ名を入力します。
1. ログパイプラインを通過するすべてのログを除外するクエリを追加し、それらのログがこのアーカイブに入らないようにします。例えば、パイプラインを通過するログにそのタグが追加されていないと仮定して、クエリ`observability_pipelines_read_only_archive`を追加します。
1. [**AWS S3**] を選択します。
1. バケットが存在するAWSアカウントを選択します。
1. S3バケットの名前を入力します。
1. 必要に応じて、パスを入力します。
    - **注**: このパスは静的文字列である必要があります。このパスでは、次のようなテンプレート構文は使用できません。`{{tag_name}}`.詳細については、[動的パーティション分割のためのテンプレート構文の使用](#using-template-syntax-for-dynamic-partitioning)セクションを参照します。
1. 確認ステートメントをチェックします。
1. 必要に応じて、タグを追加し、リハイドレーションの最大スキャンサイズを設定します。詳細については、[詳細設定][18]を参照してください。
1. [**Save**](保存) をクリックします。

詳細については、[ログアーカイブのドキュメント][1]を参照してください。

## パイプラインの送信先の設定 {#set-up-the-destination-for-your-pipeline}

[アーカイブログパイプラインを設定する][4]際に、Datadog Archives - Amazon S3 送信先を設定します。パイプラインは、[UI][13]、[API][14]、または[Terraform][15]を使用して設定できます。このセクションでは、UIで設定する手順を説明します。

パイプライン UI で Datadog Archives - Amazon S3 送信先を選択した後: 

1. S3バケット名を入力します。Log Archives を構成した場合は、先ほど作成したバケットの名前を入力します。
1. S3 バケットが存在する AWS リージョンを入力します。
1. キープレフィックスを入力します。
    - プレフィックスは、オブジェクトをパーティション分割する際に役立ちます。例えば、プレフィックスをオブジェクトキーとして使用し、特定のディレクトリ配下にオブジェクトを保存できます。この目的でプレフィックスを使用する場合、ディレクトリパスとして機能させるには末尾を `/` にする必要があります。末尾に `/` が自動的に追加されることはありません。
    - ログ内の特定のフィールドに基づいてログを異なるオブジェクトキーにルーティングするには、[テンプレート構文][8]を使用します。詳細については、[動的パーティション分割のためのテンプレート構文の使用](#using-template-syntax-for-dynamic-partitioning)を参照します。
     - **注**: Datadog は、プレフィックスをディレクトリ名で始め、先頭のスラッシュ (`/`) を付けないことを推奨します。例えば、`app-logs/` または `service-logs/` です。
1. {{< ui >}}Storage Class{{< /ui >}}ドロップダウンメニューで、S3バケットのストレージクラスを選択します。ログをアーカイブしてリハイドレートする場合: 
    - **注**: [Archive Search][16] は、以下の[ストレージクラス][9]のみをサポートします: 
        - Standard
        - Standard-IA
        - One Zone-IA
        - Glacier Instant Retrieval
        - Intelligent-Tiering ([オプションの非同期アーカイブアクセス階層][10]が両方とも無効になっている場合のみ)
    - 別のストレージクラスのアーカイブからリハイドレートする場合は、まずそれらを上記のサポートされているストレージクラスのいずれかに移動する必要があります。
    - Datadog Archives - Amazon S3 送信先の設定に基づいて Log Archive を構成する方法については、このページの [送信先とログアーカイブの設定例](#example-destination-and-log-archive-setup)セクションを参照します。

### オプション設定 {#optional-settings}

#### 圧縮 {#compression}

1. {{< ui >}}Compression - Algorithm{{< /ui >}}ドロップダウンメニューで、アーカイブされたログの圧縮アルゴリズム（{{< ui >}}gzip{{< /ui >}}または{{< ui >}}zstd{{< /ui >}}）を選択します。各 gzip または zstd ファイルは 1 つのオブジェクトとして保存されます。
    - **注**: 圧縮アルゴリズムが指定されていない場合は、圧縮レベル `6` の gzip が使用されます。
1. {{< ui >}}Compression - Level {{< /ui >}}フィールドには、圧縮レベルを入力する必要があります。Datadog は、gzip には `6`、zstd には `3` を推奨します。

#### サーバー側暗号化{#server-side-encryption}

{{< ui >}}Server-Side Encryption{{< /ui >}}ドロップダウンメニューで、S3バケットの暗号化タイプ（{{< ui >}}AWS KMS{{< /ui >}}または{{< ui >}}AES256{{< /ui >}}）を選択します。{{< ui >}}AWS KMS{{< /ui >}} を選択した場合は、AWS KMS キー ID を入力します。

#### AWS認証{#aws-authentication}

AWS認証オプションを選択します。認証に [以前に作成したユーザーまたはロール](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket)のみを使用する場合は、{{< ui >}}Assume role{{< /ui >}} を選択しません。以前に作成したユーザーまたはロールが AWS リソースにアクセスするために別のロールを引き受ける必要がある場合にのみ、{{< ui >}}Assume role{{< /ui >}} を選択します。引き受けたロールの権限は明示的に定義されている必要があります。<br>{{< ui >}}Assume role{{< /ui >}} を選択した場合: 
1. 引き受ける IAM ロールの ARN を入力します。
    - **注:** Worker が AWS で認証できるように、[以前に作成したユーザーまたはロール](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket)には、このロールを引き受ける権限が必要です。
1. (オプション) 引き受けたロールのセッション名と外部 ID を入力します。

#### バッファリング {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

{{< ui >}}Enable for Archive Search{{< /ui >}} をオンにして、[Archive Search][16] で保存されたログを検索し、Datadog が[バケットを読み取る][19]ために使用する AWS アカウントを選択します。Datadog は、Observability Pipelines UI からパイプラインをデプロイする際にログアーカイブを作成します。

**注**: [テンプレートプレフィックス](#using-template-syntax-for-dynamic-partitioning)には、トップレベルのログフィールドを使用する必要があります。

### 宛先とログアーカイブ設定の例 {#example-destination-and-log-archive-setup}

Datadog Archives - Amazon S3 宛先に以下の値を入力する場合: 
- S3 バケット名: `test-op-bucket`
- すべてのオブジェクトキーに適用するプレフィックス: `op-logs`
- 作成されたオブジェクトのストレージクラス: `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_destination.png" alt="例の値を使用した Datadog Archives - Amazon S3 宛先の設定" style="width:40%;" >}}

ログアーカイブ用に S3 バケットを設定する際に入力する値は以下のとおりです: 

- S3 バケット: `test-op-bucket`
- パス: `op-logs`
- ストレージクラス: `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_archive.png" alt="例の値を使用したログアーカイブ設定" style="width:70%;" >}}

## 動的パーティショニングでのテンプレート構文の使用 {#using-template-syntax-for-dynamic-partitioning}

Datadog Archives 宛先 (Amazon S3) を設定する際は、{{< ui >}}Prefix{{< /ui >}} フィールドで[テンプレート構文][8]を使用できます。これにより、ログ属性に基づいてログが特定のパーティションにルーティングされます。例えば、ログに `team` 属性と `service` 属性が含まれている場合があります。`logs/{{team}}/{{service}}/` in the {{< ui >}}Prefix{{< /ui >}} フィールドに入力して、属性値に基づいて各ログをルーティングします。`team:payments` and `service:checkout` is written to `logs/payments/checkout/` というログ。

{{< img src="observability_pipelines/destinations/datadog_archives_dynamic_prefix.png" alt="[Prefix](プレフィックス) フィールドを logs/{{team}}/{{service}}/ に設定した Datadog Archives 宛先。" style="width:60%;" >}}

テンプレートプレフィックスを使用した Archive Search はプレビュー版です。これを使用するには、{{< ui >}}Enable for Archive Search{{< /ui >}} をオンにして、UI からパイプラインをデプロイします。[動的パスでアーカイブを検索][21]を参照してください。

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

設定するシークレット識別子はありません。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% /tab %}}
{{< /tabs >}}

## Datadog Archives - Amazon S3 宛先を使用した Snowflake へのログのルーティング {#route-logs-to-snowflake-using-the-datadog-archives-destination}

Snowflake で Snowpipe を設定してログを自動的に取り込むことで、Datadog Archives - Amazon S3 宛先を使用して Observability Pipelines から Snowflake にログをルーティングできます。Snowpipe は S3 バケット内の新しいファイルを継続的に監視し、それらを Snowflake テーブルに自動的に取り込みます。これにより、分析や追加の処理にほぼリアルタイムでデータを利用できます。ログが Observability Pipelines によって収集されると、S3 バケットに書き込まれます。設定手順：
1. [ログアーカイブ](#configure-log-archives)を設定します。
1. [パイプラインを設定][5]して、Datadog Archives - Amazon S3 をログの送信先として使用します。[パイプラインの送信先を設定する](#set-up-the-destination-for-your-pipeline)で詳述されている設定を使用します。
1. Snowflake で Snowpipe を設定します。手順については、[Amazon S3向けSnowpipeの自動化][6]を参照してください。

## 送信先の仕組み {#how-the-destination-works}

### AWS 認証 {#aws-authentication-1}

{{% observability_pipelines/aws_authentication/instructions %}}

#### 権限 {#permissions}

Observability Pipelines Worker がログを Amazon S3 に送信するには、以下のポリシー権限が必要です。

- `s3:ListBucket`
- `s3:PutObject`
- `s3:GetObject`

### イベントのバッチ処理 {#event-batching}

これらのパラメータのいずれかが満たされると、イベントのバッチがフラッシュされます。詳細については、[送信先のイベントのバッチ処理][7]を参照してください。

| 最大イベント数 | 最大サイズ (MB) | タイムアウト (秒)   |
|----------------|-------------------|---------------------|
| なし           | 100               | 900                 |

[1]: /ja/logs/log_configuration/archives/
[2]: /ja/logs/log_configuration/rehydrating/
[3]: /ja/integrations/amazon_web_services/#setup
[4]: /ja/observability_pipelines/configuration/explore_templates/?tab=logs#archive-logs
[5]: /ja/observability_pipelines/configuration/set_up_pipelines/
[6]: https://docs.snowflake.com/en/user-guide/data-load-snowpipe-auto-s3
[7]: /ja/observability_pipelines/destinations/#event-batching
[8]: /ja/observability_pipelines/destinations/#template-syntax
[9]: /ja/logs/log_configuration/archives/?tab=awss3#storage-class
[10]: https://aws.amazon.com/s3/storage-classes/intelligent-tiering/
[11]: https://console.aws.amazon.com/iam/
[12]: /ja/observability_pipelines/destinations/amazon_s3/
[13]: https://app.datadoghq.com/observability-pipelines
[14]: /ja/api/latest/observability-pipelines/
[15]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[16]: /ja/logs/explorer/archive_search/
[17]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[18]: /ja/logs/log_configuration/archives/?tab=awss3#advanced-settings
[19]: /ja/logs/explorer/archive_search/?tab=amazons3#cloud-specific-permissions
[21]: /ja/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths