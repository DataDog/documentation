---
description: Cloud Cost Management에서 클라우드 및 AI 지출을 그로 인해 발생하는 비즈니스 성과와 연결하여 단위 경제성을
  측정하세요.
further_reading:
- link: /cloud_cost_management/planning/
  tag: 설명서
  text: 계획
- link: /cloud_cost_management/ai_costs/
  tag: 설명서
  text: AI 비용
- link: /cloud_cost_management/planning/budgets
  tag: 설명서
  text: 예산
- link: /cloud_cost_management/tags/
  tag: 설명서
  text: 태그
- link: /metrics/custom_metrics/
  tag: 설명서
  text: Custom Metrics
title: 성과
---
<div class="alert alert-info">Outcomes는 Preview 상태입니다.</div>

## 개요 {#overview}

Cloud Cost Management Outcomes는 다음을 이해하는 데 도움을 줍니다. {{< tooltip text="unit economics" tooltip="주문 1건, 활성 사용자 1명 또는 토큰 100만 개와 같은 가치 단위 1개를 제공하는 데 드는 비용입니다." >}} 각 가치 단위에 드는 비용을 추적하여 파악합니다.

성과는 지출의 일부를 그로 인해 발생하는 결과(예: 처리된 토큰, 활성 사용자 또는 완료된 주문)와 연결하고 시간 경과에 따른 단위당 비용을 보여줍니다. 총 지출은 얼마를 지불하고 있는지 알려주지만, 그 대가로 무엇을 얻고 있는지는 알려주지 않습니다. 청구 금액이 증가할 때, Outcomes는 각 단위의 비용도 증가했는지 보여줍니다. 그렇지 않다면 지출은 수요에 따라 증가하는 것입니다. 그렇다면 비용 효율성이 떨어지고 있는 것입니다.

Outcomes를 사용하면 다음을 수행할 수 있습니다.

- 기능, 제품 또는 AI 도구의 투자 수익률 파악
- 시간 경과에 따른 단위당 비용 개선 또는 악화 여부 추적
- 공급자, 팀 및 서비스 간의 효율성 비교
- 제안된 성과에서 시작하거나 비즈니스에 중요한 메트릭에 맞춰 직접 성과 생성

## 시작하기 {#getting-started}

Outcomes를 사용하여 지출이 어떤 성과를 내는지 파악하세요.

1. [**Cloud Cost > Plan > Outcomes**][1]로 이동하세요.
2. 조직에서 추적 중인 성과와 Datadog에서 제안한 성과를 검토하세요. [Suggested outcomes](#suggested-outcomes) 섹션을 참조하세요.
3. 중요한 제안을 추적하기 시작하거나 측정하려는 기능 또는 서비스에 대한 [성과를 직접 만드세요](#create-an-outcome).
4. 단위당 비용이 상승하는 성과를 조사하세요. 예시는 [사용 사례](#use-cases) 섹션을 참조하세요.

## 성과 보기 {#view-outcomes}

Outcomes 페이지에는 조직에서 추적하는 각 성과가 카드로 표시되므로, 각 가치 단위당 비용과 그 추세를 한눈에 확인할 수 있습니다.

{{< img src="cloud_cost/planning/outcomes-overview-1.png" alt="팀별로 그룹화된 Outcomes 페이지에는 단위당 비용, 이전 기간 대비 변화, 추세 그래프가 포함된 카드가 표시됩니다." style="width:100%;" >}}

각 카드에는 다음 정보가 표시됩니다:

- {{< ui >}}Cost per unit{{< /ui >}}: 선택한 기간 동안의 각 성과 비용입니다.
  - _예: `$14.98 / 1M tokens`는 처리된 토큰 100만 개당 $14.98를 지출했음을 의미합니다._
- {{< ui >}}vs. previous period{{< /ui >}}: 이전 기간 대비 단위당 비용의 변화율입니다.
- {{< ui >}}Trend graph{{< /ui >}}: 시간에 따른 단위당 비용입니다. 그래프 위로 마우스를 가져가면 특정 날짜의 값을 확인할 수 있습니다.
- {{< ui >}}Created by{{< /ui >}}: Datadog이 성과를 제안했는지 아니면 조직 내 누군가가 생성했는지 여부와 해당 성과에 할당된 팀 또는 태그입니다.

## 제안된 성과 {#suggested-outcomes}

OpenAI 또는 Anthropic에 대해 [AI Costs][2]를 설정한 경우, 1M OpenAI 토큰당 비용, 1M Anthropic 토큰당 비용, OpenAI 사용자당 비용, Anthropic 사용자당 비용과 같은 제안이 표시될 수 있습니다.

{{< img src="cloud_cost/planning/outcomes-suggested-1.png" alt="OpenAI 및 Anthropic 토큰과 사용자에 대한 제안된 성과이며, 각각 Dismiss 및 Start tracking 버튼이 있습니다." style="width:100%;" >}}

{{< ui >}}Start tracking{{< /ui >}}을 클릭하여 조직의 성과에 제안을 추가하거나, {{< ui >}}Dismiss{{< /ui >}}를 클릭하여 관련 없는 제안을 숨기세요.

## 성과 만들기 {#create-an-outcome}

사용자 지정 성과를 사용하면 비용을 지출하는 모든 항목의 가치를 측정할 수 있습니다. 비용 및 사용량 데이터를 스프레드시트로 내보내 단위당 비용을 수동으로 계산하는 대신, 지출의 일부를 Datadog의 모든 메트릭과 연결하여 시간에 따른 비율을 추적할 수 있습니다.

1. [**Cloud Cost > Plan > Outcomes**][1]로 이동하여 {{< ui >}}New Outcome{{< /ui >}} 항목을 클릭합니다.
2. {{< ui >}}Name the feature to track{{< /ui >}}: 성과를 설명하는 이름을 지정합니다. 예를 들면 `Cost per active Anthropic user`입니다.
3. {{< ui >}}Define the cost{{< /ui >}}: 측정하려는 비용을 선택합니다. {{< ui >}}Simple filtering{{< /ui >}} 기능으로 {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Org Type{{< /ui >}} 또는 {{< ui >}}Model{{< /ui >}} 등의 값을 선택하고 {{< ui >}}+ Filter{{< /ui >}} 항목을 클릭하여 태그를 더 추가합니다. 더 많은 제어가 필요한 경우 {{< ui >}}Advanced filtering{{< /ui >}}을(를) 사용하여 비용 쿼리를 작성합니다.
4. {{< ui >}}Define the outcome{{< /ui >}}: 병합된 풀 요청, 성공적인 채팅 세션 또는 활성 사용자와 같이 비용을 지불하는 결과를 나타내는 메트릭을 쿼리합니다.
5. {{< ui >}}Add tags{{< /ui >}}: 성과를 소유한 [{{< ui >}}Teams{{< /ui >}}][4]에 할당하고 필터링에 사용할 {{< ui >}}Tags{{< /ui >}} 항목을 추가하여 적절한 담당자가 이를 찾고 추적할 수 있도록 합니다.
6. {{< ui >}}Preview{{< /ui >}} 패널을 확인한 다음 {{< ui >}}Save Outcome{{< /ui >}} 항목을 클릭합니다.

{{< img src="cloud_cost/planning/outcomes-create-1.png" alt="Anthropic 사용자당 비용 미리보기 옆에 이름, 비용, 성과 및 태그 필드가 있는 성과 편집기입니다." style="width:100%;" >}}

_예: 46명의 활성 사용자 전체에 걸친 약 $37,300의 엔터프라이즈 Anthropic 지출은 Anthropic 사용자당 $809.92의 비용입니다._

## 대시보드 및 노트북에 성과 추가 {#add-outcomes-to-dashboards-and-notebooks}

[대시보드][7] 및 [노트북][8]에 성과를 추가하여 단위 경제성을 좌우하는 운영 메트릭과 함께 추적하세요. 예를 들어, 완료된 주문당 비용을 결제 지연 시간 및 오류율 옆에 배치하면 성능 변화가 각 주문 비용에 어떤 영향을 미치는지 확인할 수 있습니다.

## 사용 사례 {#use-cases}

### 각 AI 사용자의 비용 이해 {#understand-the-cost-of-each-ai-user}

귀하의 조직은 엔터프라이즈 Anthropic 플랜 비용을 지불하고 있으며 도입이 증가하고 있습니다. 재무 부서에서는 각 활성 사용자의 비용이 얼마인지, 그리고 더 많은 사람이 사용하기 시작함에 따라 해당 비용이 일정하게 유지되는지 알고 싶어 합니다.

이에 답하려면 이름이 `Cost per active Anthropic user`인 성과를 만드세요. {{< ui >}}Define the cost{{< /ui >}}에서 {{< ui >}}Provider{{< /ui >}} 값은 `Anthropic`로, {{< ui >}}Org Type{{< /ui >}} 값은 `enterprise`로 설정합니다. {{< ui >}}Define the outcome{{< /ui >}}에서 Anthropic 토큰 사용량 메트릭을 쿼리하고 `user_name` 등의 사용자 태그별로 합산합니다. [`count_nonzero`][5] 기능을 적용하여 해당 기간에 토큰을 사용한 사용자를 각각 계산합니다. 표시 레이블의 값을 `Anthropic user`로 설정하세요.

성과는 시간이 지남에 따라 각 활성 사용자에게 드는 비용을 보여줍니다. 사용자당 비용이 도입보다 빠르게 증가한다면 소수의 헤비 유저가 대부분의 지출을 유발하고 있을 수 있습니다. 각 AI 공급자에 대해 대응하는 성과를 만들어 나란히 비교하고, 그 결과를 라이선스 및 시트 계획에 활용하세요.

헤드카운트보다 효율성이 더 중요하다면 대신 1M 토큰당 비용을 추적하세요. 워크로드를 더 작은 모델로 이동한 후 1M 토큰당 비용이 하락한다면 해당 변경으로 인해 각 토큰의 비용이 낮아졌음을 의미합니다.

### 각 주문의 비용 이해 {#understand-the-cost-of-each-order}

결제 서비스는 클라우드 컴퓨팅과 관리형 데이터베이스에서 실행되며, 인프라 비용은 매달 증가합니다. 이러한 증가가 주문 증가 때문인지 아니면 인프라 효율성 저하 때문인지 확인해야 합니다.

이 질문에 답하려면 이름이 `Cost per completed order`인 성과를 만드세요. {{< ui >}}Define the cost{{< /ui >}}에서 `service:checkout` 태그가 지정된 리소스 등 결제를 처리하는 리소스만 표시되도록 필터링하세요. {{< ui >}}Define the outcome{{< /ui >}}에서 애플리케이션이 완료된 주문마다 내보내는 [사용자 지정 메트릭][6]을 쿼리하고 표시 레이블의 값을 `order`로 설정하세요.

총 비용은 증가하지만 주문당 비용이 일정하게 유지된다면 지출이 수요에 따라 확장되는 것입니다. 주문당 비용이 증가하면 인프라 효율성을 떨어뜨린 최근 변경 사항을 찾아보세요. 이 결과를 사용하여 재무 및 제품 팀이 이해할 수 있는 단위로 규모 조정이나 새로운 약정과 같은 최적화의 비즈니스 영향을 보여줄 수도 있습니다.

동일한 접근 방식을 병합된 풀 요청당 비용, 성공적인 채팅 세션당 비용, API 요청당 비용 등 Datadog에서 측정할 수 있는 모든 결과에 적용할 수 있습니다.

## 권한 {#permissions}

| 액션 | 필수 권한 |
|--------|---------------------|
| 결과 보기 | `cloud_cost_management_read` |
| 결과 생성, 편집 또는 삭제 | `cloud_cost_management_write` |

CCM 권한의 전체 목록은 [권한 설명서][3]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/outcomes
[2]: /ko/cloud_cost_management/ai_costs/
[3]: /ko/cloud_cost_management/setup/permissions
[4]: /ko/account_management/teams/
[5]: /ko/dashboards/functions/count/
[6]: /ko/metrics/custom_metrics/
[7]: /ko/dashboards/
[8]: /ko/notebooks/