<!--
This partial contains troubleshooting content for the Flutter SDK.
It can be included in the Flutter SDK troubleshooting page or in the unified client_sdks view.
-->

## 개요 {% #overview %}

Datadog RUM에서 예기치 않은 동작이 발생하면 이 가이드를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요.

## 중복 인터페이스(iOS) {% #duplicate-interface-ios %}

`datadog_flutter_plugin` v2.0으로 업그레이드한 후 iOS를 빌드할 때 이 오류가 발생하면 다음을 수행하세요.

```
Semantic Issue (Xcode): Duplicate interface definition for class 'DatadogSdkPlugin'
/Users/exampleuser/Projects/test_app/build/ios/Debug-iphonesimulator/datadog_flutter_plugin/datadog_flutter_plugin.framework/Headers/DatadogSdkPlugin.h:6:0
```

`flutter clean` && `flutter pub get`을 수행한 후 다시 빌드해 보세요. 일반적으로 이 방법으로 문제가 해결됩니다.

## 중복 클래스(Android) {% #duplicate-classes-android %}

`datadog_flutter_plugin` v2.0으로 업그레이드한 후 Android를 빌드할 때 이 오류가 발생하면 다음을 수행하세요.

```
FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':app:checkDebugDuplicateClasses'.
> A failure occurred while executing com.android.build.gradle.internal.tasks.CheckDuplicatesRunnable
```

`build.gradle` 파일에서 Kotlin 버전을 최소 1.8로 업데이트했는지 확인하세요.

## CocoaPods 문제 {% #cocoapods-issues %}

Datadog SDK를 추가한 후 CocoaPods에서 발생하는 오류로 인해 iOS 애플리케이션 빌드에 문제가 있는 경우, 어떤 오류가 발생하는지 확인하세요. 가장 흔한 오류는 CocoaPods에서 최신 네이티브 라이브러리를 가져오지 못하는 문제로, `ios` 디렉터리에서 다음을 실행하면 해결할 수 있습니다.

```bash
pod install --repo-update
```

또 다른 흔한 오류는 Apple Silicon Mac에서 FFI 라이브러리를 로드할 때 발생하는 문제입니다. 다음과 유사한 오류가 표시되는 경우:

```bash
LoadError - dlsym(0x7fbbeb6837d0, Init_ffi_c): symbol not found - /Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi_c.bundle
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rubygems/core_ext/kernel_require.rb:54:in `require'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:6:in `rescue in <top (required)>'
/Library/Ruby/Gems/2.6.0/gems/ffi-1.13.1/lib/ffi.rb:3:in `<top (required)>'
```

Apple Silicon에서 Flutter를 사용하는 방법에 대한 [Flutter 문서][2]의 지침을 따르세요.

## 정의되지 않은 기호(iOS) {% #undefined-symbol-ios %}

Flutter의 `build ios-framework` 명령을 사용하는 경우 다음과 유사한 오류가 표시될 수 있습니다.

```
Undefined symbol: _OBJC_CLASS_$_PLCrashReport
Undefined symbol: _OBJC_CLASS_$_PLCrashReportBinaryImageInfo
Undefined symbol: _OBJC_CLASS_$_PLCrashReportStackFrameInfo
...
```

이는 `build ios-framework` 명령이 Datadog Flutter SDK가 의존하는 PLCrashReporter를 제대로 포함하지 않기 때문에 발생합니다. 이 문제를 해결하기 위해 Datadog는 PLCrashReporter 종속성을 수동으로 포함할 것을 권장합니다. 이를 포함하기 위한 프레임워크와 지침은 해당 [GitHub 페이지][8]에서 확인할 수 있습니다.

## sdkVerbosity 설정 {% #set-sdkverbosity %}

앱을 실행할 수는 있지만 Datadog 사이트에서 예상한 데이터가 보이지 않는 경우, `DatadogSdk.initialize` 호출 전에 코드에 다음을 추가해 보세요.

```dart
DatadogSdk.instance.sdkVerbosity = CoreLoggerLevel.debug;
```

이렇게 하면 SDK가 수행 중인 작업과 발생한 오류에 대한 추가 정보가 출력되어 사용자와 Datadog 지원팀이 문제의 원인을 파악하는 데 도움이 될 수 있습니다.

## 오류가 보이지 않음 {% #not-seeing-errors %}

RUM에서 오류가 보이지 않는다면 어떤 뷰도 시작되지 않았을 가능성이 높습니다. `DatadogSdk.instance.rum?.startView`으로 뷰를 시작했는지 확인하거나, `DatadogNavigationObserver`를 사용하는 경우 현재 Route에 이름이 있는지 확인하세요.

## 자동 리소스 추적 및 분산 추적 관련 문제 {% #issues-with-automatic-resource-tracking-and-distributed-tracing %}

[Datadog 추적 HTTP 클라이언트][3] 패키지는 `dart:io` 기반의 일반적인 Flutter 네트워킹 패키지 대부분과 함께 작동하며, 여기에는 [`http`][4] 및 [`Dio`][5]도 포함됩니다.

RUM 세션에서 리소스가 보인다면 추적 HTTP 클라이언트가 작동하는 것이지만, 분산 추적을 사용하려면 추가 단계가 필요할 수 있습니다.

기본적으로 Datadog RUM Flutter SDK는 리소스 요청의 20%에 대해서만 분산 추적을 샘플링합니다. 설정에 문제가 있는지 확인하는 동안에는 초기화 코드를 다음과 같이 수정하여 이 값을 100%로 설정해야 합니다.

```dart
final configuration = DdSdkConfiguration(
   //
   rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
    tracingSamplingRate: 100.0
   ),
);
```

여전히 문제가 발생하면 `firstPartyHosts` 속성이 올바르게 설정되었는지 확인하세요. 이는 스키마나 경로를 제외한 호스트여야 하며, 정규식이나 와일드카드는 지원하지 않습니다. 예를 들면 다음과 같습니다.

    ✅ Good - 'example.com', 'api.example.com', 'us1.api.sample.com'
    ❌ Bad - 'https://example.com', '*.example.com', 'us1.sample.com/api/*', 'api.sample.com/api'

## '난독화 해제 실패' 경고 {% #deobfuscation-failed-warning %}

스택 트레이스의 난독화 해제에 실패하면 경고가 나타납니다. 애초에 스택 트레이스가 난독화되지 않았다면 이 경고는 무시해도 됩니다. 그렇지 않은 경우, [RUM 디버그 심볼 페이지][6]를 사용하여 업로드된 모든 심볼 파일, dSYMs 및 매핑 파일을 확인하세요. [RUM 디버그 심볼로 난독화된 스택 트레이스 조사][7]를 참조하세요.

[1]: /ko/help
[2]: https://github.com/flutter/flutter/wiki/Developing-with-Flutter-on-Apple-Silicon
[3]: https://pub.dev/packages/datadog_tracking_http_client
[4]: https://pub.dev/packages/http
[5]: https://pub.dev/packages/dio
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /ko/real_user_monitoring/guide/debug-symbols
[8]: https://github.com/microsoft/plcrashreporter
