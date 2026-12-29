<!--
This partial contains setup instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Kotlin Multiplatform SDK를 사용하여 애플리케이션을 계측하는 방법을 설명합니다.

Kotlin Multiplatform SDK는 [Real User Monitoring(RUM)][1], [Error Tracking][2], [Session Replay][3] 및 [Product Analytics][4]를 지원하며, Android 5.0+(API 레벨 21) 및 iOS v12+에서 작동합니다.

## 설정 {% #setup %}

{% stepper level="h4" %}

{% step title="종속성 추가" %}
Kotlin Multiplatform 모듈의 `build.gradle.kts` 파일에서 [`dd-sdk-kotlin-multiplatform-rum`][5]을 공통 소스 세트 종속성으로 선언합니다.

```kotlin
kotlin {
  // declare targets
  // ...

  sourceSets {
    // ...
    commonMain.dependencies {
      implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-rum:<latest_version>")
    }
  }
}
```

그런 다음 iOS용 네이티브 종속성을 추가합니다.

{% alert level="info" %}
iOS에서 충돌 추적을 활성화하려면 Kotlin 2.0.20 이상이 필요합니다. 그렇지 않으면 `PLCrashReporter`와의 호환성 문제로 인해 충돌 추적이 활성화된 경우 애플리케이션이 중단될 수 있습니다.
{% /alert %}

연결 단계에 필요한 다음 Datadog iOS SDK 종속성을 추가합니다.

* `DatadogCore`
* `DatadogRUM`
* `DatadogCrashReporting`

**참고**: 이러한 종속성의 버전은 Datadog Kotlin Multiplatform SDK 자체에서 사용하는 버전과 일치해야 합니다. 각 Kotlin Multiplatform SDK 릴리스에 대한 iOS SDK 버전의 전체 매핑은 [버전 호환성 가이드][7]에서 확인할 수 있습니다. Kotlin Multiplatform SDK 버전 1.3.0 이하를 사용하는 경우 `DatadogCore` 및 `DatadogRUM` 대신 `DatadogObjc` 종속성을 추가합니다.

##### CocoaPods 플러그인을 사용하여 네이티브 iOS 종속성 추가 {% #add-native-ios-dependencies-using-the-cocoapods-plugin %}

Kotlin Multiplatform 라이브러리를 iOS 애플리케이션의 CocoaPods 종속성으로 사용하는 경우 다음과 같이 종속성을 추가할 수 있습니다.

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogCore") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogRUM") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = x.x.x
   }
}
```

##### Xcode를 사용하여 네이티브 iOS 종속성 추가 {% #add-native-ios-dependencies-using-xcode %}

Kotlin Multiplatform 라이브러리를 Xcode 빌드의 일부로 `embedAndSignAppleFrameworkForXcode` Gradle 작업이 포함된 프레임워크로 통합하는 경우, 다음과 같이 Xcode에서 직접 필요한 종속성을 추가할 수 있습니다.

1. Xcode에서 프로젝트를 클릭하고 {% ui %}Package Dependencies{% /ui %} 탭으로 이동합니다.
2. 패키지 URL에 `https://github.com/DataDog/dd-sdk-ios.git`을 추가하여 iOS SDK 패키지 종속성을 추가합니다.
3. [버전 호환성 가이드][7]에서 Kotlin Multiplatform SDK 버전과 일치하는 버전을 선택합니다.
4. 필요한 애플리케이션 타겟을 클릭하고 {% ui %}General{% /ui %} 탭을 엽니다.
5. {% ui %}Frameworks, Libraries, and Embedded Content{% /ui %} 섹션으로 스크롤하여 위에서 언급한 종속성을 추가합니다.
{% /step %}

{% step title="SDK 초기화" %}

초기화 스니펫에서 환경 이름을 설정합니다. Android의 경우, 변형 이름이 있으면 설정합니다. 자세한 내용은 [태그 사용][6]을 참조하세요. 라이브러리를 초기화하는 [기타 구성 옵션][8]을 참조하세요.

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    ){% region-param key="kotlin_multiplatform_site_config" /%}
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```

`setSessionSampleRate`을 사용하여 세션 샘플링 속도를 조정할 수 있지만, Datadog은 [보존 필터][10]를 사용하여 보존되는 데이터 양을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리][11]를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR을 준수하려면 SDK 초기화 시 추적 동의 값이 필요합니다.
추적 동의는 다음 값 중 하나를 선택할 수 있습니다.

- `TrackingConsent.PENDING`: (기본값) SDK는 데이터 수집 및 일괄 처리를 시작하지만 데이터를 전송하지는 않습니다.
 수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
- `TrackingConsent.GRANTED`: SDK는 데이터 수집을 시작하고 해당 데이터를 데이터 수집 엔드포인트로 전송합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는
 수동으로 전송할 수 없습니다.

SDK 초기화 후 추적 동의를 업데이트하려면 `Datadog.setTrackingConsent(<NEW CONSENT>)`을 호출하세요. SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:

- `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
- `TrackingConsent.NOT_GRANTED`: SDK는 일괄 처리된 모든 데이터를 삭제하고 향후 데이터를 수집하지 않습니다.
{% /step %}

{% step title="데이터 전송을 시작하려면 RUM 활성화" %}

RUM 데이터 전송을 시작하려면 [Datadog RUM 모듈 활성화][9]를 참조하세요.
{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

RUM은 사용자 장치가 오프라인 상태일 때도 데이터를 사용할 수 있도록 유지합니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 RUM 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 

각 배치는 intake 사양을 따릅니다. 배치는 네트워크를 사용할 수 있고 배터리 잔량이 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않을 만큼 충분할 때 즉시 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.
 
즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/kotlin-multiplatform/
[3]: /ko/session_replay/mobile/
[4]: /ko/product_analytics/
[5]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[6]: /ko/getting_started/tagging/using_tags/
[7]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[8]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[9]: /ko/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[10]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[11]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
