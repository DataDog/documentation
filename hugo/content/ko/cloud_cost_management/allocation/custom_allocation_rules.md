---
aliases:
- /ko/cloud_cost_management/custom_allocation_rules
description: 사용자 지정 할당 규칙에 따라 클라우드 비용을 할당합니다.
further_reading:
- link: https://docs.datadoghq.com/cloud_cost_management/?tab=aws#overview
  tag: 설명서
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: 블로그
  text: Datadog Cloud Cost Management를 사용하여 공급자별 AI 비용 귀속하기
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: 블로그
  text: Datadog에서 성공적인 FinOps 사례를 구축한 방법
title: 사용자 지정 할당 규칙
---
## 개요 {#overview}

사용자 지정 할당 규칙을 사용하면 팀, 프로젝트, 환경 등 사용 가능한 모든 태그에 공유 비용을 분할 및 할당하여 정확한 쇼백(showback) 및 차지백(chargeback)을 지원할 수 있습니다.

다음과 같은 할당 방법을 사용할 수 있습니다.

 | 할당 방법 | 설명 | 사용 사례 | 예시 |
 | ----------------  | ----------- | -------- | --------|
 | 균등 | 모든 대상에 비용을 균등하게 분할합니다. | 각 팀, 프로젝트 또는 환경에 공유 비용을 동일한 금액으로 청구해야 하는 시나리오입니다. | 태그가 없는 지원 비용은 `teamA`, `teamB`, `teamC` 팀에 균등하게 할당됩니다. |
 | 사용자 지정 | 정의한 비율에 따라 각 대상에 비용을 분할합니다. | 비즈니스 규칙이나 계약에 따라 각 팀이 지불해야 할 금액이 결정되는 시나리오입니다. | 태그가 없는 지원 비용은 `teamA`에 60%, `teamB`에 30%, `teamC`에 10%를 할당합니다. |
 | 지출 비례 | 각 대상의 총 지출 점유율에 따라 비용을 분할합니다. | 팀이 실제 지출에 비례하여 비용을 지불해야 하는 시나리오입니다. | 태그가 없는 지원 비용은 Amazon EC2 총 지출 비율에 따라 `teamA`, `teamB`, `teamC` 팀에 할당됩니다.|
 | 메트릭 기반 동적 할당 | 각 대상의 총 사용량 점유율에 따라 비용을 분할합니다. | 팀이 실제 사용량에 비례하여 비용을 지불해야 하는 시나리오입니다. | 공유 PostgreSQL 비용은 팀별 총 쿼리 실행 시간에 따라 할당됩니다. |

사용자 지정 할당 규칙은 [Tag Pipelines][1] 이후에 실행되므로 최신 사용자 지정 태그에 비용을 할당할 수 있습니다. 비용은 매일 할당됩니다. 비용 할당은 AWS, Google Cloud, Azure, Oracle Cloud 비용과 설정한 모든 SaaS 공급자 비용에 적용할 수 있습니다.

[API][4], [Terraform][5] 또는 아래 지침에 따라 Datadog에서 직접 사용자 지정 할당 규칙을 관리할 수 있습니다.

## 사용자 지정 할당 규칙 생성 {#create-a-custom-allocation-rule}

### 1단계 - 소스 정의 {#step-1-define-the-source}

1. [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Custom Allocation Rules{{< /ui >}}][2]로 이동한 후 {{< ui >}}Add New Rule{{< /ui >}}를 클릭하여 시작합니다.
2. 드롭다운에서 할당하려는 공유 비용을 선택합니다.

   _예: 태그가 지정되지 않은 지원 비용, 공유 데이터베이스 비용._

**참고:** 여러 소스 필터를 정의하면 **AND** 논리로 결합됩니다. 즉, 비용 항목이 할당 대상으로 선택되려면 **모든** 필터 조건을 충족해야 합니다. 단일 필터 내에서 `in` 및 `not in` 조건은 **OR** 논리를 사용하여 나열된 값 중 **하나라도** 일치하면 선택됩니다. 예를 들어 `aws_product is ec2` 및 `aws_usage_type in [BoxUsage:m7g.16xlarge, BoxUsage:c6g.8xlarge]`으로 필터링하면 제품이 EC2 **AND** 사용 유형이 해당 인스턴스 유형 중 하나인 비용이 선택됩니다. 서로 다른 태그에 OR 논리를 적용하려면 별도의 할당 규칙을 만듭니다.


### 2단계 - 할당 방법 선택 {#step-2-choose-an-allocation-method}

각 할당 방법이 작동하는 방식에 대한 설명과 예시는 다음과 같습니다.

{{< tabs >}}

{{% tab "균등" %}}

{{< img src="cloud_cost/custom_allocation_rules/even_diagram.png" alt="균등 분할 전략을 보여주는 다이어그램" style="width:70%;" >}}

균등 전략을 사용하면 비용이 대상 태그에 균등하게 할당됩니다. [필터를 적용](#step-4---optional-apply-filters)하여 청구서에서 비율 산정에 사용할 부분을 좁힙니다.

{{< img src="cloud_cost/custom_allocation_rules/ui-even.png" alt="Datadog에서 볼 수 있는 균등 분할 전략" style="width:90%;" >}}

{{% /tab %}}

{{% tab "사용자 지정 비율" %}}

{{< img src="cloud_cost/custom_allocation_rules/custom_percentage_diagram.png" alt="균등 분할 전략을 보여주는 다이어그램" style="width:70%;" >}}

사용자 지정 비율 전략을 사용하면 선택한 대상 태그에 대해 고정된 사용자 지정 비율을 정의할 수 있습니다. 예를 들어 3개의 대상(`teamA`, `teamB`, `teamC`)이 있는 경우 `teamA`에 60%, `teamB`에 30%, `teamC`에 10%를 할당할 수 있습니다.

{{< img src="cloud_cost/custom_allocation_rules/ui-custom.png" alt="Datadog에서 볼 수 있는 균등 분할 전략" style="width:90%;" >}}

{{% /tab %}}

{{% tab "비례" %}}

{{< img src="cloud_cost/custom_allocation_rules/proportional_diagram-2.png" alt="비례 분할 전략을 보여주는 다이어그램" style="width:70%;" >}}

비용은 대상 값별 지출액의 비율에 따라 할당됩니다. 균등 할당과 마찬가지로 필터와 파티션을 설정하여 할당을 추가로 사용자 지정할 수 있습니다.

앞의 다이어그램에서 분홍색 막대는 비용 할당에 대한 필터를 나타냅니다. 이 필터를 적용하면 EC2 지원 비용이 _전체 EC2 지출에서 각 팀이 차지하는 비율에 따라_ 팀별로 분할됩니다.

이 할당에 대한 규칙을 만들려면 다음을 수행합니다.

- 할당할 비용(소스) 정의: EC2 지원 비용 (`aws_product:support`).
- 할당 방법 선택: {{< ui >}}Proportional by spend{{< /ui >}}.
- 비용을 분할할 [대상 태그](#step-3---define-the-destination) 선택: 사용자 (`User A`, `User B`, `User C`).
- [필터](#step-4---optional-apply-filters)를 적용하여 할당을 구체화합니다: EC2 (`aws_product:ec2`).
- 할당 규칙을 [파티셔닝](#step-5---optional-apply-a-partition)하여 하위 할당 생성: 환경 (`env`).

세그먼트별 할당을 위해 비용 비율을 파티셔닝하는 방법도 지정할 수 있습니다. 예를 들어, `staging` 및 `production`와 같은 태그를 사용하여 환경별로 비용을 파티셔닝하면 각 환경에 대해 비율이 별도로 계산됩니다. 이를 통해 각 파티션 내의 비율에 따라 비용이 할당됩니다.

{{< img src="cloud_cost/custom_allocation_rules/ui-proportional-by-spend.png" alt="Datadog에서 볼 수 있는 비례 분할 전략" style="width:90%;" >}}

{{% /tab %}}

{{% tab "메트릭 기반 동적 할당" %}}

<div class="alert alert-info">메트릭 기반 동적 할당 방법을 사용하려면 <a href="https://www.datadoghq.com/pricing/?product=cloud-cost-management#products">CCM Enterprise 플랜</a>이 필요합니다.</div>

{{< img src="cloud_cost/custom_allocation_rules/dynamic_diagram.png" alt="메트릭 기반 동적 할당 전략을 보여주는 다이어그램" style="width:70%;" >}}

메트릭 기반 할당을 사용하면 Datadog의 [메트릭 쿼리][1]를 기반으로 비용을 분할할 수 있습니다. 성능 메트릭을 사용하여 비용을 할당하면 애플리케이션 사용 패턴에 따라 비용을 더 정확하게 할당할 수 있습니다.

예를 들어, 이 PostgreSQL 메트릭 쿼리 `sum:postgresql.queries.time{*} by {user}.as_count()`는 사용자별 총 쿼리 실행 시간을 추적합니다. 그런 다음 상대적 값을 사용하여 총 PostgreSQL 비용 중 얼마를 각 사용자에게 할당해야 하는지 결정합니다.

이 할당에 대한 규칙을 만들려면 다음을 수행합니다.

- 할당할 비용 정의(소스): PostgreSQL 비용 (`azure_product_family:dbforpostgresql`).
- 할당 방법 선택: {{< ui >}}Dynamic by metric{{< /ui >}}
- 비용을 분할할 [대상 태그](#step-3---define-the-destination) 선택: 사용자 (`User A`, `User B`, `User C`).
- 소스 비용을 분할하는 데 사용되는 메트릭 쿼리 정의: 사용자별 쿼리 실행 시간(`sum:postgresql.queries.time{*}` 기준 `{user}.as_count`).
- 할당 규칙을 [파티셔닝](#step-5---optional-apply-a-partition)하여 하위 할당 생성: 환경(`env`).

{{< img src="cloud_cost/custom_allocation_rules/ui-dynamic-by-metric.png" alt="Datadog에서 볼 수 있는 메트릭 기반 동적 분할 전략" style="width:90%;" >}}

[1]: /ko/metrics/#querying-metrics

{{% /tab %}}

{{< /tabs >}}

### 3단계 - 대상 정의 {#step-3-define-the-destination}

`team`, `department` 또는 `service`와 같이 할당된 비용을 받을 차원을 결정합니다. 예를 들면 다음과 같습니다.

대상 태그에 대해 여러 값을 선택할 수 있습니다. 예를 들어 `team` 태그를 선택하면 `teamA`, `teamB`, `teamC`와 같은 특정 팀을 선택하여 할당된 비용을 받도록 할 수 있습니다.

### 4단계 - (선택 사항) 필터 적용 {#step-4-optional-apply-filters}

전체 할당 규칙에 필터를 적용합니다. 필터를 사용하면 관련 클라우드 지출 하위 집합에 할당 규칙을 적용할 수 있습니다.

_예: 환경이 프로덕션인 경우에만 비용 할당을 적용합니다._

- {{< ui >}}Proportional by spend{{< /ui >}}: 공유 비용을 팀 태그에 각 팀의 지출액에 비례하여 할당한다고 가정해 보겠습니다. 필터를 추가해 `aws_product` 값이 `ec2`인 항목에 대한 팀별 지출액에 비례하는 비용 할당을 생성할 수 있습니다.
- {{< ui >}}Dynamic by metric{{< /ui >}}: 공유 PostgreSQL 비용을 서비스 태그에 각 서비스의 쿼리 실행 시간에 비례하여 할당한다고 가정해 보겠습니다. 필터를 추가하여 `environment` 값이 `production`인 경우에만 적용되는 비용 할당을 생성할 수 있습니다.

### 5단계 - (선택 사항) 파티션 적용 {#step-5-optional-apply-a-partition}

파티셔닝을 사용하면 단일 할당 규칙을 여러 하위 할당으로 분할할 수 있습니다. 예를 들어, 각 환경(예: 프로덕션 및 스테이징)에 대해 별도의 규칙을 만드는 대신 `environment`을 기준으로 파티셔닝된 하나의 규칙을 만들 수 있습니다. 분할된 각 하위 할당은 동일한 할당 구조를 사용하지만 해당 태그 값과 일치하는 비용에만 적용됩니다.

**참고**: Dynamic by Metric의 경우 파티션 기준으로 선택한 태그가 Cloud Cost 데이터와 메트릭 데이터 모두에 존재해야 합니다.

{{< tabs >}}

{{% tab "균등 할당" %}}

이 파티션을 사용하면 동일한 균등 할당 규칙이 각 환경에 적용됩니다.

{{< img src="cloud_cost/custom_allocation_rules/even_partition_diagram.png" alt="파티셔닝을 사용한 균등 분할 전략을 보여주는 다이어그램" style="width:100%;" >}}

{{% /tab %}}

{{% tab "비례 할당" %}}

이 파티션을 사용하면 동일한 비례 할당 규칙이 각 환경에 적용됩니다.

{{< img src="cloud_cost/custom_allocation_rules/proportional_partition_diagram-2.png" alt="파티셔닝을 사용한 비례 분할 전략을 보여주는 다이어그램" style="width:100%;" >}}

{{% /tab %}}

{{% tab "메트릭별 동적 할당" %}}

이 파티션을 사용하면 동일한 메트릭별 동적 할당 규칙이 각 환경에 적용됩니다.

{{< img src="cloud_cost/custom_allocation_rules/dynamic_partition_diagram.png" alt="파티셔닝을 사용한 동적 분할 전략을 보여주는 다이어그램" style="width:100%;" >}}

{{% /tab %}}

{{< /tabs >}}

## 규칙 관리{#managing-rules}
규칙은 Cloud Cost 설정 페이지의 [사용자 지정 할당 규칙 섹션][2]에서 수정 및 삭제할 수 있습니다. 규칙 이름을 제외한 모든 필드는 재구성할 수 있습니다.

사용자 지정 할당 규칙을 삭제하면 연결된 할당이 24시간 이내에 당월 및 전월 데이터에서 자동으로 제거됩니다. 더 오래된 데이터에서 할당을 제거하려면 [Datadog 지원팀][3]에 문의하여 백필을 요청하세요.

사용자 지정 할당 규칙을 삭제하지 않고 비활성화할 수도 있습니다.

규칙은 목록에 표시된 순서대로 적용됩니다.

## 할당 시각화 {#visualize-your-allocations}
사용자 지정 할당 규칙에 대한 변경 사항이 적용되는 데 최대 24시간이 소요될 수 있습니다. 적용 후에는 Cloud Cost Management 전체에서 새로운 할당을 확인할 수 있습니다. 사용자 지정 할당 비용에는 할당을 적용한 규칙 이름을 나타내는 `allocated_by_rule` 태그도 포함됩니다.

{{< img src="cloud_cost/custom_allocation_rules/visualize_your_allocations-1.png" alt="Datadog 전반의 할당 확인" style="width:90%;" >}}

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloud_cost_management/allocation/tag_pipelines/
[2]: https://app.datadoghq.com/cost/settings/custom-allocation-rules
[3]: https://www.datadoghq.com/support/
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/custom_allocation_rule
[5]: /ko/api/latest/cloud-cost-management/#create-custom-allocation-rule