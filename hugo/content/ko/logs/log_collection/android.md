---
description: Android 애플리케이션에서 로그를 수집합니다.
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: 소스 코드
  text: dd-sdk-android Source code
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: Android Log Collection
---
## 개요 {#overview}

[Datadog의 `dd-sdk-android-logs` 클라이언트 측 로깅 라이브러리][1]를 사용해 Android 애플리케이션에서 Datadog으로 로그를 전송하고 다음 기능을 활용하세요.

* Datadog에 로그를 기본적으로 JSON 형식으로 전송합니다.
* 전송한 각 로그에 `context` 및 추가 사용자 지정 속성을 추가합니다.
* Java 또는 Kotlin에서 포착된 예외를 전달합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량 최적화

## 설정 {#setup}

1. 모듈 수준 `build.gradle` 파일에서 라이브러리를 종속성으로 선언하여 Gradle 종속성을 추가합니다. 다음 예제에서 `x.x.x` 자리에 [dd-sdk-android-logs][2]의 최신 버전을 입력해야 합니다.

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-logs:x.x.x"
    }
    ```

2. 애플리케이션 컨텍스트, 추적 동의 및 [Datadog 클라이언트 토큰][3]을 통해 Datadog SDK를 초기화합니다. 보안을 위해 클라이언트 토큰을 사용해야 하며, [Datadog API 키][4]는 Android 애플리케이션의 APK 바이트 코드에서 클라이언트 측에 노출되므로 Datadog SDK 구성에 사용할 수 없습니다.

   `APP_VARIANT_NAME`는 데이터를 생성하는 애플리케이션의 변형을 지정합니다. 이는 초기화 자격 증명에 필요합니다. `BuildConfig.FLAVOR` 값을 사용하거나 변형이 없는 경우 빈 문자열을 사용하세요. 적절한 ProGuard `mapping.txt` 파일이 빌드 시 자동으로 업로드되어 난독화가 해제된 오류 스택 트레이스를 볼 수 있습니다. 자세한 내용은 [Android 크래시 보고 및 Error Tracking][5]을 참조하세요.

   클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][3]를 참조하세요.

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

   GDPR 규정을 준수하려면 SDK 초기화 시 추적 동의 값을 입력해야 합니다.
   추적 동의는 다음 값 중 하나를 선택할 수 있습니다.
   * `TrackingConsent.PENDING`: SDK는 데이터 수집과 일괄 처리를 시작하지만 데이터 전송 대상에는 전송하지 않습니다.
     수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
   * `TrackingConsent.GRANTED`: SDK는 데이터 수집을 시작하고 해당 데이터를 데이터 수집 엔드포인트로 전송합니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 기타 항목을 수동으로 전송할 수 없습니다.
     수동으로 전송할 수 없습니다.

   SDK 초기화 후 추적 동의를 업데이트하려면 `Datadog.setTrackingConsent(<NEW CONSENT>)`를 호출합니다.
   SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:
   * `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 일괄 처리된 모든 데이터를 삭제하고 향후 데이터 수집을 중단합니다.

   유틸리티 메서드 `isInitialized`를 사용하여 SDK가 제대로 초기화되었는지 확인합니다.

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   애플리케이션을 작성할 때 `setVerbosity` 메서드를 호출하여 개발 로그를 활성화할 수 있습니다. 그러면 라이브러리의 모든 내부 메시지 가운데 우선순위가 제공된 수준 이상인 메시지가 Android의 Logcat에 기록됩니다.
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. 로그 기능 구성 및 활성화:

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder().build()
   Logs.enable(logsConfig)
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder().build();
   Logs.enable(logsConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}

4. Android 로거 구성:

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logger = Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build()
   ```
   {{% /tab %}}

   {{% tab "Java" %}}
   ```java
   Logger logger = new Logger.Builder()
       .setNetworkInfoEnabled(true)
       .setLogcatLogsEnabled(true)
       .setRemoteSampleRate(100f)
       .setBundleWithTraceEnabled(true)
       .setName("<LOGGER_NAME>")
       .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

5. 다음 함수 중 하나를 사용하여 사용자 지정 로그 항목을 Datadog으로 직접 전송합니다.

    ```kotlin
    logger.d("A debug message.")
    logger.i("Some relevant information ?")
    logger.w("An important warning…")
    logger.e("An error was met!")
    logger.wtf("What a Terrible Failure!")
    ```

6. 포착된 예외는 메시지와 함께 전송할 수 있습니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   try {
       doSomething()
   } catch (e: IOException) {
       logger.e("Error while doing something", e)
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   try {
       doSomething();
   } catch (IOException e) {
       logger.e("Error while doing something", e);
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

    **Note**: All logging methods can have a throwable attached to them.

7. (선택 사항) 로그 메시지와 함께 맵을 제공하여 전송된 로그에 속성을 추가할 수 있습니다. 맵의 각 항목은 속성으로 추가됩니다.

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   logger.i("onPageStarted", attributes = mapOf("http.url" to url))
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   Map<String, Object> attributes = new HashMap<>();
   attributes.put("http.url", url);
   logger.i("onPageStarted", null, attributes);
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. 일괄 처리 전에 로그 이벤트의 일부 속성을 수정하려면 로그 기능을 초기화할 때 `EventMapper<LogEvent>`를 구현하면 됩니다.

   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val logsConfig = LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   LogsConfiguration logsConfig = new LogsConfiguration.Builder()
               // ...
               .setEventMapper(logEventMapper)
               .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **참고**: `EventMapper<LogEvent>` 구현에서 null 또는 다른 인스턴스를 반환하면 해당 이벤트는 삭제됩니다.

## 고급 로깅 {#advanced-logging}

### 로거 초기화 {#logger-initialization}

`Logger.Builder`의 다음 메서드는 로거를 초기화하여 Datadog으로 로그를 전송할 때 사용할 수 있습니다.

| 메서드                           | 설명                                                                                                                                                                                                                                                             |
|----------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `setNetworkInfoEnabled(true)`    | 모든 로그에 `network.client.connectivity` 속성을 추가합니다. 기본적으로 기록되는 데이터는 `connectivity` (`Wifi`, `3G`, `4G`...) 및 `carrier_name` (`AT&T - US`)입니다. `carrier_name` 사용은 Android API 레벨 28 이상에서만 가능합니다.                                     |
| `setService(<SERVICE_NAME>)` | Datadog으로 전송되는 모든 로그에 첨부된 `service` [표준 특성][6]의 값으로 `<SERVICE_NAME>`를 설정합니다.                                                                                                                                                           |
| `setLogcatLogsEnabled(true)`     | Logcat을 로거로 사용하려면 값을 `true`로 설정합니다.                                                                                                                                                                                                                                  |
| `setBundleWithTraceEnabled(true)`| 애플리케이션의 활성 추적과 로그를 번들로 묶으려면 `true`(기본값)으로 설정합니다. 이 매개변수를 사용하면 Datadog 대시보드를 통해 특정 추적 중에 전송된 모든 로그를 표시할 수 있습니다.                                                        |
| `setBundleWithRumEnabled(true)`| 애플리케이션의 현재 RUM 컨텍스트와 로그를 번들로 묶으려면 `true` (기본값)으로 설정합니다. 이 매개변수를 사용하면 Datadog RUM Explorer를 통해 특정 뷰가 활성화된 동안 전송된 모든 로그를 표시할 수 있습니다.                                                        |
| `setName(<LOGGER_NAME>)`   | Datadog으로 전송되는 모든 로그에 첨부된 `logger.name` 속성의 값을 `<LOGGER_NAME>`로 설정합니다.                                                                                                                                                                  |
| `setRemoteSampleRate(<SAMPLE_RATE>)`   | 이 로거의 샘플링 비율을 설정합니다. 로거 인스턴스에서 생성된 모든 로그는 제공된 샘플 비율(기본값 100f = 모든 로그)에 따라 무작위로 샘플링됩니다. **참고**: Logcat 로그는 샘플링되지 않습니다.            |
| `setRemoteLogThreshold(<LOG_PRIORITY>)` | Datadog으로 전송되는 최소 로그 우선순위를 설정합니다. 우선순위가 더 낮은 로그는 전송되지 않습니다. 기본값은 -1(모두 허용)입니다. |
| `build()`                        | 모든 옵션이 설정된 새 로거 인스턴스를 빌드합니다.                                                                                                                                                                                                                       |

### 전역 구성 {#global-configuration}

특정 로거가 전송하는 모든 로그에 태그와 속성을 추가하거나 제거하는 함수는 아래에서 확인하세요.

#### 전역 태그 {#global-tags}

##### 태그 추가 {#add-tags}

`addTag("<TAG_KEY>", "<TAG_VALUE>")` 함수를 사용하여 특정 로거가 전송하는 모든 로그에 태그를 추가합니다.

```kotlin
// This adds a tag "build_type:debug" or "build_type:release" accordingly
logger.addTag("build_type", BuildConfig.BUILD_TYPE)

// This adds a tag "device:android"
logger.addTag("device", "android")
```

`<TAG_VALUE>`는 `String`이어야 합니다.

##### 태그 제거 {#remove-tags}

`removeTagsWithKey("<TAG_KEY>")` 함수를 사용하여 특정 로거가 전송하는 모든 로그에서 태그를 제거합니다.

```kotlin
// This removes any tag starting with "build_type"
logger.removeTagsWithKey("build_type")
```

자세한 내용을 확인하려면 [태그 시작하기][7]를 참조하세요.

#### 전역 속성 {#global-attributes}

##### 속성 추가 {#add-attributes}

기본적으로 다음 속성이 로거가 전송하는 모든 로그에 추가됩니다.

* `http.useragent` 및 추출된 `device` 및 `OS` 속성
* `network.client.ip` 및 추출된 지리적 속성(`country`, `city`)

`addAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` 함수를 사용하여 특정 로거가 전송하는 모든 로그에 사용자 지정 속성을 추가하세요.

```kotlin
// This adds an attribute "version_code" with an Integer value for this logger instance
logger.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value for this logger instance
logger.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

다음을 사용하면 모든 로그 인스턴스에 속성을 전역적으로 추가할 수 있습니다(예: 서비스 이름, 환경):

```kotlin
// This adds an attribute "version_code" with an integer value in all Logs instances.
Logs.addAttribute("version_code", BuildConfig.VERSION_CODE)

// This adds an attribute "version_name" with a String value in all Logs instances.
Logs.addAttribute("version_name", BuildConfig.VERSION_NAME)
```

`<ATTRIBUTE_VALUE>`에는 모든 기본형, `String` 또는 `Date`이 올 수 있습니다.

##### 속성 제거 {#remove-attributes}

`removeAttribute("<ATTRIBUTE_KEY>", "<ATTRIBUTE_VALUE>")` 함수를 사용하여 특정 로거가 전송하는 모든 로그에서 사용자 지정 속성을 제거하세요.

```kotlin
// This removes the attribute "version_code" from all further log send.
logger.removeAttribute("version_code")

// This removes the attribute "version_name" from all further log send.
logger.removeAttribute("version_name")
```

모든 Logs 인스턴스에서 전역 속성을 제거하려면:

```kotlin
// This removes the attribute "version_code" from all Logs instances.
Logs.removeAttribute("version_code")

// This removes the attribute "version_name" from all Logs instances.
Logs.removeAttribute("version_name")
```

## 일괄 처리 수집 {#batch-collection}

모든 로그는 먼저 로컬 장치에 일괄 저장됩니다. 각 배치는 intake 사양을 따릅니다. 배치는 네트워크가 사용 가능하고, 배터리 잔량이 충분하여 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않을 수 있을 때 즉시 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

따라서 사용자가 오프라인 중에 애플리케이션을 열어도 데이터 손실이 없습니다.

SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

데이터가 Datadog에 업로드되기 전에 애플리케이션의 캐시 디렉터리에 일반 텍스트로 저장됩니다. 이 캐시 폴더는 [Android 애플리케이션 샌드박스][8]로 보호되므로 대부분의 장치에서 다른 애플리케이션이 이 데이터를 읽을 수 없습니다. 하지만 모바일 장치가 루팅되었거나 누군가 Linux 커널을 조작하면 저장된 데이터를 읽을 수 있게 될 수 있습니다.

## 확장 {#extensions}

### Timber {#timber}

기존 코드베이스에서 Timber를 사용 중인 경우 [전용 라이브러리][9]를 사용하여 해당 로그를 모두 Datadog으로 자동 전달할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-logs
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/CHANGELOG.md
[3]: /ko/account_management/api-app-keys/#client-tokens
[4]: /ko/account_management/api-app-keys/#api-keys
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#upload-debug-symbols-to-get-deobfuscated-stack-traces
[6]: /ko/logs/processing/attributes_naming_convention/
[7]: /ko/getting_started/tagging/
[8]: https://source.android.com/security/app-sandbox
[9]: https://github.com/DataDog/dd-sdk-android/tree/develop/integrations/dd-sdk-android-timber