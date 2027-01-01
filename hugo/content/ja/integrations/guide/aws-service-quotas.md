---
description: アカウントが各 AWS サービスクォータをどれだけ使用しているかを追跡し、適用されているクォータの上限値を照会します。
further_reading:
- link: /getting_started/integrations/aws/
  tag: ドキュメント
  text: AWS の使用開始
- link: /ddsql_editor/
  tag: ドキュメント
  text: DDSQLエディタ
- link: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
  tag: 外部サイト
  text: AWS Service Quotas のドキュメント
title: AWS サービスクォータの監視
---
## 概要 {#overview}

[AWS サービスクォータ][1]は、アカウントがリージョン内で使用できるサービスの量に上限を設けます。サービスクォータの監視では、アカウントが各クォータをどれだけ使用しているかを報告するため、リクエストがスロットリングまたは拒否された後ではなく、クォータに達する前にアラートを出すことができます。

Datadog は、アカウントに適用されているクォータの上限値を収集し、対応する AWS の使用状況メトリクスを CloudWatch から読み取り、メトリクス `aws.servicequota.percentage_used` で上限値に対する使用率を報告します。クォータの上限値はリソース収集から取得されるため、アカウントに対してリソース収集を有効にする必要があります。

## セットアップ {#setup}

1. Datadog で [AWS インテグレーションページ][2] に移動し、{{< ui >}}General{{< /ui >}} タブをクリックして、AWS アカウントを選択します。
1. アカウントに対してリソース収集が有効になっていることを確認します。{{< ui >}}Enable service quota tracking{{< /ui >}} トグルは、リソース収集が有効になっている場合にのみ使用できます。
1. {{< ui >}}Enable service quota tracking{{< /ui >}} をオンにします。データが表示されるまでに最大 24 時間かかる場合があります。

<div class="alert alert-info">
サービスクォータの監視では CloudWatch の <code>GetMetricData</code> API を、有効になっている各リージョンで 30 分ごとに呼び出します。AWS は、これらの呼び出しの料金をお客様のアカウントに請求します。
</div>

## 収集されたデータ {#data-collected}

Datadog は、アカウントのクォータを報告するすべての AWS サービスについて、クォータの上限値を収集します。Datadog は、`service_code` タグで識別される、より限られたサービスについて使用率を報告します。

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

`aws.servicequota.percentage_used` には、アカウントのタグに加えて、`service_code`、`quota_code`、`quota_name`、`region`、`adjustable` のタグが付与されます。他のメトリクスと同様に、[ダッシュボード][3]や[モニター][4]で使用できます。

すぐに使える [AWS Service Quota Usage][6] ダッシュボードには、アカウントのこのデータが表示され、サービス、リージョン、アカウント、クォータの引き上げ可否でフィルタリングできます。複製して独自のウィジェットを追加します。

**注**: AWS はすべてのクォータの使用状況メトリクスを公開しているわけではないため、Datadog は使用状況メトリクスがあるクォータについてのみ使用率を報告します。使用状況メトリクスがないクォータや、このリストに含まれていないサービスのクォータについても、上限値が収集されます。

## クォータの上限値の照会 {#query-quota-limits}

`aws.servicequota.percentage_used` は、アカウントがクォータの上限値にどれだけ近いかを報告しますが、上限値自体は報告しません。また、[収集されたデータ](#data-collected)セクションに記載されているサービスのみが対象となります。アカウントに対して収集されたすべてのクォータの適用された上限値を確認するには、[DDSQL Editor][5] でクエリを実行し、必要に応じて結果をダッシュボードに保存します。

1. [DDSQL Editor][5] に移動し、次のクエリを入力します。`<ACCOUNT_ID>` を AWS アカウント ID に、`<SERVICE_CODE>` を `ec2` のようなサービスに置き換えます:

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
1. ウィジェットに表示する列を選択します。

各行は 1 つのリージョンにおける 1 つのクォータを表し、Datadog が収集した上限値、その上限値の使用率、クォータを引き上げられるかどうかを示します。制限に近いクォータから順に表示されます。

**注**: クエリはクォータとリージョンの組み合わせごとに 1 行を返しますが、ほとんどのアカウントには 100 行の `LIMIT` を超える数のクォータがあります。デフォルトの `percent_used` による並べ替えを維持するか、`WHERE` 句にリージョンを追加します。リージョンのみで並べ替えると、最初のリージョンのクォータのみが返されます。

アカウントのすべてのサービスを確認するには、`WHERE` 句から `AND q.service_code = '<SERVICE_CODE>'` 行を削除します。すべてのリージョンにわたって単一のクォータを検索するには、その行を `AND q.quota_code = 'L-1216C47A'` のようなクォータコードフィルターに置き換えます。これらの比較では大文字と小文字が区別され、`quota_code` の値は大文字です。Datadog はメトリクスタグの値を小文字に変換するため、クエリはメトリクスと結合する際にコードを小文字に変換します。

結果については、以下の点に注意します:

- **`region`** はクォータ ARN から導出されます。ほとんどの IAM クォータのようにアカウント全体に適用されるクォータは、`GLOBAL` として報告されます。
- **`percent_used`**AWS がそのクォータの使用状況メトリクスを公開していない場合、空になります。上限値は正確ですが、使用率は取得できません。
- **`limit_value`**その値の単位は AWS がそのクォータについて報告する単位で、ほとんどのクォータでは単純な件数、それ以外ではサイズまたはレートです。クォータ間で単位を比較することはできないため、この値だけで関連のないクォータをランク付けしないでください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /ja/dashboards/
[4]: /ja/monitors/types
[5]: /ja/ddsql_editor/
[6]: https://app.datadoghq.com/dash/integration/aws_servicequotas