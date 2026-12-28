---
aliases:
- /ko/real_user_monitoring/application_monitoring/android/error_tracking
- /ko/real_user_monitoring/mobile_and_tv_monitoring/android/error_tracking
code_lang: android
code_lang_weight: 10
description: Android 애플리케이션에서 충돌, 예외 및 애플리케이션 오류를 모니터링하기 위해 Error Tracking을 설정하세요.
further_reading:
- link: /error_tracking/frontend
  tag: 설명서
  text: 프론트엔드 Error Tracking
- link: https://github.com/DataDog/dd-sdk-android
  tag: 소스 코드
  text: dd-sdk-android의 소스 코드
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: 설명서
  text: Explorer에서 Error Tracking 데이터 시각화
title: Android Crash Reporting 및 Error Tracking
type: multi-code-lang
---
## 개요 {#overview}

Android [Error Tracking][1]은 모바일 앱의 상태를 포괄적으로 파악할 수 있도록 충돌, 예외 및 오류를 자동으로 캡처합니다. 이 기능을 사용하면 다음을 수행할 수 있습니다.

- 버전, 장치 및 사용자 세그먼트 전반의 즉각적인 충돌 알림과 오류율 추적을 통해 앱 안정성을 실시간으로 모니터링합니다.
- 난독화가 해제된 스택 트레이스와 자동 ProGuard 매핑 파일 업로드를 활용해 문제를 더 쉽게 파악하고 빠르게 디버깅합니다.
- 충돌이 발생하기 쉬운 기능을 정확히 찾아내고, 오류 추세를 추적하며, 수정 우선순위를 정하여 앱 품질을 향상시키고 사용자 만족도를 높입니다.
- 집계된 Android 충돌 대시보드와 속성을 확인할 수 있습니다.
- 추세 분석과 함께 난독화 해제된 Android 충돌 보고서를 조회할 수 있습니다.

Datadog Android SDK는 Android 6.0+(API 레벨 23) 및 Android TV를 지원합니다.

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][2]에 표시됩니다.

## 설정 {#setup}

Android SDK를 아직 설정하지 않았다면, [인앱 설정 지침][3]을 따르거나 [Android 설정 설명서][4]를 참조하세요.

### 1단계 - Android SDK를 종속성으로 선언 {#step-1-declare-the-android-sdk-as-a-dependency}

[dd-sdk-android-rum][5] 및 [Gradle 플러그인][6]을 **애플리케이션 모듈**의 `build.gradle` 파일에 종속성으로 선언합니다.

```groovy
buildscript {
    dependencies {
        classpath("com.datadoghq:dd-sdk-android-gradle-plugin:x.x.x")
    }
}
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin")
    //(...)
}
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-rum:x.x.x" 
    //(...)
}

```

### 2단계 - UI에서 애플리케이션 세부 정보 지정 {#step-2-specify-application-details-in-the-ui}

1. [{{< ui >}}Errors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Browser and Mobile{{< /ui >}} > {{< ui >}}\+ New Application{{< /ui >}}][7]로 이동합니다.
2. 애플리케이션 유형으로 `android`를 선택하고, 애플리케이션 이름을 입력하여 고유한 Datadog 애플리케이션 ID 및 클라이언트 토큰을 생성합니다.
3. {{< ui >}}Create Application{{< /ui >}}을 클릭합니다.



### 3단계 - 애플리케이션 컨텍스트로 Datadog SDK 초기화 {#step-3-initialize-the-datadog-sdk-with-application-context}

#### 초기화 스니펫 업데이트 {#update-the-initialization-snippet}

초기화 스니펫에서 환경 이름, 서비스 이름 및 버전 번호를 설정합니다. 아래 예시에서 `APP_VARIANT_NAME`은 데이터를 생성하는 애플리케이션 변형을 지정합니다. 자세한 내용은 [태그 사용][10]을 참조하세요.

초기화 과정에서 샘플 레이트(RUM 세션)와 GDPR 준수를 위한 추적 동의도 설정할 수 있습니다. 라이브러리를 초기화하는 [기타 구성 옵션][11]을 참조하세요.

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
            clientToken = <CLIENT_TOKEN>,
            env = <ENV_NAME>,
            variant = <APP_VARIANT_NAME>
        ).build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.EU1)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.EU1)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.US3)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.US3)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.US5)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.US5)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.US1_FED)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.US1_FED)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.US2_FED)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.US2_FED)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.AP1)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.AP1)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.AP2)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.AP2)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = <CLIENT_TOKEN>,
                env = <ENV_NAME>,
                variant = <APP_VARIANT_NAME>
            )
            .useSite(DatadogSite.UK1)
            .build()
        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```
{{% /tab %}}
{{% tab "Java" %}}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                        .useSite(DatadogSite.UK1)
                        .build();
        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

초기화 자격 증명에는 애플리케이션 변형 이름이 필요하며 `BuildConfig.FLAVOR` 값을 사용합니다. 변형 정보를 사용하면 SDK가 애플리케이션에서 보고된 오류를 Gradle 플러그인이 업로드한 매핑 파일과 일치키실 수 있습니다. 변형이 없는 경우 자격 증명은 빈 문자열을 사용합니다.

Gradle 플러그인은 빌드 시 적절한 ProGuard `mapping.txt` 파일을 자동으로 업로드하여 난독화 해제된 오류 스택 트레이스를 조회할 수 있게 해줍니다. 자세한 내용은 [매핑 파일 업로드](#upload-your-mapping-file) 섹션을 참조하세요.

#### 데이터를 전송하기 위해 기능 활성화 {#enable-the-feature-to-start-sending-data}

Android SDK가 데이터를 전송하도록 활성화하는 방법:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold) // Not applicable to Error Tracking
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```

{{% /tab %}}
{{< /tabs >}}

모든 뷰(액티비티, 프래그먼트 등)를 자동으로 추적하려면 [`ViewTrackingStrategy`][12]를 참조하세요.

#### 웹뷰 계측(선택 사항) {#instrument-your-webviews-optional}

Android 애플리케이션에서 WebView를 사용하여 웹 콘텐츠를 표시하는 경우, WebView 내에서 발생하는 JavaScript 오류와 충돌을 추적하도록 계측할 수 있습니다.

WebView를 계측하는 방법:

1. build.gradle 파일에서 dd-sdk-android-webview를 종속성으로 선언하여 Gradle 종속성을 추가합니다.

   ```groovy
   dependencies {
    implementation "com.datadoghq:dd-sdk-android-webview:<latest_version>"
   }
   ```
2. 추적할 호스트 목록을 제공하여 특정 WebView 인스턴스에 대해 WebView 추적을 활성화합니다.

   ```kotlin
   WebViewTracking.enable(webView, hosts)
   ```

자세한 내용은 [WebView 추적][8]을 참조하세요.

### 4단계 - NDK 충돌 보고 추가 {#step-4-add-ndk-crash-reporting}

Android 앱에서 Android NDK(Native Development Kit)를 통해 네이티브 코드(C/C++)를 사용하는 경우, 이 네이티브 코드에서 발생하는 충돌을 추적할 수 있습니다. 네이티브 코드는 성능이 중요한 작업, 이미지 처리 또는 기존 C/C++ 라이브러리 재사용 시 자주 사용됩니다.

NDK 충돌 보고가 없으면 네이티브 코드에서 발생한 충돌은 Error Tracking에 나타나지 않아 이 애플리케이션 부분에서 문제를 디버깅하기 어렵습니다.

NDK 충돌 보고를 활성화하려면 Datadog NDK 플러그인을 사용하세요.

1. `build.gradle` 파일에서 라이브러리를 종속성으로 선언하여 Gradle 종속성을 추가합니다.

   ```kotlin
    dependencies {
        implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
        //(...)
    }
   ```
2. SDK 초기화 후 NDK 충돌 수집을 활성화합니다.

    ```kotlin
    NdkCrashReports.enable()
    ```

### 5단계 - ANR 보고 추가 {#step-5-add-anr-reporting}

'애플리케이션 응답 없음'([ANR][18])은 Android 특유의 오류 유형으로, 애플리케이션이 너무 오래 응답하지 않을 때 발생합니다. RUM 구성에 ANR 보고를 추가하여 이러한 애플리케이션 응답 문제를 모니터링할 수 있습니다.

ANR 보고를 활성화하려면 다음을 RUM 구성에 추가하세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build()
Rum.enable(rumConfig)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .trackLongTasks(durationThreshold)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .useViewTrackingStrategy(strategy)
    .build();
Rum.enable(rumConfig);
```
{{% /tab %}}
{{< /tabs >}}

ANR은 SDK를 통해서만 보고됩니다(로그를 통해서는 보고되지 않음).

**참고**: 충돌 보고에 `com.datadog.android.rum.internal.anr.ANRException`이 표시되는 경우, Datadog SDK가 ANR을 유발한 것이 아닙니다. Error Tracking에서 ANR을 감지하고 표시하는 데 SDK가 사용하는 메커니즘은 `ANRException`입니다. 근본 원인은 항상 메인 스레드를 차단하는 애플리케이션 코드입니다.

#### 치명적 ANR 보고 {#reporting-fatal-anrs}
치명적 ANR은 충돌을 일으킵니다. 애플리케이션이 응답하지 않을 때 이를 보고하면 Android OS가 사용자에게 팝업 대화상자를 표시하며, 사용자가 팝업을 통해 앱 강제 종료를 선택할 수 있습니다.

{{< img src="real_user_monitoring/error_tracking/rum-anr-fatal.png" alt="이때 Error Tracking에서 치명적 충돌 보고가 생성됩니다." >}}

- {{< ui >}}Error Tracking{{< /ui >}} 페이지에서 치명적 ANR은 유사성에 따라 그룹화되며, 여러 **개별 문제**가 생성될 수 있습니다.
- 기본적으로 Datadog은 [ApplicationExitInfo API][19](*[Android 30+][20]*부터 사용 가능)를 통해 치명적 ANR을 포착하며, 이는 다음 앱 실행 시 읽을 수 있습니다.
- *[Android 29][21] 이하*에서는 치명적 ANR 보고가 불가능합니다.

#### 비치명적 ANR 보고 {#reporting-non-fatal-anrs}
비치명적 ANR로 인해 애플리케이션이 종료(충돌)되었을 수도 있고 그렇지 않을 수도 있습니다.

{{< img src="real_user_monitoring/error_tracking/rum-anr-non-fatal.png" alt="Error Tracking의 비치명적 충돌 보고" >}}

- {{< ui >}}Error Tracking{{< /ui >}} 페이지에서는 비치명적 ANR이 잡음 수준 때문에 **단일** 문제로 그룹화됩니다.
- 기본적으로 *Android 30+*에서는 치명적 ANR에 비해 너무 많은 잡음을 생성할 수 있으므로 비치명적 ANR 보고가 **비활성화**되어 있습니다. 그러나 *Android 29* 이하에서는 치명적 ANR을 보고할 수 없기 때문에 비치명적 ANR 보고가 기본적으로 **활성화**되어 있습니다.

모든 Android 버전에서 SDK 초기화 시 `trackNonFatalAnrs`를 `true` 또는 `false`로 설정하여 비치명적 ANR 보고 기본값 설정을 재정의할 수 있습니다.


###  6단계 - 난독화 해제된 스택 트레이스 가져오기 {#step-6-get-deobfuscated-stack-traces}

Android 앱이 프로덕션용으로 빌드될 때, 앱 크기를 줄이고 지적 재산을 보호하기 위해 ProGuard 또는 R8을 사용하여 코드를 난독화하는 경우가 많습니다. 이 난독화로 인해 충돌 보고서의 스택 트레이스를 읽기 어려워지며, `com.example.MyClass.myMethod()` 대신 `a.b.c()`와 같은 의미 없는 클래스 및 메서드 이름이 표시됩니다.

이 스택 트레이스를 디버깅용으로 읽을 수 있도록 만들려면 매핑 파일을 Datadog에 업로드해야 합니다. 이 파일에는 난독화된 코드와 원본 코드 간의 매핑이 포함되어 있어 Datadog이 오류 보고서의 스택 트레이스를 자동으로 난독화 해제할 수 있습니다.

#### 작동 방식 {#how-it-works}

Datadog은 각 빌드에 대해 생성된 고유 빌드 ID를 사용하여 스택 트레이스를 올바른 매핑 파일과 자동으로 일치시킵니다. 이를 통해 다음을 보장합니다.

- 스택 트레이스는 업로드 시점과 상관없이 항상 올바른 매핑 파일로 난독화가 해제됩니다.
- 매핑 파일은 프리프로덕션 또는 프로덕션 빌드 시 업로드할 수 있습니다.
- 이 과정은 다양한 빌드 변형 및 환경에서도 원활하게 작동합니다.

매칭 과정은 사용 중인 [Android Gradle 플러그인][22] 버전에 따라 달라집니다.

- **버전 1.13.0 이상**: `build_id` 필드 사용(Datadog Android SDK 2.8.0 이상 필요)
- **이전 버전**: `service`, `version` 및 `variant` 필드 조합 사용

#### 매핑 파일 업로드 {#upload-your-mapping-file}

Android Gradle 플러그인은 매핑 파일 업로드 과정을 자동화합니다. 구성 후 앱을 빌드하면 각 빌드 변형에 대해 적절한 ProGuard/R8 매핑 파일을 자동으로 업로드합니다.

**참고**: 버전이 변경되지 않은 경우 매핑 파일을 재업로드해도 기존 파일은 재정의되지 않습니다. 파일 크기 제한 및 기타 제약 사항에 대한 정보는 [제약 사항](#limitations) 섹션을 참조하세요.

#### 업로드 작업 실행 {#run-the-upload-tasks}

플러그인 구성 후 Gradle 작업을 실행하여 Proguard/R8 매핑 파일과 NDK 심볼 파일을 Datadog에 업로드합니다.

```bash
./gradlew uploadMappingRelease
./gradlew uploadNdkSymbolFilesRelease
```

각 오류에 대해 관련 스택 트레이스의 각 프레임에 대한 파일 경로, 라인 번호 및 코드 스니펫을 확인할 수 있습니다.

{{< tabs >}}
{{% tab "US" %}}

1. 다음 코드 스니펫을 사용하여 Gradle 프로젝트에 [Android Gradle Plugin][22]을 추가합니다.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [전용 Datadog API 키 생성][23] 후 `DD_API_KEY` 또는 `DATADOG_API_KEY`이라는 환경 변수로 내보냅니다. 또는 작업 속성으로 전달하거나, 프로젝트 루트에 `datadog-ci.json` 파일이 있는 경우 해당 `apiKey` 속성에서 가져올 수 있습니다.
3. 필요한 경우 `build.gradle` 스크립트에서 플러그인을 구성하여 EU 리전에 파일을 업로드합니다.
   
   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 난독화된 APK 빌드 후 업로드 작업을 실행합니다.
    
   ```bash
   ./gradlew uploadMappingRelease
   ```

5. 네이티브 코드를 사용하는 경우 NDK 심볼 업로드 작업을 실행합니다.
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**참고**: 프로젝트에서 추가 플레이버를 사용하는 경우, 플러그인은 난독화가 활성화된 각 변형에 대한 업로드 작업을 제공합니다. 이 경우 적절한 변형 이름으로 Android SDK를 초기화합니다(필요한 API는 `1.8.0` 이상 버전에서 사용 가능).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "EU" %}}
1. 다음 코드 스니펫을 사용하여 Gradle 프로젝트에 [Android Gradle Plugin][22]을 추가합니다.

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [전용 Datadog API 키 생성][23] 후 `DD_API_KEY` 또는 `DATADOG_API_KEY`이라는 환경 변수로 내보냅니다. 또는 작업 속성으로 전달하거나, 프로젝트 루트에 `datadog-ci.json` 파일이 있는 경우 해당 `apiKey` 속성에서 가져올 수 있습니다.
3. 앱의 `build.gradle` 스크립트 파일에 다음 스니펫을 추가하여 EU 리전을 사용하도록 플러그인을 구성합니다.

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 난독화된 APK 빌드 후 업로드 작업을 실행합니다.
   
   ```bash
   ./gradlew uploadMappingRelease
   ```
   
5. 네이티브 코드를 사용하는 경우 NDK 심볼 업로드 작업을 실행합니다.
   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

**참고**: 프로젝트에서 추가 플레이버를 사용하는 경우, 플러그인은 난독화가 활성화된 각 변형에 대한 업로드 작업을 제공합니다. 이 경우 적절한 변형 이름으로 Android SDK를 초기화합니다(필요한 API는 `1.8.0` 이상 버전에서 사용 가능).

[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

#### 업로드된 매핑 파일 목록 {#list-uploaded-mapping-files}

모든 업로드된 심볼은 [RUM Debug Symbols][24] 페이지에서 조회할 수 있습니다.

## 고급 Error Tracking 기능 {#advanced-error-tracking-features}

{{% collapse-content title="추적 동의 설정(GDPR 준수)" level="h3" expanded=false id="set-tracking-consent" %}}

GDPR 규정을 준수하기 위해 SDK 초기화 시 추적 동의 값을 입력해야 합니다.

추적 동의는 다음 값 중 하나를 선택할 수 있습니다.

- `TrackingConsent.PENDING`: (기본값) SDK는 데이터를 수집하고 일괄 처리하지만 전송하지는 않습니다.
 수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
- `TrackingConsent.GRANTED`: SDK는 데이터를 수집하고 데이터 수집 엔드포인트로 전송을 시작합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 이벤트를 수동으로 전송할 수 없습니다.

SDK 초기화 후 **추적 동의를 업데이트**하려면 `Datadog.setTrackingConsent(<NEW CONSENT>)`를 호출합니다. SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:

- `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 일괄 처리된 모든 데이터를 삭제하고 향후 데이터를 수집하지 않습니다.

{{% /collapse-content %}}

{{% collapse-content title="샘플 세션 레이트" level="h3" expanded=false id="sample-session-rates" %}}

애플리케이션이 Datadog으로 전송하는 데이터를 제어하려면, [RUM 초기화][11] 시 세션의 샘플 레이트를 지정할 수 있습니다. 샘플 레이트는 0~100 사이의 백분율입니다. 기본적으로 `sessionSamplingRate`는 100으로 설정됩니다(모든 세션 유지).

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
        // Here 75% of the RUM sessions are sent to Datadog
        .setSessionSampleRate(75.0f)
        .build()
Rum.enable(rumConfig)
```

{{% /collapse-content %}}

{{% collapse-content title="네트워크 이벤트 추적을 위한 인터셉터 초기화" level="h3" expanded=false id="interceptor" %}}

네트워크 인터셉터는 HTTP 요청과 응답을 자동으로 추적하며, 네트워크 오류, 시간 초과 및 성능 문제를 캡처하여 앱 충돌 및 사용자 경험 문제와의 상관관계를 파악하는 데 도움을 줍니다. 네트워크 이벤트 추적을 위한 인터셉터를 초기화하는 방법:

1. 분산 추적을 위해 [Trace 기능을 추가하고 활성화][13]합니다.
2. 모듈 수준 `build.gradle` 파일에서 `dd-sdk-android-okhttp` 라이브러리에 Gradle 종속성을 추가합니다.

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

3. OkHttp 요청을 리소스로 추적하려면 제공된 [인터셉터][14]를 추가합니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHostsWithHeaderType = mapOf(
    "example.com" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT),
    "example.eu" to setOf(
        TracingHeaderType.DATADOG,
        TracingHeaderType.TRACECONTEXT))
val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}

{{% tab "Java" %}}

```java
Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
Set<TracingHeaderType> datadogAndW3HeadersTypes = new HashSet<>(Arrays.asList(TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
tracedHostsWithHeaderType.put("example.com", datadogAndW3HeadersTypes);
tracedHostsWithHeaderType.put("example.eu", datadogAndW3HeadersTypes);
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

4. OkHttp 요청에 대해 자동으로 RUM 리소스와 스팬을 생성하려면 `DatadogInterceptor`를 인터셉터로 사용합니다.
   - 이 인터셉터는 `OkHttpClient`에서 처리되는 각 요청을 리소스로 기록하며, 관련 정보(URL, 메서드, 상태 코드, 오류)를 자동으로 채웁니다. 뷰가 활성 상태일 때 시작된 네트워크 요청만 추적됩니다. 애플리케이션이 백그라운드에 있을 때 요청을 추적하려면 [조회를 수동으로 생성][15]하세요.
      
5. 네트워크 리디렉션 또는 재시도를 모니터링하려면 `DatadogInterceptor`를 [네트워크 인터셉터][16]로 사용할 수 있습니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val okHttpClient = OkHttpClient.Builder()
    .addNetworkInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addNetworkInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```
{{% /tab %}}
{{< /tabs >}}

**참고**:
- RUM 리소스 없이 스팬만 사용하려면 위에서 설명한 대로 `DatadogInterceptor` 대신 `TracingInterceptor`를 사용할 수 있습니다.
- 여러 인터셉터를 사용하는 경우 `DatadogInterceptor`를 가장 먼저 추가합니다.

또한 `OkHttpClient`에 `EventListener`를 추가하여 타사 제공자 및 네트워크 요청의 [리소스 타이밍 자동 추적][17]이 가능합니다.

{{% /collapse-content %}}

{{% collapse-content title="백그라운드 이벤트 추적" level="h3" expanded=false id="track-background-events" %}}

애플리케이션이 백그라운드에서 동작할 때(예: 활성 조회를 사용할 수 없음) 크래시 및 네트워크 요청과 같은 이벤트를 추적할 수 있습니다. 

구성하는 동안 다음 코드 스니펫을 추가합니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
.trackBackgroundEvents(true)
```
{{% /tab %}}
{{< /tabs >}}
<div class="alert alert-info"><p>백그라운드 이벤트를 추적하면 추가 세션이 발생할 수 있으며, 이는 청구에 영향을 줄 수 있습니다. 질문이 있는 경우, <a href="https://docs.datadoghq.com/help/">Datadog 지원팀에 문의하세요.</a></p>
</div>

{{% /collapse-content %}}

{{% collapse-content title="장치가 오프라인일 때 데이터 전송" level="h3" expanded=false id="sending-data-device-offline" %}}

Android SDK는 사용자의 장치가 오프라인 상태일 때도 데이터 가용성을 보장합니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 

각 배치는 intake 사양을 따릅니다. 배치는 네트워크가 사용 가능하고, 배터리 잔량이 충분하여 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않을 수 있을 때 즉시 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.
 
즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

{{% /collapse-content %}}

{{% collapse-content title="플러그인 구성 옵션" level="h3" expanded=false id="plugin-config-options" %}}

플러그인 확장을 통해 구성할 수 있는 여러 플러그인 속성이 있습니다. 여러 변형을 사용하는 경우, 특정 flavor에 대해 속성 값을 설정할 수 있습니다.

예를 들어, `fooBarRelease` 변형의 경우 다음과 같이 구성할 수 있습니다.

```kotlin
datadog {
    foo {
        versionName = "foo"
    }
    bar {
        versionName = "bar"
    }
    fooBar {
        versionName = "fooBar"
    }
}
```

이 변형에 대한 작업 구성은 다음 순서로 제공된 세 개의 모든 flavor 구성을 병합한 것입니다.

1. `bar`
2. `foo`
3. `fooBar`

이에 따라 `versionName` 속성의 최종 값이 `fooBar`로 결정됩니다.

| 속성 이름              | 설명                                                                                                                                                                                               |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `versionName`              | 애플리케이션의 버전 이름(기본값: `build.gradle` 스크립트의 `android` 블록에 선언된 버전)입니다.                                                                                                               |
| `serviceName`              | 애플리케이션의 서비스 이름(기본값: `build.gradle` 스크립트의 `android` 블록에 선언된 애플리케이션 패키지 이름)입니다.                                                                                                                          |
| `site`                     | 데이터를 업로드할 Datadog 사이트(US1, US3, US5, EU1, US1_FED, US2_FED, AP1, AP2 또는 UK1)입니다.                                                                                                                                       |
| `remoteRepositoryUrl`      | 소스 코드가 배포된 원격 리포지토리의 URL입니다. 제공되지 않은 경우, 이 값은 작업 실행 시 Git 구성에서 해결됩니다.                     |
| `checkProjectDependencies` | 이 속성은 플러그인이 종속성에 Datadog Android SDK가 포함되어 있는지 확인할지 여부를 제어합니다. 포함되지 않은 경우, `none`은 무시되고, `warn`는 경고를 기록하며, `fail`는 오류를 발생시켜 빌드를 실패하게 합니다(기본값). |

{{% /collapse-content %}}

{{% collapse-content title="CI/CD 파이프라인과 통합" level="h3" expanded=false id="plugin-config-options" %}}

기본적으로, 매핑 업로드 작업은 빌드 그래프 내 다른 작업과 독립적입니다. 매핑 파일을 업로드해야 할 때 작업을 수동으로 실행하세요.

CI/CD 파이프라인에서 이 작업을 실행하려 하고 빌드 그래프의 일환으로 작업이 필요한 경우, 업로드 작업을 설정해 매핑 파일이 설정된 후 실행되도록 할 수 있습니다.

예를 들면 다음과 같습니다.

```kotlin
tasks["minify${variant}WithR8"].finalizedBy { tasks["uploadMapping${variant}"] }
```
{{% /collapse-content %}}

## 제한 사항 {#limitations}

### 파일 크기 {#file-sizing}
[매핑 파일](#upload-your-mapping-file)은 각각 **800 MB**로 크기가 제한됩니다. 프로젝트의 매핑 파일이 이보다 큰 경우, 파일 크기를 줄이기 위해 다음 옵션 중 하나를 사용하세요.

- `mappingFileTrimIndents` 옵션을 `true`으로 설정합니다. 이 옵션을 사용하면 파일 크기를 평균 5% 줄일 수 있습니다.
- `mappingFilePackagesAliases` 맵을 설정합니다. 이렇게 하면 패키지 이름이 더 짧은 별칭으로 바뀝니다. **참고**: Datadog의 스택 트레이스는 원래 패키지 이름 대신 동일한 별칭을 사용하므로, 타사 종속성에 이 옵션을 사용하는 것이 좋습니다.

```kotlin
datadog {
    mappingFileTrimIndents = true
    mappingFilePackageAliases = mapOf(
        "kotlinx.coroutines" to "kx.cor",
        "com.google.android.material" to "material",
        "com.google.gson" to "gson",
        "com.squareup.picasso" to "picasso"
    )
}
```

매핑 파일이 여전히 너무 큰 경우, `dd-compress-mapping-file` Gradle 속성을 설정하여 업로드하기 전에 압축합니다(Datadog Android Gradle 플러그인 1.30.0 이상 필요). 그러면 800 MB 제한이 압축된 파일에 적용되며, 압축 해제 후 파일 크기는 **2 GB**보다 작아야 합니다.

`gradle.properties`에서 속성을 설정합니다.

```properties
dd-compress-mapping-file=true
```

또는 업로드 작업을 실행할 때 명령줄에서 설정합니다.

```bash
./gradlew uploadMappingRelease -Pdd-compress-mapping-file
```

### 수집 {#collection}
Android의 RUM Crash Reporting 동작을 고려할 때 다음 사항을 확인하세요.

- SDK가 초기화된 후에만 충돌을 감지할 수 있습니다. 따라서 애플리케이션의 `onCreate` 메서드에서 가능한 한 빨리 SDK를 초기화하는 것이 권장됩니다.
- RUM 충돌은 RUM 보기에 연결해야 합니다. 뷰가 표시되기 전에(보통 `onResume` 상태의 Activity 또는 Fragment) 또는 사용자가 앱에서 벗어나 앱이 백그라운드로 전환된 후에 충돌이 발생하면, 해당 충돌은 무시되고 수집 대상으로 보고되지 않습니다. 이를 완화하려면 `RumConfiguration` 빌더에서 `trackBackgroundEvents()` [메서드][25]를 사용합니다.
- 샘플링된 세션에서 발생한 충돌만 유지됩니다. [세션 샘플링 비율이 100%가 아닌 경우][24] 일부 충돌은 보고되지 않습니다. 

## 구현 테스트 {#test-your-implementation}

Android Crash Reporting 및 Error Tracking 구성을 검증하려면, 애플리케이션에서 충돌을 유발하고 Datadog에서 오류가 나타나는지 확인해야 합니다.

구현을 테스트하는 방법:

1. Android 에뮬레이터 또는 실제 장치에서 애플리케이션을 실행합니다.
2. 오류 또는 충돌이 포함된 코드를 실행합니다. 예를 들면 다음과 같습니다.

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. 충돌이 발생한 후 애플리케이션을 다시 시작하고 Android SDK가 [{{< ui >}}Error Tracking{{< /ui >}}][2]에 충돌 보고서를 업로드할 때까지 기다립니다.

## Kotlin 확장 {#kotlin-extensions}

### `Closeable` 확장 {#closeable-extension}

`useMonitored` 메서드를 사용하여 `Closeable` 인스턴스의 사용을 모니터링할 수 있으며, 이 메서드는 오류를 Datadog에 보고한 후 리소스를 닫습니다.

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

### 리소스로서 로컬 에셋 추적 {#track-local-assets-as-resources}

`getAssetAsRumResource` 확장 메서드를 사용하여 에셋에 대한 액세스를 추적할 수 있습니다.

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

`getRawResAsRumResource` 확장 메서드를 사용하여 로컬 리소스 사용량을 추적할 수 있습니다.

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/error_tracking/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: https://app.datadoghq.com/rum/application/create
[4]: /ko/real_user_monitoring/setup/install/?platform=android
[5]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://app.datadoghq.com/error-tracking/settings/setup/client
[8]: /ko/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[9]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[10]: /ko/getting_started/tagging/using_tags/
[11]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[12]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[13]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/android/
[14]: https://square.github.io/okhttp/features/interceptors/
[15]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[16]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[17]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests
[18]: https://developer.android.com/topic/performance/vitals/anr
[19]: https://developer.android.com/reference/android/app/ApplicationExitInfo
[20]: https://developer.android.com/tools/releases/platforms#11
[21]: https://developer.android.com/tools/releases/platforms#10
[22]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[23]: https://app.datadoghq.com/organization-settings/api-keys
[24]: https://app.datadoghq.com/source-code/setup/rum
[25]: /ko/real_user_monitoring/setup/install/?platform=android