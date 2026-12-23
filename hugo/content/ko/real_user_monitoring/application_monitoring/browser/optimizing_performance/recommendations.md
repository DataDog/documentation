---
aliases:
- /ko/real_user_monitoring/browser/optimizing_performance/recommendations/
description: RUM 및 APM 데이터 분석을 기반으로 애플리케이션의 프런트엔드 성능, 가용성 및 안정성을 개선하기 위한 AI 기반 권장
  사항을 확인하세요.
further_reading:
- link: https://www.datadoghq.com/blog/rum-optimization/
  tag: 블로그
  text: '데이터에서 실행까지: Datadog RUM으로 Core Web Vitals 등을 최적화'
private: true
title: RUM 권장 사항
---
{{< callout url="https://www.datadoghq.com/product-preview/rum-recommendations/" header="미리 보기에 참여하세요!">}}
  RUM 권장 사항은 미리 보기 상태입니다.
{{< /callout >}}

## 개요 {#overview}

RUM 권장 사항은 애플리케이션의 프런트엔드 가용성, 성능 및 안정성을 개선할 기회를 강조합니다. 애플리케이션의 각 뷰에는 [{{< ui >}}Optimization{{< /ui >}} 페이지][2]에서 확인할 수 있는 고유한 권장 사항 세트가 있습니다.

{{< img src="real_user_monitoring/browser/optimizing_performance/rum-recommendations-overview.mp4" alt="세션 리플레이를 검토하고 사용자 불만을 완화하기 위한 Bits AI의 RUM 권장 사항 검토." video="true">}}

권장 사항을 통해 다음을 수행할 수 있습니다.
- **감지**: 느린 HTTP 요청이나 긴 초기 페이지 로드 시간과 같은 문제
- **우선순위 평가**: 문제 설명과 영향을 받는 이벤트 및 사용자 수를 기준으로 
- **수정**: 제안된 코드 변경 사항으로 문제 해결

## 작동 방식 {#how-it-works}

Datadog은 RUM 및 APM 데이터를 분석하여 애플리케이션 프런트엔드의 가용성, 성능 및 안정성을 향상하기 위한 권장 사항을 생성합니다. 각 권장 사항에 대해 심각도 지표가 계산되어 집중해야 할 가장 영향력 있는 영역을 강조합니다. 권장 사항의 심각도는 영향을 받는 이벤트 및 사용자 수에 따라 결정됩니다.

권장 사항이 해결되면 해결됨으로 표시할 수 있습니다. 새 애플리케이션 버전 배포 시 더 이상 감지되지 않으면 권장 사항이 자동으로 해결됩니다.

## 권장 사항 유형 {#recommendation-types}

아래 표는 사용 가능한 RUM 권장 사항 유형을 설명합니다. Browser SDK가 설치되어 있고 [RUM Without Limits][1]를 사용하는 애플리케이션만 지원됩니다. 

| 권장 사항 유형 | 설명 |
|---------------------|-------------|
| 페이지 요소에 대한 불만 신호 | 사용자가 페이지에서 아무런 동작을 일으키지 않는 정적 요소를 클릭하고 있습니다. |
| 번들 크기 축소를 통한 초기 페이지 로드 시간 개선 | 대용량 JavaScript 번들이 페이지의 초기 로드 및 페인트에 영향을 미치고 있습니다. |


[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/rum/optimization