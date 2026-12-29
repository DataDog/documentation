---
further_reading:
- link: /incident_response/on-call/
  tag: 설명서
  text: Datadog On-Call
- link: /incident_response/on-call/pages/
  tag: 설명서
  text: 페이지
- link: /incident_response/on-call/escalation_policies/
  tag: 설명서
  text: 에스컬레이션 정책
- link: /incident_response/on-call/notification_preferences/
  tag: 설명서
  text: 알림 설정
title: On-Call Analytics
---
## 개요 {#overview}

On-Call Analytics는 페이징이 팀과 담당자에게 어떤 영향을 미치는지 보여줍니다. 이를 사용하여 노이즈가 많은 서비스와 모니터를 찾고, 담당자가 페이지를 확인하고 해결하는 데 걸리는 시간을 측정하며, 하루 중 언제 사람들이 방해받는지 확인합니다.

On-Call Analytics를 열려면 [{{< ui >}}On-Call{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1] 경로로 이동합니다. 페이지에는 두 개의 탭이 있습니다.

- [Page Review](#page-review): 조직 또는 선택한 팀의 페이징 활동을 요약하는 사전 구축된 위젯입니다.
- [Explorer](#explorer): 개별 On-Call 이벤트를 검색, 시각화 및 내보내기 위한 쿼리 인터페이스입니다.

## Page Review {#page-review}

{{< img src="incident_response/on-call/analytics/on-call-analytics-page-review.png" alt="지난주 모든 팀의 Total Pages, MTTA, MTTR을 On-Call Overview 섹션에 표시하는 Page Review 탭입니다." style="width:100%;" >}}

Page Review 탭은 페이징 활동을 요약하는 사전 구축된 위젯 세트입니다. 가장 자주 호출되는 팀이 어디인지, 페이지가 제시간에 확인되는지 등 On-Call 경험에 대한 일반적인 질문에 답해 줍니다.

{{< ui >}}Team{{< /ui >}} 필터를 사용하여 하나 이상의 팀을 검토하거나 {{< ui >}}All teams{{< /ui >}} 상태로 두어 전체 조직을 검토하고 기간을 선택합니다. 총 페이지 수, 평균 확인 시간(MTTA) 및 평균 해결 시간(MTTR)은 각각 이전 기간과 비교됩니다. 메트릭에서 {{< ui >}}View Pages{{< /ui >}} 클릭 시 해당 페이지를 확인할 수 있습니다.

Page Review를 사용하여 다음 작업을 수행합니다.

- **응답 시간 측정**: 시간 경과에 따른 MTTA 및 MTTR을 추적하고, 에스컬레이션과 확인되지 않은 채 자동 해결된 페이지를 검토합니다.
- **노이즈가 많은 알림 찾기**: 가장 자주 호출되는 서비스 및 모니터를 식별합니다. 자동 해결된 페이지가 많거나 단일 모니터가 대부분의 페이지를 생성한다면, 조정할 수 있는 알림이 있음을 나타내는 경우가 많습니다.
- **페이징 부하 비교**: 가장 많은 페이지를 받는 팀과 담당자를 확인하고, 소스, 대상 및 긴급도별로 페이지가 어떻게 분류되는지 확인합니다. 팀 순위는 팀 필터가 적용되지 않은 경우에만 나타납니다.
- **근무 시간 외 방해 파악**: 각 담당자의 현지 시간대를 기준으로 요일과 시간대별 긴급도가 높은 알림의 히트맵을 검토합니다.

## Explorer {#explorer}

Explorer 탭을 사용하면 On-Call 이벤트를 쿼리하고 자체 시각화를 만들 수 있습니다. {{< ui >}}Type{{< /ui >}} 드롭다운에서 이벤트 유형을 선택합니다.

| 카테고리 | 이벤트 유형 |
|----------|-------------|
| Page Events | Created, Acknowledged, Acknowledgement Timeout, Escalated, Re-assigned, Resolved, On Hold, Released |
| Others | Notification Sent, Shift Change |

Explorer의 열과 패싯은 이벤트 유형에 따라 변경됩니다. 예를 들어, Acknowledged 이벤트에는 페이지를 확인한 사용자, 페이지 지속 시간, 최초 확인까지 걸린 시간이 포함됩니다.

쿼리(예: `page.target.team_handle:<TEAM_HANDLE>`)를 사용하거나 패싯 패널을 사용하여 이벤트를 필터링하고 시간 범위를 선택합니다. {{< ui >}}Visualize as{{< /ui >}}에서 결과를 목록, 시계열, 상위 목록, 막대 차트 또는 표로 표시합니다. 목록 보기에서 이벤트를 클릭하여 모든 속성을 확인합니다.

{{< img src="incident_response/on-call/analytics/on-call-analytics-explorer.png" alt="각 페이지를 확인한 사용자 이름별로 그룹화된 상위 목록으로 한 팀의 Acknowledged 이벤트를 보여주는 Explorer 탭입니다." style="width:100%;" >}}

예를 들어, 어떤 담당자가 팀의 페이지를 확인하고 확인하는 데 얼마나 걸리는지 알아보려면 다음과 같이 합니다.

1. {{< ui >}}Type{{< /ui >}} 드롭다운에서 {{< ui >}}Acknowledged{{< /ui >}}을 선택합니다.
2. 검색창에 `page.target.team_handle:<TEAM_HANDLE>`를 입력합니다.
3. {{< ui >}}Visualize as{{< /ui >}}에서 {{< ui >}}Top List{{< /ui >}}를 선택합니다.
4. {{< ui >}}by{{< /ui >}} 필드에서 {{< ui >}}Page Acknowledged by User Name{{< /ui >}}을 선택합니다.
5. 응답 시간을 비교하려면 {{< ui >}}All Events{{< /ui >}} 대신 {{< ui >}}Time to 1st Acknowledge{{< /ui >}}로 바꾸고 {{< ui >}}Count of{{< /ui >}} 대신 {{< ui >}}Avg of{{< /ui >}}로 변경합니다.

이벤트를 내보내려면 {{< ui >}}Visualize as{{< /ui >}}에서 {{< ui >}}List{{< /ui >}} 또는 {{< ui >}}Table{{< /ui >}}을 선택하고 {{< ui >}}Download as CSV{{< /ui >}}을 클릭합니다. 시각화를 다른 곳에서 재사용하려면 {{< ui >}}Save to Dashboards{{< /ui >}}을 클릭하거나 {{< ui >}}More...{{< /ui >}}를 클릭한 후 {{< ui >}}Save to Notebook{{< /ui >}}을 선택합니다. 목록 시각화는 대시보드나 노트북에 저장할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/analytics