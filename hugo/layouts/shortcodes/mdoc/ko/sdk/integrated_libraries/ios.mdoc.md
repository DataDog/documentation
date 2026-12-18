<!--
This partial contains integrated libraries content for the iOS SDK.
It can be included in the iOS SDK integrated libraries page or in the unified client_sdks view.
-->

이 페이지는 Apple 플랫폼 애플리케이션에 사용할 수 있는 통합 라이브러리 목록을 제공합니다.

## Alamofire {% #alamofire %}

`3.7.0` 버전부터 RUM iOS SDK는 `urlSessionTracking` 구성으로 RUM을 활성화한 후 [Alamofire][1] 요청을 자동으로 추적합니다.

1. [Setup][2] 가이드를 따라 RUM 모니터링을 구성하세요.
2. _(선택 사항)_ **상세한 소요 시간 분석** (DNS 조회, SSL 핸드셰이크, 첫 바이트 수신까지의 시간, 연결 시간, 다운로드 소요 시간)을 확인하려면 `Alamofire.SessionDelegate`에 `URLSessionInstrumentation`을 활성화하세요.

```swift
import Alamofire
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Alamofire.SessionDelegate.self))
```
샘플링 속도, 분산 추적, 추적된 RUM 리소스에 사용자 지정 속성 추가에 대한 자세한 내용은 [Track Network Requests][4]를 참조하세요.

## Apollo GraphQL {% #apollo-graphql %}

`3.7.0` 버전부터 RUM iOS SDK는 `urlSessionTracking` 구성으로 RUM을 활성화한 후 [Apollo GraphQL][3] 요청을 자동으로 추적합니다.

1. [Setup][2] 가이드를 따라 RUM 모니터링을 구성하세요.
2. _(선택 사항)_ **상세한 소요 시간 분석** (DNS 조회, SSL 핸드셰이크, 첫 바이트 수신까지의 시간, 연결 시간, 다운로드 소요 시간)을 확인하려면 `Apollo.URLSessionClient`에 `URLSessionInstrumentation`을 활성화하세요.

```swift
import Apollo
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: Apollo.URLSessionClient.self))
```

샘플링 속도, 분산 추적, 추적된 RUM 리소스에 사용자 지정 속성 추가에 대한 자세한 내용은 [Track Network Requests][4]를 참조하세요.

Datadog Apollo 인터셉터를 사용하는 고급 Apollo 통합에 대한 자세한 내용은 [Datadog Apollo interceptor package][7] 및 [Apollo 계측][8]을 참조하세요.

## SDWebImage {% #sdwebimage %}

`3.7.0` 버전부터 RUM iOS SDK는 `urlSessionTracking` 구성으로 RUM을 활성화한 후 [SDWebImage][5] 요청을 자동으로 추적합니다.

1. [Setup][2] 가이드를 따라 RUM 모니터링을 구성하세요.
2. _(선택 사항)_ **상세한 소요 시간 분석** (DNS 조회, SSL 핸드셰이크, 첫 바이트 수신까지의 시간, 연결 시간, 다운로드 소요 시간)을 확인하려면 `SDWebImageDownloader`에 `URLSessionInstrumentation`을 활성화하세요.

```swift
import SDWebImage
import DatadogRUM

URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: SDWebImageDownloader.self as! URLSessionDataDelegate.Type))
```
샘플링 속도, 분산 추적, 추적된 RUM 리소스에 사용자 지정 속성 추가에 대한 자세한 내용은 [Track Network Requests][4]를 참조하세요.

## OpenAPI Generator {% #openapi-generator %}

`3.7.0` 버전부터 RUM iOS SDK는 `urlSessionTracking` 구성으로 RUM을 활성화한 후 [OpenAPI Generator][6] 요청을 자동으로 추적합니다.

**상세한 소요 시간 분석**(DNS 조회, SSL 핸드셰이크, 첫 바이트 수신까지 걸리는 시간, 연결 시간, 다운로드 소요 시간)을 확인하려면 다음 단계를 따르세요.

1. [Setup][2] 가이드를 따라 RUM 모니터링을 구성하세요.
2. 더미 `URLSessionDataDelegate`를 생성하세요.
3. `EmptySessionDelegate`에 대해 `URLSessionInstrumentation`을 활성화하세요.
4. 더미 `URLSessionDataDelegate`로 `URLSession`를 구성하세요.
5. `.buffered` 처리 모드로 OpenAPI 클라이언트를 생성하세요.

```swift
import DatadogRUM
import OpenAPIRuntime
import OpenAPIURLSession

// Dummy delegate
class EmptySessionDelegate: NSObject, URLSessionDataDelegate {}

// Create `URLSession` with your delegate
let delegate = EmptySessionDelegate()
let urlSession = URLSession(configuration: .default, delegate: delegate, delegateQueue: nil)

// Enable instrumentation for your delegate class
URLSessionInstrumentation.enableDurationBreakdown(with: .init(delegateClass: EmptySessionDelegate.self))

// Create transport with `.buffered` processing mode (required for proper instrumentation)
let transport = URLSessionTransport(configuration: .init(
    session: urlSession,
    httpBodyProcessingMode: .buffered
))

// Create the OpenAPI client
bufferedClient = Client(
    serverURL: try! Servers.Server1.url(),
    transport: transport
)
```
샘플링 속도, 분산 추적, 추적된 RUM 리소스에 사용자 지정 속성 추가에 대한 자세한 내용은 [Track Network Requests][4]를 참조하세요.

[1]: https://github.com/Alamofire/Alamofire
[2]: /ko/real_user_monitoring/setup/install/?platform=ios
[3]: https://github.com/apollographql/apollo-ios
[4]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[5]: https://github.com/SDWebImage/SDWebImage
[6]: https://github.com/OpenAPITools/openapi-generator
[7]: https://github.com/DataDog/dd-sdk-ios-apollo-interceptor
[8]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#apollo-instrumentation
