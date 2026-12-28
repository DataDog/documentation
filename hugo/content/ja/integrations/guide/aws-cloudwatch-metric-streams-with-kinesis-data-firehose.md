---
description: Amazon Data Firehose を経由して CloudWatch メトリクスを Datadog にストリーミングし、低レイテンシーで取り込みます。
further_reading:
- link: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Metric-Streams.html
  tag: ドキュメント
  text: Metric Streams - Amazon CloudWatch
- link: https://www.datadoghq.com/blog/amazon-cloudwatch-metric-streams-datadog/
  tag: ブログ
  text: Metric Streams を使用して Amazon CloudWatch メトリクスを収集する
title: Amazon Data Firehose を使用した AWS CloudWatch Metric Streams
---
Amazon CloudWatch Metric Streams と Amazon Data Firehose を使用すると、わずか 2〜3 分のレイテンシーで CloudWatch メトリクスを Datadog に取り込むことができます。これは、10 分ごとにメトリクスを更新する Datadog のデフォルトの API ポーリング方式よりも大幅に速い方法です。API ポーリング方式の詳細については、[Cloud Metric Delay に関するドキュメント][1]を参照してください。

## 概要 {#overview}

{{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/metric_streaming_diagram.png" alt="メトリクスフローの図" responsive="true">}}

1. メトリクスをストリーミングする各 AWS アカウントおよびリージョンで、CloudWatch Metric Stream を作成します。
   - 必要に応じて、ストリーミングするネームスペースまたはメトリクスのセットを制限して指定します。
2. Metric Stream を作成すると、Datadog は直ちにストリーミングされたメトリクスの受信を開始し、Datadog サイトに表示します。

<div class="alert alert-warning">AWS インテグレーションタイルの設定は、CloudWatch Metric Streams に影響します。
<ul>
<li><b>メトリクス収集</b>は、AWS アカウントに対して有効にする必要があります。メトリクス収集が無効になっている場合、Datadog はストリーミングされたメトリクスを正しく処理できないか、そのアカウントのアクティブな Metric Streams を検出できない可能性があります。</li>
<li>タイルで設定されたタグフィルタリングは、ストリーミングされたメトリクスにも適用されます。</li>
</ul>
</div>

### メトリクスストリーミングと API ポーリングの比較 {#streaming-vs-polling}

CloudWatch Metric Streams と API ポーリングの主な違いは以下のとおりです。

- **2 時間以上遅延して報告されるメトリクス**: `aws.s3.bucket_size_bytes` や `aws.billing.estimated_charges` のようなメトリクスは CloudWatch Metric Stream を通じて送信できないため、メトリクスストリーミングを有効にした後も API ポーリングによる収集が継続されます。

- **メトリクスメタデータ**: Datadog は引き続き API ポーリングを使用して、ストリーミングされたメトリクスのカスタムタグやその他のメタデータを収集します。これらのメトリクスを継続して受信できるように、AWS インテグレーションの設定は変更しないでください。

#### API ポーリングからメトリクスストリームへの切り替え {#switching-from-api-polling-to-metric-streams}
特定の CloudWatch ネームスペースのメトリクスを API ポーリング方式ですでに受信している場合、Datadog はこれを自動的に検出し、ストリーミングを開始するとそのネームスペースのメトリクスのポーリングを停止します。Datadog はストリーミングされたメトリクスのカスタムタグやその他のメタデータを収集するために引き続き API ポーリングを使用するため、AWS インテグレーションページの構成設定は変更しないでください。

#### メトリクスストリームから API ポーリングへの切り替え {#switching-back-from-metric-streams-to-api-polling}

特定の AWS アカウントおよびリージョン、あるいは特定のネームスペースのメトリクスのストリーミングを後で停止する場合、Datadog は AWS インテグレーションページの設定に基づき、API ポーリングを使用したそれらのメトリクスの収集を自動的に再開します。AWS アカウントおよびリージョンのすべてのメトリクスのストリーミングを停止する場合は、このドキュメントの[メトリクスストリーミングの無効化セクション](#disable-metric-streaming)の手順に従ってください。

#### 移行中のメトリクスの重複の回避 {#avoiding-duplicate-metrics-during-migration}

API ポーリングから Metric Streams に移行する際、両方の収集方法が同じメトリクスのデータを送信する重複期間が生じる場合があります。これにより、Datadog 上でメトリクス値が 2 倍に表示される可能性があります。

重複を最小限に抑えるには、以下の手順に従います。
1. 目的のネームスペースとリージョンに対して Metric Streams を有効にします。
2. Datadog がストリームを検出し、それらのネームスペースのポーリングを停止するまで待ちます。この検出には最大 5 分かかる場合がありますが、実際には、アクティブなポーリングクローラーのタイミングによっては重複期間が長くなる可能性があります。
3. 有効化されたストリームリージョンについて、[AWS インテグレーションページ][5]の **Metric Collection** タブを確認し、移行が完了したことを確認します。
4. 移行中は既存の AWS インテグレーション設定を変更しないでください。Datadog は引き続き API ポーリングを使用して、ストリーミングされたメトリクスのカスタムタグやメタデータを収集します。

<div class="alert alert-info">
以下を含む一部のメトリクスは、CloudWatch Metric Streams を通じて送信できません。 <code>aws.s3.bucket_size_bytes</code> および <code>aws.billing.estimated_charges</code>。Datadog は、Metric Streams の設定に関係なく、これらを API ポーリングによって引き続き収集します。
</div>

### 請求 {#billing}

メトリクスのストリーミングに対して Datadog から追加請求が行われることはありません。

AWS は、CloudWatch Metric Stream でのメトリクス更新数と、Amazon Data Firehose に送信されるデータ量に基づいて請求します。そのため、ストリーミングしているメトリクスのサブセットについて CloudWatch のコストが増加する可能性があります。このため、Datadog では、低レイテンシーが最も必要な AWS メトリクス、サービス、リージョン、およびアカウントにメトリクスストリームを使用し、それ以外にはポーリングを使用することを推奨しています。詳細については、[Amazon CloudWatch の料金][2]を参照してください。

ストリーム内の EC2 または Lambda メトリクスにより、請求対象のホスト数や Lambda の呼び出し数が増加する可能性があります (それらのホストや関数が AWS インテグレーションで、または EC2 の場合は Datadog Agent ですでに監視されていない場合)。

**注**: CloudWatch でフィルターを作成して、指定したメトリクスのみをストリーミングすることができます。詳細については、[Amazon CloudWatch ユーザーガイド][7]を参照してください。

## セットアップ {#setup}

### 開始する前に {#before-you-begin}

1. メトリクスストリーミングを有効にする前に、[メトリクスストリーミングと API ポーリングの比較](#streaming-vs-polling)セクションをよく読み、違いを理解します。

2. まだ接続していない場合は、AWS アカウントを Datadog に接続します。詳細については、[CloudFormation セットアップ手順][3]を参照してください。

### インストール {#installation}

{{< tabs >}}
{{% tab "CloudFormation" %}}

Datadog は、自動で設定できて複数の AWS リージョンを使用する場合にも簡単な CloudFormation の使用を推奨しています。

**注**: メトリクスストリーミングは、OpenTelemetry 出力形式のみをサポートしています。最新バージョンは v1.0 です。v0.7 もサポートされていますが、メトリクスが欠落する可能性があります。

1. Datadog サイトで、[AWS インテグレーションページ][1]の**構成**タブに移動します。
2. メトリクスストリーミングを設定する AWS アカウントをクリックします。
3. **Metric Collection** で、**CloudWatch Metric Streams** の下にある **Automatically Using CloudFormation** をクリックし、AWS コンソールでスタックを起動します。
 {{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/metric-stream-setup.png" alt="Automatically Using CloudFormation ボタンが強調表示された、AWS インテグレーションページの Metric Collection タブにある CloudWatch Metric Streams セクション" responsive="true" style="width:60%;" >}}
4. 必要なパラメーターを入力します。
   - **ApiKey**: [Datadog API キー][2]を追加します。
   - **DdSite**: [Datadog サイト][3]を選択します。サイトは以下のとおりです。{{< region-param key="dd_site" code="true" >}}
   - **Regions**: メトリクスストリーミングを設定するリージョンのカンマ区切りリスト。サポートされているリージョンの一覧については、[メトリクスストリームの使用][4]の AWS ドキュメントを参照してください。
5. オプションパラメーターを入力します。
   [- **FilterMethod**]: メトリクスストリーミングの対象とするネームスペースのリストを含めるか除外するかを指定します。
   [- **First/Second/Third Namespace**]: 含める、または除外するネームスペースを指定します。注: ネームスペースの値は、AWS のドキュメントのネームスペース列にある値と正確に一致する必要があります。例: AWS/EC2。
6. [AWS CloudFormation がカスタム名で IAM リソースを作成する可能性があることを認識しています]という確認チェックボックスをオンにします。
7. **スタックを作成する**をクリックします。

### 結果 {#results}

スタックが正常に作成されたら、Datadog が変更を認識するまで 5 分間待ちます。完了を確認するには、Datadog の [AWS インテグレーションページ][1]にある **Metric Collection** タブに移動し、選択されたアカウントの有効化されたリージョンが表示されていることを確認します。

{{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/active-region.png" alt="1 つのリージョンが有効化された、AWS インテグレーションページの Metric Collection タブにある CloudWatch Metric Streams セクション" responsive="true" style="width:60%;">}}

[1]: https://app.datadoghq.com/integrations/amazon-web-services
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /ja/getting_started/site/
[4]: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Metric-Streams.html
{{% /tab %}}
{{% tab "AWS コンソール" %}}

AWS コンソールを使用してメトリクスストリームをセットアップするには、各 AWS リージョンに対して [CloudWatch Metric Stream][1] を作成します。

**注**: メトリクスストリーミングは、OpenTelemetry 出力形式のみをサポートしています。最新バージョンは v1.0 です。v0.7 もサポートされていますが、メトリクスが欠落する可能性があります。

1. **Quick AWS Partner Setup** を選択し、ドロップダウンメニューから AWS パートナーの送信先として **Datadog** を選択します。
   {{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/metric-stream-partner-setup.png" alt="Cloudwatch メトリクスストリームのクイックパートナーセットアップ" responsive="true" style="width:60%;">}}
2. メトリクスのストリーミング先となる Datadog サイトを選択し、[Datadog API キー][2]を入力します。
3. すべての CloudWatch メトリクスをストリーミングするか、特定のネームスペースのみをストリーミングするかを選択します。特定のメトリクスを除外するオプションもあります。モニタリングアカウントを使用している場合は、[クロスアカウントストリーミング][3]を有効にすることもできます。
   {{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/metric-stream-namespace-filter.png" alt="CloudWatch メトリクスストリーム" responsive="true" style="width:60%;">}}
4. **統計を追加する** で、Datadog に送信する AWS パーセンタイルメトリクスを含めます。Datadog がポーリングを通じてサポートするパーセンタイルメトリクスのリストについては、[CloudFormation テンプレート][4]を参照してください。
   {{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/percentiles.png" alt="パーセンタイル" responsive="true" style="width:60%;">}}
5. メトリクスストリームに名前を割り当てます。
6. **メトリクスストリームを作成する**をクリックします。

### 結果 {#results-1}

Metric Stream リソースが正常に作成されたことを確認したら、Datadog が変更を認識するまで 5 分間待ちます。完了を確認するには、Datadog の [AWS インテグレーションページ][5]にある **Metric Collection** タブに移動し、有効化されたリージョンが **CloudWatch Metric Streams** で指定した AWS アカウントに対して有効になっていることを確認します。

{{< img src="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/active-region.png" alt="1 つのリージョンが有効化された、AWS インテグレーションページの Metric Collection タブにある CloudWatch Metric Streams セクション" responsive="true" style="width:60%;">}}

**注**: CloudWatch API のポーリングをすでに有効にしている場合、ストリーミングへの移行中にストリーミング対象のメトリクスが Datadog で一時的に (最大 5 分間) 二重にカウントされる可能性があります。これは、Datadog のクローラーが稼働して CloudWatch メトリクスを送信するタイミングと、Datadog がそのメトリクスのストリーミングの開始を認識してクローラーを停止するタイミングが異なるためです。

[1]: https://console.aws.amazon.com/cloudwatch/home?region=us-east-1#metric-streams:streams/create
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.datadoghq.com/ja/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/#cross-account-metric-streaming
[4]: https://github.com/DataDog/cloudformation-template/blob/master/aws_streams/streams_single_region.yaml#L168-L249
[5]: https://app.datadoghq.com/integrations/amazon-web-services
{{% /tab %}}
{{< /tabs >}}

### クロスアカウントメトリクスストリーミング {#cross-account-metric-streaming}
クロスアカウントメトリクスストリーミングを使用して、1 つの AWS リージョン内の複数の AWS アカウントにまたがるメトリクスを単一の Metric Stream に含めます。これにより、共通の送信先にメトリクスを収集するために必要なストリーム数を削減できます。これを行うには、モニタリングアカウントに[ソースアカウントを接続][4]し、AWS モニタリングアカウントで Datadog へのクロスアカウントストリーミングを有効にします。

この機能が正しく動作するためには、モニタリングアカウントに以下の権限が必要です。
   * oam:ListSinks
   * oam:ListAttachedLinks

**注:** ストリーミングされたメトリクスのカスタムタグやその他のメタデータを収集するには、ソースアカウントを Datadog と連携させる必要があります。

### メトリクスストリーミングを無効にする {#disable-metric-streaming}

特定の AWS アカウントとリージョンでメトリクスストリーミングを完全に無効にするには、AWS メトリクスストリームと関連リソースを削除する必要があります。Datadog でのメトリクスの損失を防ぐため、以下の削除手順に注意深く従うことが重要です。

[CloudFormation](?tab=cloudformation#installation) でストリーミングを設定した場合:
1. セットアップ中に作成されたスタックを削除します。

[AWS コンソール](?tab=awsconsole#installation)でストリーミングを設定した場合:
1. 配信ストリームに関連付けられた CloudWatch Metric Stream を削除します。
2. ストリームの設定中に作成されたすべてのリソース (ストリームに関連付けられた S3 と Firehose の IAM ロールを含む) を削除します。

リソースが削除されたら、Datadog が変更を認識するまで 5 分間待ちます。完了を確認するには、Datadog の [AWS インテグレーションページ][5]にある **Metric Collection** タブに移動し、指定した AWS アカウントで無効化されたリージョンが **CloudWatch Metric Streams** に表示されていないことを確認します。

### ストリームの健全性を監視する {#monitor-stream-health}

Datadog は、CloudWatch メトリクスストリームからデータを受信すると、`datadog.aws_metric_streams.data_received` メトリクスを送信します。このメトリクスを使用して、AWS がメトリクスを送信していること、および Datadog がそれを受信していることを確認します。

`datadog.aws_metric_streams.data_received`
: **タイプ**: ゲージ<br>
Datadog が CloudWatch メトリクスストリームからデータを受信すると `1` の値を報告し、Datadog がデータを受信しない場合は報告しません。`stream_arn`、`stream_name`、`aws_account`、および `region` でタグ付けされています。メトリクスが報告される頻度は、データ量と Firehose 配信ストリームのバッファリング構成によって異なります。

クロスアカウントストリームの場合、メトリクスストリームと Firehose 配信ストリームはモニタリングアカウント内にあります。`aws_account` タグは、メトリクスの送信元アカウントではなく、モニタリングアカウントを識別します。

ストリームがデータを配信しているかどうかを確認するには、[Metrics Explorer][8] でこのメトリクスをクエリし、`stream_name` または `stream_arn` でグループ化します。

ストリームがデータの配信を停止するとメトリクスは報告を行わないため、レポートからデータなしの状態への移行を監視します。`datadog.aws_metric_streams.data_received` で[メトリクスモニター][9]を作成し、`stream_arn` でグループ化して、データ欠落の通知を有効にします。構成手順については、[特定のタグからのデータが報告されなくなった場合のアラートを設定する][10]を参照してください。

## トラブルシューティング {#troubleshooting}

Metric Streams または関連リソースの設定中に問題が発生した場合は、[AWS トラブルシューティング][6]を参照してください。Metric Streams が正常に動作していたにもかかわらず CloudWatch メトリクスが表示されなくなった場合、Firehose の送信先エラーが原因である可能性があります。

### 永続的な Firehose 送信先エラー {#persistent-firehose-destination-errors}

CloudWatch メトリクスが Datadog に表示されなくなった場合でも、CloudWatch Metric Stream と Amazon Data Firehose 配信ストリームは `running` 状態を示す場合があります。これは、Firehose がレコードを配信しなくなった場合でも発生する可能性があります。

これは、Firehose が[再試行期間][11]内に Datadog HTTP エンドポイントへレコードを配信できず、S3 バックアップへもレコードを書き込めない場合に発生する可能性があります。両方の配信パスが失敗した場合、エンドポイントが再び利用可能になっても、配信ストリームが HTTP 配信を自動的に再開しないことがあります。

配信を診断して復旧するには、以下の手順に従います。

1. 影響を受けている CloudWatch Metric Stream に関連付けられた Firehose 配信ストリームを特定します。次の AWS CLI コマンドを実行して、レスポンス内の `FirehoseArn` を見つけます。

   ```shell
   aws cloudwatch get-metric-stream \
     --name <METRIC_STREAM_NAME> \
     --region <AWS_REGION>
   ```

2. CloudWatch Logs で [Firehose 配信エラーログ][12]を確認します。配信エラーログが有効になっていない場合は有効にして、将来の配信エラーを記録できるようにします。関連するエラーには、`HttpEndpoint.DestinationException` (HTTP 408 レスポンスなど) や `S3.AccessDenied` が含まれます。
3. CloudWatch コンソールで [Firehose CloudWatch メトリクス][13]を調査します (配信が中断されている間、Datadog ではこれらのメトリクスが表示されない場合があります)。`DeliveryToHttpEndpoint.Success`、`DeliveryToHttpEndpoint.DataFreshness`、`DeliveryToHttpEndpoint.Records`、および `IncomingRecords` を確認します。
4. Firehose がレコードを受信しても配信しない場合は、S3 バックアップ構成と IAM ロールを確認します。
   - Firehose が設定されたロールを引き受けてバックアップバケットに書き込めることを確認します。
   - バケットポリシー、権限の境界、サービスコントロールポリシー (SCP)、および KMS キーポリシーが必要なアクセスを拒否していないことを確認します。
5. Firehose 配信ストリームの S3 バックアップ設定で構成されたプレフィックスのバックアップバケット内でレコードが S3 に到達しているかどうかを確認します。オブジェクトが書き込まれていない場合は、S3 バックアップパスに権限または構成の問題があることを確認できます。ステップ 2 の配信エラーログに S3 権限エラーが表示されている場合は、続行する前に修正します。
6. Firehose [UpdateDestination API][14] を使用して、Firehose HTTP 送信先設定を更新します。たとえば、再試行期間を変更します。このような構成の更新により、停止した送信先を再起動できる場合があります。

配信が復旧しない場合は [Datadog サポート][15]に連絡し、以下の情報を提供します。
   - AWS アカウント ID およびリージョン
   - CloudWatch Metric Stream および Firehose 配信ストリームの ARN
   - 配信が停止したおおよその時間
   - 関連する Firehose エラーログ

**注**: 配信の再開は新しいレコードにのみ影響し、停止中に配信に失敗したレコードはバックフィルされません。S3 バックアップに書き込まれたレコードは、自動的に Datadog に取り込まれることはありません。

## 参考資料 {#further-reading}
 {{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/guide/cloud-metric-delay/
[2]: https://aws.amazon.com/cloudwatch/pricing/
[3]: /ja/integrations/amazon_web_services/?tab=roledelegation#setup
[4]: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account-Setup.html
[5]: https://app.datadoghq.com/integrations/amazon-web-services
[6]: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-metric-streams-troubleshoot.html
[7]: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Metric-Streams.html
[8]: https://app.datadoghq.com/metric/explorer
[9]: /ja/monitors/types/metric/
[10]: /ja/monitors/guide/set-up-an-alert-for-when-a-specific-tag-stops-reporting/
[11]: https://docs.aws.amazon.com/firehose/latest/dev/retry.html
[12]: https://docs.aws.amazon.com/firehose/latest/dev/monitoring-with-cloudwatch-logs.html
[13]: https://docs.aws.amazon.com/firehose/latest/dev/monitoring-with-cloudwatch-metrics.html#fh-http-metrics
[14]: https://docs.aws.amazon.com/firehose/latest/APIReference/API_UpdateDestination.html
[15]: /ja/help/