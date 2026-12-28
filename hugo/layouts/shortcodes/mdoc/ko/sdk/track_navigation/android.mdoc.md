## 뷰 자동 추적 {% #automatically-track-views %}

{% alert level="info" %}
애플리케이션이 Jetpack Compose를 사용하는 경우, Compose로 빌드된 뷰에는 전용 Compose 라이브러리가 필요합니다. [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose)를 참조하세요.
{% /alert %}

뷰(액티비티 및 프래그먼트 등)를 자동으로 추적하려면 초기화 시 추적 전략을 제공하세요. 애플리케이션 아키텍처에 따라 다음 전략 중 하나를 선택할 수 있습니다.

`ActivityViewTrackingStrategy`
: 애플리케이션의 모든 액티비티는 고유한 뷰로 간주됩니다.

`FragmentViewTrackingStrategy`
: 애플리케이션의 모든 프래그먼트는 고유한 뷰로 간주됩니다.

`MixedViewTrackingStrategy`
: 애플리케이션의 모든 액티비티 또는 프래그먼트는 고유한 뷰로 간주됩니다.

`NavigationViewTrackingStrategy`
: Android Jetpack Navigation 라이브러리 사용자에게 권장됩니다. 각 탐색 대상은 고유한 뷰로 간주됩니다.

예를 들어, 각 프래그먼트를 고유한 뷰로 설정하려면 [RUM 활성화][1] 시 다음 구성을 사용하세요.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(FragmentViewTrackingStrategy(...))
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
 .useViewTrackingStrategy(new FragmentViewTrackingStrategy(...))
 .build();
```

{% /tab %}
{% /tabs %}


`ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` 또는 `MixedViewTrackingStrategy`의 경우, 생성자에 `ComponentPredicate` 구현을 제공하여 RUM 뷰로 추적할 `Fragment` 또는 `Activity`을 필터링할 수 있습니다.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(
    ActivityViewTrackingStrategy(
      trackExtras = true,
      componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
      })
    )
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .useViewTrackingStrategy(new ActivityViewTrackingStrategy(
        true,
        new ComponentPredicate<Activity>() {
            @Override
            public boolean accept(Activity component) {
                return true;
            }

            @Override
            public String getViewName(Activity component) {
                return null;
            }
        }
    ))
    .build();
```

{% /tab %}
{% /tabs %}

**참고**: 기본적으로 라이브러리는 `ActivityViewTrackingStrategy`을 사용합니다. 뷰를 수동으로만 추적하려면 `.useViewTrackingStrategy(null)`을 사용하여 자동 추적을 비활성화한 다음, `startView` 및 `stopView` 메서드를 직접 호출하여 뷰를 전송하세요. `.useViewTrackingStrategy(null)`을 생략하면 기본 액티비티 추적이 활성화된 상태로 유지됩니다.

## 뷰 수동 추적 {% #manually-track-views %}

[뷰 자동 추적](#automatically-track-views) 외에도, 특정 고유 뷰(예: 액티비티 및 프래그먼트)가 `onResume()` 수명 주기에서 표시되고 상호작용 가능해질 때 추적할 수 있습니다. 뷰가 더 이상 표시되지 않으면 추적을 중지하세요. 대부분의 경우, 이 메서드는 가장 앞에 표시된 `Activity` 또는 `Fragment`에서 호출해야 합니다.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)
}

fun onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes);
}

public void onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes);
}
```

{% /tab %}
{% /tabs %}

수집된 속성에 대해서는 [수집된 데이터][2]를 참조하세요.

## 뷰 계측과 앱 수명 주기의 차이 {% #views-instrumentation-versus-app-life-cycle %}

Android RUM SDK는 액티비티, 프래그먼트 또는 탐색 대상과 같은 [뷰를 자동으로 추적](#automatically-track-views)하기 위한 다양한 전략을 제공합니다. RUM API를 직접 호출하여 뷰를 수동으로 추적할 수도 있습니다. 뷰가 시작되거나 중지되는 정확한 시점은 선택한 추적 전략 또는 수동 계측에 따라 다릅니다.

- 액티비티(`ActivityViewTrackingStrategy`): 이 전략을 사용하는 경우, SDK는 액티비티가 포그라운드로 진입할 때(`onResume`) RUM 뷰를 자동으로 시작하고 액티비티가 포그라운드를 벗어날 때(`onPause`) 중지합니다.
- 프래그먼트(`FragmentViewTrackingStrategy`): 애플리케이션의 각 `Fragment`은 별도의 RUM 뷰로 추적됩니다. SDK는 프래그먼트의 `onResume` 수명 주기 메서드에서 뷰를 시작하고 `onPause`에서 중지합니다.
- 혼합(`MixedViewTrackingStrategy`): 액티비티와 프래그먼트는 각각의 수명 주기 이벤트(`onResume` 및 `onPause`)에 따라 별도의 RUM 뷰가 됩니다.
- 탐색(`NavigationViewTrackingStrategy`): 각 탐색 대상은 별도의 RUM 뷰로 처리되므로 뷰 경계가 그래프의 탐색 이벤트와 일치합니다.
- 수동 뷰 추적: `GlobalRumMonitor` API를 사용하여 [뷰를 수동으로 추적](#manually-track-views)할 때, 뷰는 `startView(...)` 메서드를 호출할 때 시작되고 `stopView()` 메서드를 호출할 때 중지됩니다.

애플리케이션이 백그라운드로 전환되면(예: 사용자가 홈 버튼을 누르거나 앱을 전환하는 경우), RUM은 자동으로 현재 뷰를 중지합니다. 결과적으로 앱이 백그라운드에 있는 동안에는 활성 뷰가 없습니다. RUM의 데이터 모델은 이벤트를 상관 분석하고 캡처하기 위해 활성 뷰를 필요로 하므로, 백그라운드에서 생성된 이벤트는 기본적으로 건너뜁니다. 이러한 이벤트를 대신 캡처하려면 [백그라운드 이벤트 추적](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android) 페이지를 참조하세요.

**참고**: 뷰를 수동으로 추적하는 경우, 앱이 포그라운드를 벗어날 때 뷰를 중지할지 여부를 구성해야 합니다.

[1]: /ko/real_user_monitoring/setup/enable_rum/?platform=android
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=android#view-attributes
