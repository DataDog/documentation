<!--
This partial contains setup instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog .NET MAUI SDK를 사용하여 .NET MAUI 애플리케이션을 계측하는 방법을 설명합니다.

.NET MAUI SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][5] 및 [Product Analytics][6]를 지원하며, iOS 15.0 이상 및 Android API 레벨 23 이상에서 .NET 9.0 및 .NET 10.0과 함께 작동합니다.

## 설정 {% #setup %}

{% stepper %}

{% step title="종속성 추가" %}
MAUI 프로젝트의 `.csproj` 파일에 있는 [`Datadog.Maui`][3]에 `PackageReference`을 추가합니다.

```xml
<PackageReference Include="Datadog.Maui" Version="<latest_version>" />
```
{% /step %}

{% step title="SDK 초기화" %}

SDK는 두 가지 초기화 패턴을 제공합니다. 앱의 호스팅 스타일에 맞는 패턴을 선택하세요. EU 사용자에 대한 GDPR 규정 준수를 추가하려면 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하고, 라이브러리를 초기화하려면 [기타 구성 옵션][4]을 참조하세요.

#### 패턴 1: 빌더 확장(권장) {% #pattern-1-builder-extensions-recommended %}

`MauiProgram.CreateMauiApp`에서 `MauiAppBuilder`에 `UseDatadog*` 확장을 연결합니다.

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;
using Datadog.Maui.Hosting;

public static MauiApp CreateMauiApp()
{
    var builder = MauiApp.CreateBuilder();
    builder
        .UseMauiApp<App>()
        .UseDatadog(new DdSdkConfiguration
        {
            ClientToken = "<CLIENT_TOKEN>",
            Environment = "<ENV_NAME>",
            TrackingConsent = TrackingConsent.Granted,
            Service = "<SERVICE_NAME>",{% region-param key="maui_site_config" /%}
            NativeCrashReportEnabled = true,
            FirstPartyHosts = new List<FirstPartyHost>
            {
                new() { Match = "api.example.com", HeaderTypes = new List<TracingHeaderType> { TracingHeaderType.Datadog, TracingHeaderType.TraceContext } }
            },
        })
        .UseDatadogLogs()
        .UseDatadogTrace()
        .UseDatadogRum(new DdRumConfiguration
        {
            ApplicationId = "<APPLICATION_ID>",
            SessionSampleRate = 100.0,
        });

    return builder.Build();
}
```

#### 패턴 2: 독립 실행형 호출 {% #pattern-2-standalone-calls %}

사용자 지정 호스트 파이프라인이 이미 있거나 필요할 때 기능을 활성화하려는 앱의 경우 정적 API를 직접 호출합니다. 페이지 생성자에서(또는 `Application.Current`가 설정된 후 언제든지) `DdRum.Enable`을 호출하여 자동 페이지 및 작업 추적기가 MAUI의 `Application` 이벤트를 구독할 수 있도록 합니다.

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

public static MauiApp CreateMauiApp()
{
    var builder = MauiApp.CreateBuilder();
    builder.UseMauiApp<App>();

    DdSdk.Initialize(new DdSdkConfiguration
    {
        ClientToken = "<CLIENT_TOKEN>",
        Environment = "<ENV_NAME>",
        TrackingConsent = TrackingConsent.Granted,
        // ...
    });

    return builder.Build();
}

public partial class MainPage : ContentPage
{
    public MainPage()
    {
        InitializeComponent();

        DdLogs.Enable();
        DdTrace.Enable();
        DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
    }
}
```

#### 파일 기반 구성 {% #file-based-configuration %}

런타임에 JSON 파일에서 SDK 구성을 로드할 수도 있습니다.

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "Site": "Us1",
  "Service": "<SERVICE_NAME>",
  "TrackingConsent": "Granted",
  "FirstPartyHosts": [
    { "Match": "api.example.com", "HeaderTypes": ["Datadog", "TraceContext"] }
  ]
}
```

```csharp
string json = File.ReadAllText("appsettings.json");
var config = FileBasedConfiguration.ParseJsonConfig(json);
DdSdk.Initialize(config);
```

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][7]를 사용하여 보존되는 데이터 양을 제어할 것을 권장합니다.
{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR을 준수하려면 SDK 초기화 시 추적 동의 값을 지정해야 합니다. 추적 동의는 다음 값 중 하나를 선택할 수 있습니다.

- `TrackingConsent.Pending`: SDK는 데이터 수집 및 일괄 처리를 시작하지만 수집 엔드포인트로 전송하지는 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
- `TrackingConsent.Granted`: SDK는 데이터 수집을 시작하고 해당 데이터를 데이터 수집 엔드포인트로 전송합니다.
- `TrackingConsent.NotGranted`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 RUM 이벤트를 수동으로 전송할 수 없습니다.

SDK 초기화 후 추적 동의를 업데이트하려면 `DdSdk.SetTrackingConsent(<NEW_CONSENT>)`를 호출합니다. SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.Pending`이고 이를 다음과 같이 업데이트하는 경우:

- `TrackingConsent.Granted`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
- `TrackingConsent.NotGranted`: SDK는 모든 일괄 처리된 데이터를 삭제하고 향후 데이터 수집을 중단합니다.

```csharp
// For example, after the user accepts a consent dialog:
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```
{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}

RUM을 활성화하여 데이터 전송을 시작하는 방법에 대한 지침은 [Datadog RUM 모듈 활성화](/real_user_monitoring/setup/enable_rum/?platform=maui)를 참조하세요.
{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

RUM은 사용자의 장치가 오프라인 상태일 때도 데이터 가용성을 확보하는 데 도움이 됩니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 RUM 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다.

각 배치는 intake 사양을 따릅니다. 네트워크를 사용할 수 있고 배터리 잔량이 충분해지면 RUM 이벤트가 즉시 전송되므로, Datadog SDK가 최종 사용자 경험에 영향을 미치지 않도록 하는 데 도움이 됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/maui/
[3]: https://www.nuget.org/packages/Datadog.Maui
[4]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui
[5]: /ko/session_replay/
[6]: /ko/product_analytics/
[7]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
