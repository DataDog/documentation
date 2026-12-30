## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

자동 액션 추적은 플랫폼별 소스 세트에서 플랫폼 단위로 구성됩니다.

- **Android**: 탭, 스크롤, 스와이프를 추적하려면 `RumConfiguration.Builder`에서 `trackUserInteractions()`를 호출합니다. 선택적 `Array<ViewAttributesProvider>` 매개변수는 사용자가 상호작용한 위젯을 기반으로 RUM 액션 이벤트에 사용자 지정 속성을 추가합니다.
- **iOS**: `UITouch` 이벤트를 RUM 액션으로 추적하려면 `RumConfiguration.Builder`에서 `trackUiKitActions()`을 호출합니다. 액션을 필터링하거나 이름을 바꾸려면 허용할 상호작용에는 RUM 액션 매개변수를, 무시할 상호작용에는 `null`를 반환하는 `UIKitRUMActionsPredicate` 구현을 전달합니다. 기본적으로 모든 터치가 허용됩니다.

```kotlin
// in common source set
val rumConfig = RumConfiguration.Builder(applicationId)
  .apply {
    platformSpecificSetup(this)
  }
  .build()

internal expect fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
)

// in Android source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUserInteractions()
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUiKitActions()
}
```

전체 RUM 구성 메서드 목록은 [초기화 매개변수][1]를 참조하세요.

## 액션 수동 추적 및 사용자 지정 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

[자동으로 액션을 추적](#automatically-track-user-interactions)하는 것 외에도 `RumMonitor#addAction`를 사용하여 특정 사용자 지정 액션(탭, 클릭, 스크롤 등)을 추적할 수 있습니다. 연속적인 액션 추적(예: 사용자가 목록을 스크롤하는 경우)을 위해서는 `RumMonitor#startAction` 및 `RumMonitor#stopAction`을 사용합니다.

액션 유형은 'custom', 'click', 'tap', 'scroll', 'swipe', 'back' 중 하나여야 합니다.

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

수집된 속성에 대한 자세한 내용은 [수집된 데이터][2]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
