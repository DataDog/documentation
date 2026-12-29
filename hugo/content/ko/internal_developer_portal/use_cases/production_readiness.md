---
aliases:
- /ko/tracing/software_catalog/use_cases/production_readiness
- /ko/software_catalog/use_cases/production_readiness
description: Catalog를 사용하여 서비스가 프로덕션 환경으로 넘어가기 전에 모니터링 범위를 평가하고, 거버넌스 모범 사례를 적용하며,
  보안 및 비용 최적화 기회를 식별하세요.
further_reading:
- link: /infrastructure/
  tag: 설명서
  text: Infrastructure Monitoring
- link: /internal_developer_portal/scorecards/
  tag: 설명서
  text: Scorecards
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
title: 프로덕션 준비 상태 평가
---
Catalog를 사용하면 모니터링 범위를 평가하고, 거버넌스 모범 사례를 적용하며, 보안 및 비용 최적화 기회를 식별하여 엔티티가 프로덕션 준비 상태인지 확인할 수 있습니다.

## 모니터링 범위 평가 {#evaluate-monitoring-coverage}

Catalog를 사용하여 다음을 수행할 수 있습니다. 
- 모니터링 또는 관찰 가능성 데이터가 부족한 엔티티를 식별합니다.
- 누락된 SLO나 모니터, 또는 소유자가 없는 엔티티와 같은 격차를 감지합니다.
- 태깅 모범 사례를 적용하고 교차 텔레메트리 인사이트를 활성화하기 위한 구성을 확인합니다.

[Catalog][3]에서 엔티티를 클릭하여 상세 측면 패널을 열고 Setup Guidance 탭을 찾으세요. 이 섹션에서는 서비스가 Monitors, SLOs, Error Tracking과 같은 Datadog 기능을 활용하는 데 필요한 설정을 갖추었는지 확인할 수 있습니다. 또한 서비스가 추적 및 로그와 같은 주요 텔레메트리 데이터를 수집하도록 올바르게 구성되었는지 확인할 수 있습니다.

{{< img src="tracing/software_catalog/production-readiness-setup-guidance.png" alt="서비스의 구성 완료 상태와 권장 설정 단계를 보여주는 서비스용 Setup Guidance 탭 " style="width:100%;" >}}

**참고**: 이 표는 제품 청구가 아닌 서비스 활동을 반영합니다. 예를 들어, 서비스가 장기간 인프라 메트릭을 내보내지 않은 경우 호스트나 컨테이너에서 실행 중이더라도 Infrastructure Monitoring에 Not Detected로 표시될 수 있습니다.

## 거버넌스 및 관찰{#governance-and-observation}

### Scorecards를 사용하여 상태 및 성능 추적{#use-scorecards-to-track-health-and-performance}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Scorecards가 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Scorecards][1]는 팀과 서비스 전반의 모범 사례에 대한 상위 수준의 보기를 제공하여, 효과적으로 소통하고 서비스 상태 및 성능을 개선하기 위한 정보에 입각한 조치를 취할 수 있도록 돕습니다. Catalog에 메타데이터가 정의된 엔티티는 Production Readiness, Observability Best Practices, Ownership & Documentation의 통과-실패 기준에 따라 자동으로 평가됩니다.

{{< img src="tracing/software_catalog/production-readiness-governance-and-obs.png" alt="Production Readiness, Observability Best Practices, Ownership and Documentation의 기본 스코어카드와 각 항목의 백분율 점수" style="width:100%;" >}}

### Security 탭을 사용한 취약점 해결 {#use-the-security-tab-to-address-vulnerabilities}

Catalog의 Security 탭을 사용하여 서비스 종속성의 취약점을 식별하고 수정하세요. 이 보기에서는 어떤 서비스가 공격의 표적이 가장 많이 되고 심각한 위협에 노출되어 있는지도 확인할 수 있습니다.

{{< img src="tracing/software_catalog/security-tab.png" alt="각 서비스의 취약점 위험 및 공격 노출을 보여주는 Catalog의 Security 탭 보기" style="width:100%;" >}}

특정 서비스의 보안 세부 정보를 살펴보려면 다음 중 하나를 수행하세요.

- Catalog에서 서비스를 클릭하여 서비스 측면 패널을 열고 Security 탭을 찾으세요. 

  {{< img src="tracing/software_catalog/production-readiness-security.png" alt="취약점 위험 및 공격 노출에 대한 세부 정보를 보여주는 단일 서비스용 Security 탭" style="width:100%;" >}}

- 서비스 이름 위에 마우스를 올려 **Service Page**를 선택하거나 측면 패널 오른쪽 상단의 **Service Page** 버튼을 사용하여 Service Page의 Security 탭을 살펴보세요.

### Costs 탭을 사용한 지출 최적화 {#use-the-costs-tab-to-optimize-spending}

[Cloud Cost Management][2] 기반의 Costs 탭에서 비효율성, 비용 절감 기회 및 시간 경과에 따른 추세를 파악할 수 있습니다. 비용 데이터와 서비스 메트릭을 한곳에서 확인하여 엔지니어링 변경 사항이 전체 클라우드 지출에 미치는 영향을 파악할 수 있습니다.

{{< img src="tracing/software_catalog/production-readiness-cost-changes.png" alt="서비스별 총비용과 시간 경과에 따른 변화를 보여주는 Catalog의 Costs 보기" style="width:100%;" >}}

특정 서비스의 비용 세부 정보를 살펴보려면 다음 중 하나를 수행하세요.

- Catalog에서 서비스를 클릭하여 서비스 측면 패널을 열고 Costs 탭을 찾으세요.
- 서비스 이름 위에 마우스를 올려 **Service Page**를 선택하거나 측면 패널 오른쪽 상단의 **Service Page** 버튼을 사용하여 Service Page의 Costs 탭을 살펴보세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/internal_developer_portal/scorecards/
[2]: /ko/cloud_cost_management/
[3]: https://app.datadoghq.com/software