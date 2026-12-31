<!--
This customizable partial requires the `platform` trait, with the following options:
- show_all
- browser
- android
- flutter
- ios
- react_native
-->
Datadog で Browser RUM イベントをまだ収集していない場合は、[RUM Browser Monitoring のセットアップドキュメント][3] または [RUM Mobile and TV Monitoring のセットアップドキュメント][4] を参照してください。

{% if includes($platform, ["show_all", "android"]) %}
### Android {% #android %}

{% alert level="info" %}
カスタムグループ化を使用するには、Datadog Android SDK `2.7.0` 以降が必要です。
{% /alert %}

エラーを手動で報告する際にカスタムフィンガープリントを追加するには、`addError` を呼び出すときに定義済みの属性を追加できます: 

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

または、`errorEventMapper` を使用することもできます: 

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
### Browser {% #browser %}

カスタムグループ化を使用するには、Datadog Browser SDK [v4.42.0 以降][6]、[ブラウザー RUM エラー][5]、および追加の文字列属性が必要です。

すでに[ブラウザーエラーを収集している][5]場合は、次のいずれかの方法で属性を追加できます: 

* エラーオブジェクトに `dd_fingerprint` 属性を追加する: 

```javascript
import { datadogRum } from '@datadog/browser-rum';
// Send a custom error with context
const error = new Error('Something went wrong');
error.dd_fingerprint = 'my-custom-grouping-fingerprint'
datadogRum.addError(error);
```

* または、`error.fingerprint` 属性を指定して `beforeSend` コールバックを使用する: 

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

いずれの場合も、`my-custom-grouping-material` を使用して、Error Tracking 内の Browser RUM エラーを単一のイシューにグループ化します。
{% /if %}

{% if includes($platform, ["show_all", "flutter"]) %}
### Flutter {% #flutter %}

{% alert level="info" %}
カスタムグループ化を使用するには、Datadog Flutter SDK `2.4.0` 以降が必要です。
{% /alert %}

エラーを手動で報告する際にカスタムフィンガープリントを追加するには、`addError` を呼び出すときに定義済みの属性を追加できます: 

```dart
final rum = DatadogSdk.instance.rum;
rum?.addErrorInfo("My error message",
  RumErrorSource.source,
  attributes: {
    DatadogAttributes.errorFingerprint: 'my-custom-grouping-fingerprint',
  },
);
```

または、`errorEventMapper` を使用することもできます: 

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
カスタムグループ化を使用するには、Datadog iOS SDK `2.8.1` 以降が必要です。
{% /alert %}

エラーを手動で報告する際にカスタムフィンガープリントを追加するには、`addError` を呼び出すときに定義済みの属性を追加できます: 

```swift
RUMMonitor.shared().addError(
  message: "My error message",
  source: .source,
  attributes: [
    RUM.Attributes.errorFingerprint: "my-custom-grouping-fingerprint"
  ]
)
```

または、`errorEventMapper` を使用することもできます: 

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
カスタムグループ化を使用するには、Datadog RUM SDK `2.4.2` 以降が必要です。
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
または、`errorEventMapper` を使用することもできます: 

```dart
configuration.errorEventMapper = event => {
  event.fingerprint = 'my-custom-fingerprint'
  return event;
};
```
{% /if %}

[3]: /ja/real_user_monitoring/application_monitoring/browser/
[4]: /ja/real_user_monitoring/application_monitoring/#get-started
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[6]: https://github.com/DataDog/browser-sdk/releases/tag/v4.42.0