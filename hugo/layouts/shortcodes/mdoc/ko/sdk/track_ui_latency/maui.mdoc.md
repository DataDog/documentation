.NET MAUI SDK에서는 Time to Network Settled 및 Interaction to Next View를 사용할 수 없습니다.

## 뷰 로딩 시간 설정 {% #set-the-view-loading-time %}

SDK는 뷰가 상호작용 가능한 상태가 되기까지 걸린 시간을 기록할 수 있습니다. 뷰가 완전히 준비된 시점을 알고 있는 페이지 코드에서 `AddViewLoadingTime`를 호출하세요.

```csharp
// Record the view's loading time once
DdRum.AddViewLoadingTime(overwrite: false);
```

동일한 뷰에 대해 이전에 기록된 값을 바꾸려면 `overwrite: true`를 전달하세요.

## 자체 성능 타이밍 추가 {% #add-your-own-performance-timing %}

RUM의 기본 속성 외에도 `AddTiming` API를 사용하여 애플리케이션이 어디에서 시간을 소비하는지 측정할 수 있습니다. 타이밍 측정값은 현재 RUM 뷰의 시작을 기준으로 합니다. 예를 들어, 히어로 이미지가 나타나는 데 걸리는 시간을 측정할 수 있습니다.

```csharp
void OnHeroImageLoaded()
{
    DdRum.AddTiming("hero_image");
}
```

타이밍이 전송된 후에는 `@view.custom_timings.<timing_name>`로 액세스할 수 있습니다(예: `@view.custom_timings.hero_image`). RUM 분석이나 대시보드에서 그래프로 표시하려면 먼저 [측정값을 생성](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)해야 합니다.

## Mobile Vitals {% #mobile-vitals %}

.NET MAUI 앱은 네이티브 Android 또는 iOS 런타임 위에서 실행되므로 RUM은 해당 플랫폼의 Mobile Vitals를 보고합니다. 모바일 바이탈의 범위는 나쁨, 보통, 좋음으로 나뉩니다. {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}로 이동하여 애플리케이션을 선택하면 확인할 수 있습니다. 앱이 실행 중인 플랫폼과 일치하는 탭을 선택하세요.

{% tabs %}
{% tab label="Android" %}

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 [끊김 없는](https://developer.android.com/topic/performance/vitals/render#common-jank) 사용자 경험을 보장하려면 애플리케이션이 60Hz 미만으로 프레임을 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 [메인 스레드 디스플레이 새로 고침 빈도](https://developer.android.com/guide/topics/media/frame-rate)를 추적합니다. |
| 느린 렌더링 | 느린 렌더링을 사용하면 위와 동일한 새로 고침 빈도 속성을 통해 렌더링에 16ms 넘게 걸리거나 60Hz 기준보다 느린 뷰를 모니터링할 수 있습니다. |
| 정지된 프레임 | 렌더링에 700ms 이상 걸리는 프레임은 애플리케이션에서 멈추고 응답하지 않는 상태로 나타납니다. 이러한 프레임은 [정지된 프레임](https://developer.android.com/topic/performance/vitals/frozen)으로 분류됩니다. |
| 애플리케이션 응답 없음 | 애플리케이션의 UI 스레드가 5초 넘게 차단되면 `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) 오류가 트리거됩니다. |
| 버전별 무충돌 세션 | 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 [애플리케이션 충돌](https://developer.android.com/topic/performance/vitals/crash)이 보고됩니다. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 [배터리 수명](https://developer.android.com/topic/performance/power)에 영향을 미칩니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError)를 유발하여 애플리케이션 충돌을 일으킬 수 있습니다. 권장 범위는 양호의 경우 200MB 미만, 보통의 경우 400MB 미만입니다. |

{% /tab %}
{% tab label="iOS" %}

| 측정 항목 | 설명 |
| --- | --- |
| 새로 고침 빈도 | 부드럽고 끊김 없는 사용자 경험을 위해 애플리케이션은 60Hz 미만으로 프레임을 렌더링해야 합니다. RUM은 `@view.refresh_rate_average` 및 `@view.refresh_rate_min` 뷰 속성을 사용하여 애플리케이션의 메인 스레드 디스플레이 새로 고침 빈도를 추적합니다. |
| 느린 렌더링 | 느린 렌더링을 사용하면 위와 동일한 새로 고침 빈도 속성을 사용하여 렌더링에 16ms 넘게 걸리거나 렌더링 속도가 60Hz보다 느린 뷰를 모니터링할 수 있습니다. |
| 정지된 프레임 | 렌더링에 700ms 이상 걸리는 프레임은 애플리케이션에서 멈추고 응답하지 않는 상태로 나타납니다. |
| 버전별 무충돌 세션 | 일반적으로 처리되지 않은 예외나 신호로 인해 애플리케이션이 예기치 않게 종료될 때 [애플리케이션 충돌](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)이 보고됩니다. |
| 응답 없음 비율 | Apple의 정의에 따르면, 애플리케이션의 응답 없음 비율은 "앱이 응답하지 않는 시간(초/시간)이며, 250ms를 초과하는 응답 없음 기간만 계산한 값"에 해당합니다. |
| 초당 CPU 틱 | 높은 CPU 사용량은 사용자 장치의 [배터리 수명](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)에 영향을 미칩니다. 권장 범위는 양호의 경우 40 미만, 보통의 경우 60 미만입니다. |
| 메모리 사용률 | 높은 메모리 사용량은 Watchdog 종료를 유발하여 사용자 경험을 저하시킬 수 있습니다. 권장 범위는 양호의 경우 <200MB, 보통의 경우 <400MB입니다. |

{% /tab %}
{% /tabs %}
