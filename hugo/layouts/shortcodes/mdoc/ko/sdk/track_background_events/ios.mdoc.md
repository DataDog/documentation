{% alert level="info" %}
백그라운드 이벤트를 추적하면 추가 세션이 발생할 수 있으며, 이는 청구에 영향을 줄 수 있습니다. 질문이 있는 경우, [Datadog 지원팀에 문의하세요](/help/).
{% /alert %}

애플리케이션이 백그라운드에 있을 때(예를 들어 활성 조회를 사용할 수 없을 때) 충돌 및 네트워크 요청과 같은 이벤트를 추적할 수 있습니다. 기본적으로 `trackBackgroundEvents`의 값은 `false`로 설정되어 있습니다.

백그라운드 이벤트를 추적하려면 RUM을 활성화할 때 `trackBackgroundEvents`의 값을 `true`로 설정하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    trackBackgroundEvents: true
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.trackBackgroundEvents = YES;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

애플리케이션이 포그라운드를 벗어나면 RUM은 현재 뷰가 자동으로 추적된 경우 해당 뷰를 중지합니다. `startView`를 사용해 수동으로 시작한 뷰는 계속 유지됩니다. 백그라운드 이벤트 추적을 사용하지 않으면 활성 뷰가 없는 상태에서 추적된 이벤트는 건너뛰어집니다. 자세한 내용은 [수집된 데이터][1]를 참조하세요.

**참고**: macOS 앱은 백그라운드로 이동하지 않으므로 macOS에서는 `trackBackgroundEvents` 기능을 사용할 수 없습니다. 첫 번째 뷰가 시작된 후, 활성 뷰가 없는 상태에서 추적된 이벤트는 `NoActiveView`이라는 이름의 뷰에 보관됩니다. 이 동작은 항상 켜져 있으므로 이러한 이벤트로 인해 추가 세션이 발생할 수도 있습니다. 자세한 내용은 [macOS에서의 앱 수명 주기][2]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#app-life-cycle-on-macos
