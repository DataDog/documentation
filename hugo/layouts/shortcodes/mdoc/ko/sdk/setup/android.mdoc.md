<!--
This partial contains setup instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Android SDK를 사용하여 Android 애플리케이션을 계측하는 방법을 설명합니다.

Android SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] 및 [Product Analytics][4]를 지원합니다. 이 SDK는 Android 6.0+ (API 레벨 23)에서 작동하며 Android TV, Android Automotive OS, Amazon Fire OS를 포함한 Android 생태계 및 Android 기반 운영 체제를 지원합니다.

## 설정 {% #setup %}

**설정 방법을 선택하세요.**

- **[Agentic Onboarding (in Preview)][5]**: AI 코딩 에이전트(Cursor, Claude Code)를 사용하여 프롬프트 하나로 애플리케이션을 자동으로 계측합니다. 에이전트가 프로젝트 구조를 감지하고 RUM SDK를 구성합니다.
- **수동 설정** (아래): 단계별 지침에 따라 SDK를 수동으로 추가하고 구성합니다.

### 수동 설정 {% #manual-setup %}

{% stepper level="h4" %}

{% step title="종속성 추가" %}
**애플리케이션 모듈**의 `build.gradle` 파일에서 [dd-sdk-android-rum][6] 및 [Gradle 플러그인][7]을 종속성으로 선언합니다.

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
{% /step %}

{% step title="SDK 초기화" %}

초기화 스니펫에서 환경 이름, 서비스 이름 및 버전 번호를 설정합니다. 아래 예시에서 `APP_VARIANT_NAME`는 데이터를 생성하는 애플리케이션 변형을 지정합니다. 자세한 내용은 [태그 사용][8]을 참조하세요.

`setRemoteConfigurationId()`를 통해 RUM 애플리케이션의 Remote Configuration ID를 추가하면 애플리케이션의 새 버전을 배포하지 않고도 Datadog에서 SDK 설정을 업데이트할 수 있습니다. 자세한 내용은 [RUM Remote Configuration][9]을 참조하세요. 라이브러리를 초기화하는 [기타 구성 옵션][10]을 참조하세요.

{% site-region region="us" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
            clientToken = "<CLIENT_TOKEN>",
            env = "<ENV_NAME>",
            variant = "<APP_VARIANT_NAME>"
        )
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.EU1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.EU1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US3)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US3)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US5)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US5)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US1_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US1_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.US2_FED)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.US2_FED)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.AP2)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.AP2)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class SampleApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val configuration = Configuration.Builder(
                clientToken = "<CLIENT_TOKEN>",
                env = "<ENV_NAME>",
                variant = "<APP_VARIANT_NAME>"
            )
            .useSite(DatadogSite.UK1)
            .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
            .build()

        Datadog.initialize(this, configuration, trackingConsent)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class SampleApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Configuration configuration =
                new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
                        .useSite(DatadogSite.UK1)
                        .setRemoteConfigurationId("<REMOTE_CONFIGURATION_ID>")
                        .build();

        Datadog.initialize(this, configuration, trackingConsent);
    }
}
```

{% /tab %}
{% /tabs %}
{% /site-region %}

초기화 자격 증명에는 애플리케이션 변형 이름이 필요하며 `BuildConfig.FLAVOR` 값을 사용합니다. 변형 정보를 사용하면 SDK가 애플리케이션에서 보고된 오류를 Gradle 플러그인이 업로드한 매핑 파일과 일치키실 수 있습니다. 변형이 없는 경우 자격 증명은 빈 문자열을 사용합니다.

Gradle 플러그인은 빌드 시 적절한 ProGuard `mapping.txt` 파일을 자동으로 업로드하여 난독화 해제된 오류 스택 트레이스를 조회할 수 있게 해줍니다. 자세한 내용은 [디버그 기호 업로드][11]를 참조하세요.

`setSessionSampleRate`으로 세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][13]를 사용하여 보존 데이터량을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리][14]를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR 규정을 준수하기 위해 SDK 초기화 시 추적 동의 값을 입력해야 합니다.

추적 동의는 다음 값 중 하나를 선택할 수 있습니다.

- `TrackingConsent.PENDING`: (기본값) SDK는 데이터를 수집하고 배치로 묶지만 전송하지는 않습니다.
 수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
- `TrackingConsent.GRANTED`: SDK는 데이터를 수집하고 데이터 수집 엔드포인트로 전송을 시작합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 이벤트를 수동으로 전송할 수 없습니다.

SDK 초기화 후 **추적 동의를 업데이트**하려면 `Datadog.setTrackingConsent(<NEW CONSENT>)`를 호출합니다. SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:

- `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 배치로 묶어 둔 모든 데이터를 삭제하고 향후 데이터를 수집하지 않습니다.
{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}

RUM 데이터 전송을 시작하려면 [Datadog RUM 모듈 활성화][12]를 참조하세요.
{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

Android SDK는 사용자 장치가 오프라인 상태일 때 데이터를 사용할 수 있도록 유지합니다. 네트워크가 불안정한 지역이나 장치 배터리가 너무 낮은 경우, 모든 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다.

각 배치는 intake 사양을 따릅니다. 네트워크를 사용할 수 있고 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않을 만큼 배터리 잔량이 충분해지는 즉시 배치가 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/android
[3]: /ko/session_replay/mobile/
[4]: /ko/product_analytics/
[5]: /ko/agentic_onboarding/?tab=realusermonitoring
[6]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-rum
[7]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[8]: /ko/getting_started/tagging/using_tags/#rum--session-replay
[9]: /ko/real_user_monitoring/remote_configuration/
[10]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[11]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[12]: /ko/real_user_monitoring/setup/enable_rum/?platform=android
[13]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
