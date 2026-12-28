---
aliases:
- /ko/tracing/setup_overview/setup/ios/
- /ko/tracing/setup/ios/
- /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/ios
code_lang: ios
code_lang_weight: 90
description: iOS 애플리케이션에서 트레이스를 수집하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: 소스 코드
  text: dd-sdk-ios 소스 코드
- link: tracing/visualization/
  tag: 설명서
  text: 서비스, 리소스, 트레이스 둘러보기
title: iOS 애플리케이션 트레이싱
type: multi-code-lang
---
[Datadog의 `dd-sdk-ios` 클라이언트 측 SDK][2]를 사용해 iOS 애플리케이션에서 Datadog으로 [트레이스][1]를 보내고 다음 기능을 활용하세요.

* 애플리케이션 내 다양한 작업을 위한 사용자 지정 [스팬][3]을 생성합니다.
* 각 스팬에 대한 로그를 개별적으로 보냅니다.
* 기본 속성을 사용하고 각 스팬에 사용자 지정 속성을 추가합니다.
* 자동 일괄 전송으로 최적화된 네트워크 사용을 활용합니다.

<div class="alert alert-info">Datadog은 iOS 애플리케이션에서 전송된 <strong>수집 및 인덱싱된</strong> 스팬에 대해 요금을 청구하지만, 해당 장치 자체에 대해서는 요금을 청구하지 않습니다. <a href="/account_management/billing/apm_tracing_profiler/">APM 청구 설명서</a>에서 자세한 내용을 확인하세요.</div>

**참고**: `dd-sdk-ios` 라이브러리는 미리 보기 버전으로 macOS 12 이상도 지원합니다. macOS에서는 Swift Package Manager를 사용하여 설치하세요. 자세한 내용은 [지원되는 버전][13]을 참조하세요.

## 설정 {#setup}

1. 사용 중인 패키지 관리자에 따라 라이브러리를 종속성으로 선언합니다. Swift Package Manager(SPM)를 권장합니다.
{{< tabs >}}
{{% tab "SPM(Swift Package Manager)" %}}
Apple의 Swift Package Manager를 사용하여 통합하려면 다음 항목을 `Package.swift`에 종속성으로 추가합니다.

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

프로젝트에서 다음 라이브러리를 연결합니다.

```
DatadogCore
DatadogTrace
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

[CocoaPods][4]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
pod 'DatadogCore'
pod 'DatadogTrace'
```

[4]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}
[Carthage][5]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
github "DataDog/dd-sdk-ios"
```

Xcode에서 다음 프레임워크를 연결합니다.

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogTrace.xcframework
```

[5]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}
2. 애플리케이션 컨텍스트와 [Datadog 클라이언트 토큰][2]으로 라이브러리를 초기화합니다. [Datadog API 키][3]로 `dd-sdk-ios` 라이브러리를 구성하면 해당 키가 iOS 애플리케이션의 IPA 바이트코드에서 클라이언트 측에 노출되므로, 보안상 클라이언트 토큰을 사용해야 합니다.

    클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][2]를 참조하세요.
{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .eu1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us3,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us5,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us1_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .us2_fed,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .ap2,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .uk1,
        service: "<service name>"
    ),
    trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                        trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}
GDPR 규정을 준수하려면 SDK 초기화 시 `trackingConsent` 값이 필요합니다.
`trackingConsent`에는 다음 값 중 하나를 지정할 수 있습니다.
    - `.pending`: SDK는 데이터 수집 및 일괄 처리를 시작하지만 Datadog으로 전송하지는 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
    - `.granted`: SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
    - `.notGranted`: SDK는 데이터를 수집하지 않아 로그, 트레이스 및 RUM 이벤트가 Datadog으로 전송되지 않습니다.

    To change the tracking consent value after the SDK is initialized, use the `Datadog.set(trackingConsent:)` API call.
    
    The SDK changes its behavior according to the new value. For example, if the current tracking consent is `.pending`:
    - If changed to `.granted`, the SDK send all current and future data to Datadog;
    - If changed to `.notGranted`, the SDK wipe all current data and stop collecting any future data.

    Before data is uploaded to Datadog, it is stored in cleartext in the cache directory (`Library/Caches`) of your [application sandbox][6]. The cache directory cannot be read by any other app installed on the device.

    When writing your application, enable development logs to log to console all internal messages in the SDK with a priority equal to or higher than the provided level.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}
3. Datadog SDK는 [OpenTracing][8] 및 [OpenTelemetry][12] 표준을 모두 구현합니다. 공유 OpenTracing `Tracer`을 `Tracer.shared()`로 구성하고 활성화합니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        networkInfoEnabled: true
    )
)

let tracer = Tracer.shared()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDTraceConfiguration *configuration = [[DDTraceConfiguration alloc] init];
configuration.networkInfoEnabled = YES;

[DDTrace enableWith:configuration];

DDTracer *tracer = [Tracer shared];
```
{{% /tab %}}
{{< /tabs >}}
4. 다음 메서드를 사용하여 코드를 계측합니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let span = tracer.startSpan(operationName: "<span_name>")
// do something you want to measure ...
// ... then, when the operation is finished:
span.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"<span_name>"];
// do something you want to measure ...
// ... then, when the operation is finished:
[span finish];
```
{{% /tab %}}
{{< /tabs >}}
5. (선택 사항) - 스팬 간의 자식-부모 관계를 설정합니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
let responseDecodingSpan = tracer.startSpan(
    operationName: "response decoding",
    childOf: networkRequestSpan.context // make it a child of `networkRequestSpan`
)
// ... decode HTTP response data ...
responseDecodingSpan.finish()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> responseDecodingSpan = [tracer startSpan:@"response decoding"
                                                            childOf:networkRequestSpan.context];
// ... decode HTTP response data ...
[responseDecodingSpan finish];
```
{{% /tab %}}
{{< /tabs >}}
6. (선택 사항) - 스팬에 추가 태그를 제공합니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.setTag(key: "http.url", value: url)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span setTag:@"http.url" value:url];
```
{{% /tab %}}
{{< /tabs >}}
7. (선택 사항) 스팬에 오류 첨부 - [표준 Open Tracing 로그 필드][9]를 사용하여 오류 정보를 기록하면 됩니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.log(
    fields: [
        OTLogFields.event: "error",
        OTLogFields.errorKind: "I/O Exception",
        OTLogFields.message: "File not found",
        OTLogFields.stack: "FileReader.swift:42",
    ]
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[span log:@{
    @"event": @"error",
    @"error.kind": @"I/O Exception",
    @"message": @"File not found",
    @"stack": @"FileReader.swift:42",
}];
```
{{% /tab %}}
{{< /tabs >}}
8. (선택 사항) 트레이스를 유지하거나 삭제하도록 강제하여 샘플링 결정을 재정의합니다. 예를 들어, 중요한 트랜잭션의 트레이스는 항상 유지하고 불필요한 반복 트레이스는 항상 삭제할 수 있습니다.

    수동으로 트레이스를 유지하려면:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.keepTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span keepTrace];
{{% /tab %}}
{{< /tabs >}}

    To manually drop a trace:
{{< tabs >}}
{{% tab "Swift" %}}

```swift
span.dropTrace()
```
{{% /tab %}}
{{% tab "Objective-C" %}}
[span dropTrace];
{{% /tab %}}
{{< /tabs >}}
    <div class="alert alert-danger">
        Always call <code>keepTrace()</code> or <code>dropTrace()</code> on a root span before child spans are created, and before any context propagation. Otherwise, the system can't ensure consistency, resulting in partial traces being ingested.
    </div>
9. (선택 사항) 예를 들어 프론트엔드에서 백엔드로 트레이스를 전파하는 등 환경 간에 트레이스를 분산하려면 수동으로 수행하거나 자동 계측을 사용할 수 있습니다. 두 경우 모두 모든 요청에 트레이스 컨텍스트를 삽입하거나 샘플링된 요청에만 삽입하도록 선택할 수 있습니다. 기본적으로 100% 샘플링이 적용됩니다.

    * 트레이스를 수동으로 전파하려면 `URLRequest` 헤더에 스팬 컨텍스트를 삽입합니다.
{{< tabs >}}
{{% tab "Swift" %}}

```swift
var request: URLRequest = ... // the request to your API

let span = tracer.startSpan(operationName: "network request")
let traceContextInjection = ... // either `.all` or `.sampled`

let headersWriter = HTTPHeadersWriter(traceContextInjection: traceContextInjection)
tracer.inject(spanContext: span.context, writer: headersWriter)

for (headerField, value) in headersWriter.traceHeaderFields {
    request.addValue(value, forHTTPHeaderField: headerField)
}
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
id<OTSpan> span = [tracer startSpan:@"network request"];
DDTraceContextInjection traceContextInjection = ...; // either `DDTraceContextInjectionAll` or `DDTraceContextInjectionSampled`
DDHTTPHeadersWriter *headersWriter = [[DDHTTPHeadersWriter alloc] initWithTraceContextInjection:traceContextInjection];

NSError *error = nil;
[tracer inject:span.context
        format:OT.formatTextMap
    carrier:headersWriter
        error:&error];

for (NSString *key in headersWriter.traceHeaderFields) {
    NSString *value = headersWriter.traceHeaderFields[key];
    [request addValue:value forHTTPHeaderField:key];
}
```
{{% /tab %}}
{{< /tabs >}}
이렇게 하면 요청에 추가 트레이싱 헤더가 설정되어 백엔드에서 요청을 추출하고 분산 트레이싱을 계속할 수 있습니다. 요청이 완료되면 완료 핸들러 내에서 `span.finish()` 호출을 수행하세요. 백엔드도 [Datadog APM & Distributed Tracing][10]으로 계측된 경우, 전체 프론트엔드-백엔드 트레이스가 Datadog 대시보드에 표시됩니다.

    * To automatically trace all network requests made to the given hosts, specify the `firstPartyHosts` array in the Trace configuration with `urlSessionTracking`. Each entry accepts a plain hostname (for example, `"example.com"`) or a wildcard pattern with a single `*` (for example, `"*.example.com"`):
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogTrace

Trace.enable(
    with: Trace.Configuration(
        urlSessionTracking: Trace.Configuration.URLSessionTracking(
            firstPartyHostsTracing: .trace(hosts: ["example.com", "api.yourdomain.com", "*.api.yourdomain.com"])
        )
    )
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogObjc;

DDTraceFirstPartyHostsTracing *firstPartyHosts = [DDTraceFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com", @"api.yourdomain.com"]
                                                                                            sampleRate: 20];

DDTraceURLSessionTracking *urlSessionTracking = [DDTraceURLSessionTracking alloc] initWithFirstPartyHostsTracing:firstPartyHosts];
DDTraceConfiguration *configuration = [[DDTraceConfiguration] alloc] init];
[configuration setURLSessionTracking:urlSessionTracking];

[DDTrace enableWith:configuration];
```
{{% /tab %}}
{{< /tabs >}}
이는 `example.com` 및 `api.yourdomain.com` 호스트(예: `https://api.yourdomain.com/v2/users` 또는 `https://subdomain.example.com/image.png`)에 대한 모든 요청을 자동으로 트레이싱합니다.

    _(Optional)_ For **more accurate trace timings**, enable `URLSessionInstrumentation` for your delegate type:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(
        delegateClass: <YourSessionDelegate>.self
    )
)

let session = URLSession(
    configuration: .default,
    delegate: <YourSessionDelegate>(),
    delegateQueue: nil
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                        delegate:[[<YourSessionDelegate> alloc] init]
                                                    delegateQueue:nil];
```
{{% /tab %}}
{{< /tabs >}}

**참고**:
- 트레이싱 자동 계측은 `URLSession` 스위즐링을 사용하며 옵트인 방식입니다. `urlSessionTracking` 및 `firstPartyHosts` 구성을 지정하지 않으면 스위즐링이 적용되지 않습니다.
- 트레이싱은 `URLSessionInstrumentation` 없이도 자동으로 작동하지만, 이를 활성화하면 트레이스 타이밍이 좀 더 정확합니다.

## 일괄 처리 수집 {#batch-collection}

모든 스팬은 먼저 로컬 장치에 일괄 저장됩니다. 각 배치는 intake 사양을 따릅니다. 네트워크를 사용할 수 있고 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않을 만큼 배터리 잔량이 충분하면 주기적으로 전송됩니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

따라서 사용자가 오프라인 중에 애플리케이션을 열어도 데이터 손실이 없습니다.

SDK가 디스크 공간을 많이 차지하지 않도록 오래된 디스크 데이터는 자동으로 삭제됩니다.

## 초기화 {#initialization}

Tracer를 생성할 때 `Trace.Configuration`의 다음 속성을 사용할 수 있습니다.

| 메서드 | 설명 |
|---|---|
| `bundleWithRumEnabled` | `true`로 설정하면 현재 RUM View 정보로 스팬을 보강할 수 있습니다. 이를 통해 RUM 탐색기에서 특정 View 수명 주기에 생성된 모든 스팬을 확인할 수 있습니다. |
| `customEndpoint` | 사용자 지정 서버로 트레이스를 전송할 URL을 설정합니다. |
| `eventMapper` | 스팬 이벤트를 전송하기 전에 수정할 매퍼를 설정합니다. |
| `networkInfoEnabled` | `true`로 설정하면 네트워크 연결 정보(연결 가능 상태, 연결 유형, 이동통신사 이름 등)로 트레이스를 보강할 수 있습니다.|
| `sampleRate` | 수집할 트레이스의 백분율을 정의하려면 `0-100` 값을 설정합니다. |
| `service` | `service`의 값을 설정합니다. |
| `tags` | Tracer를 통해 생성된 스팬에 추가할 `<KEY>:<VALUE>` 태그 쌍을 설정합니다. |
| `urlSessionTracking` | 네트워크 요청에 대한 자동 트레이싱을 구성하려면 이를 설정합니다. 이는 퍼스트 파티 호스트, 샘플링 비율, 트레이스 컨텍스트 주입 전략을 정의합니다. `RUM`과 같은 다른 기능에서 이미 구성한 경우에는 이 값을 설정하지 마세요. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ko/tracing/visualization/#trace
[2]: https://github.com/DataDog/dd-sdk-ios
[3]: https://docs.datadoghq.com/ko/tracing/visualization/#spans
[6]: https://docs.datadoghq.com/ko/account_management/api-app-keys/#client-tokens
[7]: https://docs.datadoghq.com/ko/account_management/api-app-keys/#api-keys
[8]: https://opentracing.io
[9]: https://github.com/opentracing/specification/blob/master/semantic_conventions.md#log-fields-table
[10]: https://docs.datadoghq.com/ko/tracing/
[11]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[12]: /ko/tracing/trace_collection/custom_instrumentation/client-side/ios/otel
[13]: /ko/real_user_monitoring/setup/install/?platform=ios#supported-versions