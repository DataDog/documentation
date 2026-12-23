---
code_lang: flutter
code_lang_weight: 40
description: Error Tracking을 사용하여 Flutter 오류를 추적하는 방법을 알아보세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: 소스 코드
  text: dd-sdk-flutter 소스 코드
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 살펴보기
title: Flutter 충돌 보고 및 Error Tracking
type: multi-code-lang
---
## 개요 {#overview}

충돌 보고와 Error Tracking을 활성화하여 Real User Monitoring으로 종합적인 충돌 보고서와 오류 추세를 확인하세요.

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

## 설정 {#setup}

아직 Datadog Flutter SDK를 설정하지 않았다면 [인앱 설정 지침][2]을 따르거나 [Flutter 설정 문서][3]를 참조하세요.

### Dart 오류 추적 추가 {#add-dart-error-tracking}

`DatadogSdk.runApp`을 사용하는 경우 Datadog Flutter SDK가 포착되지 않은 Dart 예외를 자동으로 추적하고 보고합니다.

`DatadogSdk.runApp`을 **사용하지** 않는 경우, Datadog을 초기화하기 전에 다음 코드로 Dart 오류 추적을 수동으로 설정해야 합니다.

```dart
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
```

### 네이티브 충돌 보고 추가 {#add-native-crash-reporting}

`nativeCrashReportEnabled`을 `true`로 설정하여 iOS 및 Android용 네이티브 충돌 보고를 활성화하도록 초기화 스니펫을 업데이트하세요.

예를 들면 다음과 같습니다.

```dart
final configuration = DatadogConfiguration(
  clientToken: '<DD_CLIENT_TOKEN>'
  env: '<DD_ENV>'
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true, // Set this flag
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<DD_APP_ID>',
  ),
);
```

애플리케이션에 치명적인 충돌이 발생하면 Datadog Flutter SDK는 애플리케이션이 다시 시작된 *후*에 Datadog으로 충돌 보고서를 업로드합니다. 치명적이지 않은 오류의 경우 Datadog Flutter SDK는 이러한 오류를 다른 RUM 데이터와 함께 업로드합니다.

## 난독화 해제된 스택 트레이스 가져오기 {#get-deobfuscated-stack-traces}

매핑 파일은 스택 트레이스의 난독화를 해제하는 데 사용되며, 이는 오류 디버깅에 도움이 됩니다. 생성된 고유 빌드 ID를 사용하여 Datadog은 올바른 스택 트레이스를 해당 매핑 파일과 자동으로 일치시킵니다. 매핑 파일이 언제 업로드되었는지(사전 프로덕션 또는 프로덕션 빌드 중)와 관계없이 Datadog에 보고된 충돌과 오류를 검토할 때 효율적인 QA 작업에 필요한 정확한 정보를 활용할 수 있습니다.

Flutter 애플리케이션의 경우 스택 트레이스와 소스 맵의 일치는 `service`, `version`, `variant` 및 `architecture` 필드에 의존합니다.

### Datadog에 심볼 파일 업로드 {#upload-symbol-files-to-datadog}

네이티브 iOS 충돌 보고서는 원시 형식으로 수집되며 대부분 메모리 주소를 포함합니다. 이러한 주소를 읽을 수 있는 심볼 정보로 매핑하려면 애플리케이션 빌드 과정에서 생성되는 .dSYM 파일을 Datadog에 업로드해야 합니다.

`--split-debug-info` 옵션 및/또는 `--obfuscate` 옵션이 설정된 상태로 빌드된 Flutter iOS 및 Android 애플리케이션에서 전송된 충돌 보고서와 오류도 원시 또는 난독화된 형식으로 제공됩니다. 이러한 애플리케이션의 경우 Flutter 빌드 프로세스에서 생성된 Android Proguard 매핑 파일과 Dart 심볼 파일을 업로드해야 합니다.

Flutter Web 애플리케이션에서 전송된 오류에는 매핑되지 않은 JavaScript 파일 및 줄 번호가 포함되어 있으며, 이를 Dart 파일 및 줄 번호로 매핑해야 합니다. 이러한 애플리케이션의 경우 Flutter 빌드 프로세스에서 생성된 JavaScript 소스 맵을 업로드해야 합니다.

[@datadog/datadog-ci][4] 명령줄 도구는 필요한 모든 파일(dSYM, Android Proguard 매핑 및 Dart 심볼 파일)을 한 번의 명령으로 업로드하는 기능을 지원합니다.

먼저 위의 지침에 따라 `datadog-ci` 도구를 설치하고 프로젝트 루트에 API 키와 Datadog 사이트(선택 사항)가 포함된 `datadog-ci.json` 파일을 생성합니다.

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

이 파일에는 API 키가 포함되어 있으므로 버전 제어에 커밋해서는 안 됩니다.

또는 `DATADOG_API_KEY` 및 `DATADOG_SITE` 환경 변수를 설정할 수 있습니다.

그런 다음 아래 명령을 사용하여 충돌 보고서의 심볼화 및 난독화 해제에 필요한 모든 파일을 업로드할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
```

**참고**: 소스 맵을 다시 업로드하더라도 버전이 변경되지 않은 경우 기존의 것을 재정의하지 않습니다.

전체 옵션 목록은 `datadog-ci` [Flutter 심볼 문서][5]를 참조하세요.

### 업로드된 심볼 파일 나열 {#list-uploaded-symbol-files}

업로드된 모든 심볼을 보려면 [RUM Debug Symbols][10] 페이지를 참조하세요.

## 제한 사항 {#limitations}

매핑 파일은 각각 **800 MB**로 크기가 제한되며, dSYM 파일은 각각 **2 GB**로 제한됩니다(압축 해제 기준, zip 업로드는 최대 **800 MB**까지 가능).

## 구현 테스트 {#test-your-implementation}

Flutter 충돌 보고 및 Error Tracking 구성을 검증하려면 애플리케이션에서 오류를 발생시키고 Datadog에 해당 오류가 표시되는지 확인합니다.

1. 시뮬레이터, 에뮬레이터 또는 실제 장치에서 애플리케이션을 실행합니다. iOS에서 실행 중인 경우 디버거가 연결되어 있지 않은지 확인합니다. 디버거가 연결되어 있으면 Xcode가 Datadog SDK보다 먼저 충돌을 포착합니다.
2. 오류 또는 충돌이 포함된 코드를 실행합니다. 예를 들면 다음과 같습니다.

   ```dart
   void throwError() {
    throw Exception("My Exception")
   }
   ```

3. 충돌로 이어지지 않는 난독화된 오류 보고서의 경우 [{{< ui >}}Error Tracking{{< /ui >}}][8]에서 심볼화 및 난독화 해제를 검증할 수 있습니다.
4. 충돌의 경우, 충돌이 발생한 후 애플리케이션을 다시 시작하고 Flutter SDK가 [{{< ui >}}Error Tracking{{< /ui >}}][8]에 충돌 보고서를 업로드할 때까지 기다립니다.

### 플래버 및 빌드 번호 {#flavors-and-build-numbers}

Datadog은 `service-name`, `version`, `flavor`의 조합을 사용하여 난독화 해제에 필요한 올바른 심볼을 찾습니다. 충돌 보고서에 완전한 정보가 포함되려면 `datadog-ci` 명령으로 전송되는 매개변수와 [DatadogConfiguration][6]에 설정된 매개변수가 정확히 일치해야 합니다.

Flutter에서 앱 [flavors][7]를 사용하는 경우, Datadog이 플래버를 자동으로 감지할 수 없으므로 [DatadogConfiguration.flavor][8]에 플래버 이름을 설정해야 합니다. 그런 다음 이를 `datadog-ci` 명령의 `--flavor` 매개변수에 전달할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --flavor my_flavor
```

Datadog SDK는 `pubspec.yaml`에 지정된 애플리케이션 버전 번호를 빌드 번호를 제외하고 자동으로 감지합니다. 애플리케이션 버전의 일부로 빌드 번호를 사용하고 각 빌드에 대한 심볼을 업로드해야 하는 경우, [DatadogConfiguration.version][9]에 버전을 추가해야 합니다. 그런 다음 이를 `datadog-ci` 명령의 `--version` 매개변수에 전달할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --version 1.2.3+22
```

**참고**: Datadog은 버전에 태그를 사용하며, 태그에는 `+`이 허용되지 않습니다. 모든 도구는 `+`을 `-`로 자동 대체하여 Datadog에서 버전 태그를 검색할 수 있도록 합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/ko/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[7]: https://docs.flutter.dev/deployment/flavors
[8]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[10]: https://app.datadoghq.com/source-code/setup/rum