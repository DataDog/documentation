
## Core Web Vitals {% #event-timings-and-core-web-vitals %}

{% alert level="danger" %}
Datadog의 Core Web Vitals 텔레메트리는 [@datadog/browser-rum](https://github.com/DataDog/browser-sdk) 패키지 v2.2.0 이상에서 사용할 수 있습니다.
{% /alert %}

Browser SDK는 모든 뷰에 대해 [Core Web Vitals](https://web.dev/vitals/)(Largest Contentful Paint, Interaction to Next Paint, Cumulative Layout Shift)를 자동으로 수집합니다. 별도의 설정은 필요하지 않습니다. 이는 로드 성능, 상호작용성, 시각적 안정성에 중점을 두고 사이트의 사용자 경험을 모니터링하기 위해 설계된 세 가지 KPI 세트입니다. 각 KPI에는 좋은 사용자 경험으로 해석되는 값의 범위에 대한 지침이 포함되어 있습니다. Datadog은 이러한 KPI에 대해 75번째 백분위수를 모니터링할 것을 권장합니다.

- LCP 및 FCP는 숨겨진 상태로 시작되는 페이지(예: 백그라운드 탭에서 열린 페이지)에 대해서는 수집되지 않습니다. 각 vital이 보고되는 시점과 누락된 값을 해결하는 방법에 대한 자세한 내용은 [각 Core Web Vital이 수집되는 시점](#when-each-core-web-vital-is-collected)을 참조하세요.
- 실제 사용자의 페이지 뷰에서 수집된 텔레메트리는 [Synthetic 브라우저 테스트](/synthetics/browser_tests/)와 같이 고정되고 제어된 환경에서 로드된 페이지에 대해 계산된 텔레메트리와 다를 수 있습니다. Synthetic Monitoring은 Largest Contentful Paint 및 Cumulative Layout Shift를 실제 텔레메트리가 아닌 실험실 텔레메트리로 표시합니다.

| 데이터 포인트 | 초점 | 설명 | 목표 값 |
|---|---|---|---|
| [Largest Contentful Paint](https://web.dev/lcp/) | 로드 성능 | 뷰포트(화면에 보이는 영역) 내에서 가장 큰 DOM 객체가 렌더링되는 페이지 로드 타임라인의 시점입니다. | <2.5s |
| [Interaction to Next Paint](https://web.dev/inp/) | 상호작용성 | 사용자의 페이지 상호작용과 다음 페인트 사이의 가장 긴 시간입니다. Requires RUM SDK v5.1.0. | <200ms |
| [Cumulative Layout Shift](https://web.dev/cls/) | 시각적 안정성 | 동적으로 로드된 콘텐츠(예: 타사 광고)로 인해 발생하는 예기치 않은 페이지 이동을 수치화하며, 0은 이동이 발생하지 않음을 의미합니다. | <0.1 |

### Core Web Vitals 대상 요소 {% #core-web-vitals-target-elements %}

높은 Core Web Vitals KPI를 유발한 요소를 식별하는 것이 근본 원인을 파악하고 성능을 개선하기 위한 첫 번째 단계입니다. RUM은 각 Core Web Vital 인스턴스와 관련된 요소를 보고합니다.

- Largest Contentful Paint의 경우, RUM은 최대 콘텐츠 렌더링에 해당하는 요소의 CSS 선택자를 보고합니다.
- Interaction to Next Paint의 경우, RUM은 다음 렌더링까지 가장 오래 걸린 상호작용과 관련된 요소의 CSS 선택자를 보고합니다.
- First Input Delay의 경우, RUM은 사용자가 처음 상호작용한 요소의 CSS 선택자를 보고합니다.
- Cumulative Layout Shift의 경우, RUM은 CLS에 기여하는 가장 많이 이동한 요소의 CSS 선택자를 보고합니다.

### 각 Core Web Vital이 수집되는 시점 {% #when-each-core-web-vital-is-collected %}

RUM 브라우저 SDK는 각 Core Web Vital을 서로 다른 조건에서 보고합니다. 뷰 이벤트에서 지표가 누락된 경우, SDK가 해당 값을 캡처하지 못했을 가능성이 높습니다.

- **Largest Contentful Paint**: 초기 뷰에서만 보고됩니다. 페이지가 숨겨지기 전과 사용자의 첫 번째 상호작용 전에 `largest-contentful-paint` PerformanceObserver 항목이 발생하면 캡처됩니다. 페이지가 숨겨진 상태로 시작하거나, LCP 항목이 도착하기 전에 사용자가 상호작용하거나, 10분 제한 시간이 지나면 보고되지 않습니다. 업스트림 정의는 [LCP: 메트릭과 API 간의 차이점](https://web.dev/articles/lcp#differences-metric-api)을 참조하세요.
- **Interaction to Next Paint**: SPA 경로 변경을 포함하여 모든 뷰에서 보고됩니다. 뷰의 수명 주기 동안 최소 한 번의 사용자 상호작용이 필요합니다([web.dev의 INP](https://web.dev/articles/inp)를 참조하세요). 사용자가 상호작용하지 않으면 INP 값이 생성되지 않습니다. `event` PerformanceObserver 항목 유형 및 `PerformanceEventTiming.interactionId`에 대한 브라우저 지원이 필요합니다. 지원되지 않는 경우 INP 값이 생성되지 않습니다.
- **Cumulative Layout Shift**: SPA 경로 변경을 포함하여 모든 뷰에서 보고됩니다. [`layout-shift` PerformanceObserver 항목 유형](https://web.dev/articles/cls)에 대한 브라우저 지원이 필요합니다. SDK는 내부적으로 `WeakRef`에도 의존하며, 둘 중 하나라도 누락되면 CLS 값이 생성되지 않습니다.
- **First Contentful Paint**: 초기 뷰에서만 보고됩니다([web.dev의 FCP](https://web.dev/articles/fcp)를 참조하세요). 페이지가 숨겨지기 전에 항목이 발생하면 캡처됩니다. SDK는 뷰당 10분의 제한 시간을 적용합니다.

**참고**: SPA 경로 변경을 포함한 모든 뷰에서 CLS 및 INP를 보고하는 것은 의도된 동작입니다. 이는 Chrome의 [Soft Navigations API 실험](https://developer.chrome.com/docs/web-platform/soft-navigations)을 따르며, 이 실험은 이러한 메트릭을 초기 페이지 로드 이후까지 확장합니다. LCP 및 FCP는 표준 페이지 로드 정의를 사용하며 초기 뷰에서만 보고됩니다.

값은 백그라운드 전환 시점까지 캡처되며, 나중에 페이지가 숨겨지더라도 삭제되지 않습니다. 뷰 시작 시 숨겨진 페이지(예: 백그라운드 탭에서 열린 페이지)는 LCP 또는 FCP를 내보내지 않습니다.

### 누락된 Core Web Vitals 문제 해결 {% #troubleshooting-missing-core-web-vitals %}

[RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/)의 뷰에서 Core Web Vital이 누락된 경우 다음을 확인하세요.

| 증상 | 가능한 원인 |
|---|---|
| 뷰의 INP 누락 | 사용자가 이 뷰 동안 페이지와 상호작용하지 않았거나, 브라우저가 INP를 지원하지 않거나, 상호작용이 발생하기 전에 뷰가 종료된 경우입니다. |
| 뷰의 LCP 또는 FCP 누락 | 페이지가 백그라운드 탭이나 숨겨진 창에서 열렸거나, 항목이 발생하는 데 10분 넘게 걸렸거나, SPA 경로 변경 뷰인 경우입니다(LCP 및 FCP는 초기 뷰에서만 보고됨). |
| 뷰의 CLS 누락 | 브라우저가 `layout-shift` PerformanceObserver 항목 유형을 지원하지 않거나 `WeakRef`가 없습니다. |
| 예상 임계값 미만인 바이탈 | 로드된 `@datadog/browser-rum` 버전이 [Core Web Vitals](#event-timings-and-core-web-vitals) 요구 사항을 충족하는지 확인하세요. |

SDK가 웹 바이탈 지표를 수집하는지 확인하는 방법은 다음과 같습니다.

1. 브라우저의 개발자 도구를 열고 `window.DD_RUM.getInternalContext()`를 실행하여 SDK가 로드되었는지 확인합니다.
2. {% ui %}Network{% /ui %} 탭에서 Datadog 수집기로 전송되는 뷰 이벤트를 찾습니다.
3. [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/)에서 해당 뷰 이벤트를 열고 예상되는 `@view.*` 속성이 있는지 확인합니다.

### 하위 항목을 사용하여 Core Web Vitals 진단{% #diagnose-core-web-vitals-with-subparts %}

Largest Contentful Paint 및 Interaction to Next Paint는 하위 항목으로 세분화되며, 각 항목은 메트릭의 특정 단계를 격리합니다. 하위 항목 데이터를 사용하여 LCP 또는 INP가 느려지는 데 가장 큰 영향을 미치는 단계를 식별하세요.

#### Largest Contentful Paint 하위 항목 {% #largest-contentful-paint-subparts %}

{% alert level="info" %}
이러한 속성을 사용하려면 Browser SDK v6.32.0 이상이 필요합니다.
{% /alert %}

LCP는 네 가지 단계로 나뉩니다. Time to First Byte는 `view.first_byte`로 별도 수집됩니다. 나머지 세 가지 하위 항목은 `view.performance.lcp.sub_parts` 아래에 수집됩니다.

| 단계 | 속성 | 설명 |
|---|---|---|
| Time to First Byte | `view.first_byte` | 서버 응답 시간, CDN 지연 시간 및 리디렉션 시간을 포함하여 브라우저가 HTML 응답의 첫 번째 바이트를 수신할 때까지의 시간입니다. |
| 리소스 로드 지연 | `view.performance.lcp.sub_parts.load_delay` | TTFB와 LCP 리소스 로드 시작 사이의 시간입니다. 우선순위 힌트, 프리로드 및 렌더링 차단 리소스를 반영합니다. `0` LCP 요소에 리소스가 필요하지 않은 경우입니다. |
| 리소스 로드 시간 | `view.performance.lcp.sub_parts.load_time` | LCP 리소스를 로드하는 데 걸리는 시간으로, 이미지 형식, 압축 및 네트워크 상태의 영향을 받습니다. `0` LCP 요소에 리소스가 필요하지 않은 경우입니다. |
| 렌더링 지연 | `view.performance.lcp.sub_parts.render_delay` | LCP 리소스 로드가 완료된 시점부터 LCP 요소가 그려질 때까지의 시간입니다. 값이 높으면 긴 작업이나 차단을 유발하는 JavaScript 또는 CSS가 있음을 나타냅니다. |

#### Interaction to Next Paint 하위 항목 {% #interaction-to-next-paint-subparts %}

{% alert level="info" %}
이러한 속성을 사용하려면 Browser SDK v6.33.0 이상이 필요합니다.
{% /alert %}

INP는 세 가지 단계로 나뉘며 `view.performance.inp.sub_parts` 아래에 수집됩니다.

| 단계 | 속성 | 설명 |
|---|---|---|
| 입력 지연 | `view.performance.inp.sub_parts.input_delay` | 사용자 입력부터 이벤트 핸들러가 실행되기 시작할 때까지의 시간입니다. 값이 높으면 메인 스레드 경합 및 긴 작업이 있음을 나타냅니다. |
| 처리 시간 | `view.performance.inp.sub_parts.processing_duration` | 이벤트 핸들러 실행에 걸린 시간입니다. 높은 값은 복잡하거나 동기적인 핸들러 작업을 나타냅니다. |
| 화면 표시 지연 | `view.performance.inp.sub_parts.presentation_delay` | 브라우저가 다음 프레임을 렌더링하는 데 걸린 시간입니다. 높은 값은 처리 비용이 큰 스타일, 레이아웃, 페인트 또는 컴포지팅 작업을 나타냅니다. |

## 뷰 로딩 시간 {% #view-loading-time %}

SDK는 네트워크 요청 및 DOM 변경을 감시하여 `view.loading_time`을 자동으로 계산합니다.

### 로딩 시간 계산 방법 {% #how-loading-time-is-calculated %}

단일 페이지 애플리케이션(SPA)의 경우, RUM Browser SDK는 `loading_type` 속성을 사용하여 `initial_load` 탐색과 `route_change` 탐색을 구분합니다. 웹 페이지에서 상호 작용한 결과 페이지를 전체 새로 고침하지 않고 URL이 변경되면 RUM SDK는 `loading_type:route_change`가 설정된 새 뷰 이벤트를 시작합니다. RUM은 [History API](https://developer.mozilla.org/en-US/docs/Web/API/History)를 사용하여 URL 변경을 추적합니다. `loading_time` KPI는 `initial_load` 탐색과 `route_change` 탐색 모두에 적용됩니다.

- **초기 로드**: 로딩 시간은 다음 중 _더 긴 시간_과 같습니다.
  - `navigationStart`와 `loadEventEnd` 사이의 차이, 또는
  - `navigationStart`와 페이지가 처음으로 비활성 상태가 된 시점 사이의 차이. 자세한 내용은 [페이지 활동 계산 방법](#how-page-activity-is-calculated)을 참조하세요.
- **SPA 경로 변경**: 로딩 시간은 URL 변경 시점과 페이지가 처음으로 비활성 상태가 된 시점 사이의 차이입니다. 자세한 내용은 [페이지 활동 계산 방법](#how-page-activity-is-calculated)을 참조하세요.

### 로딩 시간 수동 설정{% #manually-set-the-loading-time %}

자동 계산이 뷰의 로딩 완료 시점을 정확하게 반영하지 못하는 경우 `setViewLoadingTime`를 사용하여 수동으로 설정하세요. 뷰가 완전히 로드되어 사용자에게 표시되면 이 함수를 호출하세요. 로딩 시간은 현재 뷰가 시작된 이후 경과된 시간으로 계산됩니다.

```javascript
window.DD_RUM.setViewLoadingTime()
```

각 호출은 이전에 설정된 값을 대체하고(마지막 호출 우선), 해당 뷰에 대한 자동 감지를 중지합니다. 로딩 시간이 전송된 후에는 `@view.loading_time`로 액세스할 수 있으며 RUM UI에서 확인할 수 있습니다.

### 페이지 활동 계산 방법{% #how-page-activity-is-calculated %}

RUM Browser SDK는 페이지 활동을 추적하여 인터페이스가 다시 안정화될 때까지의 시간을 추정합니다. 페이지에 활동이 있다고 간주되는 경우는 다음과 같습니다.

- `xhr` 또는 `fetch` 요청이 진행 중인 경우.
- 브라우저가 성능 리소스 타이밍 항목(JS, CSS 등의 로딩 종료)을 내보내는 경우.
- 브라우저가 DOM 변경을 내보내는 경우.

페이지 활동은 100ms 동안 활동이 없으면 종료된 것으로 간주됩니다. **참고**: SDK 초기화 이후에 발생하는 활동만 고려됩니다.

**주의 사항**: 마지막 요청 또는 DOM 변경 이후 100ms라는 기준은 다음 시나리오에서 정확한 활동 판단 기준이 되지 않을 수 있습니다.

- 애플리케이션이 주기적으로 또는 클릭할 때마다 API로 요청을 보내 분석 데이터를 수집하는 경우.
- 애플리케이션이 '[comet](https://en.wikipedia.org/wiki/Comet_(programming))' 기술(즉, 스트리밍 또는 롱 폴링)을 사용하고 요청이 무기한 대기 상태로 유지되는 경우.

이러한 경우 활동 판단의 정확도를 높이려면 SDK 초기화 중에 RUM Browser SDK가 페이지 활동을 계산할 때 제외할 리소스 목록인 `excludedActivityUrls`을 구성하세요.

```javascript
window.DD_RUM.init({
    ...
    excludedActivityUrls: [
        // Exclude exact URLs
        'https://third-party-analytics-provider.com/endpoint',

        // Exclude any URL ending with /comet
        /\/comet$/,

        // Exclude any URLs for which the function return true
        (url) => url === 'https://third-party-analytics-provider.com/endpoint',
    ]
})
```

요소(또는 해당 요소의 상위 요소 중 하나)에 `data-dd-excluded-activity-mutations` 속성을 지정하여 특정 DOM 변경을 무시할 수도 있습니다. 이는 로딩 스피너, 진행률 표시줄, 라이브 시계와 같이 지속적으로 업데이트되지만 실제 UI 불안정성을 나타내지 않는 요소에 유용합니다.

```html
<div id="loading-spinner" data-dd-excluded-activity-mutations>
  <svg> ... </svg>
</div>
```

### 해시 SPA 탐색{% #hash-spa-navigation %}

RUM SDK는 해시(`#`) 탐색에 의존하는 프레임워크를 자동으로 모니터링합니다. SDK는 `HashChangeEvent`를 감시하고 새 뷰를 생성합니다. 현재 뷰 컨텍스트에 영향을 주지 않는 HTML 앵커 태그에서 발생하는 이벤트는 무시됩니다.

## 사용자 지정 바이탈 및 타이밍 {% #custom-vitals-and-timings %}

### 사용자 지정 바이탈로 구성 요소 수준의 성능 측정 {% #measure-component-level-performance-with-custom-vitals %}

`customVital` API를 사용하여 구성 요소 수준에서 애플리케이션의 성능을 측정하세요. 예를 들어, 페이지의 일부가 렌더링되는 데 걸리는 시간이나 구성 요소가 사용자 상호 작용에 응답하는 데 걸리는 시간을 측정할 수 있습니다. **참고**: 사용자 지정 바이탈 이름에는 문자, 숫자 또는 `- _ . @ $` 문자만 포함되어야 합니다.

`startDurationVital`을 호출하여 지속 시간 측정을 시작하고 `stopDurationVital`를 사용하여 측정을 중지하세요.

```javascript
window.DD_RUM.startDurationVital("dropdownRendering")
window.DD_RUM.stopDurationVital("dropdownRendering")
```

`stopDurationVital` 메서드를 호출하면 사용자 지정 바이탈 지속 시간이 Datadog으로 전송되며 `@vital.name:dropdownRendering`를 사용하여 쿼리할 수 있습니다. 지속 시간별로 필터링할 수도 있습니다(예: `@vital.duration:>10` 사용).

`startDurationVital`에서 반환된 참조를 사용하고 `description` 문자열을 지정하여 여러 페이지에 걸쳐 있는 동일한 사용자 지정 바이탈의 인스턴스를 구분하세요. 예를 들어, `login` 페이지에서 `dropdownRendering`의 지속 시간을 추적하려면 다음과 같이 하세요.

```javascript
const reference = window.DD_RUM.startDurationVital("dropdownRendering", { description: "login" })
window.DD_RUM.stopDurationVital(reference)
```

이 코드는 `@vital.description`별로 그룹화하므로 여러 페이지에서 동일한 구성 요소의 렌더링 동작을 추적할 수 있습니다. `context` 속성을 사용하여 사용자 지정 바이탈에 컨텍스트를 추가할 수도 있습니다.

```javascript
window.DD_RUM.startDurationVital("dropdownRendering", {context: { clientId: "xxx" }})
window.DD_RUM.stopDurationVital("dropdownRendering")
```

단일 호출로 지속 시간을 보고하려면 `addDurationVital`을 사용하세요.

```javascript
window.DD_RUM.addDurationVital("dropdownRendering", {startTime: 1707755888000, duration: 10000})
```

**참고**: `startTime` 매개변수에는 밀리초 단위의 UNIX 타임스탬프(1970-01-01 이후의 밀리초 수)를 입력해야 합니다.

### 추가 성능 타이밍 추적 {% #track-additional-performance-timings %}

RUM의 기본 성능 타이밍 외에도 애플리케이션이 어디에서 시간을 소비하는지 더 유연하게 측정할 수 있습니다. `addTiming` API는 추가 성능 타이밍을 기록하는 방법을 제공합니다. 현재 뷰가 시작된 시점을 기준으로 타임스탬프를 추가하려면(예: 히어로 이미지가 나타날 때) `addTiming`을 사용하세요.

```javascript
window.DD_RUM.addTiming('hero_image')
```

예를 들어, HTML `onload` 핸들러를 사용하는 경우:

```html
<html>
  <body>
    <img onload="window.DD_RUM.addTiming('hero_image')" src="/path/to/img.png" />
  </body>
</html>
```

또는 사용자가 처음 스크롤할 때:

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);
    window.DD_RUM.addTiming('first_scroll');
});
```

타이밍이 전송된 후에는 `@view.custom_timings.<timing_name>`로 나노초 단위로 액세스할 수 있습니다(예: `@view.custom_timings.first_scroll`). RUM Explorer 또는 대시보드에서 시각화를 만들기 전에 [측정값을 생성](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)해야 합니다.

단일 페이지 애플리케이션의 경우 `addTiming` API는 현재 RUM 뷰가 시작된 시점을 기준으로 타이밍을 기록합니다. 예를 들어 사용자가 애플리케이션에 접속(초기 로드)한 후 5초 뒤에 다른 페이지로 이동(경로 변경)하고 마지막으로 8초 뒤에 `addTiming`을 트리거하면 타이밍은 `8-5 = 3`초와 같습니다.

비동기 설정을 사용하는 경우 두 번째 매개변수로 자체 타이밍(UNIX 에포크 타임스탬프)을 제공할 수 있습니다.

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);

    const timing = Date.now()
    window.DD_RUM.onReady(function() {
      window.DD_RUM.addTiming('first_scroll', timing);
    });
});
```

## 모든 성능 텔레메트리 {% #all-performance-telemetry %}

| 속성 | 유형 | 설명 |
|---|---|---|
| `view.time_spent` | number (ns) | 현재 뷰에서 소요된 시간입니다. |
| `view.first_byte` | number (ns) | 현재 뷰의 첫 번째 바이트가 수신될 때까지 경과한 시간입니다. |
| `view.largest_contentful_paint` | number (ns) | 뷰포트에서 가장 큰 DOM 객체가 렌더링되어 화면에 표시되는 페이지 로드 타임라인의 순간입니다. |
| `view.largest_contentful_paint_target_selector` | string (CSS 선택기) | 최대 콘텐츠풀 페인트에 해당하는 요소의 CSS 선택기입니다. |
| `view.first_input_delay` | number (ns) | 사용자의 첫 번째 페이지 상호작용과 브라우저 응답 사이에 경과한 시간입니다. |
| `view.first_input_delay_target_selector` | string (CSS 선택기) | 사용자가 처음 상호작용한 요소의 CSS 선택기입니다. |
| `view.interaction_to_next_paint` | number (ns) | 사용자의 페이지 상호작용과 다음 페인트 간에 경과한 가장 긴 시간입니다. |
| `view.interaction_to_next_paint_target_selector` | string (CSS 선택기) | 다음 페인트까지 걸린 상호작용 시간이 가장 긴 요소의 CSS 선택기입니다. |
| `view.cumulative_layout_shift` | number | 동적으로 로드된 콘텐츠(예: 타사 광고)로 인해 발생하는 예기치 않은 페이지 이동을 수치화하며, 0은 이동이 발생하지 않음을 의미합니다. |
| `view.cumulative_layout_shift_target_selector` | string (CSS 선택기) | 페이지 CLS에 기여하는 가장 많이 이동한 요소의 CSS 선택기입니다. |
| `view.loading_time` | number (ns) | 페이지가 준비되고 네트워크 요청이나 DOM 변경이 더 이상 발생하지 않을 때까지 걸리는 시간입니다. 자세한 내용은 [뷰 로딩 시간](#view-loading-time)을 참조하세요. |
| `view.first_contentful_paint` | number (ns) | 브라우저가 텍스트, 이미지(배경 이미지 포함), 흰색이 아닌 캔버스 또는 SVG를 처음 렌더링하는 시간입니다. 브라우저 렌더링에 대한 자세한 내용은 [w3c 정의](https://www.w3.org/TR/paint-timing/#sec-terminology)를 참조하세요. |
| `view.dom_interactive` | number (ns) | 파서가 메인 문서에 대한 작업을 완료한 시점입니다. 자세한 내용은 [MDN 설명서](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceTiming/domInteractive)를 참조하세요. |
| `view.dom_content_loaded` | number (ns) | 렌더링을 차단하지 않는 스타일시트, 이미지 및 하위 프레임의 로드가 끝날 때까지 기다리지 않고 초기 HTML 문서의 로드와 파싱이 완료되었을 때 발생하는 이벤트입니다. 자세한 내용은 [MDN 설명서](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event)를 참조하세요. |
| `view.dom_complete` | number (ns) | 페이지와 모든 하위 리소스가 준비된 상태입니다. 사용자가 보기에는 로딩 스피너가 회전을 멈춘 상태입니다. 자세한 내용은 [MDN 설명서](https://developer.mozilla.org/en-US/docs/Web/API/Window/DOMContentLoaded_event)를 참조하세요. |
| `view.load_event` | number (ns) | 페이지가 완전히 로드되었을 때 발생하는 이벤트입니다. 일반적으로 추가 애플리케이션 로직을 위한 트리거입니다. 자세한 내용은 [MDN 설명서](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event)를 참조하세요. |
| `view.error.count` | number | 이 뷰에 대해 수집된 모든 오류의 수입니다. |
| `view.long_task.count` | number | 이 뷰에 대해 수집된 모든 긴 작업의 수입니다. |
| `view.resource.count` | number | 이 뷰에 대해 수집된 모든 리소스의 수입니다. |
| `view.action.count` | number | 이 뷰에 대해 수집된 모든 액션의 수입니다. |
