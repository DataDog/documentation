---
description: .NET MAUI 애플리케이션에서 로그를 수집합니다.
further_reading:
- link: https://github.com/DataDog/dd-sdk-maui
  tag: 소스 코드
  text: dd-sdk-maui 소스 코드
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: .NET MAUI Log Collection
---
## 개요 {#overview}

[Datadog의 `Datadog.Maui` 클라이언트 측 로깅 라이브러리][1]를 사용하여 .NET MAUI로 빌드된 iOS 및 Android 애플리케이션에서 Datadog으로 로그를 보내고 다음 기능을 사용합니다.

* JSON 형식으로 Datadog에 네이티브하게 로그를 기록합니다.
* 관리되는 C# 예외를 전달합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량을 최적화합니다.
* 글로벌 속성, 사용자 정보 및 계정 정보로 로그를 보강합니다.

## 설정 {#setup}

1. 로그를 보내기 전에 [.NET MAUI 설정 문서][2]에 따라 Datadog SDK를 초기화합니다. `DdSdk.Initialize` (또는 `.UseDatadog(...)` 빌더 확장)가 `DdLogs.Enable()` 이전에 실행되는지 확인합니다.

2. 로그 기능을 활성화합니다.

   빌더 확장 사용 시:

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
               TrackingConsent = TrackingConsent.Granted,{% region-param key="maui_site_config" /%}
           })
           .UseDatadogLogs();

       return builder.Build();
   }
   ```

   또는 독립형 API를 사용하는 경우 `DdSdk.Initialize` 이후에 `DdLogs.Enable()`을 호출합니다.

   ```csharp
   using Datadog.Maui;

   DdLogs.Enable();
   ```

3. 다음 메서드 중 하나를 사용하여 로그 항목을 보냅니다.

   ```csharp
   DdLogs.Debug("A debug message.");
   DdLogs.Info("Some relevant information?");
   DdLogs.Warn("An important warning...");
   DdLogs.Error("An error was met!");
   ```

   로그 메시지는 Datadog [Log Explorer][3]로 전송되며 SDK 초기화 시 구성한 서비스 이름 아래에 나타납니다.

## 로그 보강 {#enrich-your-logs}

로그는 코어 SDK에 이미 설정된 컨텍스트를 상속합니다. 모든 호출에 동일한 메타데이터를 첨부할 필요 없이 한 번만 설정하면 생성되는 모든 로그에 해당 메타데이터가 포함됩니다.

### 글로벌 속성 {#global-attributes}

`DdSdk.AddAttribute` (또는 `DdSdk.AddAttributes`)을 사용하여 추가된 속성은 호출 이후 전송되는 모든 로그, RUM 이벤트 및 추적에 첨부됩니다. 기능 플래그, 실험 ID 또는 릴리스 채널처럼 여러 영역에 걸쳐 적용되는 컨텍스트에 사용하세요.

```csharp
DdSdk.AddAttribute("plan", "premium");
DdSdk.AddAttribute("experiment", "new-checkout-flow");

// Remove when the context no longer applies
DdSdk.RemoveAttribute("experiment");
```

### 사용자 정보 {#user-information}

`DdSdk.SetUserInfo`을 사용하여 현재 사용자의 모든 로그 라인에 사용자 식별 정보를 첨부합니다. 이렇게 하면 지원 티켓을 조사할 때 특정 사용자와 관련된 로그를 더 쉽게 분류할 수 있습니다.

```csharp
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

전체 속성에 관한 내용은 [사용자 세션 추적][4]을 참조하세요.

### 계정 정보 {#account-information}

B2B 애플리케이션에서는 `DdSdk.SetAccountInfo`을 사용하여 모든 로그에 계정 식별 정보를 첨부합니다. 사용자 정보 대신이 아니라 함께 사용하세요.

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });
```

## 사용자 지정 엔드포인트 {#custom-endpoint}

로컬 모의 서버, 온프레미스 Datadog 배포 또는 기업 프록시에 대해 테스트하려면 로그를 활성화할 때 `CustomEndpoint` 값을 전달합니다.

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});
```

나머지 SDK 트래픽도 프록시를 통해 라우팅해야 하는 경우 SDK 자체에서 `ProxyConfiguration` 항목을 구성합니다. [고급 구성 > 프록시 구성][5]을 참조하세요.

## 일괄 처리 수집 {#batch-collection}

모든 로그는 먼저 로컬 장치에 배치 단위로 저장됩니다. 각 배치는 intake 사양을 따릅니다. 네트워크를 사용할 수 있고 배터리 잔량이 충분하여 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않는 즉시 배치가 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다.

디스크의 데이터는 너무 오래되면 자동으로 삭제됩니다. 이렇게 하면 SDK가 너무 많은 디스크 공간을 사용하지 않게 됩니다.

데이터가 Datadog에 업로드되기 전에 애플리케이션의 캐시 디렉터리에 암호화되지 않은 일반 텍스트로 저장됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-maui
[2]: /ko/real_user_monitoring/setup/install/?platform=maui
[3]: /ko/logs/explorer
[4]: /ko/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=maui#set-user-information
[5]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui#proxy-configuration