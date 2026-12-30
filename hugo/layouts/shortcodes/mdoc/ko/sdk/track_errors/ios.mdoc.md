[iOS Crash Reporting and Error Tracking][1]은 애플리케이션의 모든 문제와 최신 오류를 표시합니다. [RUM Explorer][3]에서 JSON을 포함한 오류 세부 정보 및 속성을 확인할 수 있습니다.

## 자동 오류 보고 {% #automatically-report-errors %}

치명적인 충돌을 보고하려면 Crash Reporting 모듈을 추가하고 SDK를 초기화한 후 활성화하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore
import DatadogCrashReporting

Datadog.initialize(...)

CrashReporting.enable()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;
@import DatadogCrashReporting;

[DDDatadog initializeWithConfiguration:configuration trackingConsent:trackingConsent];

[DDCrashReporter enable];
```

{% /tab %}
{% /tabs %}

**App Hangs** (앱이 너무 오랫동안 응답하지 않는 상태)도 보고하려면 Crash Reporting을 활성화하고 `appHangThreshold`를 초 단위로 설정하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        appHangThreshold: 0.25
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.appHangThreshold = 0.25;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**Watchdog Terminations** (OS가 응답하지 않거나 과도한 리소스를 사용하는 앱을 강제 종료하는 경우)도 보고하려면 Crash Reporting을 활성화하고 `trackWatchdogTerminations`를 설정하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        trackWatchdogTerminations: true
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.trackWatchdogTerminations = YES;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**참고**: 앱 멈춤 및 Watchdog 종료는 앱 확장 프로그램이나 위젯이 아닌 메인 앱에서만 모니터링됩니다.

### macOS에서의 충돌 및 앱 멈춤 보고 {% #crash-and-app-hang-reporting-on-macos %}

macOS에서 Crash Reporting과 App Hangs는 iOS에서와 동일하게 작동하지만 다음과 같은 차이점이 있습니다.

- Watchdog 종료는 사용할 수 없으며 `trackWatchdogTerminations` 옵션은 존재하지 않습니다.
- 메인 스레드에서 AppKit이 포착하는 Objective-C 예외(`NSException`)는 AppKit이 이를 기록하고 앱을 계속 실행하기 때문에 보고되지 않습니다. `NSApplicationCrashOnExceptions` 사용자 기본값을 `YES`로 설정하면 앱이 대신 충돌하며, 충돌은 예외 이름이나 이유 없이 `SIGTRAP` 신호로 보고됩니다.

### 로그에서 오류 보고 {% #report-errors-from-logs %}

`Logger`로 전송된 'Error' 및 'critical' 로그는 자동으로 RUM 오류로 보고되며 현재 RUM 뷰와 연결됩니다. 이 기능을 사용하려면 로그 기능을 활성화해야 하며, 실제로 전송된 로그에만 적용되므로 `remoteSampleRate` 또는 `remoteLogThreshold`에 의해 삭제된 로그는 보고되지 않습니다.

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogLogs

let logger = Logger.create()

logger.error("message")
logger.critical("message")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogLogs;

DDLogger *logger = [DDLogger createWith:[DDLoggerConfiguration new]];
[logger error:@"message"];
[logger critical:@"message"];
```

{% /tab %}
{% /tabs %}

## 수동 오류 보고 {% #manually-report-errors %}

특정 오류를 추적하려면 오류가 발생했을 때 `RUMMonitor.shared()`에 다음 메서드 중 하나를 사용하여 알리세요.

- `.addError(message:)`
- `.addError(error:)`

{% tabs %}
{% tab label="Swift" %}

```swift
let rum = RUMMonitor.shared()
rum.addError(message: "error message.")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[[DDRUMMonitor shared] addErrorWithMessage:@"error message." stack:nil source:DDRUMErrorSourceCustom attributes:@{}];
```

{% /tab %}
{% /tabs %}

자세한 내용과 사용 가능한 옵션은 [`RUMMonitorProtocol` GitHub에서][2]를 참조하세요.

수집되는 속성에 대해서는 [Data Collected](/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes)를 참조하세요.

## 난독화가 해제된 스택 추적을 위한 디버그 심볼 업로드 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

충돌 보고서는 원시 형식으로 수집되며 대부분 메모리 주소를 포함합니다. 이러한 주소를 읽을 수 있는 심볼 정보로 매핑하는 심볼화 작업을 수행하려면 애플리케이션의 빌드 또는 배포 과정에서 생성된 `.dSYM` 파일을 업로드하세요. Datadog은 `uuid` 필드를 사용하여 스택 추적과 심볼 파일을 매칭합니다.

Xcode는 애플리케이션 빌드가 끝날 때 `.dSYM` 파일을 `$DWARF_DSYM_FOLDER_PATH`로 내보냅니다. `DEBUG_INFORMATION_FORMAT` 빌드 설정이 {% ui %}DWARF with dSYM File{% /ui %}로 설정되어 있는지 확인하세요. Bitcode가 활성화된 경우, 빌드 처리가 완료된 후 [App Store Connect][4]에서 `.dSYM` 파일을 다운로드하세요.

다음 도구 중 하나를 사용하여 `.dSYM` 파일을 업로드하세요. 동일한 애플리케이션 버전으로 `.dSYM` 파일을 다시 업로드해도 기존 파일을 덮어쓰지 않습니다.

{% tabs %}
{% tab label="Datadog CI" %}

[`@datadog/datadog-ci`][5] 명령줄 도구를 사용합니다.

```sh
export DATADOG_API_KEY="<API KEY>"

# if you have a zip file containing dSYM files
npx @datadog/datadog-ci dsyms upload appDsyms.zip

# if you have a folder containing dSYM files
npx @datadog/datadog-ci dsyms upload /path/to/appDsyms/
```

US1 이외의 Datadog 사이트에 업로드하려면 `DATADOG_SITE` 환경 변수를 설정하세요(예: `datadoghq.eu`).

{% /tab %}
{% tab label="Fastlane" %}

1. 프로젝트에 [`fastlane-plugin-datadog`][6]을 추가합니다.

   ```sh
   fastlane add_plugin datadog
   ```

2. 심볼을 업로드하도록 Fastlane을 구성합니다.

   ```ruby
   # download_dsyms action feeds dsym_paths automatically
   lane :upload_dsym_with_download_dsyms do
     download_dsyms
     upload_symbols_to_datadog(api_key: "datadog-api-key")
   end
   ```

{% /tab %}
{% tab label="GitHub Actions" %}

GitHub Action 작업에서 [Datadog Upload dSYMs GitHub Action][7]을 사용합니다.

```yaml
- name: Upload dSYMs to Datadog
  uses: DataDog/upload-dsyms-github-action@v1
  with:
    api_key: ${{ secrets.DATADOG_API_KEY }}
    site: datadoghq.com
    dsym_paths: |
      path/to/dsyms/folder
      path/to/zip/dsyms.zip
```

{% /tab %}
{% /tabs %}

`.dSYM` 파일은 각각 압축 해제 시 2 GB, zip 업로드 시 최대 800 MB로 제한되며, 시뮬레이터에서 발생한 크래시에 대한 심볼은 사용할 수 없습니다. 이러한 제한 사항 및 기타 옵션은 [iOS Crash Reporting and Error Tracking][1]을 참조하세요.

[1]: /ko/error_tracking/frontend/mobile/ios/
[2]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://appstoreconnect.apple.com/
[5]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-fastlane-plugin
[7]: https://github.com/marketplace/actions/datadog-upload-dsyms
