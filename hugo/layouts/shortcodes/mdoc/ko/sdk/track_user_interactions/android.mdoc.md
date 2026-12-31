## 사용자 상호작용 자동 추적 {% #automatically-track-user-interactions %}

{% alert level="info" %}
애플리케이션에서 Jetpack Compose를 사용하는 경우, Compose UI에서의 액션 추적에는 전용 Compose 라이브러리와 `enableComposeActionTracking()`가 필요합니다. [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose)를 참조하세요.
{% /alert %}

사용자 상호작용(탭, 스크롤, 스와이프 등)을 RUM 액션으로 자동 추적하려면 RUM 구성을 빌드할 때 `trackUserInteractions()`를 호출하세요.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

사용자가 상호작용한 위젯을 기반으로 RUM 액션 이벤트에 사용자 지정 속성을 추가하려면 `ViewAttributesProvider` 구현 배열을 `trackUserInteractions()`에 전달하세요. 자동 액션 추적을 끄려면 `disableUserInteractionTracking()`를 사용하세요. 전체 RUM 구성 메서드 목록은 [초기화 매개변수][1]를 참조하세요.

## 수동으로 액션 추적 및 사용자 지정 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

[자동 액션 추적](#automatically-track-user-interactions) 외에도 `RumMonitor#addAction`를 사용하여 특정 사용자 지정 액션(탭, 클릭, 스크롤 등)을 추적할 수 있습니다. 연속적인 액션 추적(예: 사용자가 목록을 스크롤하는 동작 추적)을 위해서는 `RumMonitor#startAction` 및 `RumMonitor#stopAction`를 사용하세요.

액션 유형은 'custom', 'click', 'tap', 'scroll', 'swipe', 'back' 중 하나여야 합니다.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes);
}
```

{% /tab %}
{% /tabs %}

### 위젯 추적 {% #track-widgets %}

위젯은 SDK를 통해 자동으로 추적되지 않습니다. 위젯에서 UI 상호작용을 수동으로 전송하려면 Datadog API를 호출하세요. [예시를 참조하세요][2].

수집되는 속성에 대한 자세한 내용은 [수집된 데이터][3]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[2]: https://github.com/DataDog/dd-sdk-android/tree/master/sample/kotlin/src/main/kotlin/com/datadog/android/sample/widget
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=android#action-attributes
