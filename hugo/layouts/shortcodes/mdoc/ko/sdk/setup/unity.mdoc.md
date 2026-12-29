<!--
This partial contains setup instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Unity SDK를 사용하여 Unity 애플리케이션을 계측하는 방법을 설명합니다.

Unity SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][2] 및 [Product Analytics][11]를 지원합니다.

{% alert level="info" %}
Datadog은 Unity LTS 2022 이상에서 iOS, Android 및 WebGL용 Unity 모니터링을 지원합니다.
{% /alert %}

Datadog은 Unity의 데스크톱(Windows, Mac 또는 Linux) 또는 콘솔 배포를 지원하지 않습니다. 게임이나 애플리케이션의 성능을 모니터링하기 위해 Datadog RUM을 사용하려면 [Datadog 지원팀][3]에 티켓을 생성하세요.


## 설정 {% #setup %}
{% stepper level="h4" %}

{% step title="SDK 설치" %}
1. [External Dependency Manager for Unity (EDM4U)][4]를 설치합니다. 이는 [Open UPM][5]을 사용하여 수행할 수 있습니다.

2. Git URL [https://github.com/DataDog/unity-package][6]에서 Datadog SDK Unity 패키지를 추가합니다. 패키지 URL은 `https://github.com/DataDog/unity-package.git`입니다.

3. (Android 전용) [Gradle 템플릿][7]을 사용하도록 프로젝트를 구성하고 {% ui %}Custom Main Template{% /ui %} 및 {% ui %}Custom Gradle Properties Template{% /ui %}을 모두 활성화합니다.

4. (Android 전용) 빌드 시 `Duplicate class` 오류가 발생하는 경우(Unity 2022.x에서 흔히 발생), `mainTemplate.gradle`의 `dependencies` 블록에 다음 코드를 추가합니다.

```groovy
constraints {
     implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
         because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
     }
}
```

#### WebGL {% #webgl %}

1. [Unity][8]에서 제공하는 지침을 따르거나 Datadog의 [GitHub 저장소][9]에 있는 최소 수정 버전을 사용하여 사용자 지정 WebGL 템플릿을 만듭니다.

2. 자체 WebGL 템플릿을 사용 중이거나 새 WebGL 템플릿을 추가한 경우, CDN을 통해 제공되는 Datadog Browser SDK를 포함하도록 수정합니다.

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-logs.js"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-rum-slim.js"></script>
```
{% /step %}

{% step title="Unity에서 Datadog 설정 구성" %}

Datadog Unity SDK를 설치한 후, Unity UI에서 Datadog 설정을 지정해야 합니다. {% ui %}Project Settings{% /ui %}로 이동하여 왼쪽의 {% ui %}Datadog{% /ui %} 섹션을 클릭합니다.

사용 가능한 매개변수는 다음과 같습니다.

| 매개변수 | 필수 여부? | 설명 |
| --------- | --------- | ----------- |
| {% ui %}Enable Datadog{% /ui %} | 아니요 | Datadog을 활성화할지 여부입니다. Datadog을 비활성화해도 Datadog API가 실패하거나 예외를 발생시키거나 호출 시 `null`을 반환하지 않습니다. SDK가 정보를 전송하지 못하게 할 뿐입니다. |
| {% ui %}Output Symbol Files{% /ui %} | 아니요 | 이 옵션은 Datadog Error Tracking의 Datadog 심볼리케이션 및 파일/라인 매핑 기능을 위한 심볼 파일 출력을 활성화합니다. |
| {% ui %}Perform Native Stack Mapping{% /ui %} | 아니요 | 비개발 빌드에서 C# 스택 추적을 네이티브 스택 추적으로 변환합니다. 심볼 파일이 Datadog에 업로드되면 C# 코드에 대한 파일 및 라인 매핑이 가능합니다. Output Symbols가 비활성화된 경우 지원되지 않습니다.
| {% ui %}Client Token{% /ui %} | 예 | Datadog 웹사이트에서 애플리케이션을 위해 생성된 클라이언트 토큰입니다. |
| {% ui %}Env{% /ui %} | 아니요 | 애플리케이션의 환경 이름입니다. 기본값은 `"prod"`입니다. |
| {% ui %}Service Name{% /ui %} | 아니요 | 애플리케이션의 서비스 이름입니다. 이 값이 설정되지 않으면 애플리케이션의 패키지 이름 또는 번들 이름(예: com.example.android)으로 자동 설정됩니다. |
| {% ui %}Datadog Site{% /ui %} | 예 | 데이터를 전송할 사이트입니다. |
| {% ui %}Batch Size{% /ui %} | 예 | Datadog에 업로드되는 배치 데이터의 선호 크기를 설정합니다. 이 값은 SDK가 수행하는 요청 수와 크기에 영향을 줍니다(배치가 작으면 요청 수는 많아지지만 각 요청의 크기는 작아집니다). |
| {% ui %}Upload Frequency{% /ui %} | 예 | Datadog에 데이터를 업로드할 때 선호하는 빈도를 설정합니다. |
| {% ui %}Batch Processing Level{% /ui %} | 예 | 하나의 읽기/업로드 주기 내에서 지연 없이 순차적으로 처리되는 최대 배치 수를 정의합니다. |
| {% ui %}Enable Crash Reporting{% /ui %} | 아니요 | RUM SDK에서 크래시 보고를 활성화합니다. |
| {% ui %}Forward Unity Logs{% /ui %} | 아니요 | Unity의 `Debug.Log` 호출로 생성된 로그를 Datadog의 기본 로거로 전달할지 여부입니다. |
| {% ui %}Remote Log Threshold{% /ui %} | 예 | 기본 로거가 Datadog으로 로그를 전달하는 수준입니다. 이 수준 미만의 로그는 전송되지 않습니다. |
| {% ui %}Enable RUM{% /ui %} | 아니요 | Datadog의 Real User Monitoring API에서 데이터 전송을 활성화할지 여부 |
| {% ui %}Enable Automatic Scene Tracking{% /ui %} | 아니요 | Unity의 `SceneManager` 로딩을 가로채어 Datadog이 새 뷰를 자동으로 추적해야 하는지 여부입니다. |
| {% ui %}RUM Application ID{% /ui %} | 예 (RUM이 활성화된 경우) | Datadog 웹사이트에서 애플리케이션에 대해 생성된 RUM 애플리케이션 ID입니다. |
| {% ui %}Session Sample Rate{% /ui %} | 예 | Datadog으로 전송할 세션의 비율입니다. 0에서 100 사이입니다. |
| {% ui %}Trace Sample Rate{% /ui %} | 예 | Datadog으로 전송할 분산 추적의 비율입니다. 0에서 100 사이입니다. |
| {% ui %}Trace Context Injection{% /ui %} | 예 | {% ui %}All{% /ui %} 또는 {% ui %}Only Sampled{% /ui %} 리소스 요청에 추적 컨텍스트를 주입할지 여부입니다. |
| {% ui %}Track Non-Fatal ANRs{% /ui %} | 아니요 | (Android 전용) 비치명적 ANR(Application Not Responding) 오류를 추적할지 여부입니다. {% ui %}SDK Default{% /ui %} 옵션은 Android 30 이상에서 치명적 ANR에 비해 너무 많은 노이즈가 발생하므로 ANR 감지를 비활성화합니다. 그러나 Android 29 이하에서는 치명적 ANR을 보고할 수 없기 때문에 비치명적 ANR 보고가 기본적으로 활성화되어 있습니다. |
| {% ui %}비치명적 앱 중단 추적{% /ui %} | 아니요 | (iOS 전용) 비치명적 앱 중단을 추적할지 여부입니다. 앱 중단은 앱이 일정 시간 동안 응답하지 않을 때 감지됩니다. 지정한 '임계값'은 앱이 비치명적 앱 중단으로 간주되기까지 응답하지 않는 시간(초)입니다. |
| {% ui %}퍼스트 파티 호스트{% /ui %} | 아니요 | 분산 추적을 활성화하려면 어떤 호스트를 '퍼스트 파티'로 간주하고 추적 정보를 주입할지 지정해야 합니다. |

{% ui %}세션 샘플링 비율{% /ui %}을 조정할 수 있지만, Datadog은 보존되는 데이터 양을 제어하기 위해 [보존 필터][12]를 사용할 것을 권장합니다.
{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

데이터 보호 및 개인정보 보호 정책을 준수하려면 Datadog Unity SDK에서 추적 동의 값을 설정해야 합니다.

`trackingConsent` 설정에는 다음 값 중 하나를 지정할 수 있습니다.

  * `TrackingConsent.Pending`: Unity SDK는 데이터를 수집하고 배치로 묶지만 Datadog으로 전송하지는 않습니다. Unity SDK는 일괄 처리된 데이터를 어떻게 처리할지 결정하기 위해 새로운 추적 동의 값을 기다립니다.
  * `TrackingConsent.Granted`: Unity SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
  * `TrackingConsent.NotGranted`: Unity SDK는 데이터를 수집하지 않습니다. Datadog으로 전송되는 로그가 없습니다.

Datadog이 데이터를 전송하기 전에 사용자의 `Tracking Consent`을 확인하세요. 이는 초기화 중에 `TrackingConsent.Pending`로 설정되며,
Datadog이 정보를 전송하기 전에 `TrackingConsent.Granted`로 설정해야 합니다.

```csharp
DatadogSdk.Instance.SetTrackingConsent(TrackingConsent.Granted);
```

{% /step %}

{% step title="데이터 전송을 위한 RUM 활성화" %}

{% ui %}Project Settings{% /ui %}의 Datadog 섹션에서 {% ui %}Enable RUM{% /ui %}을 선택하고 {% ui %}RUM Application ID{% /ui %}를 설정합니다. 다음 단계는 [Datadog RUM 모듈 활성화][13]를 참조하세요.

{% /step %}

{% /stepper %}

## 로깅 {% #logging %}

프로젝트 설정에서 옵션을 활성화하고 임계값을 설정하면 Unity의 기본 디버그 로거에서 로그를 가로채 전송할 수 있습니다.

Datadog은 Unity 레벨을 Datadog 로깅 레벨에 다음과 같이 매핑합니다:

| Unity LogType  | Datadog 로그 레벨 |
| -------------- | ----------------- |
| Log            |  Info             |
| Error          |  Error            |
| Assert         |  Critical         |
| Warning        |  Warn             |
| Exception      |  Critical         |

`DatadogSdk.DefaultLogger` 속성을 통해 이 기본 로거에 액세스하여 속성이나 태그를 추가할 수 있습니다.

임계값, 서비스 이름, 로거 이름을 더 세밀하게 제어하거나 추가 속성을 제공하기 위해 추가 로거를 생성할 수도 있습니다.

```csharp
var logger = DatadogSdk.Instance.CreateLogger(new DatadogLoggingOptions()
{
    NetworkInfoEnabled = true,
    DatadogReportingThreshold = DdLogLevel.Debug,
});
logger.Info("Hello from Unity!");

logger.Debug("Hello with attributes", new()
{
    { "my_attribute", 122 },
    { "second_attribute", "with_value" },
    { "bool_attribute", true },
    {
        "nested_attribute", new Dictionary<string, object>()
        {
            { "internal_attribute", 1.234 },
        }
    },
});
```

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

RUM은 사용자의 장치가 오프라인 상태일 때도 데이터 가용성을 유지하는 데 도움이 됩니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 RUM 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다.

각 배치는 intake 사양을 따릅니다. 이러한 이벤트는 네트워크를 사용할 수 있고 배터리 잔량이 충분해지는 즉시 전송되므로, Datadog SDK가 최종 사용자 경험에 영향을 미치지 않도록 하는 데 도움이 됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/unity/
[3]: /ko/help/
[4]: https://github.com/googlesamples/unity-jar-resolver
[5]: https://openupm.com/packages/com.google.external-dependency-manager/
[6]: https://github.com/DataDog/unity-package
[7]: https://docs.unity3d.com/Manual/gradle-templates.html
[8]: https://docs.unity3d.com/2022.3/Documentation/Manual/webgl-templates.html
[9]: https://github.com/DataDog/dd-sdk-unity/tree/develop/samples/Datadog%20Sample/Assets/WebGLTemplates
[11]: /ko/product_analytics/
[12]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /ko/real_user_monitoring/setup/enable_rum/?platform=unity
