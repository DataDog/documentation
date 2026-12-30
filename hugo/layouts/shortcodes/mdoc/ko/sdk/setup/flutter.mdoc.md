<!--
This partial contains setup instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Flutter SDK를 사용하여 Flutter 애플리케이션을 계측하는 방법을 설명합니다.

Flutter SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][6] 및 [Session Replay][7]를 지원합니다.

## 설정 {% #setup %}

{% stepper level="h4" %}

{% step title="종속성 추가" %}

먼저 각 플랫폼에 대해 환경이 설정되어 있는지 확인하세요.

{% alert level="info" %}
Datadog은 Flutter 3.27 이상에 대해 iOS, Android 및 웹용 Flutter 모니터링을 지원합니다.
{% /alert %}

Datadog은 SDK v3부터 Flutter 웹을 지원하지만 몇 가지 알려진 제한 사항이 있습니다.

* 장기 실행 작업(`startAction` 및 `stopAction`)은 지원되지 않습니다.
* 이벤트 매퍼는 지원되지 않습니다.

#### iOS {% #ios %}

Datadog Flutter SDK는 Cocoapods 및 Swift Package Manager(SPM)와의 통합을 모두 지원합니다.

Cocoapods를 사용하는 경우 `ios/Podfile`에 위치한 iOS Podfile에서 `use_frameworks!`가 true로 설정되어 있어야 하며(Flutter의 기본값), 대상 iOS 버전이 12.0 이상이어야 합니다.

이 제약 조건은 일반적으로 Podfile의 맨 윗줄에 주석 처리되어 있으며 다음과 같이 표시되어야 합니다.

```ruby
platform :ios, '12.0'
```

`12.0`을 지원하려는 12.0 이상의 최소 iOS 버전으로 바꿀 수 있습니다.

#### Android {% #android %}

Android의 경우 `minSdkVersion` 버전은 23 이상이어야 하며, `compileSdkVersion`는 35 이상이어야 합니다. 3.27 이후의 Flutter를 사용하는 클라이언트는 일반적으로 이러한 변수가 Flutter 상수(`flutter.minSdkVersion` 및 `flutter.compileSdkVersion`)로 설정되어 있으므로 수동으로 변경할 필요가 없습니다.

Kotlin을 사용하는 경우 버전은 2.1.0 이상이어야 합니다. Flutter 3.27보다 높은 버전은 이전 버전의 Kotlin이 지원되지 않는다는 경고를 표시하고 업데이트 지침을 제공합니다.

이러한 제약 조건은 일반적으로 `android/app/build.gradle` 파일 또는 `android/gradle.properties` 파일에 포함되어 있습니다.

#### 웹 {% #web %}

웹의 경우 `head` 태그 아래의 `index.html`에 다음을 추가하세요.

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_logs_cdn_path" /%}"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_rum_cdn_path" /%}"></script>
```

이렇게 하면 로그 및 RUM을 위한 CDN 제공 Datadog Browser SDK가 로드됩니다. Datadog Flutter 플러그인에서 지원하는 Browser SDK 버전은 동기식 CDN 제공 버전뿐입니다.

#### 플러그인 추가{% #add-the-plugin %}

`pubspec.yaml` 파일에 다음 내용을 추가합니다.

```yaml
dependencies:
  datadog_flutter_plugin: ^3.0.0
```

{% /step %}

{% step title="SDK 초기화" %}

다음 코드 조각을 사용하여 각 Datadog 기능(로그 또는 RUM 등)에 대한 구성 객체를 만듭니다. 특정 기능에 대한 구성을 전달하지 않으면 해당 기능은 비활성화됩니다.

```dart
// Determine the user's consent to be tracked
final trackingConsent = ...
final configuration = DatadogConfiguration(
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true,
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
  )
);
```

사용 가능한 구성 옵션에 대한 자세한 내용은 [DatadogConfiguration 객체 문서][3]를 참조하세요.

데이터를 보호하려면 클라이언트 토큰을 사용해야 합니다. Datadog [Flutter 플러그인][4]을 구성하는 데 Datadog API 키를 사용할 수 없습니다.

* RUM을 사용하는 경우 {% ui %}클라이언트 토큰{% /ui %} 및 {% ui %}애플리케이션 ID{% /ui %}를 설정하세요.
* 로그만 사용하는 경우 클라이언트 토큰으로 라이브러리를 초기화하세요.

`main.dart` 파일에서 두 가지 방법 중 하나를 사용하여 라이브러리를 초기화할 수 있습니다.

* `DatadogSdk.runApp`을 사용하여 [Error Tracking][5]을 자동으로 설정하세요.

```dart
await DatadogSdk.runApp(configuration, TrackingConsent.granted, () async {
  runApp(const MyApp());
})
```

* [Error Tracking][5]을 수동으로 설정할 수도 있습니다. `DatadogSdk.runApp`는 `WidgetsFlutterBinding.ensureInitialized`을 호출하므로, `DatadogSdk.runApp`를 사용하지 않는 경우 `DatadogSdk.instance.initialize`를 호출하기 전에 이 메서드를 호출해야 합니다.

```dart
WidgetsFlutterBinding.ensureInitialized();
final originalOnError = FlutterError.onError;
FlutterError.onError = (details) {
  DatadogSdk.instance.rum?.handleFlutterError(details);
  originalOnError?.call(details);
};
final platformOriginalOnError = PlatformDispatcher.instance.onError;
PlatformDispatcher.instance.onError = (e, st) {
  DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
  );
  return platformOriginalOnError?.call(e, st) ?? false;
};
await DatadogSdk.instance.initialize(configuration, TrackingConsent.granted);
runApp(const MyApp());
```

`sessionSamplingRate` 매개변수로 세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][8]를 사용하여 보존되는 데이터 양을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리][9]를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR 규정을 준수하기 위해 Datadog Flutter SDK는 초기화 중에 `trackingConsent` 값이 필요합니다.

`trackingConsent`을 다음 값 중 하나로 설정하세요.

* `TrackingConsent.pending`: Datadog Flutter SDK는 데이터를 수집하고 배치로 묶지만 Datadog으로 전송하지는 않습니다. SDK는 새로운 추적 동의 값을 기다렸다가 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
* `TrackingConsent.granted`: Datadog Flutter SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
* `TrackingConsent.notGranted`: Datadog Flutter SDK는 어떠한 데이터도 수집하지 않으므로 로그, 트레이스 또는 이벤트가 Datadog으로 전송되지 않습니다.

SDK를 초기화한 후 추적 동의 값을 변경하려면 `DatadogSdk.setTrackingConsent` API 호출을 사용합니다.

SDK는 새 값에 따라 동작을 변경합니다. 예를 들어 현재 추적 동의 값이 `TrackingConsent.pending`인 경우는 다음과 같습니다.

* 값을 `TrackingConsent.granted`로 변경하면 SDK는 현재 및 향후의 모든 데이터를 Datadog으로 전송합니다.
* 값을 `TrackingConsent.notGranted`로 변경하면 SDK는 현재의 모든 데이터를 삭제하고 향후 어떠한 데이터도 수집하지 않습니다.

{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}

RUM은 SDK 구성에 `rumConfiguration`를 전달할 때 활성화됩니다. 뷰, 사용자 상호 작용, 네트워크 요청 등 RUM이 수집하는 항목을 구성하려면 [Datadog RUM 모듈 활성화][10]를 계속 진행하세요.

{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

Flutter SDK는 사용자 장치가 오프라인일 때 데이터를 사용할 수 있게 해주는 데 유용합니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 데이터는 네트워크를 사용할 수 있고 배터리 잔량이 충분해지면 즉시 전송되므로 Flutter SDK가 최종 사용자 경험에 영향을 미치지 않습니다. 애플리케이션이 포그라운드에 있는 상태에서 네트워크를 사용할 수 없거나, 데이터 업로드가 실패하면 배치를 전송할 수 있을 때까지 보관됩니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다.

**참고**: Flutter SDK가 디스크 공간을 너무 많이 사용하지 않도록 디스크의 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/flutter/
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[4]: https://pub.dev/packages/datadog_flutter_plugin
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[6]: /ko/product_analytics/
[7]: /ko/session_replay/?platform=flutter
[8]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[10]: /ko/real_user_monitoring/setup/enable_rum/?platform=flutter
