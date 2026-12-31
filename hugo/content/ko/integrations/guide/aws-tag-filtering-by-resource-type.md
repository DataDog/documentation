---
description: AWS 메트릭 태그 필터가 네임스페이스 범위 지정에서 리소스 유형 범위 지정으로 전환되는 방식, 동작이 변경되는 메트릭, v1
  필터링 API에서 마이그레이션하는 방법.
further_reading:
- link: /integrations/amazon_web_services/
  tag: 설명서
  text: AWS 통합
- link: /api/latest/aws-integration/
  tag: API
  text: AWS 통합 API
private: true
title: AWS 메트릭 태그 필터링 변경 사항
---
## 개요 {#overview}

Datadog은 AWS 메트릭 태그 필터가 저장되고 평가되는 방식을 변경하고 있습니다. 이전에는 태그 필터의 범위가 CloudWatch **네임스페이스**로 지정되었으며 쉼표로 구분된 태그 용어 목록으로 작성되었습니다. 이러한 필터는 다음을 지원하는 단일 필드인 `resource_type_tag_filters`로 이동합니다.

- 전체 네임스페이스 대신 특정 AWS **리소스 유형**(예: ELB 로드 밸런서 또는 SQS 대기열)으로 필터 범위 지정
- 단순한 쉼표 구분 목록 대신 명시적인 `AND`, `OR`, `NOT` 연산자를 사용하여 더 풍부한 태그 표현식 작성

대부분의 조직의 경우 이 변경으로 인해 별도의 조치가 필요하지 않으며, 기존 필터는 마이그레이션 과정에서 그대로 유지됩니다. 일부 사례에서는 특정 메트릭의 범위가 지정되는 방식이 변경됩니다. 자세한 내용은 [메트릭 동작 변경](#metric-behavior-changes) 섹션을 참조하세요.

이번 변경의 일환으로 v1 AWS 통합 태그 필터링 API와 v2 `tag_filters` 필드는 지원이 중단될 예정입니다. 자세한 내용은 [v1 필터링 API 및 `tag_filters` 필드에서 마이그레이션](#migrate-off-the-v1-filtering-api-and-the-tag_filters-field) 섹션을 참조하세요.

## 타임라인 {#timeline}

- **리소스 유형 범위 지정(2026-11-17 제공)**: AWS 메트릭 태그 필터가 CloudWatch 네임스페이스 범위 지정에서 리소스 유형 범위 지정으로 이동합니다. [AWS 통합 구성][2] 및 [v2 AWS 통합 API][1](`resource_type_tag_filters`)를 통해 리소스 유형 태그 필터를 확인하고 구성하세요.
- **v1 필터링 API 및 `tag_filters` 지원 종료(2027-03-17)**: v1 필터링 API와 v2 `tag_filters` 필드는 동일한 레거시 필터를 관리하며, 두 가지 모두 이 날짜에 지원이 종료됩니다. 지원 종료 후에는 Terraform을 포함한 모든 구성 경로에서 `resource_type_tag_filters`만이 API를 통한 AWS 메트릭 태그 필터링 관리를 지원합니다.

## AWS 메트릭 태그 필터링이 변경되는 이유 {#why-aws-metric-tag-filtering-is-changing}

CloudWatch 네임스페이스에는 여러 종류의 리소스에 대한 메트릭이 포함될 수 있습니다. 네임스페이스 전체로 필터 범위를 지정하면 필터가 단일 리소스 유형을 대상으로 지정할 수 없으며, 쉼표로 구분된 형식으로는 단순한 용어 목록 이상의 것을 표현할 수 없습니다.

리소스 유형 범위 지정을 통해 필터를 특정 리소스 유형 하나에 적용할 수 있으며, 새로운 표현식 형식은 부울 논리를 지원합니다. 그 결과 Datadog이 수집하는 AWS 메트릭을 더 정밀하게 제어할 수 있습니다.

## 영향을 받는 대상 {#who-is-affected}

다음 두 조건을 모두 충족하면 영향을 받습니다.

- Datadog AWS 통합이 설치되어 있습니다.
- 하나 이상의 AWS 메트릭 태그 필터가 구성되어 있습니다.

영향을 받는 대부분의 조직은 수집된 메트릭에 변화가 없습니다. 필터 중 동작이 변경되는 사례에 해당하는지 확인하려면 [메트릭 동작 변경](#metric-behavior-changes) 섹션을 검토하세요.

## 메트릭 동작 변경 {#metric-behavior-changes}

조직에 리소스 유형 범위 지정이 적용된 후에도 기존 필터는 계속 적용됩니다. 영향을 받는 메트릭을 더 이상 동일한 방식으로 범위 지정할 수 없으므로 다음 사례는 예외입니다.

### Step Functions 계정 수준 및 서비스 통합 메트릭 {#step-functions-account-level-and-service-integration-metrics}

일부 Step Functions (`AWS/States`) 메트릭은 계정 수준에서 보고되며 특정 리소스와 연결되어 있지 않습니다. 리소스 유형 필터에는 일치하는 리소스가 없으므로 이러한 메트릭은 더 이상 필터링되지 않으며, Datadog이 이를 수집합니다. 서비스 통합 메트릭도 특정 AWS 리소스 유형과 연결되어 있지 않으므로 동일한 필터가 더 이상 이러한 메트릭을 제외하지 않습니다.

마이그레이션 전에 Step Functions 태그 필터가 있었던 경우, 해당 필터는 더 이상 다음 메트릭을 제외하지 않습니다.

#### 계정 수준 메트릭 {#account-level-metrics}

- `aws.states.consumed_capacity`
- `aws.states.throttled_events`
- `aws.states.provisioned_bucket_size`
- `aws.states.provisioned_refill_rate`

#### 서비스 통합 메트릭 {#service-integration-metrics}

- `aws.states.service_integrations_succeeded`
- `aws.states.service_integrations_failed`
- `aws.states.service_integrations_timed_out`
- `aws.states.service_integrations_started`
- `aws.states.service_integrations_scheduled`
- `aws.states.service_integration_time`
- `aws.states.service_integration_run_time`
- `aws.states.service_integration_schedule_time`

### Step Functions Lambda 호출 메트릭 {#step-functions-lambda-invocation-metrics}

Lambda 호출을 설명하는 Step Functions 메트릭은 `lambda/function` 리소스 유형에 매핑됩니다. 해당 항목은 Step Functions 필터가 아닌 **AWS Lambda** 태그 필터와 일치합니다. 영향을 받는 항목:

- `aws.states.lambda_functions_succeeded`
- `aws.states.lambda_functions_failed`
- `aws.states.lambda_functions_timed_out`
- `aws.states.lambda_functions_started`
- `aws.states.lambda_functions_scheduled`
- `aws.states.lambda_function_time`
- `aws.states.lambda_function_run_time`
- `aws.states.lambda_function_schedule_time`

### Amazon DocumentDB 및 Amazon Neptune 메트릭 {#amazon-documentdb-and-amazon-neptune-metrics}

Amazon DocumentDB 및 Amazon Neptune 메트릭은 `rds` 리소스 유형에 매핑되므로 **Amazon RDS** 태그 필터도 해당 메트릭에 적용됩니다. RDS 필터가 리소스를 제외하면 Datadog은 일치하는 DocumentDB 및 Neptune 메트릭 수집을 중단합니다.

## 필터 용어 정규화 {#filter-term-normalization}

레거시 쉼표 구분 필터가 새 표현식 형식으로 이동하면 쉼표는 `AND` 연산자가 되며 각 태그 용어는 Datadog의 표준 태그 형식으로 정규화됩니다. 용어는 소문자로 변환되며 공백과 같이 태그에 허용되지 않는 문자는 밑줄로 변환됩니다.

예를 들어, 레거시 필터 `datadog:monitored,env:prod team`는 `datadog:monitored AND env:prod_team`이 됩니다. 필터는 동일한 메트릭과 계속 일치하며 저장된 텍스트만 변경됩니다. 전체 태그 형식 규칙은 [태그 시작하기][4]를 참조하세요.

## v1 필터링 API 및 `tag_filters` 필드에서 마이그레이션{#migrate-off-the-v1-filtering-api-and-the-tag-filters-field}

v1 AWS 통합 태그 필터링 API는 더 이상 사용되지 않으며 2027-03-17에 지원이 종료될 예정입니다.

- **엔드포인트**: `/api/v1/integration/aws/filtering`
- **참조**: [AWS 통합 API 문서][1]

Datadog의 [AWS 통합 구성][2] 또는 [v2 AWS 통합 API][1]를 통해 AWS 메트릭 태그 필터를 관리하세요. 지원 종료일 이후에는 v1 엔드포인트에서 필터를 생성, 업데이트 또는 삭제할 수 없습니다. 기존 필터는 유지되므로 지원되는 경로를 통해 관리하세요.

v1 API와 마찬가지로 v2 AWS 메트릭 구성의 `tag_filters` 필드는 더 이상 사용되지 않으며, 대신 `resource_type_tag_filters` 필드를 사용합니다. v1 엔드포인트와 `tag_filters` 필드는 동일한 레거시 필터를 관리하므로 두 항목에 동일한 지원 종료 일정이 적용됩니다. 마이그레이션 기간 동안 `tag_filters` 필드가 계속 적용되지만, 새 필터는 `resource_type_tag_filters`을 사용하여 구성하세요. 계정에 `resource_type_tag_filters` 설정을 완료하면 `tag_filters` 필드는 해당 계정에서 수집되는 메트릭을 더 이상 제어하지 않습니다.

### Terraform 사용 시 {#if-you-use-terraform}

Datadog Terraform 공급자로 AWS 태그 필터를 관리하는 경우 마이그레이션 경로는 공급자 버전에 따라 다릅니다. Datadog Terraform 공급자 버전 4.30.0 이상은 `datadog_integration_aws_account` 리소스의 `resource_type_tag_filters` 블록을 통해 리소스 유형 태그 필터를 지원합니다. `tag_filters` 블록은 `resource_type_tag_filters` 블록으로 대체되어 더 이상 사용되지 않으며, 두 블록은 한 계정에서 동시에 사용할 수 없습니다. 이전 공급자 버전에서는 기존 `tag_filters` 구성이 그대로 유지되어 2027-03-17 v1 종료 시점까지 계속 적용되지만, 그 이후에는 `tag_filters`을 사용해 필터링할 메트릭을 더 이상 제어할 수 없습니다.

<div class="alert alert-warning">조직에 리소스 유형 범위 지정이 적용된 후, Terraform <code>tag_filters</code> 구성은 Datadog UI 또는 v2 API를 통해 리소스 유형 태그 필터를 수동으로 변경할 때까지 필터링을 계속 제어합니다. 그 시점 이후에는 Terraform <code>tag_filters</code> 구성이 더 이상 어떤 메트릭이 필터링되는지 제어하지 않습니다. Terraform에서 필터를 계속 관리하려면 구성을 <code>resource_type_tag_filters</code>대신 사용합니다.</div>

## 다음 단계 {#next-steps}

1. Step Functions, Amazon RDS 및 AWS Lambda의 AWS 메트릭 태그 필터를 [메트릭 동작 변경](#metric-behavior-changes) 섹션의 사례와 비교하여 검토하세요.
2. [메트릭 동작 변경](#metric-behavior-changes) 섹션에 나열된 메트릭이 예상대로 수집되거나 필터링되는지 확인하고, 해당 메트릭에 의존하는 대시보드나 모니터를 업데이트하세요.
3. 스크립트, CI 작업 또는 기타 도구에서 v1 필터링 엔드포인트를 호출하는 경우 해당 호출을 [v2 AWS 통합 API][1]로 이동하거나 대신 [AWS 통합 구성][2]에서 필터를 관리하세요.
4. Terraform으로 필터를 관리하는 경우 프로바이더 버전 `4.30.0` 이상으로 업그레이드하고 `tag_filters` 구성을 `resource_type_tag_filters`로 이동하세요.

## 도움이 필요하십니까? {#need-help}

영향을 받는 필터, 모니터 또는 대시보드를 식별하는 데 도움이 필요하면 [Datadog 지원팀][3]에 문의하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/latest/aws-integration/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /ko/help/
[4]: /ko/getting_started/tagging/#define-tags