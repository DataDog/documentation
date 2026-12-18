## 네트워크 요청 자동 추적 {% #automatically-track-network-requests %}

RUM을 `urlSessionTracking` 구성으로 활성화하면 네트워크 요청이 자동으로 추적됩니다.

### (선택 사항) 상세 타이밍 분석 활성화 {% #optional-enable-detailed-timing-breakdown %}

상세한 타이밍 분석(DNS 확인, SSL 핸드셰이크, 첫 바이트 수신까지 걸린 시간, 연결 시간, 다운로드 소요 시간)을 원하는 경우, delegate 유형에 맞는 `URLSessionInstrumentation`을 활성화하세요.

{% tabs %}
{% tab label="Swift" %}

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

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDURLSessionInstrumentationConfiguration *config = [[DDURLSessionInstrumentationConfiguration alloc] initWithDelegateClass:[<YourSessionDelegate> class]];
[DDURLSessionInstrumentation enableDurationBreakdownWithConfiguration:config];

NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration]
                                                      delegate:[[<YourSessionDelegate> alloc] init]
                                                 delegateQueue:nil];
```

{% /tab %}
{% /tabs %}

**참고**:
- `URLSessionInstrumentation`에는 `URLSession` delegate 클래스에 대한 액세스가 필요합니다. 세션 delegate를 노출하지 않는 타사 라이브러리의 경우, [네트워크 요청을 수동으로 추적](#manually-track-network-requests)하세요.
- `URLSessionInstrumentation` 없이도 네트워크 요청은 계속 추적됩니다. 활성화하면 성능 분석을 위한 상세 타이밍 분석이 제공됩니다.
- 등록된 delegate 모드(`URLSessionInstrumentation.enableDurationBreakdown`)에서는 `resourceAttributesProvider`에 전달되는 `data` 매개변수에 제약 조건이 적용됩니다. 자세한 내용은 아래를 참조하세요.
- URL 추적을 제외하려면 `disallowList`을 사용하세요([RUM 리소스 추적에서 URL 제외](#exclude-urls-from-rum-resource-tracking) 참조). 사용자 지정 로직으로 리소스 이벤트를 수정하거나 삭제하려면 `resourceEventMapper`를 사용하세요([RUM 이벤트 수정 또는 삭제](/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios) 참조).
- 리소스가 장치의 로컬 캐시에서 제공되는 경우 `resource.delivery_type: "cache"`으로 보고됩니다(SDK 버전 3.18.0 이상; 이전 버전에서는 `resource.local_cache_hit: true`로 보고됨)([리소스 속성](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes) 참조). 이 신호는 자동 계측과 완료 핸들러 스위즐링을 사용할 때가 아니라, 등록된 delegate 계측 모드에서만 사용할 수 있습니다.

{% alert level="info" %}
delegate 유지에 주의하세요.
Datadog 계측은 직접적으로 메모리 누수를 일으키지 않지만, `URLSession` delegate에 의존합니다. [Apple 문서](https://developer.apple.com/documentation/foundation/urlsession/init(configuration:delegate:delegatequeue:)#parameters)에 따르면 다음과 같습니다.
"세션 객체는 앱이 종료되거나 명시적으로 세션을 무효화할 때까지 delegate에 대한 강한 참조를 유지합니다. `invalidateAndCancel()` 또는 `finishTasksAndInvalidate()` 메서드를 호출하여 세션을 무효화하지 않으면 앱이 종료될 때까지 메모리가 누수됩니다."
메모리 누수를 방지하려면 더 이상 필요하지 않은 `URLSession` 인스턴스를 반드시 무효화하세요.
{% /alert %}

앱에서 계측하려는 delegate 유형이 여러 개 있는 경우, 각 delegate 유형마다 `URLSessionInstrumentation.enableDurationBreakdown(with:)`를 호출할 수 있습니다.

또한 `urlSessionTracking`을 사용하여 퍼스트파티 호스트를 구성할 수 있습니다. 이렇게 하면 지정된 도메인과 일치하는 리소스를 RUM에서 "퍼스트파티"로 분류하고, Tracing 기능이 활성화된 경우 백엔드로 추적 정보를 전파합니다. 네트워크 트레이스는 조정 가능한 샘플링 비율로 수집됩니다. 기본적으로 트레이스의 100%가 샘플링됩니다.

각 항목은 일반 호스트 이름(예: `"example.com"`) 또는 단일 `*`이 포함된 와일드카드 패턴(예: `"*.example.com"` 또는 `"preview-*.example.com"`)을 허용합니다. 유효하지 않은 항목은 경고와 함께 삭제됩니다.

예를 들어, `example.com`을 퍼스트파티 호스트로 구성하고 RUM과 Tracing 기능을 모두 활성화할 수 있습니다.

{% tabs %}
{% tab label="Swift" %}

```swift

import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
    uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        firstPartyHostsTracing: .trace(hosts: ["example.com"], sampleRate: 20)
    )
  )
)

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

이렇게 하면 계측된 `session`을 통해 전송되는 모든 요청이 추적됩니다. `example.com` 도메인과 일치하는 요청은 '퍼스트파티'로 표시되며, 추적 정보가 백엔드로 전송되어 [RUM 리소스와 트레이스를 연결](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=ios)합니다.
{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
DDRUMURLSessionTracking *urlSessionTracking = [DDRUMURLSessionTracking new];
[urlSessionTracking setFirstPartyHostsTracing:[[DDRUMFirstPartyHostsTracing alloc] initWithHosts:@[@"example.com"] sampleRate:20]];
[configuration setURLSessionTracking:urlSessionTracking];

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

리소스에 사용자 지정 속성을 추가하려면 RUM을 활성화할 때 `URLSessionTracking.resourceAttributesProvider` 옵션을 사용하세요. 속성 제공 클로저를 설정하면 추적된 리소스에 추가 속성을 반환할 수 있습니다.

예를 들어, RUM 리소스에 HTTP 요청 및 응답 헤더를 추가할 수 있습니다.

```swift
RUM.enable(
  with: RUM.Configuration(
    ...
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        resourceAttributesProvider: { request, response, data, error in
            return [
                "request.headers" : redactedHeaders(from: request),
                "response.headers" : redactedHeaders(from: response)
            ]
        }
    )
  )
)
```

**참고**: `data`은 완료 핸들러가 없는 작업(예: async/await)이나 다운로드 작업과 같이 응답 크기와 관련 없는 이유로 `nil`될 수 있습니다. 등록된 delegate 모드(`URLSessionInstrumentation.enableDurationBreakdown` 사용 시)에서는 이러한 경우 `data`이 추가로 `nil`됩니다.
- 미디어 응답(`image/*`, `video/*`, `audio/*`, `application/octet-stream`): 본문은 절대 버퍼링되지 않습니다.
- 본문이 512 KB를 초과하는 기타 유형의 응답—버퍼링된 데이터는 잘리지 않고 완전히 삭제됩니다.

### 리소스 헤더 캡처 {% #capture-resource-headers %}

[네트워크 요청을 자동으로 추적](#automatically-track-network-requests)할 때 `RUM.Configuration.URLSessionTracking`에서 `trackResourceHeaders`을 설정하여 RUM 리소스에서 HTTP 요청 및 응답 헤더를 캡처할 수 있습니다. 이 옵션은 기본적으로 비활성화되어 있습니다.

캡처된 헤더는 RUM 리소스 이벤트의 `resource.request.headers` 및 `resource.response.headers` 아래에 표시되며 RUM 탐색기에서 쿼리할 수 있습니다.

`.defaults`을 사용하여 미리 정의된 공통 헤더 세트를 캡처하세요.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .defaults
    )
  )
)
```

`.defaults`을 사용하면 다음 헤더가 캡처됩니다.

| 방향 | 헤더 |
|-----------|---------|
| 요청 | `cache-control`, `content-type` |
| 응답 | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

기본값 외에 추가 헤더를 캡처하려면 `.matchHeaders`과 함께 `.custom`을 사용하세요. 예를 들어, 요청과 응답 모두에서 `x-request-id` 및 `x-datadog-trace`을 추가로 캡처하려면 다음과 같이 합니다.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        trackResourceHeaders: .custom([
            .defaults,
            .matchHeaders(["x-request-id", "x-datadog-trace"])
        ])
    )
  )
)
```

**참고**: 민감한 헤더(토큰, API 키, 쿠키 등)는 명시적으로 나열되더라도 자동으로 필터링됩니다.

요청을 추적하지 않으려면 위임 유형에 대해 URLSessionInstrumentation을 비활성화합니다.

{% tabs %}
{% tab label="Swift" %}

```swift
URLSessionInstrumentation.disable(delegateClass: <YourSessionDelegate>.self)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDURLSessionInstrumentation disableWithDelegateClass:[<YourSessionDelegate> class]];
```

{% /tab %}
{% /tabs %}

### RUM 리소스 추적에서 URL 제외 {% #exclude-urls-from-rum-resource-tracking %}

[네트워크 요청을 자동으로 추적](#automatically-track-network-requests)할 때, `RUM.Configuration.URLSessionTracking`에 `disallowList`을 설정하여 RUM 리소스 추적에서 특정 URL을 제외할 수 있습니다. 이 매개변수를 사용하여 상태 확인이나 폴링 요청과 같이 노이즈가 많거나 가치가 낮은 엔드포인트를 제외하세요.

SDK는 각 패턴을 쿼리 문자열을 포함한 전체 요청 URL과 대조합니다. `*`가 없는 패턴은 URL과 정확히 일치해야 합니다. 패턴에는 하나 이상의 `*` 와일드카드가 포함될 수 있습니다. 각 `*`은 `/`를 포함한 모든 문자 시퀀스와 일치하므로, 패턴이 단일 경로 세그먼트로 제한되지 않습니다.

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    urlSessionTracking: RUM.Configuration.URLSessionTracking(
        disallowList: ["https://api.example.com/health", "https://example.com/api/*/status"]
    )
  )
)
```

**참고**: SDK는 `disallowList`의 패턴과 일치하는 URL에 대해 RUM 리소스를 생성하지 않습니다. 또한 해당 리소스에서 APM 스팬을 재구성하지 않습니다. URL이 `disallowList` 및 `firstPartyHostsTracing` 모두와 일치하는 경우 `disallowList`이 우선합니다.

### Apollo 계측 {% #apollo-instrumentation %}

iOS 앱에서 Apollo를 계측하면 GraphQL 오류와 성능에 대한 RUM 가시성을 확보할 수 있습니다. GraphQL 요청은 모두 단일 엔드포인트로 전송되며, 오류가 발생해도 200 OK를 반환하는 경우가 많아 기본 HTTP 계측만으로는 컨텍스트가 부족합니다. 이 계측을 통해 RUM이 Operation 이름, Operation 유형, 변수(및 선택적으로 페이로드)를 캡처할 수 있습니다. 이를 통해 각 네트워크 요청에 대한 보다 상세한 컨텍스트를 제공합니다.

이 통합은 Apollo iOS 1.0+와 Apollo iOS 2.0+를 모두 지원합니다. 사용 중인 Apollo iOS 버전에 맞춰 아래 지침을 따르세요.

Datadog iOS RUM으로 RUM 모니터링 1. [설정](/real_user_monitoring/setup/install/?platform=ios).

2. 애플리케이션의 `Package.swift` 파일에 다음을 추가합니다.

   ```swift
   dependencies: [
       // For Apollo iOS 1.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "1.0.0"))

       // For Apollo iOS 2.0+
       .package(url: "https://github.com/DataDog/dd-sdk-ios-apollo-interceptor", .upToNextMajor(from: "2.0.0"))
   ]
   ```

   또는 Xcode를 사용하여 추가할 수도 있습니다.
   1. **File** → **Add Package Dependencies**로 이동합니다.
   2. 리포지토리 URL `https://github.com/DataDog/dd-sdk-ios-apollo-interceptor`을 입력합니다.
   3. Apollo 주 버전에 맞는 패키지 버전을 선택하세요(Apollo iOS 1.0+의 경우 `1.x.x`, Apollo iOS 2.0+의 경우 `2.x.x` 선택).

3. Apollo iOS 버전에 따라 네트워크 계측을 설정합니다.

{% tabs %}
{% tab label="Apollo iOS 1.0+" %}
Apollo의 내장 URLSessionClient를 위한 네트워크 계측을 설정합니다.

```swift
import Apollo

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: URLSessionClient.self))
```

Datadog 인터셉터를 Apollo Client 설정에 추가합니다.

```swift
import Apollo
import DatadogApollo

class CustomInterceptorProvider: DefaultInterceptorProvider {
    override func interceptors<Operation: GraphQLOperation>(for operation: Operation) -> [ApolloInterceptor] {
        var interceptors = super.interceptors(for: operation)
        interceptors.insert(DatadogApolloInterceptor(), at: 0)
        return interceptors
    }
}
```

{% /tab %}
{% tab label="Apollo iOS 2.0+" %}
제공된 `DatadogApolloDelegate` 및 `DatadogApolloURLSession`를 사용하여 네트워크 계측을 구성합니다.

```swift
import Apollo
import DatadogApollo
import DatadogCore

// Create the Datadog delegate
let delegate = DatadogApolloDelegate()

// Create the custom URLSession wrapper
let customSession = DatadogApolloURLSession(
    configuration: .default,
    delegate: delegate
)

// Enable Datadog instrumentation for the delegate
URLSessionInstrumentation.enableDurationBreakdown(
    with: .init(delegateClass: DatadogApolloDelegate.self)
)

// Configure Apollo Client with the custom session
let networkTransport = RequestChainNetworkTransport(
    urlSession: customSession,
    interceptorProvider: NetworkInterceptorProvider(),
    store: store,
    endpointURL: url
)
```

Datadog 인터셉터로 인터셉터 제공자를 생성합니다.

```swift
import Apollo
import DatadogApollo

struct NetworkInterceptorProvider: InterceptorProvider {
    func graphQLInterceptors<Operation>(for operation: Operation) -> [any GraphQLInterceptor] where Operation : GraphQLOperation {
        return [DatadogApolloInterceptor()] + DefaultInterceptorProvider.shared.graphQLInterceptors(for: operation)
    }
}
```

{% /tab %}
{% /tabs %}

이렇게 하면 Datadog RUM이 요청에서 작업 유형, 이름, 변수, 페이로드(선택 사항)를 자동으로 추출하여 GraphQL 요청 RUM 리소스를 강화할 수 있습니다.

{% alert level="info" %}
- 이 통합은 Apollo iOS 버전 `1.0+` 및 `2.0+`를 지원합니다.
- `query` 및 `mutation` 유형의 작업은 추적되지만, `subscription` 작업은 추적되지 않습니다.
- GraphQL 페이로드 전송은 기본적으로 비활성화되어 있습니다. 이를 활성화하려면 `DatadogApolloInterceptor` 생성자에서 `sendGraphQLPayloads` 플래그를 다음과 같이 설정합니다.

  ```swift
  let datadogInterceptor = DatadogApolloInterceptor(sendGraphQLPayloads: true)
  ```
  
{% /alert %}

## 네트워크 요청 수동 추적 {% #manually-track-network-requests %}

[리소스 자동 추적](#automatically-track-network-requests) 외에도, 네트워크 요청이나 서드파티 제공자 API와 같은 특정 커스텀 리소스를 추적할 수 있습니다. 이는 `URLSession` 델리게이트를 노출하지 않는 서드파티 라이브러리에 권장되는 접근 방식입니다. RUM 리소스를 수동으로 수집하려면 `RUMMonitor.shared()`에서 다음 메서드를 사용합니다.

- `.startResource(resourceKey:request:)`
- `.stopResource(resourceKey:response:)`
- `.stopResourceWithError(resourceKey:error:)`
- `.stopResourceWithError(resourceKey:message:)`

예를 들면 다음과 같습니다.

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

// in your network client:

let rum = RUMMonitor.shared()

rum.startResource(
    resourceKey: "resource-key",
    request: request
)

rum.stopResource(
    resourceKey: "resource-key",
    response: response
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
// in your network client:

[[DDRUMMonitor shared] startResourceWithResourceKey:@"resource-key"
                                            request:request
                                         attributes:@{}];

[[DDRUMMonitor shared] stopResourceWithResourceKey:@"resource-key"
                                          response:response
                                              size:nil
                                        attributes:@{}];
```

{% /tab %}
{% /tabs %}

**참고**: 두 호출에서 `resourceKey`에 사용되는 `String`은 호출하는 리소스마다 고유해야 합니다. 이는 RUM iOS SDK가 리소스의 시작과 완료를 일치시키기 위해 필요합니다.

자세한 내용과 사용 가능한 옵션은 [GitHub의 `RUMMonitorProtocol`][1]을 참조하세요.

수집된 속성에 대한 자세한 내용은 [수집된 데이터](/real_user_monitoring/setup/data_collected/?platform=ios#resource-attributes)를 참조하세요.

[1]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
