## 네트워크 안정화 시간 {% #time-to-network-settled %}

네트워크 안정화 시간(TNS)은 자동으로 계산됩니다. 이는 뷰 시작과 뷰 시작 후 100ms 이내에 시작된 모든 리소스의 완료 사이의 시간을 측정합니다.

100ms 임계값을 사용자 지정하려면 `TimeBasedTNSResourcePredicate`을 사용하여 `networkSettledResourcePredicate`을 설정하세요.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    networkSettledResourcePredicate: TimeBasedTNSResourcePredicate(
        threshold: 0.5 // Set threshold to 0.5s
    )
  )
)
```

'초기' 리소스로 간주할 리소스를 더 세밀하게 제어하려면 고유한 `NetworkSettledResourcePredicate`을 구현하세요.

## 다음 뷰로의 상호작용 {% #interaction-to-next-view %}

다음 뷰로의 상호작용(INV)은 자동으로 계산됩니다. 이는 뷰가 시작되기 전 3초 임계값 내에서 발생하는 마지막 탭, 클릭 또는 스와이프 동작을 사용합니다.

3초 임계값을 사용자 지정하려면 `TimeBasedINVActionPredicate`을 사용하여 `nextViewActionPredicate`을 설정하세요.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    nextViewActionPredicate: TimeBasedINVActionPredicate(
        maxTimeToNextView: 5 // Set threshold to 5s
    )
  )
)
```

'마지막 상호작용'으로 간주할 상호작용을 더 세밀하게 제어하려면 고유한 `NextViewActionPredicate`을 구현하세요.

## 뷰 로딩 시간 {% #view-loading-time %}

뷰가 완전히 로드되어 표시되면 `RUMMonitor.shared()`을 통해 `addViewLoadingTime(overwrite:)`을 호출하여 SDK에 뷰 로딩이 완료되었음을 알리세요.

{% tabs %}
{% tab label="Swift" %}

```swift
@_spi(Experimental) import DatadogRUM

RUMMonitor.shared().addViewLoadingTime(overwrite: false)
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addViewLoadingTimeWithOverwrite:false];
```

{% /tab %}
{% /tabs %}

`overwrite`을 사용하여 현재 뷰에 대해 이전에 계산된 로딩 시간을 대체하세요. 이 API는 실험적이며 변경될 수 있습니다. Swift에서는 `@_spi(Experimental) import DatadogRUM` import가 필요합니다.

## 사용자 지정 타이밍 {% #custom-timings %}

히어로 이미지 표시와 같이 앱의 특정 부분이 걸리는 시간을 측정하려면 `addTiming(name:)`을 사용하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
RUMMonitor.shared().addTiming(name: "hero_image")
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addTimingWithName:@"hero_image"];
```

{% /tab %}
{% /tabs %}

RUM Explorer에서 사용자 지정 타이밍으로부터 [측정값을 생성](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)하려면 `@view.custom_timings.<timing_name>` 속성을 사용하세요.

## 성능 타이밍 이해 {% #understanding-performance-timings %}

모든 뷰 타이밍은 뷰 시작을 기준으로 측정됩니다. 뷰가 시작되는 정확한 시점은 뷰 추적에 사용되는 계측 유형에 따라 다릅니다. 자세한 내용은 [뷰 계측과 앱 수명 주기 비교](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle)를 참조하세요.

## 문제 해결 {% #troubleshooting %}

기본 `TimeBasedTNSResourcePredicate` 및 `TimeBasedINVActionPredicate`을 사용할 때 특정 경우에 TNS 및 INV 타이밍이 누락될 수 있습니다.

- `@view.interaction_to_next_view_time` (INV)는 이전 뷰에서 탭, 클릭 또는 스와이프 동작이 추적되지 않았거나 마지막으로 추적된 해당 동작과 현재 뷰 시작 사이의 간격이 3초를 초과하는 경우 뷰에 설정되지 않습니다.
- `@view.network_settled_time` (TNS)는 뷰 중에 추적된 리소스가 없거나 뷰 시작 후 첫 100 ms 이내에 시작된 리소스가 없는 경우 사용할 수 없습니다.

TNS 및 INV의 정확도를 극대화하려면 기본 조건자의 시간 임계값을 앱의 동작에 맞게 조정하거나 필요에 맞는 사용자 지정 조건자를 구현하는 것을 고려하세요.

## 모바일 바이탈 {% #mobile-vitals %}

다음 텔레메트리는 [Apple의 MetricKit](https://developer.apple.com/documentation/metrickit)과 같은 프레임워크에서 영감을 받아 애플리케이션 성능에 대한 통찰력을 제공합니다. 모바일 바이탈의 범위는 나쁨, 보통, 좋음으로 나뉩니다. {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}로 이동하여 애플리케이션을 선택하면 확인할 수 있습니다.

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 끊김 없는 사용자 경험을 위해 애플리케이션은 60Hz 미만으로 프레임을 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 메인 스레드 디스플레이 새로 고침 빈도를 추적합니다. **참고:** 새로 고침 빈도는 0~60fps 범위로 정규화됩니다. |
| 느린 렌더링 | 위에서 언급한 동일한 새로 고침 빈도 속성을 사용하면 렌더링에 16ms보다 오래 걸리거나 새로 고침 빈도가 60Hz 미만인 뷰를 모니터링할 수 있습니다. |
| 정지된 프레임 | 렌더링에 700ms 이상 걸리는 프레임은 애플리케이션에서 멈추고 응답하지 않는 상태로 나타납니다. RUM은 완료하는 데 100ms를 초과하는 모든 작업의 지속 시간과 함께 `long task` 이벤트를 추적하여 최종 사용자에게 어떤 뷰가 멈춘 것처럼 보이는지 모니터링할 수 있게 합니다. |
| 버전별 무충돌 세션 | [애플리케이션 충돌](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)은 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 보고됩니다. RUM은 전체 충돌 보고서를 추적하고 [Error Tracking](/error_tracking/frontend/mobile/ios/)을 통해 시간 경과에 따른 추세를 보여줍니다. |
| 응답 없음 비율 | Apple의 정의에 따르면, 애플리케이션의 응답 없음 비율은 "앱이 응답하지 않는 시간(초/시간)이며, 250ms를 초과하는 응답 없음 기간만 계산한 값"에 해당합니다. Datadog에서 애플리케이션의 응답 없음 비율을 계산하려면 [앱 응답 없음 보고](/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting)를 활성화하고 [전용 섹션](/error_tracking/frontend/mobile/ios/?tab=cocoapods#compute-the-hang-rate-of-your-application)을 따르세요. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 [배터리 수명](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)에 영향을 미칩니다. RUM은 각 뷰의 초당 CPU 틱과 세션 동안의 CPU 사용률을 추적합니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 [watchdog에 의한 종료](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting)를 유발하여 사용자 경험을 저하시킬 수 있습니다. RUM은 세션 동안 각 뷰에 대해 애플리케이션이 사용하는 물리적 메모리 양을 바이트 단위로 추적합니다. 권장 범위는 양호의 경우 200MB 미만, 보통의 경우 400MB 미만입니다. |

**참고**: macOS에서는 새로 고침 빈도와 느린 렌더링이 수집되지 않습니다. CPU, 메모리, 긴 작업(멈춘 프레임), 충돌 및 앱 응답 없음이 수집됩니다. 마우스 클릭의 액션 핸들러 내에서 실행되는 긴 작업은 보고되지 않습니다.

## 성능 시계열 {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="Preview 참여" btn_hidden=false %}
성능 시계열은 미리 보기로 제공되고 있으며, 수집은 기본적으로 꺼져 있습니다. Datadog에서 시계열을 보려면 Preview에 참여한 다음 [수집 활성화](#enable-collection) 섹션에 설명된 대로 SDK에서 수집을 활성화하세요.
{% /callout %}

성능 시계열은 iOS 및 Android SDK에서 사용할 수 있습니다.

표준 모바일 성능 바이탈은 뷰의 전체 수명 동안의 평균 메모리 사용률을 보고합니다. 성능 시계열은 세션 동안 매초 메모리 및 CPU 사용량을 캡처하고, 세션, 뷰 및 작업 [사이드 패널](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries)의 대화형 그래프에 결과를 표시합니다.

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="세션 동안의 대화형 메모리 및 CPU 그래프를 보여주는 RUM 사이드 패널의 성능 시계열 섹션" style="width:100%;" /%}

수집이 활성화되면 모든 세션에 대해 시계열이 캡처됩니다.

두 가지 계열이 수집됩니다.

- **CPU 사용량**: 애플리케이션이 사용하는 장치의 전체 코어에 걸친 총 CPU 용량의 비율입니다. 이 값은 100%로 제한되며, 이는 모든 코어가 완전히 사용되고 있음을 의미합니다. 예를 들어, 8코어 장치에서 2개 코어를 완전히 사용하는 앱은 CPU 사용량을 25%로 보고합니다. 이는 뷰에 대해 보고된 초당 CPU 틱과는 다릅니다.
- **메모리**: SDK가 뷰 메모리 바이탈을 위해 이미 수집하고 있는 값과 동일합니다. [뷰 메모리 수집](/real_user_monitoring/setup/data_collected/?platform=ios#view-memory-collection)을 참조하세요.

### 수집 활성화 {% #enable-collection %}

성능 시계열에는 iOS SDK 3.21.0 이상이 필요합니다.

시계열 수집은 실험적 API를 사용하므로 명시적으로 사용에 동의해야 합니다. RUM을 활성화하기 전에 RUM 구성에서 시계열 구성을 설정하세요.

```swift
import DatadogCore
@_spi(Experimental) import DatadogRUM

Datadog.initialize(
    with: Datadog.Configuration(clientToken: "<CLIENT_TOKEN>", env: "<ENV_NAME>"),
    trackingConsent: .granted
)

var rumConfig = RUM.Configuration(applicationID: "<RUM_APPLICATION_ID>")
rumConfig.timeseries = .default // CPU + memory
// or, to collect CPU only:
// rumConfig.timeseries = RUM.Configuration.Timeseries(collectTypes: [.cpu])
RUM.enable(with: rumConfig)
```

**참고**: watchOS에서는 메모리만 수집됩니다.

시계열 수집을 비활성화하려면 빈 유형 집합을 전달하세요.

[RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/)에서 시계열 데이터가 있는 세션을 찾으려면 `@session.has_timeseries:true`로 필터링하세요.
