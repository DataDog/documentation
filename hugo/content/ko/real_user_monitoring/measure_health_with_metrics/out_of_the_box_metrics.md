---
aliases:
- /ko/real_user_monitoring/rum_without_limits/metrics/
description: RUM without Limits에서 기본 제공되는 성능 메트릭을 알아봅니다.
further_reading:
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: 설명서
  text: 가치 있는 세션 보존 및 복구
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: 설명서
  text: 보존 필터 구성
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
  tag: 설명서
  text: 할당량을 사용하여 볼륨 제어
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: 가이드
  text: 보존 필터 모범 사례
title: 기본 제공 메트릭
---
## 개요 {#overview}

{{< img src="real_user_monitoring/rum_without_limits/filters-rum-measure-view.png" alt="4주간 Android 앱에서 비정상 종료가 발생하지 않은 세션의 비율을 시각화한 그래프" style="width:90%" >}}

Datadog은 시간 경과에 따른 애플리케이션 상태를 종합적으로 파악할 수 있도록 다음과 같은 기본 제공 메트릭을 제공합니다. 정확성을 높이기 위해 이러한 메트릭은 세션을 보존하거나 폐기하기 전에 계산됩니다. 즉, 세션의 0.01%만 유지하더라도 이러한 메트릭은 수집된 세션의 100%를 기준으로 계산됩니다. 이러한 메트릭은 [성능 요약][1]에 사용되어 앱 성능에 대한 정확한 개요를 제공합니다.

**참고**:
- 아래 메트릭에 대한 모든 쿼리에는 `@session.type:user`가 포함되지만, 실제 사용자 세션이 아닌 브라우저 Synthetic 테스트 감사에서 가져오는 `rum.measure.lighthouse.*` 메트릭은 예외입니다. [Lighthouse 감사][5]를 참조하세요.
- 일부 메트릭은 세션이나 뷰가 처음 탐지될 때 캡처됩니다. 다른 메트릭은 세션이나 뷰가 비활성 상태가 될 때 캡처됩니다. 짧은 시간 동안 이러한 메트릭을 비교하면 예상치 못한 비율이 나타날 수 있습니다. [메트릭 계산 시점](#when-metrics-are-computed)을 참조하세요.

## 차원 {#dimensions}

각 메트릭은 필터링 및 그룹화에 사용할 수 있는 차원을 나열합니다. 대부분의 차원에는 카디널리티 제한이 있습니다.

{{< ui >}}Default{{< /ui >}}
: 환경, 앱 이름, 앱 약칭, 앱 ID, 앱 버전, 서비스, 팀, OS 이름, OS 버전, 브라우저 이름, 국가 및 세션 유형.

{{< ui >}}App launch{{< /ui >}}
: 환경, 앱 이름, 앱 ID, 앱 버전, 서비스, 팀, OS 이름, OS 버전, 국가, 장치 모델, 시작 유형, 사전 예열 여부, 연결 상태, 연결 인터페이스 및 세션 유형.

{{< ui >}}Operations{{< /ui >}}
: 환경, 앱 이름, 앱 약칭, 앱 ID, 앱 버전, 서비스, 팀, 브라우저 이름, 국가, 작업 이름, 작업 상태, 실패 원인, 시작 뷰 이름, 종료 뷰 이름, 충돌 여부 및 세션 유형.

{{< ui >}}Journeys{{< /ui >}}
: 환경, 앱 이름, 앱 약칭, 앱 ID, 앱 버전, 서비스, 팀, 브라우저 이름, 국가, 여정 이름, 여정 상태, 실패 원인, 여정 메타데이터 ID 및 세션 유형.

{{< ui >}}Percentiles breakdown{{< /ui >}}
: 이 메트릭은 백분위수 쿼리(p50, p75, p90, p95, p99)를 지원합니다.

{{< ui >}}View Name{{< /ui >}}
: 이 메트릭은 뷰 이름별로 그룹화할 수 있습니다.

{{< ui >}}Error Source{{< /ui >}}, {{< ui >}}Error Category{{< /ui >}}, {{< ui >}}Is Crash{{< /ui >}}
: 이 메트릭은 오류가 발생한 위치, 오류 범주 또는 오류가 충돌인지 여부에 따라 그룹화할 수 있습니다.

## 메트릭 {#metrics}

### 세션 메트릭 {#session-metrics}

이 메트릭은 별도로 명시된 경우를 제외하고 브라우저 및 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.session` | 세션 수. | 기본값 |
| `rum.measure.session.time_spent` | 세션 지속 시간. | 기본값, 백분위수 분석 |
| `rum.measure.session.action` | 작업 수. | 기본값, 백분위수 분석 |
| `rum.measure.session.error` | 세션당 오류 수 (@session.error.count). | 기본값, 백분위수 분석 |
| `rum.measure.session.frustration` | 좌절 신호 수. | 기본값, 백분위수 분석 |
| `rum.measure.session.inactive` | 비활성 세션 수. | 기본값 |
| `rum.measure.session.crash_free` | 충돌 없는 세션 수. **모바일 전용.** | 기본값 |
| `rum.measure.session.has_replay` | SDK가 Session Replay 데이터를 기록했다고 보고한 세션 수. 리플레이를 시청할 수 있는 세션을 계산하려면 `rum.measure.session.is_replay_available`을 사용하세요. | 기본값 |
| `rum.measure.session.is_replay_available` | Datadog이 Session Replay 데이터를 수신하고 보관하여 리플레이를 시청할 수 있는 세션 수. | 기본값 |
| `rum.measure.usage.quota_blocked_sessions` | [보존 할당량][3]에 도달한 후 차단된 세션 수. | 기본값 |

### 뷰 메트릭 {#view-metrics}

이 메트릭은 별도로 명시된 경우를 제외하고 브라우저 및 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.view` | 뷰 수. | 기본값, 뷰 이름 |
| `rum.measure.view.time_spent` | 현재 뷰에 머문 시간. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.loading_time` | 페이지가 준비되고 네트워크 요청이나 DOM 변경이 더 이상 발생하지 않을 때까지 걸리는 시간. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.inactive` | 비활성 뷰 수. | 기본값, 뷰 이름 |
| `rum.measure.view.error_free` | 오류 없는 뷰 수. | 기본값, 뷰 이름 |
| `rum.measure.view.crash_free` | 충돌 없는 뷰 수. **모바일 전용.** | 기본값, 뷰 이름 |

### Core Web Vitals {#core-web-vitals}

이 메트릭은 브라우저 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.view.largest_contentful_paint` | 페이지 로드 시작부터 뷰포트(화면에 보이는 영역)에서 가장 큰 DOM 객체가 렌더링될 때까지 걸리는 시간. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.interaction_to_next_paint` | 사용자의 페이지 상호작용과 다음 페인트 간에 경과한 가장 긴 시간 | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.cumulative_layout_shift` | 누적 레이아웃 변경(Cumulative Layout Shift). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.first_contentful_paint` | 브라우저가 텍스트, 이미지(배경 이미지 포함), 흰색이 아닌 캔버스 또는 SVG를 처음 렌더링하는 시간입니다. | 기본값, 백분위수 분석, 뷰 이름 |

### 모바일 성능 메트릭 {#mobile-performance-metrics}

이 메트릭은 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.view.interaction_to_next_view` | 이전 뷰에서의 마지막 사용자 상호작용과 현재 뷰의 시작 사이의 시간입니다. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.network_settled` | 뷰에 대한 모든 중요한 네트워크 활동이 완료될 때까지의 시간(네트워크 안정화 시간)입니다. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.slow_rendered` | 느리게 렌더링된 뷰 수. | 기본값, 뷰 이름 |
| `rum.measure.view.slow_frames_rate` | 느린 프레임 비율. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.frozen_frame` | 멈춘 프레임 수. | 기본값, 뷰 이름 |
| `rum.measure.view.frozen_frames_free` | 멈춘 프레임이 없는 뷰 수. | 기본값, 뷰 이름 |
| `rum.measure.view.refresh_rate` | 사용자의 평균 새로고침 빈도(FPS). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.view.cpu_ticks_per_second` | 초당 CPU 틱 수. | 기본값, 뷰 이름 |
| `rum.measure.view.memory` | 사용된 시스템 메모리 양. | 기본값, 백분위수 분석, 뷰 이름 |

### 오류 메트릭 {#error-metrics}

이 메트릭은 별도로 명시된 경우를 제외하고 브라우저 및 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.error` | 오류 횟수. | 기본값, 오류 소스, 오류 범주, 충돌 여부, 뷰 이름 |
| `rum.measure.error.anr` | ANR 횟수(Android 앱 멈춤). **모바일 전용.** | 기본값, 오류 소스 |
| `rum.measure.error.hang` | 멈춤 횟수(iOS 앱 멈춤). 250 ms보다 긴 멈춤만 집계합니다. **모바일 전용.** | 기본값, 오류 소스 |
| `rum.measure.error.hang.duration` | 멈춤 지속 시간(iOS 앱 멈춤). 250 ms보다 긴 멈춤만 집계합니다. **모바일 전용.** | 기본값, 오류 소스 |

### 애플리케이션 실행 메트릭 {#application-launch-metrics}

이 메트릭은 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.app.startup_to_initial_display` | 애플리케이션 실행 중 초기 표시까지 걸리는 시간. | 앱 실행, 백분위수 분석 |
| `rum.measure.app.startup_to_full_display` | 애플리케이션 실행 중 전체 표시까지 걸리는 시간. 앱이 완전히 표시된 시점을 보고해야 합니다. [애플리케이션 시작 추적][8]을 참조하세요. | 앱 실행, 백분위수 분석, 뷰 이름 |
| `rum.measure.app.startup_time` | 애플리케이션 시작 시간. **지원 중단됨**: Android 및 iOS SDK 3.5.0 이상에서는 `application_start` 작업을 수집하지 않으므로, 이 메트릭은 이전 SDK 버전의 앱에서만 데이터를 가져옵니다. 대신 `rum.measure.app.startup_to_initial_display`와 `rum.measure.app.startup_to_full_display`를 사용하세요. | 기본값, 백분위수 분석 |

### 작업 및 여정 메트릭 {#operation-and-journey-metrics}

이 메트릭은 브라우저 및 모바일 애플리케이션에서 사용할 수 있습니다.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.operation` | 작업 수. 작업이 계측되어야 합니다. [중요 작업 추적][7]을 참조하세요. | 작업 |
| `rum.measure.operation.duration` | 작업 소요 시간. 작업이 계측되어야 합니다. [중요 작업 추적][7]을 참조하세요. | 작업, 백분위수 분석 |
| `rum.measure.journey` | 여정 수. [Journey Monitoring][6]이 필요합니다. | 여정 |
| `rum.measure.journey.duration` | 여정 소요 시간. [Journey Monitoring][6]이 필요합니다. | 여정, 백분위수 분석 |

### Lighthouse 메트릭 {#lighthouse-metrics}

이 메트릭은 브라우저 애플리케이션에서 사용할 수 있습니다. 이 메트릭은 실제 사용자 세션이 아닌 브라우저 Synthetic 테스트 감사에서 가져온 것입니다. [Lighthouse 감사][5]를 참조하세요.

| 메트릭 | 설명 | 차원 |
|--------|-------------|------------|
| `rum.measure.lighthouse.performance` | Lighthouse 성능 카테고리 점수(0~100). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.accessibility` | Lighthouse 접근성 카테고리 점수(0~100). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.best_practices` | Lighthouse 권장사항 카테고리 점수(0~100). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.seo` | Lighthouse SEO 카테고리 점수(0~100). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.agentic` | Lighthouse Agentic 카테고리 점수(0~100). | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.largest_contentful_paint` | Lighthouse 감사에서 측정한 최대 콘텐츠 페인트(Largest Contentful Paint): 뷰포트 내 가장 큰 DOM 객체가 렌더링될 때까지 걸리는 시간. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.first_contentful_paint` | Lighthouse 감사에서 측정한 첫 콘텐츠 페인트(First Contentful Paint): 브라우저가 텍스트, 이미지(배경 이미지 포함), 흰색이 아닌 캔버스 또는 SVG를 처음 렌더링할 때까지 걸리는 시간. | 기본값, 백분위수 분석, 뷰 이름 |
| `rum.measure.lighthouse.total_blocking_time` | Lighthouse 감사에서 측정한 총 차단 시간(Total Blocking Time): 첫 콘텐츠 페인트와 상호작용까지의 시간 사이에서 메인 스레드가 입력 응답성을 방해할 정도로 길게 차단된 총 시간. | 기본값, 백분위수 분석, 뷰 이름 |

## 메트릭 계산 시점 {#when-metrics-are-computed}

메트릭은 세션 또는 뷰의 수명 주기에서 서로 다른 시점에 캡처됩니다.

- {{< ui >}}On detection{{< /ui >}}: `rum.measure.session` 및 `rum.measure.view`는 세션 또는 뷰가 처음 탐지될 때 캡처됩니다.
- {{< ui >}}On inactivity{{< /ui >}}: `rum.measure.session.inactive`, `rum.measure.session.crash_free`, `rum.measure.view.inactive`, `rum.measure.view.crash_free`와 같은 메트릭은 세션 또는 뷰가 비활성 상태가 될 때(즉, 세션 또는 뷰가 종료될 때) 캡처됩니다.

특정 시간 구간에서 시작된 세션이나 뷰가 다른 시간 구간에서 종료될 수 있으므로, 짧은 시간 구간에서 탐지 시점 메트릭과 비활성화 시점 메트릭을 비교하면 비율이 100%를 초과하는 등 예상치 못한 결과가 발생할 수 있습니다.

예를 들어, 전날의 많은 세션이 여전히 활성 상태이고 당일에 종료되는 경우, 오늘 집계된 비활성 세션 수가 오늘 시작된 세션 수를 초과할 수 있습니다. 이는 비정상 종료가 발생하지 않은 세션 비율 (`rum.measure.session.crash_free`/`rum.measure.session`)과 같은 비율이 100%를 초과하는 값을 반환할 수 있으며, 이는 정상적인 동작입니다.

**권장 사항**: 탐지 시점 메트릭과 비활성화 시점 메트릭을 결합하여 비율을 계산할 때는 대부분의 세션이 시작되고 종료되는 시점을 모두 포함할 수 있도록 충분히 긴 시간 구간(예: 1주일 이상)을 사용하세요.

## 다음 단계 {#next-step}

위에 나열된 메트릭 외에 성능 메트릭이 더 필요하면 RUM 이벤트에서 [사용자 지정 메트릭을 생성][2]하세요. 기본 제공 메트릭과 사용자 지정 메트릭 모두 수집된 트래픽의 100%를 기준으로 계산됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /ko/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
[3]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
[5]: /ko/real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits
[6]: /ko/journey_monitoring/
[7]: /ko/real_user_monitoring/track_critical_operations/
[8]: /ko/real_user_monitoring/setup/enable_rum/track_application_startups/