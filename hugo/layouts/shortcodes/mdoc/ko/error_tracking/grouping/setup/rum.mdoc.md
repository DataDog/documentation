<!--
This customizable partial requires the `platform` trait, with the following options:
- show_all
- browser
- android
- flutter
- ios
- react_native
-->
Datadog으로 브라우저 RUM 이벤트를 아직 수집하고 있지 않다면, [RUM 브라우저 모니터링 설정 문서][3] 또는 [RUM 모바일 및 TV 모니터링 설정 문서][4]를 참조하세요.

{% if includes($platform, ["show_all", "android"]) %}
### Android {% #android %}

{% alert level="info" %}
사용자 지정 그룹화를 사용하려면 Datadog Android SDK `2.7.0` 이상이 필요합니다.
{% /alert %}

오류를 수동으로 보고할 때 사용자 지정 핑거프린트를 추가하려면 `addError` 호출 시 미리 정의된 속성을 추가할 수 있습니다.

```kotlin
GlobalRumMonitor.get().addError(
  "My error message",
  RumErrorSource.SOURCE,
  exception,
  mapOf(
    RumAttributes.ERROR_CUSTOM_FINGERPRINT to "my-custom-grouping-fingerprint"
  )
)
```

또는 `errorEventMapper`을 사용할 수 있습니다.

```kotlin
val rumConfiguration = RumConfiguration.Builder("rum-application-id")
  .setErrorEventMapper(object : EventMapper<ErrorEvent> {
    override fun map(event: ErrorEvent): ErrorEvent {
        event.error.fingerprint = "my-custom-grouping-fingerprint"
        return event
    }
  }).build()
RUM.enable(rumConfiguration)
```
{% /if %}

{% if includes($platform, ["show_all", "browser"]) %}
### 브라우저 {% #browser %}

사용자 지정 그룹화를 사용하려면 Datadog Browser SDK [v4.42.0 이상][6], [브라우저 RUM 오류][5] 및 추가 문자열 속성이 필요합니다.

이미 [브라우저 오류를 수집][5]하고 있다면 다음 방법 중 하나로 속성을 추가할 수 있습니다.

* 오류 객체에 `dd_fingerprint` 속성 추가:

```javascript
import { datadogRum } from '@datadog/browser-rum';
// Send a custom error with context
const error = new Error('Something went wrong');
error.dd_fingerprint = 'my-custom-grouping-fingerprint'
datadogRum.addError(error);
```

* 또는 `error.fingerprint` 속성과 함께 `beforeSend` 콜백 사용:

```javascript
DD_RUM.init({
  ...
  beforeSend: () => {
    if (event.type === 'error') {
      event.error.fingerprint = 'my-custom-grouping-fingerprint'
    }
  },
})
```

두 경우 모두 `my-custom-grouping-material`을 통해 브라우저 RUM 오류가 Error Tracking의 단일 이슈로 그룹화됩니다.
{% /if %}

{% if includes($platform, ["show_all", "flutter"]) %}
### Flutter {% #flutter %}

{% alert level="info" %}
사용자 지정 그룹화를 사용하려면 Datadog Flutter SDK `2.4.0` 이상이 필요합니다.
{% /alert %}

오류를 수동으로 보고할 때 사용자 지정 핑거프린트를 추가하려면 `addError` 호출 시 미리 정의된 속성을 추가할 수 있습니다.

```dart
final rum = DatadogSdk.instance.rum;
rum?.addErrorInfo("My error message",
  RumErrorSource.source,
  attributes: {
    DatadogAttributes.errorFingerprint: 'my-custom-grouping-fingerprint',
  },
);
```

또는 `errorEventMapper`을 사용할 수 있습니다.

```dart
RumErrorEvent? mapRumErrorEvent(RumErrorEvent event) {
  event.error.fingerprint = "my-custom-grouping-fingerprint";
  return event;
}

final rumConfiguration = DatadogRumConfiguration(
  // ...
  errorEventMapper: mapRumErrorEvent,
);

final configuration = DatadogConfiguration(
    // ...
    rumConfiguration: rumConfiguration,
);
```
{% /if %}

{% if includes($platform, ["show_all", "ios"]) %}
### iOS {% #ios %}

{% alert level="info" %}
사용자 지정 그룹화를 사용하려면 Datadog iOS SDK `2.8.1` 이상이 필요합니다.
{% /alert %}

오류를 수동으로 보고할 때 사용자 지정 핑거프린트를 추가하려면 `addError` 호출 시 미리 정의된 속성을 추가할 수 있습니다.

```swift
RUMMonitor.shared().addError(
  message: "My error message",
  source: .source,
  attributes: [
    RUM.Attributes.errorFingerprint: "my-custom-grouping-fingerprint"
  ]
)
```

또는 `errorEventMapper`을 사용할 수 있습니다.

```swift
var config = RUM.Configuration(applicationID: "rum-application-id")
config.errorEventMapper = { errorEvent in
  var errorEvent = errorEvent
  errorEvent.error.fingerprint = "my-custom-grouping-fingerprint"
  return errorEvent
}
RUM.enable(with: config)
```
{% /if %}

{% if includes($platform, ["show_all", "react_native"]) %}
### React Native {% #react-native %}

{% alert level="info" %}
사용자 지정 그룹화를 사용하려면 Datadog RUM SDK `2.4.2` 이상이 필요합니다.
{% /alert %}

```dart
DdRum.addError(
  'message',       
  'my-source',       
  'my-stack-trace',  
  { my: 'context' },
  Date.now(), 
  'my-custom-fingerprint'        
);
```
또는 `errorEventMapper`을 사용할 수 있습니다.

```dart
configuration.errorEventMapper = event => {
  event.fingerprint = 'my-custom-fingerprint'
  return event;
};
```
{% /if %}

[3]: /ko/real_user_monitoring/application_monitoring/browser/
[4]: /ko/real_user_monitoring/application_monitoring/#get-started
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[6]: https://github.com/DataDog/browser-sdk/releases/tag/v4.42.0