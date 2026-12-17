---
description: 기능 플래그 목록 및 세부 정보 페이지의 그래프를 이해하고 이를 사용하여 롤아웃을 모니터링하는 방법을 알아보세요.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Server-Side Feature Flags
- link: /feature_flags/client/
  tag: Documentation
  text: 클라이언트 측 Feature Flags
- link: /dashboards/
  tag: Documentation
  text: Dashboards
title: Feature Flags 그래프
---
## Overview {#overview}

Datadog Feature Flags는 두 수준의 그래프를 제공하며, 플래그 목록 페이지에서는 모든 플래그의 현황을 한눈에 볼 수 있고 플래그 세부 정보 페이지에서는 단일 플래그의 상세 그래프를 볼 수 있습니다.

## 플래그 목록 페이지 {#flags-list-page}

각 요약 행에는 총 평가 수와 미니 그래프가 표시되므로 각 플래그를 열지 않고도 전체 플래그 인벤토리의 활동을 평가할 수 있습니다.

{{< img src="feature_flags/flag_graphs/flag_list-2.png" alt="플래그별 평가 수와 스파크라인을 보여주는 기능 플래그 목록 페이지" style="width:100%;" >}}

각 행에는 다음 항목이 표시됩니다.

- **평가 수**: 지난 1시간 동안의 총 클라이언트 및 서버 평가 수
- **미니 그래프**: 지난 1시간 동안의 개별 클라이언트 및 서버 평가(변형별로 그룹화됨)
- **변형**: 변형 색상은 미니 그래프의 범례입니다.

## 플래그 세부 정보 페이지 {#flag-details-page}

플래그 세부 정보 페이지에는 단일 플래그의 성능을 파악하는 데 도움이 되는 관측 가능성 인사이트가 포함되어 있습니다.

### 타겟팅 규칙 평가 수 {#targeting-rule-evaluation-counts}

이는 페이지 상단에서 선택한 시간 범위(기본값은 1시간) 동안 각 타겟팅 규칙까지 도달한 클라이언트 및 서버 평가의 총합을 보여줍니다.

{{< img src="feature_flags/flag_graphs/targeting_rule_distribution-2.png" alt="타겟팅 규칙 평가 수" style="width:100%;" >}}

이 수를 사용하여 타겟팅 규칙이 예상대로 작동하는지 확인하고, 시간 범위 내 전체 트래픽 비율을 포함하여 특정 환경에서 트래픽이 타겟팅 규칙별로 어떻게 분산되는지 확인하세요.

### Evaluations {#evaluations}

**Evaluations** 그래프는 클라이언트 및 서버 플래그 평가를 변형 및 SDK별로 그룹화하여 함께 보여줍니다.

{{< img src="feature_flags/flag_graphs/evaluations-2.png" alt="Unique 및 Total 보기, Color by 컨트롤, 변형 및 SDK별로 그룹화된 범례가 포함된 통합 클라이언트 및 서버 평가 그래프" style="width:100%;" >}}

클라이언트 및 서버 평가 모두에 사용할 보기를 선택하세요.

- **Unique**: 각 변형, SDK 및 시간 버킷 내의 고유 타겟팅 키 수
- **Total**: 동일한 타겟팅 키에 대한 반복 평가를 포함한 모든 평가 수

**Color by**를 사용하여 **Variant** 또는 **SDK**별로 계열 색상을 지정하세요.

**참고**: **Unknown SDK**는 서버 측 평가에만 적용되며, SDK 식별 정보 없이 평가가 도착했음을 의미합니다. 이러한 평가를 전송하는 서버 SDK를 SDK 이름을 보고하는 버전으로 업그레이드하세요. 클라이언트 측 평가는 항상 SDK 식별 정보를 보고합니다.

SDK 식별 정보를 보고하는 최소 서버 SDK 버전은 다음과 같습니다.

| 서버 SDK | 최소 버전 |
| ---------- | --------------- |
| .NET | 3.57.0 |
| Go | 2.11.0 |
| Java | 1.68.0 |
| Node.js | 5.x 릴리스 라인의 5.131.0 또는 6.x 릴리스 라인의 6.20.0 |
| PHP | 1.27.0 |
| Python | 4.16.0 |
| Ruby | 2.43.0 |

Java의 경우 `dd-java-agent`와 `dd-openfeature`에 동일한 버전을 사용하세요. 평가가 Datadog Agent를 통과하는 경우, SDK 식별 정보를 보존할 수 있도록 Agent 버전 7.84.0 이상을 사용하세요.

이 버전들은 **Evaluations** 그래프의 SDK 식별에 적용됩니다. 기타 SDK 요구 사항은 [클라이언트 측][2] 및 [서버 측][3] 설정 페이지를 참조하세요.

OpenTelemetry(OTLP) 평가 메트릭을 사용하는 경우 대시보드에서 그래프로 표시할 수 있습니다. [서버 측 플래그 평가 메트릭 설정][1]을 참조하세요.

### 오류 및 지연 시간 {#errors-and-latency}

{{< img src="feature_flags/flag_graphs/errors_latency.png" alt="오류 및 지연 시간 그래프" style="width:100%;" >}}

오류율 및 지연 시간 그래프는 샘플링된 Real User Monitoring(RUM) 데이터를 사용하며 클라이언트 평가에만 사용할 수 있습니다. 샘플링 또는 보존율이 변경되면 플래그와 관련 없는 그래프 변화가 발생할 수 있습니다.

## 대시보드로 내보내기 {#export-to-a-dashboard}

{{< img src="feature_flags/flag_graphs/dashboard_export.png" alt="공유 메뉴에서 지연 시간 그래프를 대시보드에 저장" style="width:100%;" >}}

**Errors** 또는 **Latency** 그래프에서 공유 메뉴를 열고 **Save to dashboard**를 선택하세요. 대시보드에서 데이터를 필터링하고 그룹화하여 추가적인 통찰력을 얻을 수 있습니다.

**Evaluations** 그래프는 대시보드 내보내기를 지원하지 않습니다. 대시보드에 OTLP 평가 메트릭을 그래프로 표시하려면 [서버 측 플래그 평가 메트릭 설정][1]의 안내를 따르세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /ko/feature_flags/client/
[3]: /ko/feature_flags/server/