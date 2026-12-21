---
description: アカウントが各 AWS サービスクォータをどれだけ使用しているかを追跡し、適用されているクォータ制限をクエリします。
further_reading:
- link: /getting_started/integrations/aws/
  tag: ドキュメント
  text: AWS 入門
- link: /ddsql_editor/
  tag: ドキュメント
  text: DDSQL Editor
- link: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
  tag: 外部サイト
  text: AWS サービスクォータのドキュメント
title: AWS サービスクォータの監視
---
## 概要 {#overview}

[AWS サービスクォータ][1] は、アカウントがリージョン内で利用できるサービスの量に上限を設けています。サービスクォータの監視では、アカウントが各クォータをどれだけ消費しているかを報告するため、リクエストがスロットリングまたは拒否された後ではなく、クォータに達する前にアラートを出すことができます。

Datadog は、アカウントに適用されているクォータ制限を収集し、CloudWatch から対応する AWS 使用状況メトリクスを読み取り、メトリクス `aws.servicequota.percentage_used` で制限に対する使用率を報告します。制限はリソース収集から取得されるため、アカウントでリソース収集を有効にする必要があります。

## セットアップ {#setup}

1. Datadog で [AWS インテグレーションページ][2] に移動し、{{< ui >}}General{{< /ui >}} タブをクリックして、AWS アカウントを選択します。
1. アカウントでリソース収集が有効になっていることを確認します。{{< ui >}}Enable service quota tracking{{< /ui >}} トグルは、リソース収集が有効になっている場合にのみ使用できます。
1. {{< ui >}}Enable service quota tracking{{< /ui >}} をオンにします。

<div class="alert alert-info">
サービスクォータの監視では、CloudWatch の <code>GetMetricData</code> API を有効な各リージョンで 30 分ごとに呼び出します。AWS は、これらの呼び出しの料金をお客様のアカウントに請求します。
</div>

## 収集されたデータ {#data-collected}

Datadog は、お客様のアカウントのクォータを報告するすべての AWS サービスについて、クォータ制限を収集します。そのうち、`service_code` タグで識別される一部のサービスについて、使用率を報告します。

| サービス | `service_code` |
| --- | --- |
| Amazon EC2 | `ec2` |
| Amazon VPC | `vpc` |
| AWS Lambda | `lambda` |
| Elastic Load Balancing | `elasticloadbalancing` |
| Amazon RDS | `rds` |
| Amazon DynamoDB | `dynamodb` |
| AWS IAM | `iam` |
| Amazon CloudWatch Logs | `logs` |
| AWS KMS | `kms` |

`aws.servicequota.percentage_used` には、お客様のアカウントタグに加えて、`service_code`、`quota_code`、`quota_name`、`region`、`adjustable` のタグが付与されます。他のメトリクスと同様に、[ダッシュボード][3] や [モニター][4] で使用できます。

すぐに使える [AWS Service Quota Usage][6] ダッシュボードには、アカウントのこのデータが表示され、サービス、リージョン、アカウント、クォータの引き上げ可否でフィルタリングできます。複製して独自のウィジェットを追加します。

**注**: AWS はすべてのクォータの使用状況メトリクスを公開しているわけではないため、Datadog は使用状況メトリクスが存在するクォータについてのみパーセンテージを報告します。使用状況メトリクスがないクォータや、このリストに含まれていないサービスのクォータについても、引き続き制限値が収集されます。

## クォータ制限値の照会 {#query-quota-limits}

`aws.servicequota.percentage_used` は、アカウントがクォータにどれだけ近いかを報告しますが、制限値そのものは報告しません。また、[収集されたデータ](#data-collected) セクションに記載されているサービスのみを対象としています。アカウントに対して収集されたすべてのクォータに適用されている制限値を確認するには、[DDSQL Editor][5] でクエリを実行し、必要に応じて結果をダッシュボードに保存します。

1. [DDSQL Editor][5] に移動し、次のクエリを入力します。`<ACCOUNT_ID>` を AWS アカウント ID に、`<SERVICE_CODE>` を `ec2` などのサービスに置き換えます:

   {{< code-block lang="sql" >}}
SELECT
  CASE
    WHEN q.global_quota OR split_part(q.quota_arn, ':', 4) = '' THEN 'GLOBAL'
    ELSE split_part(q.quota_arn, ':', 4)
  END                 AS region,
  q.account_id,
  q.service_code,
  q.quota_code,
  q.quota_name,
  q.value             AS limit_value,
  u.value             AS percent_used,
  q.adjustable
FROM aws.service_quotas_service_quota q
LEFT JOIN dd.metrics_scalar(
  'reduce(max:aws.servicequota.percentage_used{*} by {aws_account,service_code,quota_code,region}, max)'
) u
  ON  u.tags->'aws_account'  = q.account_id
  AND u.tags->'service_code' = q.service_code
  AND u.tags->'quota_code'   = lower(q.quota_code)
  AND u.tags->'region'       = split_part(q.quota_arn, ':', 4)
WHERE q.account_id   = '<ACCOUNT_ID>'
  AND q.service_code = '<SERVICE_CODE>'
ORDER BY
  percent_used DESC NULLS LAST,
  region,
  q.quota_name
LIMIT 100
   {{< /code-block >}}

1. {{< ui >}}Run{{< /ui >}} をクリックして結果を確認し、{{< ui >}}Save{{< /ui >}} をクリックしてクエリを保存します。
1. {{< ui >}}Save to dashboard{{< /ui >}} をクリックし、追加先のダッシュボードを選択します。
1.  ウィジェットに表示する列を選択します。

各行は 1 つのリージョンにおける 1 つのクォータを表しており、Datadog が収集した制限値、その制限値の使用率、およびクォータを引き上げ可能かどうかが示されます。制限に近いクォータから順に一覧表示されます。

**注**: クエリはリージョンごと、クォータごとに 1 行を返しますが、ほとんどのアカウントには 100 行の `LIMIT` を超える数のクォータがあります。`percent_used` によるデフォルトの並べ替えを維持するか、`WHERE` 句にリージョンを追加します。リージョンのみで並べ替えると、最初のリージョンのクォータのみが返されます。

アカウントのすべてのサービスを確認するには、`WHERE` 句から `AND q.service_code = '<SERVICE_CODE>'` 行を削除します。すべてのリージョンにわたって単一のクォータを検索するには、その行を `AND q.quota_code = 'L-1216C47A'` などのクォータコードフィルターに置き換えます。これらの比較では大文字と小文字が区別され、`quota_code` の値は大文字です。Datadog はメトリクスタグの値を小文字に変換するため、クエリはメトリクスと結合する際にコードを小文字に変換します。

結果に関する以下の点に注意してください。

- **`region`** はクォータ ARN から派生しています。ほとんどの IAM クォータなど、アカウント全体に適用されるクォータは `GLOBAL` として報告されます。
- **`percent_used`**AWS がそのクォータの使用状況メトリクスを公開していない場合、空になります。制限値は正確ですが、使用率は取得できません。
- **`limit_value`**AWS がそのクォータについて報告する単位で、ほとんどのクォータでは単純な個数、それ以外ではサイズまたはレートです。クォータによって単位が異なるため、この値だけで関連のないクォータを順位付けしないでください。

## さらに詳しく {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /ja/dashboards/
[4]: /ja/monitors/types
[5]: /ja/ddsql_editor/
[6]: https://app.datadoghq.com/dash/integration/aws_servicequotas