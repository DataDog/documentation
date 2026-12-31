## 자동 오류 보고 {% #automated-error-reporting %}

RUM이 활성화된 후 `DatadogSdk.runApp`으로 SDK를 초기화하거나 [SDK 초기화][2]에 표시된 대로 Flutter 오류 핸들러를 설정하면 포착되지 않은 Dart 오류가 자동으로 보고됩니다. 네이티브 iOS 또는 Android 코드에서 발생하는 충돌도 보고하려면 `DatadogConfiguration`에서 `nativeCrashReportEnabled` 값을 `true` 값으로 설정합니다.

```dart
final configuration = DatadogConfiguration(
    // ...
    nativeCrashReportEnabled: true,
);
```

## 사용자 지정 오류 추적 {% #track-custom-errors %}

특정 오류를 추적하려면 오류가 발생할 때 메시지, 소스, 예외 및 추가 속성과 함께 RUM에 알립니다.

```dart
DatadogSdk.instance.rum?.addError("This is an error message.");
```

소스 및 스택 트레이스와 함께 오류를 보고하려면 `addErrorInfo`을 사용합니다.

```dart
DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
);
```

오류에 대해 수집된 속성은 [수집된 데이터][3]를 참조하세요.

## 디버그 기호를 업로드하여 난독화 해제된 스택 트레이스 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

네이티브 iOS 충돌 보고서는 원시 형식으로 수집되며 대부분 메모리 주소를 포함합니다. `--split-debug-info` 또는 `--obfuscate` 옵션으로 빌드된 Flutter iOS 및 Android 애플리케이션의 충돌 보고서와 오류도 원시 상태이거나 난독화되어 있으며, Flutter Web 애플리케이션의 오류는 JavaScript 파일 및 줄 번호를 참조합니다. 이를 읽을 수 있는 기호로 매핑하려면 빌드 시 생성된 다음 파일을 업로드합니다.

- iOS용 dSYM 파일
- Android용 Proguard 매핑 파일
- Dart 기호 파일(`--split-debug-info`로 빌드할 경우)
- Flutter Web용 JavaScript 소스 맵

Datadog은 `service`, `version`, `variant` 및 `architecture` 필드를 사용하여 스택 트레이스를 기호 파일과 일치시킵니다.

1. [`@datadog/datadog-ci`][4] 명령줄 도구를 설치합니다.
2. 프로젝트 루트에 API 키와 선택적으로 Datadog 사이트가 포함된 `datadog-ci.json` 파일을 생성합니다. 이 파일에는 API 키가 포함되어 있으므로 버전 제어에 체크인하지 마세요. 또는 `DATADOG_API_KEY` 및 `DATADOG_SITE` 환경 변수를 설정합니다.

   ```json
   {
     "apiKey": "<YOUR_DATADOG_API_KEY>",
     "datadogSite": "datadoghq.com"
   }
   ```

3. 심볼화 및 난독화 해제에 필요한 모든 파일을 하나의 명령으로 업로드합니다.

   ```sh
   datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
   ```

버전이 변경되지 않은 경우 파일을 다시 업로드해도 기존 파일을 덮어쓰지 않습니다. 매핑 파일은 각각 800 MB로 제한됩니다. dSYM 파일은 각각 2 GB(압축 해제 기준)로 제한되며, zip 업로드 시 최대 800 MB까지 가능합니다.

빌드 플레이버 및 빌드 번호를 포함한 모든 옵션은 `datadog-ci` [Flutter Symbols 문서][5] 및 [Flutter 충돌 보고 및 Error Tracking][1]을 참조하세요. 업로드된 심볼을 조회하려면 [RUM 디버그 기호][6] 페이지를 참조하세요.

[1]: /ko/error_tracking/frontend/mobile/flutter/
[2]: /ko/real_user_monitoring/setup/install/?platform=flutter
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
