---
aliases:
- /ko/tracing/software_catalog/guides/cloud_cost_management
- /ko/software_catalog/guides/cloud_cost_management
- /ko/tracing/service_catalog/guides/cloud_cost_management
- /ko/service_catalog/guides/cloud_cost_management
- /ko/service_catalog/use_cases/cloud_cost_management
- /ko/software_catalog/use_cases/cloud_cost_management
description: Catalog, Scorecards 및 Cloud Cost Management를 결합하여 팀 수준에서 비용 이상 징후를 모니터링하고
  태그 지정 규정을 준수하도록 합니다.
further_reading:
- link: /internal_developer_portal/catalog/
  tag: 설명서
  text: Datadog Catalog
- link: /internal_developer_portal/scorecards/
  tag: 설명서
  text: Datadog Scorecards
- link: /cloud_cost_management/
  tag: 설명서
  text: Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/monitor-cloud-costs-with-scorecards/
  tag: 블로그
  text: Scorecards를 사용한 클라우드 비용 모니터링 모범 사례
title: 클라우드 비용 관리 및 최적화
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Scorecards가 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog의 [Catalog][4], [Scorecards][2] 및 [Workflow Automation][5]을 통해 조직은 팀 수준의 세분성으로 클라우드 비용을 모니터링 및 최적화하여 적절한 비용 할당과 프로토콜 준수를 보장할 수 있습니다.

## 비용 급증을 선제적으로 모니터링 {#proactively-monitor-cost-spikes}

[Datadog Cloud Cost Management][1]는 Catalog와 통합되어 실시간으로 비용 이상 징후를 감지하고 경고합니다. 팀은 트래픽 변동, 배포 또는 PR 병합과 같은 서비스 수준 변경 사항과 비용 급증을 연관시켜 신속하게 조사할 수 있습니다. 

{{< img src="tracing/software_catalog/ccm-use-cases-cost-spikes.png" alt="인프라의 다양한 구성 요소에 대한 비용 메트릭을 보여주는 Catalog 내 서비스의 Costs 탭입니다." >}}

## 비용 규정 준수 및 투명성 보장 {#ensure-cost-compliance-and-transparency}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Scorecards가 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

팀은 클라우드 리소스에 태그를 지정하고 [Scorecards][2]를 통해 규정 준수 여부를 추적하여 비용 할당을 모니터링하고 최적화할 수 있습니다. 

예를 들어, 인프라 구성 요소에 'team' 태그를 지정하고 이 관행을 강제하기 위한 사용자 지정 Scorecard 규칙을 설정하여 팀 수준의 비용 추적을 활성화할 수 있습니다. 

Datadog은 비용 관리 프로세스를 구축하는 데 도움이 되는 사전 구성된 [Workflow blueprints][3]를 제공합니다. 블루프린트를 그대로 사용하거나 사용 사례에 맞게 평가 로직을 수정할 수 있습니다. 

{{< img src="tracing/software_catalog/ccm-use-cases-finops.png" alt="서비스 비용의 80%에 팀별로 태그를 지정하도록 요구하는 Scorecard 규칙입니다." >}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloud_cost_management/
[2]: /ko/internal_developer_portal/scorecards/
[3]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[4]: /ko/internal_developer_portal/catalog/
[5]: /ko/actions/workflows/