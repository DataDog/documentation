---
description: Datadog 사용량 및 도입 현황을 중앙에서 셀프 서비스로 확인할 수 있는 뷰를 제공합니다.
further_reading:
- link: https://docs.datadoghq.com/account_management/audit_trail/
  tag: 설명서
  text: Datadog Audit Trail
- link: https://docs.datadoghq.com/cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/governance-console/
  tag: 블로그
  text: Datadog Governance Console로 관측 가능성 관리 중앙화
- link: https://www.datadoghq.com/blog/datadog-governance/
  tag: 블로그
  text: 'Datadog 거버넌스 101: 혼란에서 일관성으로'
- link: https://www.datadoghq.com/blog/volkswagen-organizations/
  tag: 블로그
  text: 대규모 Datadog 조직 관리의 모범 사례
title: Governance Console
---
{{< callout url="/help/" header="Governance Console 시작" >}}
Governance Console은 엔터프라이즈 플랜을 사용하는 고객만 이용할 수 있습니다. 지원팀에 문의하여 액세스를 요청하세요.
{{< /callout >}}

## 개요 {#overview}

Governance Console은 다중 팀 Datadog 계정을 위한 중앙 집중식 구성 및 거버넌스를 제공합니다. Datadog 배포 전반에 걸쳐 사용량, 도입 현황 및 구성에 대한 통합 뷰를 제공합니다. Governance Console은 정책을 시행하고, 기본 구성을 적용하며, 조직의 활동을 최적화를 위한 인사이트로 변환합니다. 

### 필수 권한 {#required-permissions}

`governance_console_read` 권한은 Governance Console에 대한 액세스를 제어합니다. 역할에 `governance_console_read` 권한이 할당된 사용자는 Governance Console UI와 관련 보고서 및 인사이트를 볼 수 있습니다.

제품별 권한은 제품별 설정을 변경할 수 있는 사용자의 권한을 제한합니다. 예를 들어, 메트릭 구성을 수정하거나 자동화하려면 `metric_tags_write` 권한이 필요합니다.

## Governance Console 사용 {#using-governance-console}

{{< img src="account_management/governance_console/governance-console-overview-3.png" alt="Governance Console 요약 페이지 주요 메트릭의 시각화 자료가 포함된 조직 사용량 요약 섹션을 보여줍니다." style="width:100%;" >}}

### 요약 {#summary}

[요약 페이지][1]는 조직의 Datadog 제품 사용량에 대한 개요를 표시합니다.

### 제품 {#products}

[제품 페이지][2]는 귀하의 조직에서 사용하는 Datadog 제품과 각 제품에 대한 관련 메트릭을 표시합니다. {{< ui >}}View Details{{< /ui >}}를 선택하여 제한 및 할당량을 포함한 특정 제품의 조직 사용량에 대한 자세한 정보를 확인하세요.

### 인사이트 {#insights}

요약 및 제품 페이지에는 비활성 API 키나 수신자가 누락된 모니터와 같이 귀하의 조직이 Datadog을 사용하고 구성하는 방법에 대한 메트릭인 인사이트가 표시됩니다. 사용 가능한 인사이트의 전체 목록은 [Governance Console Insights][5]를 참조하세요.

### 제어 {#controls}

Datadog 거버넌스 제어는 구성 드리프트를 식별하고 책임 있는 사용자에게 알림을 보내 귀하의 Datadog 조직에 정책을 자동으로 구현하도록 돕습니다. 각 제어는 모범 사례 준수 체계를 확립하고 유지하는 데 도움이 됩니다.

[제어 페이지][3]에는 감지, 알림 및 자동 적용을 구성할 수 있는 제어 목록이 표시됩니다. 자세한 내용은 [Governance Console Controls][4]를 참조하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: https://app.datadoghq.com/governance/controls
[4]: /ko/account_management/governance_console/controls
[5]: /ko/account_management/governance_console/insights