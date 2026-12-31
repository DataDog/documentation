## 자동 오류 보고 {% #automated-error-reporting %}

RUM을 활성화하면 Android SDK가 포착되지 않은 예외와 크래시를 자동으로 보고합니다.

**ANR** (애플리케이션 응답 없음 오류)도 보고하려면 RUM 구성에 `trackNonFatalAnrs(true)`를 추가합니다.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .build()
Rum.enable(rumConfig)
```

치명적인 ANR은 Android 30+에서 기본적으로 보고됩니다. 치명적이지 않은 ANR은 Android 30+에서는 기본적으로 비활성화되어 있지만(노이즈 감소 목적), Android 29 이하에서는 기본적으로 활성화되어 있습니다.

Android NDK를 통해 발생하는 네이티브 크래시도 보고하려면 Datadog NDK 라이브러리를 추가하고 SDK 초기화 후 활성화합니다.

```kotlin
NdkCrashReports.enable()
```

## 수동 오류 보고 {% #manually-report-errors %}

특정 오류를 추적하려면 오류 발생 시 메시지, 소스, 예외 및 추가 속성과 함께 모니터에 알립니다.

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

### 사용량 모니터링`Closeable` {% #monitor-closeable-usage %}

`Closeable` 인스턴스 사용량을 `useMonitored` 확장 메서드로 모니터링하여 오류를 Datadog에 보고하고 이후 리소스를 닫을 수 있습니다.

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

수집된 속성에 대한 자세한 내용은 [수집된 데이터][1]를 참조하세요.

## 디버그 심볼을 업로드하여 난독화 해제된 스택 트레이스 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Android 앱을 프로덕션용으로 빌드하면 일반적으로 ProGuard나 R8로 코드가 난독화되어 스택 트레이스를 읽을 수 없게 됩니다. Datadog에서 스택 트레이스의 난독화를 해제할 수 있도록 매핑 파일(네이티브 코드를 사용하는 경우 NDK 심볼 파일도)을 업로드합니다. Datadog은 각 빌드에 대해 생성된 빌드 ID를 사용하여 스택 트레이스를 올바른 매핑 파일과 일치시킵니다.

1. Gradle 프로젝트에 [Datadog Android Gradle 플러그인][2]을 추가합니다.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [전용 Datadog API 키 생성][3] 후 `DD_API_KEY` 또는 `DATADOG_API_KEY`이라는 환경 변수로 내보냅니다. 또는 작업 속성으로 전달하거나 프로젝트 루트의 `datadog-ci.json` 파일에 `apiKey` 속성을 설정합니다.
3. 조직이 US1 사이트를 사용하지 않는 경우 앱의 `build.gradle` 스크립트에서 조직의 사이트에 맞게 플러그인을 구성합니다. 예를 들면 다음과 같습니다.

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 난독화된 APK 빌드 후 업로드 작업을 실행합니다.

   ```bash
   ./gradlew uploadMappingRelease
   ```

5. 앱이 네이티브 코드를 실행하는 경우 NDK 심볼 파일도 업로드합니다.

   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

프로젝트에서 추가 flavor를 사용하는 경우, 플러그인은 난독화가 활성화된 각 변형에 대한 업로드 작업을 제공합니다. 이 경우 일치하는 변형 이름으로 Android SDK를 초기화합니다.

빌드 ID 일치, 파일 크기 제한 및 업로드된 매핑 파일 목록을 확인하는 방법은 [Android Crash Reporting and Error Tracking][4]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[2]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /ko/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
