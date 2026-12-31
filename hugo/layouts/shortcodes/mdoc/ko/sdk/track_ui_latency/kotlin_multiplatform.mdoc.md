## 뷰 로딩 시간 {% #view-loading-time %}

SDK에 뷰 로딩이 완료되었음을 알리려면 뷰가 완전히 로드되어 표시될 때 `GlobalRumMonitor.get()`을 통해 `addViewLoadingTime`을 호출하세요.

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
    GlobalRumMonitor.get().addViewLoadingTime(overwrite = false)
}
```

현재 뷰에 대해 이전에 계산된 로딩 시간을 바꾸려면 `overwrite`을 `true`로 설정하세요. 이 메서드는 뷰당 한 번만 호출하세요. 이 API는 `@ExperimentalRumApi`로 표시되어 있으며 변경될 수 있습니다.

## 사용자 지정 타이밍 {% #custom-timings %}

히어로 이미지 표시와 같이 앱의 특정 부분이 걸리는 시간을 측정하려면 `addTiming`을 사용하세요.

```kotlin
fun onHeroImageLoaded() {
    GlobalRumMonitor.get().addTiming("hero_image")
}
```

RUM Explorer에서 사용자 지정 타이밍으로 [측정값을 생성][1]하려면 `@view.custom_timings.<timing_name>` 속성을 사용하세요.

## 장시간 작업 자동 추적 {% #automatically-track-long-tasks %}

메인 스레드에서 수행되는 장시간 작업은 애플리케이션의 시각적 성능과 반응성에 영향을 줄 수 있습니다. 이러한 작업을 추적하려면 작업이 너무 길다고 간주되는 시간 기준값을 정의하세요.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build()
```

예를 들어, 기본 `100 ms` 지속 시간을 바꾸려면 구성에서 사용자 지정 임계값을 설정하세요.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build()
```

## 모바일 바이탈 {% #mobile-vitals %}

기본 Android 및 iOS SDK는 새로 고침 빈도, CPU 사용량, 메모리 사용량과 같은 모바일 바이탈을 수집합니다. 각 플랫폼에서 수집되는 바이탈에 대해서는 [Android](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals) 및 [iOS](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals)용 모바일 바이탈을 참조하세요.

모바일 바이탈 수집 빈도를 변경하려면 `setVitalsUpdateFrequency`을 사용하세요.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .setVitalsUpdateFrequency(VitalsUpdateFrequency.AVERAGE)
  .build()
```

사용 가능한 값은 `FREQUENT`, `AVERAGE`, `RARE`, `NEVER`입니다.

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures
