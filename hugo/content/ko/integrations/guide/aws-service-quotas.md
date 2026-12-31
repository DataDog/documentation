---
description: 계정이 각 AWS 서비스 할당량을 얼마나 사용하고 있는지 추적하고 적용된 할당량 제한을 쿼리합니다.
further_reading:
- link: /getting_started/integrations/aws/
  tag: 설명서
  text: AWS로 시작
- link: /ddsql_editor/
  tag: 설명서
  text: DDSQL Editor
- link: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
  tag: 외부 사이트
  text: AWS Service Quotas 설명서
title: AWS Service Quotas 모니터링
---
## 개요 {#overview}

[AWS 서비스 할당량][1]은 계정이 리전에서 사용할 수 있는 서비스의 양을 제한합니다. 서비스 할당량 모니터링은 계정이 각 할당량을 얼마나 소비하고 있는지 보고하므로 요청이 제한되거나 거부된 후가 아니라 할당량에 도달하기 전에 경보를 설정할 수 있습니다.

Datadog은 계정에 적용된 할당량 제한을 수집하고, CloudWatch에서 해당 AWS 사용량 메트릭을 읽고, `aws.servicequota.percentage_used` 메트릭에서 제한 대비 사용량을 백분율로 보고합니다. 제한은 리소스 수집에서 가져오므로 계정에 대해 리소스 수집을 활성화해야 합니다.

## 설정 {#setup}

1. Datadog에서 [AWS 통합 페이지][2]로 이동하여 {{< ui >}}General{{< /ui >}} 탭을 클릭하고 AWS 계정을 선택합니다.
1. 계정에 대해 리소스 수집이 활성화되어 있는지 확인합니다. {{< ui >}}Enable service quota tracking{{< /ui >}} 토글은 리소스 수집이 활성화된 경우에만 사용할 수 있습니다.
1. {{< ui >}}Enable service quota tracking{{< /ui >}}를 켭니다. 데이터가 표시되기까지 최대 24시간이 걸릴 수 있습니다.

<div class="alert alert-info">
서비스 할당량 모니터링은 CloudWatch <code>GetMetricData</code> API를 활성화된 각 리전에서 30분마다 호출합니다. AWS는 이러한 호출에 대해 귀하의 계정에 요금을 청구합니다.
</div>

## 수집되는 데이터 {#data-collected}

Datadog은 귀하의 계정에 대해 할당량을 보고하는 모든 AWS 서비스의 할당량 제한을 수집합니다. `service_code` 태그로 식별되는 일부 서비스에 대해서만 사용률을 보고합니다.

| 서비스 | `service_code` |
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

`aws.servicequota.percentage_used`에 귀하의 계정 태그와 함께 `service_code`, `quota_code`, `quota_name`, `region` 및 `adjustable` 태그를 지정합니다. 다른 메트릭과 마찬가지로 [대시보드][3] 및 [모니터][4]에서 사용하세요.

기본 제공되는 [AWS Service Quota Usage][6] 대시보드는 서비스, 리전, 계정 및 할당량 상향 가능 여부별로 필터링할 수 있는 계정 데이터를 보여줍니다. 대시보드를 복제하여 원하는 위젯을 추가하세요.

**참고**: AWS는 모든 할당량에 대한 사용량 메트릭을 게시하지 않으므로 Datadog은 메트릭이 있는 할당량에 대해서만 백분율을 보고합니다. 사용량 메트릭이 없는 할당량과 이 목록에 없는 서비스의 할당량도 해당 제한값은 수집됩니다.

## 할당량 제한 조회{#query-quota-limits}

`aws.servicequota.percentage_used`에서는 계정이 할당량에 얼마나 근접했는지 보고하지만 제한값 자체는 보고하지 않습니다. 또한 [수집된 데이터](#data-collected) 섹션에 나열된 서비스만 다룹니다. 계정에 대해 수집된 모든 할당량에 적용된 제한을 보려면 [DDSQL Editor][5]에서 쿼리하고, 필요한 경우 결과를 대시보드에 저장하세요.

1. [DDSQL Editor][5]로 이동하여 다음 쿼리를 입력합니다. `<ACCOUNT_ID>`을 AWS 계정 ID로, `<SERVICE_CODE>`을 `ec2`와 같은 서비스로 바꿉니다.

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

1. 결과를 확인하려면 {{< ui >}}Run{{< /ui >}}을 클릭한 다음, 쿼리를 저장하려면 {{< ui >}}Save{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Save to dashboard{{< /ui >}}을 클릭하고 추가할 대시보드를 선택합니다.
1. 위젯에 표시할 열을 선택합니다.

각 행은 한 리전의 한 할당량을 나타내며, Datadog이 수집한 제한, 해당 제한의 사용 비율, 할당량 상향 가능 여부가 포함됩니다. 제한에 가장 가까운 할당량이 먼저 나열됩니다.

**참고**: 쿼리는 각 리전의 할당량마다 한 행을 반환하며, 대부분의 계정에는 100행으로 설정된 `LIMIT`보다 많은 할당량이 있습니다. `percent_used` 기준 기본 정렬을 유지하거나 `WHERE` 절에 리전을 추가합니다. 리전으로만 정렬하면 첫 번째 리전의 할당량만 반환됩니다.

계정의 모든 서비스를 보려면 `WHERE` 절에서 `AND q.service_code = '<SERVICE_CODE>'` 줄을 제거합니다. 모든 리전에서 단일 할당량을 조회하려면 해당 줄을 `AND q.quota_code = 'L-1216C47A'`와 같은 할당량 코드 필터로 바꿉니다. 이러한 비교는 대소문자를 구분하며, `quota_code` 값은 대문자입니다. Datadog은 메트릭 태그 값을 소문자로 변환하므로, 쿼리는 메트릭에 조인할 때 코드를 소문자로 변환합니다.

결과에 대해 다음 사항을 참고하세요.

- **`region`**의 값은 할당량 ARN에서 파생됩니다. 대부분의 IAM 할당량과 같이 전체 계정에 적용되는 할당량은 `GLOBAL`으로 보고됩니다.
- **`percent_used`** AWS가 해당 할당량에 대한 사용량 메트릭을 게시하지 않으면 비어 있습니다. 제한은 여전히 정확하지만 백분율을 사용할 수 없습니다.
- **`limit_value`** AWS가 해당 할당량에 대해 보고하는 단위이며, 대부분의 할당량은 단순 개수이고 나머지는 크기나 처리율입니다. 할당량 간에는 단위를 비교할 수 없으므로 이 값만으로 관련 없는 할당량의 순위를 매기지 마세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /ko/dashboards/
[4]: /ko/monitors/types
[5]: /ko/ddsql_editor/
[6]: https://app.datadoghq.com/dash/integration/aws_servicequotas