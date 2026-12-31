---
aliases:
- /ja/integrations/faq/are-my-aws-cloudwatch-metrics-delayed/
- /ja/integrations/faq/why-is-there-a-delay-in-receiving-my-data/
- /ja/integrations/faq/cloud-metric-delay
description: API 経由で収集される AWS、Azure、Google Cloud などのクラウド統合のメトリクスについて、想定される遅延を把握します。
further_reading:
- link: /agent/faq/why-should-i-install-the-agent-on-my-cloud-instances/
  tag: FAQ
  text: クラウドインスタンスに Datadog Agent をインストールする必要があるのはなぜか
title: クラウドメトリクスの遅延
---
## 概要 {#overview}

Datadog のクラウド統合 (AWS、Azure、Google Cloud など) を使用する場合、メトリクスはクローラーを使用して API 経由で取得されます。クラウドプロバイダーの API の制約により、メトリクスに遅延が発生する場合があります。

## 要約 {#summary}

| プロバイダー   | デフォルトのクローラー  |
|------------|------------------|
| Alibaba    | 2 分ごと  |
| AWS        | 10 分ごと ([RDS メトリクス][3] は例外で、3 分ごとに収集されます) |
| Azure      | 2 分ごと  |
| Cloudflare | 5 分ごと |
| GCP        | 5 分ごと  |
| OCI        | 該当なし (メトリクスは [Service Connector Hubs][6] 経由で転送されます) |

## クラウドプロバイダー {#cloud-providers}

以下は、各クラウドプロバイダーに固有の詳細です。

### Alibaba {#alibaba}

Alibaba は 1 分単位の粒度でメトリクスを出力します。そのため、最大約 10 分のメトリクス遅延が発生する可能性があります。

### AWS {#aws}

AWS では、メトリクスに 2 種類の粒度 (5 分間隔と 1 分間隔) が用意されています。CloudWatch から 5 分間隔のメトリクスを受信する場合、メトリクスの受信に約 15〜20 分の遅延が発生することがあります。これは、CloudWatch が 5〜10 分のレイテンシーでデータを利用可能にし、さらに Datadog のデフォルトである 10 分 ([RDS メトリクス][3] の場合は 3 分) が加算されるためです。キューイングおよび CloudWatch API の制限により、さらに最大 5 分が加算される場合があります。CloudWatch で 1 分間隔のメトリクスを受信する場合、利用可能になるまでに約 2 分かかるため、メトリクスを表示できるまでの合計遅延は約 10〜12 分になる可能性があります。

さらに、CloudWatch API はメトリクスごとにクロールしてデータを取得する仕組みしか提供していません。CloudWatch API には、認証情報、リージョン、サービスの組み合わせに応じて変動するレート制限があります。メトリクスが利用可能になるタイミングは、AWS のアカウントレベルによって異なります。例えば、AWS で *詳細メトリクス*の料金を支払っている場合、それらはより迅速に利用可能になります。この詳細メトリクスのサービスレベルは粒度にも適用され、1 分単位で利用可能なメトリクスもあれば、5 分単位のものもあります。

選択した [Datadog サイト][4] ({{< region-param key="dd_site_name" >}}) では、Amazon CloudWatch Metric Streams と Amazon Data Firehose を任意で設定することで、CloudWatch メトリクスを 2〜3 分の遅延で Datadog に取り込めます。このアプローチの詳細については、[メトリクスストリーミングに関するドキュメント][5] を参照します。


### Azure {#azure}

Azure は 1 分間隔でメトリクスを出力します。そのため、メトリクスの遅延は約 4〜5 分を見込みます。

### GCP {#gcp}

GCP は 1 分間隔でメトリクスを出力します。そのため、メトリクスの遅延は約 7〜8 分を見込みます。

### OCI {#oci}

OCI メトリクスは、クローラーではなく [Service Connector Hubs][6] を通じて Datadog に転送されます。メトリクスの遅延は最大で約 10 分を見込みます。

## モニター {#monitors}

Datadog でモニターを作成する際、遅延メトリクスを選択すると警告メッセージが表示されます。Datadog では、これらのメトリクスに対して期間を延長し、モニターの評価を遅延させることを推奨しています。

<div class="alert alert-info">AWS ベースのメトリクスモニターの場合、{{< ui >}}Edit{{< /ui >}}に推奨される評価遅延 (多くの場合 900 秒) が表示されることがあります。その値は AWS インテグレーションから取得されるものであり、{{< ui >}}Save{{< /ui >}}をクリックするまで保存されません。保存された構成を確認するには、モニターの {{< ui >}}Status{{< /ui >}} ページを開き、JSON をエクスポートして、次の項目を探します <code>evaluation_delay</code>。フィールドがない場合は、{{< ui >}}Edit{{< /ui >}}で遅延を設定し、モニターを保存します。</div>

## より高速なメトリクス {#faster-metrics}

システムレベルのメトリクスを実質的に遅延ゼロで取得するには、可能な限りクラウドホストに Datadog Agent をインストールします。クラウドインスタンスに Agent をインストールする利点の一覧については、ドキュメント [クラウドインスタンスに Datadog Agent をインストールする必要があるのはなぜか][1] を参照します。

AWS、Azure、GCP インテグレーションの Datadog 側では、すべてのメトリクスに対してデフォルトのメトリクスクローラーを高速化できる場合があります。さらに AWS については、Datadog は名前空間固有のクローラーを備えています。詳細については、[Datadog サポート][2] にお問い合わせください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/faq/why-should-i-install-the-agent-on-my-cloud-instances/
[2]: /ja/help/
[3]: /ja/integrations/amazon-rds/#metrics
[4]: /ja/getting_started/site/
[5]: /ja/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/
[6]: /ja/integrations/oracle-cloud-infrastructure/