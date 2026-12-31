---
description: 중요한 사용자 흐름을 모니터링하고 분석하여 사용자 경험 및 기술 관련 문제를 해결하세요.
further_reading:
- link: https://www.datadoghq.com/blog/journey-monitoring/
  tag: 블로그
  text: Datadog Journey Monitoring을 통한 중요 사용자 여정 모니터링
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: 블로그
  text: Datadog을 통한 제품 출시 조율
title: Journey Monitoring
---
## Journey Monitoring이란? {#what-is-journey-monitoring}

Journey Monitoring을 사용하면 로그인, 결제, 미디어 스트리밍과 같은 중요한 사용자 흐름의 상태를 한곳에서 모두 추적할 수 있습니다. 모든 흐름에 대해 다음 질문에 답할 수 있습니다.

- 사용자가 불편을 겪고 있나요?
- 성능이 얼마나 빠르고 안정적인가요?
- 문제가 프론트엔드, 네트워크, 백엔드 중 어디에서 발생하나요?

*여정*은 정의된 시작부터 정의된 끝까지의 사용자 흐름을 나타냅니다. Journey Monitoring은 엔지니어링, 제품 및 운영 팀을 위해 [Real User Monitoring (RUM)][1], [Synthetic Monitoring & Testing][2], [Product Analytics][3] 및 [Session Replay][4]의 데이터를 공유 뷰로 결합합니다.

{{< img src="journey_monitoring/journey-monitoring-map-3.png" alt="왼쪽에는 트래픽 및 전환 메트릭이 포함된 여정 카탈로그가 있고, 오른쪽에는 애플리케이션 보기와 액션 간의 사용자 경로를 표시하는 시각적 흐름 맵이 있는 Journey Monitoring 맵입니다." style="width:100%;" >}}

## 전제 조건 {#prerequisites}

Journey Monitoring을 사용하려면 다음 제품 중 하나 이상에 대한 활성 평가판 또는 유료 구독이 필요합니다.

- **[Product Analytics][3]**: 시작 볼륨, 전환 볼륨, 전환율 및 평균 전환 시간을 제공합니다.
- **[RUM without Limits&trade;][5]**: [Critical Operations][11]의 [프런트엔드 오류][17] 및 성능 데이터를 제공합니다.
- **[Synthetic Browser Tests][6] 또는 [Synthetic Mobile Tests][7]**: [Synthetic 테스트 모음][12]의 가동 시간 데이터를 제공합니다.

<div class="alert alert-info">RUM이 활성화된 애플리케이션에는 Product Analytics Preview가 기본적으로 활성화되어 있습니다. Preview는 Product Analytics 이벤트를 최근 30일 동안 유지합니다. Product Analytics를 비활성화하면 Product Analytics Preview도 비활성화됩니다. 문의 사항이 있으면 <a href="mailto:support@datadoghq.com">support@datadoghq.com</a>으로 Datadog 지원팀에 문의하세요.</div>

## 여정 구성 방식 {#how-journeys-are-structured}

### RUM 및 Product Analytics {#rum-and-product-analytics}

RUM이 활성화되어 있고 Product Analytics에 대한 Preview, 평가판 또는 유료 액세스 권한이 있는 경우, 액션 또는 뷰 이벤트를 사용하여 여정을 정의합니다. 여정에는 시작과 끝 사이의 특정 중간 이벤트 시퀀스를 나타내는 [변형][8]이 포함될 수 있습니다. 변형을 사용하려면 Product Analytics 평가판 또는 유료 구독이 필요합니다.

{{< img src="journey_monitoring/journey-monitoring-explainer-diagram-final.png" alt="시작 이벤트, 종료 이벤트, 3개의 변형이 있는 여정 다이어그램으로, 라이브 환경에서는 RUM 및 Product Analytics로, Synthetic 환경에서는 Synthetic 테스트로 모니터링됩니다." style="width:100%;" >}}

### Synthetics 전용 {#synthetics-only}

RUM 및 Product Analytics가 활성화되어 있지 않으면 Synthetic 테스트 모음이 자동으로 여정으로 표시됩니다. 이 구성에서 테스트 모음이 여정을 정의합니다. 여정을 추가하려면 새 테스트 모음을 생성하세요.

## 시작하기 {#get-started}

[여정 구성][13]에 따라 이벤트 기반 여정을 정의하고, 변형을 추가하고, Critical Operations를 연결하고, [Synthetic 테스트 범위][16]를 추가합니다. 여정을 수동으로 만들거나 [제안된 여정][9]으로 시작합니다.

## 핵심 성과 지표 {#key-performance-indicators}

이벤트 기반 여정은 [시작 볼륨, 전환 볼륨, 전환율 및 전환 시간][10]을 보고합니다. Synthetic 적용 범위가 포함된 여정은 [가동 시간][15]도 보고합니다. 제품 액세스에 따라 각 KPI의 데이터 소스, 보존 기간 및 계산 방식이 결정됩니다.

## API {#api}

[Journey Monitoring API][14]를 사용하여 여정을 쿼리, 생성, 업데이트 및 삭제합니다.

## 다음 단계 {#whats-next}

{{< whatsnext desc="Journey Monitoring 살펴보기:" >}}
   {{< nextlink href="/journey_monitoring/configuring_journeys/" >}}<strong>여정 구성</strong>: 여정을 정의하고 기술적 범위를 추가합니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/variants/" >}}<strong>변형</strong>: 사용자가 여정을 거치며 선택하는 다양한 경로를 추적하고 비교합니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/overview/" >}}<strong>여정 개요</strong>: 여정의 상태와 상위 및 하위 여정과의 관계를 파악합니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/map/" >}}<strong>맵</strong>: 모든 여정과 해당 트래픽 및 전환 메트릭을 시각화합니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/suggested_journeys/" >}}<strong>추천 여정</strong>: 애플리케이션 내 실제 사용자 행동을 기반으로 자동 생성된 여정 추천을 받을 수 있습니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/status/" >}}<strong>상태</strong>: Critical Operations 및 Synthetic 테스트 모음의 서비스 수준 목표(SLO)를 기반으로 여정의 기술적 상태를 파악합니다.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/details_report/" >}}<strong>세부 보고서</strong>: 통합 보고서에서 여정의 트래픽, 전환, 오류, 가동 시간을 분석합니다.{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ko/real_user_monitoring/
[2]: /ko/synthetics/
[3]: /ko/product_analytics/
[4]: /ko/session_replay/
[5]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[6]: /ko/synthetics/browser_tests/
[7]: /ko/synthetics/mobile_app_testing/
[8]: /ko/journey_monitoring/variants/
[9]: /ko/journey_monitoring/suggested_journeys/
[10]: /ko/journey_monitoring/details_report/#traffic-and-conversion-trends
[11]: /ko/real_user_monitoring/track_critical_operations/
[12]: /ko/synthetics/test_suites/
[13]: /ko/journey_monitoring/configuring_journeys/
[14]: /ko/api/latest/dem/
[15]: /ko/journey_monitoring/details_report/#test-suite-and-journey-coverage
[16]: /ko/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[17]: /ko/error_tracking/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}