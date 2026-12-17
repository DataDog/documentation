<!--
This partial contains advanced configuration instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][1]을 따르거나 [.NET MAUI RUM 설정 설명서][2]를 참조하세요.

## 작업 추적 {% #track-operations %}

작업 API를 사용하여 결제, 파일 업로드 또는 온보딩 시퀀스와 같은 다단계 흐름을 추적하세요. 작업은 여러 뷰에 걸쳐 지속됩니다.

```csharp
// Start the operation
DdRum.StartOperation(
    "checkout",
    operationKey: "op-1",
    new Dictionary<string, object> { { "step", "payment" } });

// On success
DdRum.SucceedOperation("checkout", operationKey: "op-1");

// On failure
DdRum.FailOperation(
    "checkout",
    OperationFailure.Error,
    operationKey: "op-1",
    new Dictionary<string, object> { { "error_code", 500 } });
```

자세한 내용은 [중요 작업 추적][3]을 참조하세요.

## 프록시 구성 {% #proxy-configuration %}

모든 SDK 트래픽을 프록시를 통해 라우팅하려면 SDK를 초기화할 때 `ProxyConfiguration`를 전달하세요.

```csharp
DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    ProxyConfiguration = new ProxyConfiguration
    {
        Type = ProxyType.Http,
        Address = "proxy.example.com",
        Port = 8080,
        Username = "user",       // optional, HTTP/HTTPS only
        Password = "password"    // optional, HTTP/HTTPS only
    }
});
```

지원되는 프록시 유형: `Http`, `Https`, `Socks`. 인증은 HTTP 및 HTTPS 프록시에서만 지원됩니다.

동일한 구성을 JSON 파일에서 로드할 수 있습니다.

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "ProxyConfiguration": {
    "Type": "Http",
    "Address": "proxy.example.com",
    "Port": 8080,
    "Username": "user",
    "Password": "password"
  }
}
```

## 사용자 지정 엔드포인트 {% #custom-endpoints %}

로컬 모의 서버, 온프레미스 Datadog 배포 또는 기업 프록시를 대상으로 테스트할 때 Logs 및 Traces 기능을 활성화하면서 사용자 지정 엔드포인트를 지정할 수 있습니다.

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});

DdTrace.Enable(new DdTraceConfiguration
{
    CustomEndpoint = "https://traces-proxy.example.com/v1/input"
});
```

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 컨텍스트, 사용자 정보 등을 추가하려면 [RUM 데이터 보강][4]을 참조하세요.

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ko/real_user_monitoring/setup/install/?platform=maui
[3]: /ko/real_user_monitoring/track_critical_operations/
[4]: /ko/real_user_monitoring/enrich_rum_data/
