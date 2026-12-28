## 뷰 자동 추적 {% #automatically-track-views %}

### Android {% #android %}

뷰(예: 액티비티 및 프래그먼트)를 자동으로 추적하려면 초기화 시 추적 전략을 제공하세요. 애플리케이션의 아키텍처에 따라 다음 전략 중 하나를 선택할 수 있습니다.

`ActivityViewTrackingStrategy`
: 애플리케이션의 모든 액티비티는 별도의 뷰로 간주됩니다.

`FragmentViewTrackingStrategy`
: 애플리케이션의 모든 프래그먼트는 별도의 뷰로 간주됩니다.

`MixedViewTrackingStrategy`
: 애플리케이션의 모든 액티비티 또는 프래그먼트는 별도의 뷰로 간주됩니다.

`NavigationViewTrackingStrategy`
: Android Jetpack Navigation 라이브러리 사용자에게 권장됩니다. 각 Navigation 대상은 별도의 뷰로 간주됩니다.

예를 들어, 각 프래그먼트를 별도의 뷰로 설정하려면 [RUM 활성화][1] 시 다음 구성을 사용하세요.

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
    rumConfigurationBuilder.useViewTrackingStrategy(
        FragmentViewTrackingStrategy(...)
    )
}
```

`ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` 또는 `MixedViewTrackingStrategy`의 경우, 생성자에 `ComponentPredicate` 구현을 제공하여 RUM 뷰로 추적할 `Fragment` 또는 `Activity`를 필터링할 수 있습니다.

```kotlin
val strategy = ActivityViewTrackingStrategy(
    trackExtras = true,
    componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
    }
)
```

**참고**: 기본적으로 라이브러리는 `ActivityViewTrackingStrategy`을 사용합니다. 뷰 추적 전략을 제공하지 않기로 결정한 경우, `startView` 및 `stopView` 메서드를 직접 호출하여 수동으로 뷰를 전송해야 합니다.

### iOS {% #ios %}

뷰(`UIViewController`들)를 자동으로 추적하려면 RUM을 활성화할 때 `trackUiKitViews` 메서드를 사용하세요. 기본적으로 조회 이름은 조회 컨트롤러의 클래스 이름으로 지정됩니다. 사용자 지정하려면 `UIKitRUMViewsPredicate` 인터페이스를 따르는 `uiKitViewsPredicate`의 자체 구현을 제공하세요.

`createView(viewController: UIViewController)` 구현 내에서 앱은 주어진 `UIViewController` 인스턴스가 RUM 뷰를 시작해야 하는지(반환 값) 아니면 시작하지 않아야 하는지(`null` 반환) 결정해야 합니다. 반환된 `RUMView` 값은 `name`을 지정해야 하며 생성된 RUM 뷰에 대한 추가 `attributes`을 제공할 수 있습니다.

예를 들어, 앱의 각 조회 컨트롤러에 대해 명시적인 형식 검사를 사용하도록 조건자를 구성할 수 있습니다.

```kotlin
class YourCustomPredicate: UIKitRUMViewsPredicate {

    override fun createView(viewController: UIViewController): RUMView? {
        return when (viewController) {
          is HomeViewController -> RUMView("Home")
          is DetailsViewController -> RUMView("Details")
          else -> null
        }
    }
}
```

앱의 아키텍처에 따라 보다 동적인 솔루션을 고안할 수도 있습니다.

**참고**: 기본적으로 UIKit 뷰 추적은 활성화되어 있지 않습니다.

## 뷰 수동 추적 {% #manually-track-views %}

[뷰를 자동으로 추적](#automatically-track-views)하는 것 외에도 특정 개별 뷰(예: 액티비티 및 프래그먼트)를 수동으로 추적할 수 있습니다. 뷰가 더 이상 보이지 않으면 추적을 중지하세요.

```kotlin
// to start view
GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)

// to stop view
GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
```

수집된 속성에 대해서는 [수집된 데이터][2]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
