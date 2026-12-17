---
aliases:
- /ko/real_user_monitoring/mobile_and_tv_monitoring/flutter/error_tracking
description: Flutter 애플리케이션의 포괄적인 충돌 보고 및 오류 추적 기능을 활성화하여 플랫폼 전반의 문제를 모니터링하고 해결합니다.
title: Flutter 충돌 보고 및 Error Tracking
---
## 개요 {#overview}

충돌 보고 및 Error Tracking을 활성화하여 Real User Monitoring과 함께 종합적인 충돌 보고서와 오류 추세를 확인합니다.

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

## 설정 {#setup}

아직 RUM용 Datadog Flutter SDK를 설정하지 않았다면 [인앱 설정 지침][2]을 따르거나 [Flutter 설정 문서][3]를 참조하세요.

iOS 및 Android에 대한 네이티브 충돌 보고를 활성화하려면 [오류 및 충돌 추적][11]을 참조하세요.

애플리케이션에 치명적인 충돌이 발생하면 애플리케이션이 다시 시작될 때 Datadog Flutter SDK가 Datadog에 충돌 보고서를 업로드합니다. 치명적이지 않은 오류의 경우, Datadog Flutter SDK는 이러한 오류를 다른 RUM 데이터와 함께 업로드합니다.

## Datadog에 심볼 파일 업로드 {#upload-symbol-files-to-datadog}

네이티브 iOS 충돌 보고서는 원시 형식으로 수집되며 대부분 메모리 주소를 포함합니다. 이러한 주소를 읽을 수 있는 심볼 정보로 매핑하려면 애플리케이션 빌드 프로세스 중에 생성되는 .dSYM 파일을 Datadog에 업로드해야 합니다.

`--split-debug-info` 옵션 및/또는 `--obfuscate` 옵션을 설정하여 빌드한 애플리케이션의 모든 충돌 보고서에 대해 Android Proguard 매핑 파일과 Flutter 빌드 프로세스에서 생성된 Dart 심볼 파일을 업로드해야 합니다.


[@datadog/datadog-ci][4] 명령줄 도구는 필요한 모든 파일(dSYM, Android Proguard 매핑 및 Dart 심볼 파일)을 하나의 명령으로 업로드하는 기능을 지원합니다.

먼저 위의 지침에 따라 `datadog-ci` 도구를 설치하고 프로젝트 루트에 API 키와 (선택 사항) Datadog 사이트가 포함된 `datadog-ci.json` 파일을 생성합니다.

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

이 파일에는 API 키가 포함되어 있으므로 버전 제어에 체크인해서는 안 됩니다.

또는 `DATADOG_API_KEY` 및 `DATADOG_SITE` 환경 변수를 설정할 수 있습니다.

이어서 다음 명령을 사용하여 충돌 보고서의 심볼화 및 난독화 해제에 필요한 모든 파일을 업로드할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms
```

전체 옵션 목록은 `datadog-ci` [Flutter Symbols 문서][6]를 참조하세요.

## 고급 구성 - flavor 및 빌드 번호 {#advanced-configuration-flavors-and-build-numbers}

Datadog은 `service-name`, `version` 및 `flavor`의 조합을 사용하여 난독화 해제에 필요한 올바른 심볼을 찾으므로 `datadog-ci` 명령으로 전송되는 매개변수와 [DdSdkConfiguration][7]에 설정된 매개변수가 일치해야 합니다.

Flutter에서 앱 [flavor][8]를 사용하는 경우, flavor를 자동으로 감지할 수 없으므로 [DdSdkConfiguration.flavor][9]에 flavor 이름을 설정해야 합니다. 그런 다음 이를 `datadog-ci` 명령의 `--flavor` 매개변수에 전달할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --flavor my_flavor
```

Datadog SDK는 빌드 번호를 제외하고 `pubspec.yaml`에 지정된 애플리케이션 버전 번호를 자동으로 감지합니다. 애플리케이션 버전의 일부로 빌드 번호를 사용하고 각 빌드에 대한 심볼을 업로드해야 하는 경우, [DdSdkConfiguration.version][10]에 버전을 추가해야 합니다. 그런 다음 이를 `datadog-ci` 명령의 `--version` 매개변수에 전달할 수 있습니다.

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --version 1.2.3+22
```

Datadog이 버전에 사용하는 태그는 `+`을 허용하지 않는다는 점에 유의하세요. 모든 도구는 Datadog에서 버전 태그를 검색할 수 있도록 `+` 대신 `-`로 자동 대체합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[8]: https://docs.flutter.dev/deployment/flavors
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[10]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[11]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter