## 자동 오류 보고 {% #automated-error-reporting %}

공통 소스 세트에서 SDK를 초기화할 때 크래시 보고를 활성화합니다.

```kotlin
val configuration = Configuration.Builder(
        clientToken = appClientToken,
        env = appEnvironment,
        variant = appVariantName
    )
    .trackCrashes(true)
    .build()

Datadog.initialize(context, configuration, trackingConsent)
```

이는 Android와 iOS 모두에서 크래시를 유발하는 처리되지 않은 예외와 ANR을 보고합니다.

- **Android**에서는 [NDK 크래시 보고][1]를 활성화하고 `trackNonFatalAnrs`를 사용하여 기본 비치명적 ANR 보고를 재정의할 수도 있습니다(Android 소스 세트에서만 사용 가능).
- **iOS**에서는 `setAppHangThreshold`을 사용하여 [앱 멈춤 보고][2]를 활성화할 수도 있습니다(iOS 소스 세트에서만 사용 가능).

## 수동으로 오류 보고 {% #manually-report-errors %}

특정 오류를 추적하려면 메시지, 소스, 예외 및 추가 속성과 함께 오류가 발생할 때 모니터에 알립니다.

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

`NSError`를 허용하는 `addError` 오버로드도 iOS 소스 세트에서 사용할 수 있습니다.

수집된 속성에 대해서는 [수집된 데이터][3]를 참조하세요.

## 디버그 심볼을 업로드하여 난독화 해제된 스택 추적 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Datadog이 스택 추적을 난독화 해제하고 심볼화할 수 있도록 Android 매핑 파일과 iOS `.dSYM` 파일을 업로드합니다. Datadog은 각 빌드에 대해 생성된 빌드 ID를 사용하여 스택 추적을 올바른 파일과 일치시킵니다.

### 매핑 파일 업로드(Android) {% #upload-mapping-files-android %}

1. [Datadog Android Gradle 플러그인][4]을 Android 애플리케이션 모듈에 추가합니다.

   ```kotlin
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [전용 Datadog API 키 생성][5] 후 `DD_API_KEY` 또는 `DATADOG_API_KEY`이라는 환경 변수로 내보냅니다.
3. 조직이 US1 사이트를 사용하지 않는 경우, 플러그인 구성에서 사이트를 설정합니다(예: `datadog { site = "EU1" }`).
4. 난독화된 APK 빌드 후 업로드 작업을 실행합니다.

   ```bash
   ./gradlew uploadMappingRelease
   ```

### dSYM 파일 업로드(iOS) {% #upload-dsym-files-ios %}

[@datadog/datadog-ci][6] 명령줄 도구를 사용하여 `.dSYM` 파일을 zip 아카이브 또는 폴더 형식으로 업로드합니다.

```bash
export DATADOG_API_KEY="<API KEY>"
npx @datadog/datadog-ci dsyms upload appDsyms.zip
```

조직이 US1 사이트를 사용하지 않는 경우, `DATADOG_SITE` 환경 변수도 설정합니다.

매핑 파일은 각각 800 MB로 제한됩니다. dSYM 파일은 압축 해제 시 각각 2 GB로 제한되며, ZIP 업로드는 최대 800 MB로 제한됩니다. 더 많은 옵션을 보려면 [Android][7] 및 [iOS][8] Error Tracking 문서를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#automated-error-reporting
[2]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#automatically-report-errors
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://www.npmjs.com/package/@datadog/datadog-ci
[7]: /ko/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[8]: /ko/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
