## 자동 추적 {% #automated-tracking %}

기반이 되는 Android 및 iOS SDK는 초기 표시 시간(TTID)을 자동으로 측정합니다. TTID를 위해 별도의 설정은 필요하지 않습니다.

## 수동 추적 {% #manual-tracking %}

전체 표시 시간(TTFD)은 자동으로 측정되지 않습니다. 앱이 자체적으로 정의한 '완전히 표시됨' 상태에 도달하면 `GlobalRumMonitor.get().reportAppFullyDisplayed()`을 호출합니다. RUM 세션에서 첫 번째 호출만 효과가 있습니다.

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onHomeScreenLoaded() {
    GlobalRumMonitor.get().reportAppFullyDisplayed()
}
```

`reportAppFullyDisplayed`에는 `@ExperimentalRumApi` 표시가 있으므로 사용하려면 옵트인해야 합니다.

전체 표시 시간이 정의되지 않은 경우, SDK는 TTID만 수집합니다.
