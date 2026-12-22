---
description: 대시보드, 모니터 상태 페이지, 서비스 페이지, RUM Explorer에서 회귀의 원인일 가능성이 가장 높은 변경 사항을 찾거나
  Change Explorer, Semantic Search, 위젯, Bits Chat을 사용하여 검색하세요.
further_reading:
- link: https://www.datadoghq.com/blog/ai/investigate-production-alerts/
  tag: 블로그
  text: 프로덕션 경보의 변경 원인 파악을 위해 Qwen3.5-9B를 미세 조정한 방법
- link: /change_tracking/change_types/
  tag: 설명서
  text: 추적된 변경 유형
- link: /dashboards/change_overlays/
  tag: 설명서
  text: 변경 오버레이
- link: /watchdog/faulty_deployment_detection/
  tag: 설명서
  text: Faulty Deployment Detection
- link: /monitors/status/
  tag: 설명서
  text: Monitor Status Page
title: 관련 변경 사항으로 조사
---
## 개요 {#overview}

Change Tracking은 대시보드, 모니터 상태 페이지, 서비스 페이지, RUM Explorer를 포함한 Datadog 제품 전반에서 변경 사항을 사용할 수 있도록 합니다. Bits Chat에서 변경 사항에 대해 질문하거나, 대시보드 및 노트북 위젯에서 변경 데이터를 쿼리하거나, 증상별로 변경 사항을 검색할 수도 있습니다.

## Datadog 제품 전반의 변경 사항 조사 {#investigate-changes-across-datadog-products}

Change Tracking은 Datadog의 여러 페이지에서 사용할 수 있습니다.

| 위치 | 표시 내용 | 요구 사항 |
| --- | --- | --- |
| Dashboards | 대시보드 위의 변경 타임라인, 시계열 위젯의 변경 오버레이, 대시보드 이상에서 열리는 트리아지 카드의 변경 사항 | 변경 오버레이를 사용하려면 최소 하나의 시계열 위젯이 필요합니다. [변경 오버레이][1]를 참조하세요. |
| 대시보드 및 노트북 위젯 | 시계열, 표, 상위 목록과 같은 위젯의 데이터 소스로 사용되는 변경 데이터 | {{< ui >}}Service{{< /ui >}}은 필수 필터입니다. |
| 모니터 상태 페이지 | 페이지 상단에서 경보의 이벤트 그래프와 정렬되는 변경 타임라인 | 모니터의 쿼리, 그룹 또는 태그는 서비스, 호스트, Kubernetes 리소스, RUM 애플리케이션, LLM Observability 애플리케이션 또는 클라우드 리소스와 같이 Change Tracking이 일치시킬 수 있는 항목으로 범위를 지정해야 합니다. Synthetic 및 복합 조건 모니터와 같이 평가 그래프가 없는 모니터 유형은 변경 타임라인을 표시하지 않습니다. |
| 서비스 페이지 | {{< ui >}}Service Summary{{< /ui >}} 섹션의 변경 타임라인 | APM 서비스 배포를 보려면 서비스에 `version` 태그가 필요합니다. [추적된 변경 유형][2]을 참조하세요. |
| RUM Explorer | 프런트엔드 회귀와 프런트엔드 배포 및 프런트엔드 기능 플래그 변경 사항의 연관성을 파악할 수 있도록 RUM Explorer 목록 보기의 그래프 상단에 표시되는 변경 마커 | [RUM 배포 추적][3] 및 플래그 변경 사항에 대한 [RUM 기능 플래그 추적][4] Explorer를 RUM 애플리케이션 또는 뷰로 필터링합니다. |
| Change Explorer | 현재 보고 있는 페이지의 변경 타임라인 밖에서 변경 사항을 검색하는 기능. 변경 사항이나 그 영향을 자연어로 설명하여 검색하는 Semantic Search 포함. | Change Explorer는 미리 보기 상태입니다. Semantic Search는 기능 플래그 및 배포 변경 사항에 사용할 수 있습니다. 배포를 위한 Semantic Search에는 [Source Code Integration][5]이 필요합니다. |

이 페이지들 중 하나에서 변경 사항을 클릭하여 측면 패널을 엽니다.

### 대시보드 {#on-a-dashboard}

대시보드에서 Datadog은 사용자가 보고 있는 내용과 가장 관련성이 높은 변경 사항을 표시합니다. 기본적으로 변경 오버레이는 대시보드 검색창의 필터를 사용합니다. Datadog은 지원되는 템플릿 변수와 함께 사용 가능한 경우 가장 관련성이 높은 서비스를 미리 선택합니다.

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="변경 오버레이가 켜진 대시보드로, 가장 관련성이 높은 서비스에 대한 변경 타임라인을 보여줍니다." style="width:100%;" >}}

1. [대시보드][6]로 이동합니다.
1. 변경 오버레이가 아직 켜져 있지 않으면 페이지 상단의 {{< ui >}}Show Overlays{{< /ui >}}을 클릭합니다.
1. (선택 사항) 표시할 변경 사항을 선택하려면 APM 또는 RUM 변경 유형을 선택하고 필터를 추가합니다.
1. 변경 표시기나 오버레이 위에 마우스를 올려 요약을 확인하거나 클릭하여 측면 패널을 엽니다.

변경 사항은 대시보드 위젯에서 강조 표시된 이상을 클릭하면 열리는 트리아지 카드에도 나타납니다. {{< ui >}}Relevant changes{{< /ui >}} 섹션은 이상 직전에 발생하여 그 원인이 되었을 수 있는 변경 사항을 보여줍니다. 변경 사항을 클릭하여 측면 패널을 열거나 {{< ui >}}View all{{< /ui >}}을 클릭하여 모든 관련 변경 사항을 나열합니다.

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="대시보드 그래프의 스파이크에서 열린 트리아지 카드에는 스파이크 발생 9분 전에 발생한 배포를 나열하는 관련 변경 사항 섹션이 포함되어 있습니다." style="width:80%;" >}}

### 대시보드 및 노트북 위젯 {#in-dashboard-and-notebook-widgets}

대시보드 및 노트북 위젯에서 Change Tracking을 데이터 소스로 사용하여 변경 데이터를 직접 쿼리합니다.

1. 대시보드나 노트북에서 지원되는 위젯 유형(시계열, Query Value, 표, Treemap, 상위 목록, Pie Chart, Change 또는 Bar Chart)을 추가하거나 편집합니다.
1. {{< ui >}}data source{{< /ui >}} 드롭다운에서 {{< ui >}}Change Tracking{{< /ui >}}을 선택합니다.
1. 필터를 구성합니다. {{< ui >}}Service{{< /ui >}}은 필수입니다.
1. (선택 사항) 그룹화를 지원하는 위젯의 경우 {{< ui >}}Group by{{< /ui >}}를 사용하여 결과를 분할합니다.

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="Change Tracking이 데이터 소스로 선택된 위젯 편집기입니다." style="width:100%;" >}}

시계열 위젯의 경우 Change Tracking을 {{< ui >}}Event Overlay{{< /ui >}}으로 활성화하여 변경 사항을 시계열 위에 표시할 수도 있습니다.

위젯에서 사이드 패널을 열려면 데이터 포인트를 클릭하고 {{< ui >}}View changes{{< /ui >}}을 선택합니다.

### 모니터 상태 페이지 {#on-a-monitor-status-page}

모니터 상태 페이지의 변경 타임라인 위 요약 배너에는 현재 시간 범위 내의 변경 횟수가 표시됩니다. 모니터가 해당 시간 범위 내에 경보를 발생시킨 경우, 배너에는 Datadog이 결함이 있을 가능성이 높다고 표시한 변경 사항도 강조되어 나타납니다. Datadog은 새로운 오류를 도입하거나 오류율을 증가시킨 배포를 식별하는 [Watchdog Faulty Deployment Detection][7]과 같은 신호를 기반으로 이러한 변경 사항을 표시합니다. 모니터 상태 페이지와 대시보드에서 표시된 변경 사항은 분홍색으로 강조 표시됩니다.

APM 서비스로 범위가 지정되고 현재 시간 범위 내에 경보를 발생시킨 모니터의 경우, Datadog은 서비스 종속성 변경을 포함하여 관련 변경 사항을 원인일 가능성이 높은 순서대로 자동으로 정렬합니다. 가장 최근의 경보를 설명할 가능성이 가장 높은 변경 사항이 사이드 패널에 먼저 나타납니다. 다른 모니터의 경우 Datadog은 모니터의 범위와 일치하는 모든 변경 사항을 표시합니다.

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="변경 타임라인 위에 결함이 있는 배포를 알리는 배너가 표시된 모니터 상태 페이지입니다." style="width:100%;" >}}

1. 조사 중인 모니터의 [모니터 상태 페이지][8]로 이동합니다.
1. 여러 그래프가 있는 모니터(모니터 쿼리의 `group by`에 있는 각 그룹에 하나씩)의 경우, 개별 그룹으로 필터링하여 변경 타임라인을 확인합니다.
1. 페이지 상단에서 변경 타임라인을 찾습니다. 타임라인이 축소되어 있으면 확장합니다.
1. 타임라인을 이벤트 그래프와 함께 살펴보며 변경 사항과 경보가 발생한 시점을 비교합니다.
1. 변경 표시기 또는 배너의 변경 횟수를 클릭하여 측면 패널을 엽니다. 순위가 지정된 변경 사항은 기본적으로 관련성 순으로 정렬됩니다.

### 서비스 페이지에서 {#on-a-service-page}

1. 조사 중인 서비스의 [서비스 페이지][9]로 이동합니다.
1. {{< ui >}}Service Summary{{< /ui >}} 섹션에서 변경 타임라인을 찾습니다.
1. 변경 표시기를 클릭하여 측면 패널을 엽니다.

### RUM Explorer에서 {#on-the-rum-explorer}

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="Session count 그래프 상단에 변경 마커가 표시된 List 보기의 RUM Explorer입니다." style="width:100%;" >}}

1. [RUM Explorer][10]로 이동합니다.
1. {{< ui >}}Visualize as{{< /ui >}}의 값을 {{< ui >}}List{{< /ui >}}로 설정하고, Explorer를 RUM 애플리케이션 또는 보기로 필터링합니다. 변경 마커는 List 보기에서만 나타나며, Explorer가 애플리케이션 또는 보기로 필터링된 경우에만 표시됩니다.
1. 그래프 상단에서 변경 마커를 찾습니다. 마커는 단일 변경 사항 또는 변경 사항 그룹을 나타낼 수 있습니다. 수직 막대가 있는 마커는 단일 변경 사항입니다.
1. 마커를 클릭하여 측면 패널을 엽니다.

### Change Explorer를 통한 변경 사항 검색 {#search-for-changes-with-change-explorer}

자연어로 변경 사항을 검색하려면 [Bits Chat][11]에서 Bits에게 문의하세요. Bits를 사용하지 않고 변경 사항을 검색하려면 Change Explorer를 사용하세요.

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="Join the Preview!" >}}
Change Explorer는 현재 미리 보기 상태입니다. <strong>Request Access</strong>를 클릭한 후 양식을 작성하여 액세스를 요청하세요.
{{< /callout >}}

Change Explorer를 사용하여 현재 보고 있는 페이지의 변경 타임라인 외부에서 변경 사항을 검색하세요. Semantic Search를 사용하면 변경 사항이나 그 영향을 자연어로 설명하여 변경 사항을 검색할 수 있습니다. Semantic Search는 기능 플래그 및 배포 변경 사항에 사용할 수 있습니다.

**전제 조건**: Semantic Search로 배포를 검색하려면 해당 배포의 기반이 되는 서비스 및 리포지토리에 대해 [Source Code Integration][5]을 설정하세요. 기능 플래그 변경 사항은 Source Code Integration 설정 없이도 검색할 수 있습니다.

1. Change Explorer에서 {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}}를 클릭하여 검색창을 Semantic Search로 전환하세요.
1. 변경 사항이나 그 영향을 자연어로 설명하세요. 예: '제출 버튼이 사라져서 사용자가 결제를 완료할 수 없습니다.'

## Change Analysis를 통한 변경 사항 이해 {#understand-a-change-with-change-analysis}

Change Analysis는 변경 사이드 패널에서 제공되는 AI 생성 요약입니다. 이는 기능 플래그 변경이나 배포가 무엇을 업데이트했는지 설명하고 해당 변경이 영향을 미친 리소스를 나열합니다.

- **기능 플래그**: Change Analysis는 [Source Code Integration][5]이 설정된 경우 소스 코드를 사용합니다. 설정되지 않은 경우, Change Analysis는 플래그 이름과 기타 플래그 메타데이터를 사용합니다.
- **배포**: Change Analysis는 소스 코드에서 생성되며 [Source Code Integration][5]이 필요합니다. 배포를 위한 Change Analysis는 현재 미리 보기 상태입니다. 액세스를 요청하려면 [Semantic Search for Changes Preview][12]에 참여하세요.

## AI를 통한 변경 사항 문의 {#ask-about-changes-with-ai}

Datadog 또는 자체 AI 도구에서 변경 사항에 대해 자연어로 질문할 수 있습니다.

- [Bits Chat][11]에서 Bits에게 서비스의 변경 사항을 물어보세요.
- 자체 AI 에이전트를 사용하여 다음 [Datadog MCP Server][13] 도구로 변경 사항에 액세스하세요.
  - `get_change_stories` (`core` 도구 모음)은 시간 범위에 걸쳐 APM 서비스의 변경 이벤트를 검색하며, 환경, 태그 또는 변경 유형별로 선택적으로 필터링할 수 있습니다.
  - `semantic_search_change_stories` (`apm` 도구 모음, 미리 보기)은 변경 사항에 대한 Semantic Search를 실행합니다. 미리 보기 도구는 `toolsets=all`에 포함되어 있지 않습니다. `apm`을 이름으로 지정하여 `toolsets` 매개변수에 추가하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/dashboards/change_overlays/
[2]: /ko/change_tracking/change_types/
[3]: /ko/real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /ko/real_user_monitoring/enrich_rum_data/track_feature_flags/
[5]: /ko/source_code/
[6]: /ko/dashboards/
[7]: /ko/watchdog/faulty_deployment_detection/
[8]: /ko/monitors/status/
[9]: /ko/tracing/services/service_page/
[10]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[11]: /ko/bits_ai/bits_chat/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /ko/mcp_server/