---
further_reading:
- link: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
  tag: ブログ
  text: Dataflow を使用した Google Cloud ログの Datadog へのストリーミング
- link: https://learn.datadoghq.com/courses/getting-started-gcp
  tag: ラーニングセンター
  text: Datadog を使用した Google Cloud のオブザーバビリティの開始
title: Google Cloud ログ転送のセットアップ
---
## 概要 {#overview}

Google Cloud 環境からログを転送することで、組織やフォルダ内のリソースとそこで行われるアクティビティをほぼリアルタイムで監視できます。[ログモニター][5] を設定して問題の通知を受け取ったり、[Cloud SIEM][6] を使用して脅威を検出したり、[Watchdog][7] を活用して未知の問題や異常な動作を特定したりできます。

ログは、[Datadog Dataflow テンプレート][3] を使用して [Google Cloud Dataflow][4] によって転送されます。このアプローチでは、ログイベントを Datadog に転送する前にバッチ処理と圧縮を行うため、最もネットワーク効率の高い方法でログを転送できます。包含フィルターと除外フィルターを使用して、転送するログを指定できます。

## セットアップ {#setup}

{{% collapse-content title="クイックスタート (推奨)" level="h3" id="quick-start-log-setup" %}}
#### 次の場合はクイックスタートのセットアップ方法を選択… {#choose-the-quick-start-setup-method-if}

- Google Cloud からのログ転送を初めて設定する場合。
- UI ベースのワークフローを好み、必要なリソースの作成と構成にかかる時間を最小限に抑えたい場合。
- スクリプトや CI/CD パイプラインでセットアップ手順を自動化したい場合。

##### 必要な権限 {#prerequisite-permissions}

{{% google-cloud-logging-setup-permissions %}}

##### 手順 {#instructions}

1. [Google Cloud インテグレーションタイル][100] で、[{{< ui >}}Configure Log Collection{{< /ui >}}] ボタンをクリックします。
1. [{{< ui >}}Quick Start{{< /ui >}}] を選択します。Datadog の認証情報とサイトで構成されたセットアップスクリプトが自動的に生成されます。
1. セットアップスクリプトをコピーします。スクリプトはローカルまたは Google Cloud Shell で実行できます:
   - ローカル: より高速な場合がありますが、Google Cloud の認証情報と、マシンにインストールされた [gcloud CLI][101] が必要です。
   - [Google Cloud Shell][102]: [{{< ui >}}Open Google Cloud Shell{{< /ui >}}] をクリックしてスクリプトを実行します。
1. スクリプトを実行した後、Google Cloud インテグレーションタイルに戻ります。
1. [{{< ui >}}Select Projects{{< /ui >}}] セクションで、ログの転送元となるフォルダとプロジェクトを選択します。フォルダを選択すると、そのすべての子プロジェクトからログが転送されます。<br>
   **注**: 必要なアクセス権と権限を持つフォルダとプロジェクトのみが、このセクションに表示されます。同様に、表示名のないフォルダやプロジェクトも表示されません。
1. [{{< ui >}}Dataflow Job Configuration{{< /ui >}}] セクションで、Dataflow ジョブの設定オプションを指定します:
   - デプロイ設定 (作成されるリソースをホストする Google Cloud リージョンとプロジェクト---Pub/Sub トピックとサブスクリプション、ログルーティングシンク、Secret Manager エントリ、サービスアカウント、Cloud Storage バケット、および Dataflow ジョブ) を選択します。
   - スケーリング設定 (ワーカー数と最大ワーカー数) を選択します。
   - パフォーマンス設定 (最大並列リクエスト数とバッチサイズ) を選択します。
   - 実行オプションを選択します。
1. [{{< ui >}}Advanced Configuration{{< /ui >}}] セクションで、必要に応じて Dataflow ワーカー VM のマシンタイプを指定します。マシンタイプが選択されていない場合、Dataflow はジョブの要件に基づいて適切なマシンタイプを自動的に選択します。
1. 必要に応じて、Google Cloud の [ロギングクエリ言語][105] を使用して包含フィルターと除外フィルターを指定できます。
1. [{{< ui >}}Complete Setup{{< /ui >}}] セクションで、実行される手順を確認します。すべて問題なければ、[{{< ui >}}Complete Setup{{< /ui >}}] をクリックします。


[100]: https://app.datadoghq.com/integrations/gcp
[101]: https://docs.cloud.google.com/sdk/docs/install
[102]: https://docs.cloud.google.com/shell/docs
[104]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[105]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /collapse-content %}}

{{% collapse-content title="Terraform" level="h3" id="terraform-log-setup" %}}
#### 次の場合は Terraform セットアップ方法を選択… {#choose-the-terraform-setup-method-if}

- インフラストラクチャをコードとして管理しており、Datadog Google Cloud インテグレーションをバージョン管理下に置きたい場合。
- 再利用可能なプロバイダーブロックを使用して、複数のフォルダやプロジェクトを一貫して構成する必要がある場合。
- Terraform で管理された環境に適合する、再現可能で監査可能なデプロイプロセスが必要な場合。

##### 必要な権限 {#prerequisite-permissions-1}

{{% google-cloud-logging-setup-permissions %}}

##### 手順 {#instructions-1}

{{< tabs >}}
{{% tab "Datadog UI ベースのセットアップ" %}}

1. [Google Cloud インテグレーションタイル][200] で、[{{< ui >}}Configure Log Collection{{< /ui >}}] ボタンをクリックします。
1. [{{< ui >}}Terraform{{< /ui >}}] を選択します。
1. [{{< ui >}}Select Projects{{< /ui >}}] セクションで、ログの転送元となるフォルダとプロジェクトを選択します。フォルダを選択すると、そのすべての子プロジェクトからログが転送されます。<br>
   **注**: 必要なアクセス権と権限を持つフォルダおよびプロジェクトのみがこのセクションに表示されます。同様に、表示名のないフォルダやプロジェクトも表示されません。
1. [{{< ui >}}Dataflow Job Configuration{{< /ui >}}] セクションで、Dataflow ジョブの設定オプションを指定します:
   - デプロイ設定 (作成されるリソースをホストする Google Cloud リージョンとプロジェクト---Pub/Sub トピックとサブスクリプション、ログルーティングシンク、Secret Manager エントリ、サービスアカウント、Cloud Storage バケット、および Dataflow ジョブ) を選択します。
   - スケーリング設定 (最大ワーカー数) を選択します。
   - パフォーマンス設定 (最大並列リクエスト数とバッチサイズ) を選択します。
   - 実行オプション (Streaming Engine はデフォルトで有効です。その[利点][201]について詳しくはリンク先をご覧ください) を選択します。
1. [{{< ui >}}Advanced Configuration{{< /ui >}}] セクションで、必要に応じて Dataflow ワーカー VM のマシンタイプを指定します。マシンタイプが選択されていない場合、Dataflow はジョブの要件に基づいて適切なマシンタイプを自動的に選択します。
1. 必要に応じて、Google Cloud の [ロギングクエリ言語][203] を使用して包含フィルターと除外フィルターを指定できます。


[200]: https://app.datadoghq.com/integrations/gcp
[201]: https://docs.cloud.google.com/dataflow/docs/streaming-engine#benefits
[202]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[203]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /tab %}}

{{% tab "Terraform モジュールを使用した手動セットアップ" %}}
Terraform を使用して必要なインフラストラクチャをセットアップおよび管理する方法については、[`terraform-gcp-datadog-integration`][300] リポジトリの手順を参照してください。

[300]: https://github.com/GoogleCloudPlatform/terraform-gcp-datadog-integration?tab=readme-ov-file#log-collection-integration---google-cloud-platform-to-datadog
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="手動" level="h3" id="manual-logging-setup" %}}
このセクションの手順では、以下のプロセスについて説明します。

1. 構成されたログシンクからログを受信するための Pub/Sub [トピック][401] および [プルサブスクリプション][402] の作成
2. Dataflow パイプラインワーカーに [最小権限][403] を付与するためのカスタム Dataflow ワーカーサービスアカウントの作成
3. ログを Pub/Sub トピックに公開するための [ログシンク][404] の作成
4. Pub/Sub サブスクリプションから Datadog にログをストリーミングするための [Datadog テンプレート][400] を使用した Dataflow ジョブの作成

GCE ログや GKE ログを含め、ログシンクで作成するログフィルターを通じて、Datadog に送信するログを完全に制御できます。フィルターの記述方法については、Google の [ロギングクエリ言語のページ][405] を参照してください。作成されるアーキテクチャの詳細については、Cloud Architecture Center の [Google Cloud から Datadog へのログのストリーミング][406] を参照してください。

**注**: Google Cloud Dataflow を使用するには、**Dataflow API** を有効にする必要があります。詳細については、Google Cloud ドキュメントの [API の有効化][407] を参照してください。

GCE または GKE で実行されているアプリケーションからログを収集するには、[Datadog Agent][408] を使用することもできます。

#### 1. Cloud Pub/Sub トピックとサブスクリプションの作成 {#1-create-a-cloud-pubsub-topic-and-subscription}

1. [Cloud Pub/Sub コンソール][409] に移動し、新しいトピックを作成します。セットアップを簡素化するには、[**Add a default subscription**](デフォルトのサブスクリプションを追加) オプションを選択します。

   **注**: [Cloud Pub/Sub サブスクリプション][410]を、**Pull** 配信タイプで手動構成することもできます。Pub/Sub サブスクリプションを手動で作成する場合は、`Enable dead lettering`ボックスを**オフ**のままにします。詳細については、[Unsupported Pub/Sub features][411]を参照してください。

{{< img src="integrations/google_cloud_platform/create_a_topic.png" alt="[Add a default subscription](デフォルトのサブスクリプションを追加)チェックボックスがオンになっている Google Cloud Console の [Create a topic](トピックを作成)ページ" style="width:80%;">}}

2. そのトピックに `export-logs-to-datadog` のような明示的な名前を付け、[**Create**](作成)をクリックします。

3. 追加のトピックとデフォルトのサブスクリプションを作成し、Datadog API によって拒否されたログメッセージを処理します。このトピック名は、`outputDeadletterTopic` [template parameter][412] のパス設定の一部として、Datadog Dataflow テンプレート内で使用されます。失敗したメッセージを調査して問題を修正したら、[Pub/Sub to Pub/Sub template][413] ジョブを実行して、元の `export-logs-to-datadog` トピックに送り返します。

4. Datadog では、Datadog Dataflow テンプレートで後で使用するために、有効な Datadog API キーの値を [Secret Manager][414] にシークレットとして作成することを推奨しています。

<div class="alert alert-danger">
Cloud Pub/Sub には、<a href="https://cloud.google.com/pubsub/quotas#quotas">Google Cloud の割り当てと制限</a>が適用されます。ログの数がこれらの制限を超える場合、Datadog ではログを複数のトピックに分割することを推奨しています。制限に近づいた場合のモニター通知の設定方法については、<a href="#monitor-the-cloud-pubsub-log-forwarding">Monitor the Pub/Sub Log Forwarding</a> セクションを参照してください。
</div>

#### 2. カスタム Dataflow ワーカーサービスアカウントの作成 {#2-create-a-custom-dataflow-worker-service-account}

Dataflow パイプラインワーカーは、デフォルトでプロジェクトの [Compute Engine デフォルトサービスアカウント][416] を使用します。このアカウントには、プロジェクト内のすべてのリソースに対する権限が付与されています。**Production** 環境からログを転送する場合は、代わりに必要なロールと権限のみを持つカスタムワーカーサービスアカウントを作成し、Dataflow パイプラインワーカーに割り当てます。

1. Google Cloud コンソールの [Service Accounts][417] ページに移動し、プロジェクトを選択します。
2. {{< ui >}}CREATE SERVICE ACCOUNT{{< /ui >}}をクリックし、サービスアカウントにわかりやすい名前を付けます。{{< ui >}}CREATE AND CONTINUE{{< /ui >}}をクリックします。
3. 必要な権限テーブルのプロジェクトロールを追加し、{{< ui >}}DONE{{< /ui >}}をクリックします。
4. Dataflow一時ファイルに使用するCloud Storageバケットに移動し、そのバケットに対して`roles/storage.objectAdmin`ロールを[サービスアカウントに付与][431]します。

##### 必要な権限{#required-permissions}

プロジェクトロール：

[Dataflowワーカー][419]
: `roles/dataflow.worker` <br> このサービスアカウントによる Dataflow ジョブ操作の実行を許可します。

[Pub/Sub Viewer][420]
: `roles/pubsub.viewer` <br> このサービスアカウントに、Google Cloud ログを含む Pub/Sub サブスクリプションからのメッセージの表示を許可します。

[Pub/Sub Subscriber][421]
: `roles/pubsub.subscriber` <br> このサービスアカウントに、Google Cloud ログを含む Pub/Sub サブスクリプションからのメッセージの受信を許可します。

[Pub/Sub パブリッシャー][422]
: `roles/pubsub.publisher`<br> このサービスアカウントに、失敗したメッセージを別のサブスクリプションにパブリッシュすることを許可し、ログの分析や再送信を可能にします。

[Secret Manager のシークレット アクセサー][423]
: `roles/secretmanager.secretAccessor` <br> このサービスアカウントに、Secret Manager 内の Datadog API キーへのアクセスを許可します。

バケットのロール（一時ファイルバケットのみに付与）：

[ストレージ オブジェクト管理者][424]
: `roles/storage.objectAdmin`<br> このサービスアカウントに Dataflow 一時ファイルの読み取りと書き込みを許可します。このロールをプロジェクトに対して付与すると、サービスアカウントはプロジェクト内のすべてのバケットにアクセスできるようになります。

**注**: サービスアカウントに `roles/dataflow.admin` は必要ありません。Dataflow ジョブを作成するユーザーには、ワーカー サービス アカウントに対する`roles/iam.serviceAccountUser`を含め、[ジョブを起動するための権限][432]が必要です。

**注**: Dataflow パイプラインワーカー用にカスタムサービスアカウントを作成しない場合は、デフォルトの Compute Engine サービスアカウントに上記の必要な権限があることを確認してください。

#### 3. Google Cloud Pub/Sub トピックからのログのエクスポート {#3-export-logs-from-google-cloud-pubsub-topic}

1. Google Cloud コンソールの[ログ エクスプローラ ページ][425]に移動します。
2. {{< ui >}}Log Router{{< /ui >}}タブから{{< ui >}}Create Sink{{< /ui >}}を選択します。
3. シンクの名前を指定します。
4. 宛先として_Cloud Pub/Sub_を選択し、その目的で作成された Cloud Pub/Sub トピックを選択します。**注**: Cloud Pub/Sub トピックは、別のプロジェクトに配置できます。
   {{< img src="integrations/google_cloud_pubsub/creating_sink2.png" alt="Google Cloud Pub/Sub ログの Pub Sub へのエクスポート" >}}
5. 必要に応じて包含フィルタまたは除外フィルタを使用し、シンクに含めるログを選択します。検索クエリを使用してログをフィルタリングするか、[サンプル関数][426]を使用できます。たとえば、`severity`レベルが`ERROR`のログのうち10%だけを含めるには、`severity="ERROR" AND sample(insertId, 0.1)`を指定して包含フィルタを作成します。
   {{< img src="integrations/google_cloud_platform/sink_inclusion_filter_2.png" alt="`severity=ERROR` および `sample(insertId, 0.1)` というクエリを使用する Google Cloud Logging シンクの包含フィルタ" >}}
6. {{< ui >}}Create Sink{{< /ui >}}をクリックします。

**注**: 異なるシンクを使用して、Google Cloud Logging から同じ Cloud Pub/Sub トピックへのエクスポートを複数作成できます。

#### 4. Dataflow ジョブの作成と実行 {#4-create-and-run-the-dataflow-job}

1. Google Cloud コンソールの [Create job from template][427] ページに移動します。
2. ジョブに名前を付け、Dataflow リージョナル エンドポイントを選択します。
3. {{< ui >}}Dataflow template{{< /ui >}}プルダウン メニューで`Pub/Sub to Datadog`を選択すると、{{< ui >}}Required parameters{{< /ui >}}セクションが表示されます。
   1. {{< ui >}}Pub/Sub input subscription{{< /ui >}}プルダウン メニューで入力サブスクリプションを選択します。
   1. {{< ui >}}Datadog Logs API URL{{< /ui >}}フィールドに以下を入力します。
      <pre>https://{{< region-param key="http_endpoint" code="true" >}}</pre>

      **Note**: Ensure that the Datadog site selector on the right of the page is set to your [Datadog site][428] before copying the URL above.

   1. {{< ui >}}Output deadletter Pub/Sub topic{{< /ui >}}ドロップダウンで、失敗したメッセージを受信するために作成したトピックを選択します。
   1. {{< ui >}}Temporary location{{< /ui >}}フィールドに、ストレージバケット内の一時ファイルへのパスを指定します。

      {{< img src="integrations/google_cloud_platform/dataflow_parameters.png" alt="Datadog Dataflow テンプレートの必須パラメータ" style="width:80%;">}}

4. {{< ui >}}Optional Parameters{{< /ui >}}の下で、{{< ui >}}Include full Pub/Sub message in the payload{{< /ui >}}をオンにします。

5. [ステップ 1](#1-create-a-cloud-pubsub-topic-and-subscription) で説明したように、Datadog API キーの値を Secret Manager でシークレットとして作成した場合は、{{< ui >}}Google Cloud Secret Manager ID{{< /ui >}}フィールドにシークレットの **リソース名**を入力します。

   {{< img src="integrations/google_cloud_platform/dataflow_template_optional_parameters.png" alt="[Google Cloud Secret Manager ID](Google Cloud Secret Manager ID) と [Source of the API key passed](渡された API キーのソース)のフィールドが強調表示された Datadog Dataflow テンプレートのオプションパラメータ" style="width:80%;">}}

   その他の利用可能なオプションの使用方法の詳細については、Dataflow テンプレートの [Template parameters][412] を参照してください。

      - `apiKeySource=KMS` with `apiKeyKMSEncryptionKey` set to your [Cloud KMS][429] key ID and `apiKey` set to the encrypted API key
      - **Not recommended**: `apiKeySource=PLAINTEXT` with `apiKey` set to the plaintext API key

6. カスタムワーカーサービスアカウントを作成した場合は、{{< ui >}}Service account email{{< /ui >}}ドロップダウンでそれを選択します。

   {{< img src="integrations/google_cloud_platform/dataflow_template_service_account.png" alt="サービスアカウントのメールアドレスのドロップダウンが強調表示された Datadog Dataflow テンプレートのオプションパラメータ" style="width:80%;">}}

7. をクリックします{{< ui >}}RUN JOB{{< /ui >}}。

**注**: 共有 VPC を使用している場合は、Dataflow ドキュメントの [Specify a network and subnetwork][430] ページを参照し、`Network` および `Subnetwork` パラメータを指定するためのガイドラインを確認してください。

[400]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[401]: https://cloud.google.com/pubsub/docs/create-topic
[402]: https://cloud.google.com/pubsub/docs/create-subscription
[403]: https://cloud.google.com/iam/docs/using-iam-securely#least_privilege
[404]: https://cloud.google.com/logging/docs/export/configure_export_v2#creating_sink
[405]: https://cloud.google.com/logging/docs/view/logging-query-language
[406]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[407]: https://cloud.google.com/apis/docs/getting-started#enabling_apis
[408]: https://docs.datadoghq.com/ja/agent/
[409]: https://console.cloud.google.com/cloudpubsub/topicList
[410]: https://console.cloud.google.com/cloudpubsub/subscription/
[411]: https://cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub#unsupported-features
[412]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog#template-parameters
[413]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-pubsub
[414]: https://console.cloud.google.com/security/secret-manager
[415]: https://cloud.google.com/pubsub/quotas#quotas
[416]: https://cloud.google.com/compute/docs/access/service-accounts#default_service_account
[417]: https://console.cloud.google.com/iam-admin/serviceaccounts
[419]: https://cloud.google.com/dataflow/docs/concepts/access-control#dataflow.worker
[420]: https://cloud.google.com/pubsub/docs/access-control#pubsub.viewer
[421]: https://cloud.google.com/pubsub/docs/access-control#pubsub.subscriber
[422]: https://cloud.google.com/pubsub/docs/access-control#pubsub.publisher
[423]: https://cloud.google.com/secret-manager/docs/access-control#secretmanager.secretAccessor
[424]: https://cloud.google.com/storage/docs/access-control/iam-roles/
[425]: https://console.cloud.google.com/logs/viewer
[426]: https://cloud.google.com/logging/docs/view/logging-query-language#sample
[427]: https://console.cloud.google.com/dataflow/createjob
[428]: https://docs.datadoghq.com/ja/getting_started/site/
[429]: https://cloud.google.com/kms/docs
[430]: https://cloud.google.com/dataflow/docs/guides/specifying-networks#shared
[431]: https://cloud.google.com/storage/docs/access-control/using-iam-permissions
[432]: https://cloud.google.com/dataflow/docs/concepts/security-and-permissions#user-managed
{{% /collapse-content %}}

{{% collapse-content title="Pub/Sub プッシュサブスクリプション (レガシー)" level="h3" id="pub-sub-push-logging-setup" %}}
<a href="https://docs.datadoghq.com/logs/guide/collect-google-cloud-logs-with-push/" target="_blank">Pub/Sub プッシュサブスクリプションを使用した Google Cloud ログの収集</a>は、現在**非推奨**にする手続きが進められています。

上記の **プッシュ**サブスクリプションに関するドキュメントは、レガシー設定のトラブルシューティングや変更のためにのみ維持されています。

Datadog では、[クイックスタート](#quick-start-log-setup)および [Terraform](#terraform-log-setup) のセットアップセクションで説明されているように、Datadog Dataflow テンプレートで **プル**サブスクリプションを使用することを推奨します。
{{% /collapse-content %}}

ログ転送に必要な手順とアーキテクチャの詳細については、Google Cloud アーキテクチャセンターの [Google Cloud から Datadog にログをストリーミングする][1] ガイドを参照します。Pub/Sub から Datadog へのテンプレートの利点について詳しくは、Datadog ブログの [Dataflow を使用して Google Cloud ログを Datadog にストリーミングする][2] を参照します。

## 検証{#validation}

Cloud Pub/Sub トピックに配信された新しいログイベントは、[Datadog Log Explorer][8] に表示されます。

**注**: [Google Cloud 料金計算ツール][9]を使用して、想定される費用を計算できます。

## Cloud Pub/Sub ログ転送の監視{#monitor-the-cloud-pubsub-log-forwarding}

[Google Cloud Pub/Sub インテグレーション][10]は、ログ転送の状態を監視するために役立つメトリクスを提供します: 

   - `gcp.pubsub.subscription.num_undelivered_messages` 配信待ちのメッセージ数
   - `gcp.pubsub.subscription.oldest_unacked_message_age` サブスクリプション内で確認応答されていない最も古いメッセージの経過時間

上記のメトリクスと [メトリクスモニター][11] を使用して、入力サブスクリプションとデッドレターサブスクリプションのメッセージに関するアラートを受信します。

## Dataflow パイプラインの監視{#monitor-the-dataflow-pipeline}

Datadog の [Google Cloud Dataflow インテグレーション][12] を使用して、Dataflow パイプラインのあらゆる側面を監視します。Dataflow の主要なメトリクスはすべて、Dataflow ワークロードを実行している GCE (Google Compute Engine) インスタンスに関する情報や Pub/Sub のスループットなどのコンテキストデータが追加された、標準搭載のダッシュボードで確認できます。

また、事前設定済みの [推奨モニター][13] を使用して、パイプラインのバックログ時間の増加に対する通知を設定できます。詳細については、Datadog ブログの [Datadog で Dataflow パイプラインを監視する][14] を参照します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[2]: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
[3]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[4]: https://cloud.google.com/dataflow
[5]: /ja/monitors/types/log/
[6]: /ja/security/cloud_siem/
[7]: /ja/watchdog/
[8]: https://app.datadoghq.com/logs
[9]: https://cloud.google.com/products/calculator
[10]: /ja/integrations/google-cloud-pubsub/
[11]: /ja/monitors/types/metric/
[12]: /ja/integrations/google-cloud-dataflow/
[13]: https://www.datadoghq.com/blog/datadog-recommended-monitors/
[14]: https://www.datadoghq.com/blog/monitor-dataflow-pipelines-with-datadog/