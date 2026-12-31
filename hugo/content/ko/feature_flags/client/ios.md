---
aliases:
- /ko/feature_flags/setup/ios/
description: iOS 및 tvOS 애플리케이션에 맞춰 Datadog Feature Flags를 설정합니다.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: /real_user_monitoring/ios/
  tag: 설명서
  text: iOS 및 tvOS 모니터링
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: 가이드
  text: Feature Flag SDK 트래픽 프록시
title: iOS 및 tvOS Feature Flags
---
## 개요 {#overview}

이 페이지에서는 Datadog Feature Flags SDK를 사용하여 iOS 또는 tvOS 애플리케이션을 계측하는 방법을 설명합니다. Datadog 기능 플래그는 앱의 기능 가용성을 원격으로 제어하고, 안전하게 실험하며, 새로운 경험을 안심하고 제공할 수 있는 통합된 방법을 제공합니다.

이 가이드에서는 SDK를 설치 및 활성화하고 `FlagsClient`를 생성 및 사용하며 고급 옵션을 구성하는 방법을 설명합니다.

## 설치 {#installation}

프로젝트의 종속성으로 `DatadogFlags`를 선언합니다. 권장되는 설치 방법은 SPM(Swift Package Manager)입니다.

{{< tabs >}}
{{% tab "SPM(Swift Package Manager)" %}}
Apple의 Swift Package Manager를 사용하여 Datadog Feature Flags SDK를 설치하려면 다음을 종속 항목으로 `Package.swift` 파일에 추가합니다.

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
{{< /code-block >}}

프로젝트에서 다음 라이브러리를 연결합니다.

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}
{{% /tab %}}

{{% tab "CocoaPods" %}}
[CocoaPods][1]를 사용하여 Datadog Feature Flags SDK를 설치하려면 `Podfile`에 다음 포드를 선언합니다.

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}

[1]: https://cocoapods.org/
{{% /tab %}}

{{% tab "Carthage" %}}
[Carthage][1]를 사용하여 Datadog Feature Flags SDK를 설치하려면 `dd-sdk-ios`에 `Cartfile`을 추가합니다.

{{< code-block lang="swift" >}}
github "DataDog/dd-sdk-ios"
{{< /code-block >}}

**참고**: Datadog은 사전 구축된 Carthage 바이너리를 제공하지 않습니다. 즉, Carthage가 소스에서 SDK를 빌드합니다. SDK를 빌드하고 통합하려면 다음을 실행합니다.

{{< code-block lang="bash" >}}
carthage bootstrap --use-xcframeworks --no-use-binaries
{{< /code-block >}}

빌드 후 다음 XCFramework를 Xcode 프로젝트에 추가합니다({{< ui >}}Frameworks, Libraries, and Embedded Content{{< /ui >}} 섹션).

{{< code-block lang="swift" >}}
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogFlags.xcframework
{{< /code-block >}}

[1]: https://github.com/Carthage/Carthage
{{% /tab %}}
{{< /tabs >}}

## SDK 초기화 {#initialize-the-sdk}

앱 수명 주기에서 가능한 한 빨리, 일반적으로 `application(_:didFinishLaunchingWithOptions:)`(또는 SwiftUI 앱의 경우 `@UIApplicationDelegateAdaptor`)에서 Datadog을 초기화합니다. 이렇게 하면 모든 기능 플래그 평가 및 텔레메트리가 올바르게 캡처됩니다. 클라이언트 토큰을 생성하려면 [클라이언트 토큰][2]을 참조하세요.

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)
```

## 플래그 활성화{#enable-flags}

Datadog을 초기화한 후, `Flags`를 활성화하여 현재 Datadog iOS SDK 인스턴스에 연결하고 클라이언트 생성 및 플래그 평가를 준비합니다.

{{< code-block lang="swift" >}}
import DatadogFlags

Flags.enable()
{{< /code-block >}}

구성 객체를 전달할 수도 있습니다. [고급 구성](#advanced-configuration)을 참조하세요.

## 클라이언트 생성 및 가져오기{#create-and-retrieve-a-client}

일반적으로 클라이언트는 앱 시작 중에 한 번 생성합니다.

{{< code-block lang="swift" >}}
FlagsClient.create() // Creates the default client
{{< /code-block >}}

동일한 클라이언트는 앱 내 어디에서나 검색할 수 있습니다.

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared() // Retrieves the "default" client
{{< /code-block >}}

`name` 파라미터를 제공하여 여러 클라이언트를 생성하고 검색할 수도 있습니다.

{{< code-block lang="swift" >}}
FlagsClient.create(name: "checkout")
let flagsClient = FlagsClient.shared(named: "checkout")
{{< /code-block >}}

<div class="alert alert-info">같은 이름이 지정된 클라이언트가 이미 존재하는 경우 기존 인스턴스가 재사용됩니다.</div>

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

`FlagsEvaluationContext`를 사용하여 플래그 평가가 적용되는 사람 및 대상을 정의합니다. 평가 컨텍스트에는 반환할 플래그 변형을 결정하는 데 사용되는 사용자 또는 세션 정보가 포함됩니다. 플래그를 평가하기 전에 이 메서드를 호출하여 적절한 타겟팅을 보장할 수 있습니다.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본값이어야 합니다. 중첩된 객체나 배열은 전달하지 않습니다. 컨텍스트에 중첩된 객체나 배열이 포함된 경우, 플래그 할당 요청이 실패하고 플래그는 기본값을 반환합니다. 기타 제한 사항은 <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">속성 제한</a>을 참조하세요.</div>

{{< code-block lang="swift" >}}
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "email": .string("user@example.com"),
            "tier":  .string("premium")
        ]
    )
)
{{< /code-block >}}

이 메서드는 서버에서 플래그 할당을 비동기적으로 가져옵니다. 선택적 완료 콜백을 제공하거나 async/await 변형을 사용하여 컨텍스트 평가 결과를 처리할 수 있습니다.

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(evaluationContext)
    // Context set successfully
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

## 플래그 평가 {#evaluate-flags}

`FlagsClient`를 생성하고 평가 컨텍스트를 설정한 후 앱 전체에서 플래그 값을 읽기 시작할 수 있습니다. 플래그 평가는 _로컬에서 즉시_ 수행됩니다. SDK는 로컬에 캐시된 데이터를 사용하므로 플래그를 평가할 때 네트워크 요청이 발생하지 않습니다. 이를 통해 메인 스레드에서 안전하게 평가를 수행할 수 있습니다.

각 플래그는 _키_(고유 문자열)로 식별되며 예상되는 유형의 값을 반환하는 _유형화된 getter_로 평가할 수 있습니다. 각 플래그가 존재하지 않거나 평가할 수 없는 경우, SDK는 제공된 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `getBooleanValue(key:defaultValue:)`를 사용합니다. 예를 들면 다음과 같습니다.

{{< code-block lang="swift" >}}
let isNewCheckoutEnabled = flagsClient.getBooleanValue(
    key: "checkout.new",
    defaultValue: false
)

if isNewCheckoutEnabled {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `getStringValue(key:defaultValue:)`를 사용합니다. 예:

{{< code-block lang="swift" >}}
let theme = flagsClient.getStringValue(
    key: "ui.theme",
    defaultValue: "light"
)

switch theme {
case "light":
    setLightTheme()
case "dark":
    setDarkTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Integer 및 Double 플래그 {#integer-and-double-flags}

숫자 플래그에는 `getIntegerValue(key:defaultValue:)` 또는 `getDoubleValue(key:defaultValue:)`를 사용합니다. 이는 기능이 제한, 백분율 또는 승수와 같은 숫자 파라미터에 의존할 때 적합합니다.

{{< code-block lang="swift" >}}
let maxItems = flagsClient.getIntegerValue(
    key: "cart.items.max",
    defaultValue: 20
)

let priceMultiplier = flagsClient.getDoubleValue(
    key: "pricing.multiplier",
    defaultValue: 1.0
)
{{< /code-block >}}

### 객체 플래그 {#object-flags}

구조화된 데이터나 JSON과 유사한 데이터에는 `getObjectValue(key:defaultValue:)`를 사용합니다. 이 메서드는 `AnyValue`를 반환하며, 이 값은 기본 형식, 배열 또는 딕셔너리를 나타낼 수 있습니다. 객체 플래그는 여러 속성을 함께 제공해야 하는 원격 구성 시나리오에 유용합니다. 예를 들면 다음과 같습니다.

{{< code-block lang="swift" >}}
let config = flagsClient.getObjectValue(
    key: "ui.config",
    defaultValue: .dictionary([
        "color": .string("#00A3FF"),
        "fontSize": .integer(14)
    ])
)
{{< /code-block >}}

### 플래그 평가 세부 정보 {#flag-evaluation-details}

플래그 값 외에 추가 정보가 필요한 경우 `get<Type>Details` API를 사용하세요. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

* `getBooleanDetails(key:defaultValue:) -> FlagDetails<Bool>`
* `getStringDetails(key:defaultValue:) -> FlagDetails<String>`
* `getIntegerDetails(key:defaultValue:) -> FlagDetails<Int>`
* `getDoubleDetails(key:defaultValue:) -> FlagDetails<Double>`
* `getObjectDetails(key:defaultValue:) -> FlagDetails<AnyValue>`

예:

{{< code-block lang="swift" >}}
let details = flagsClient.getStringDetails(
    key: "paywall.layout",
    defaultValue: "control"
)

print(details.value)    // Evaluated value (for example: "A", "B", or "control")
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Description of why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.error)    // The error that occurred during evaluation, if any
{{< /code-block >}}

플래그 세부 정보는 평가 동작을 디버깅하고 사용자가 특정 값을 받은 이유를 이해하는 데 도움이 될 수 있습니다.

## 상태 변경 관찰 {#observe-state-changes}

<div class="alert alert-info"> <code>FlagsClient.state</code> 를 사용한 직접 클라이언트 상태 관찰은 <code>dd-sdk-ios</code> 3.11.0 이상에서 사용할 수 있습니다.</div>

`flagsClient.state`를 사용하여 `FlagsClient`가 플래그를 평가할 준비가 되었는지 확인하고 상태가 변경될 때 대응할 수 있습니다. 상태 변경은 `setEvaluationContext`를 호출하고 SDK가 해당 컨텍스트에 대한 할당을 가져올 때 발생합니다.

{{< code-block lang="swift" >}}
final class FeatureFlagStateObserver: FlagsStateListener {
    func flagsStateDidChange(_ newState: FlagsClientState) {
        switch newState {
        case .notReady:
            // The client has not loaded assignments yet.
            break
        case .reconciling:
            // The client is fetching assignments for a context change.
            break
        case .ready:
            // Assignments are loaded and available for evaluation.
            break
        case .stale:
            // Cached assignments are available, but the latest fetch failed.
            break
        case .error:
            // No assignments are available for evaluation.
            break
        }
    }
}

let observer = FeatureFlagStateObserver()
flagsClient.state.addListener(observer)

let currentState = flagsClient.state.currentState
{{< /code-block >}}

업데이트를 계속 수신하려면 리스너에 대한 강력한 참조를 유지하세요. 리스너는 등록 시 현재 상태를 수신한 다음 이후 상태 변경 사항을 수신합니다.

## OpenFeature와 함께 사용 {#use-with-openfeature}

위의 예에서는 Datadog의 `FlagsClient` API를 직접 사용합니다. [OpenFeature](https://openfeature.dev/) 표준 API를 선호하는 경우 Datadog은 `FlagsClient`을 래핑하여 `OpenFeatureAPI.shared`를 통해 노출하는 iOS용 OpenFeature 공급자를 제공합니다. 두 API 모두 동일한 플래그 데이터를 제공하므로 둘 중 앱에 적합한 API를 선택하면 됩니다.

<div class="alert alert-info">iOS OpenFeature 브리지(<a href="https://github.com/DataDog/dd-openfeature-provider-swift"><code>dd-openfeature-provider-swift</code></a>)는 1.0 이전 패키지로 사용할 수 있습니다. 1.0 버전에 도달하기 전까지 버전 업데이트에는 주요 변경 사항이 포함될 수 있습니다. OpenFeature를 통해 통합하려면 이 섹션을 사용하세요. 가장 안정적인 iOS API 인터페이스를 원한다면 <code>FlagsClient</code> 를 직접 사용하세요.</div>

### OpenFeature 공급자 설치 {#install-the-openfeature-provider}

Swift Package Manager를 사용하여 공급자를 설치합니다. `Package.swift`에 `dd-openfeature-provider-swift`을 추가합니다.

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", "0.4.0"..<"0.5.0")
{{< /code-block >}}

`DatadogOpenFeatureProvider` 제품을 앱 타겟에 연결합니다. 공급자 0.4.0은 OpenFeature Swift SDK `>= 0.7.1, < 0.8.0` 및 Datadog SDK `>= 3.24.0, < 4.0.0`에 의존하며, Xcode 26 이상이 필요합니다. 앱에서 SDK 중 하나를 직접 선언하는 경우, 해당 버전 요구 사항이 이러한 범위와 겹쳐야 합니다.

CocoaPods를 사용하여 공급자를 설치하려면 공급자 0.3.0을 유지하고 [공급자 0.3.0 설치 가이드][8]를 따릅니다.

### OpenFeature 초기화 {#initialize-openfeature}

[SDK 초기화](#initialize-the-sdk)에 표시된 대로 Datadog을 초기화하고 플래그를 활성화합니다. 그런 다음 `DatadogProvider`를 생성하여 `OpenFeatureAPI.shared`에 등록합니다.

```swift
import DatadogCore
import DatadogFlags
import DatadogOpenFeatureProvider
import OpenFeature

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)

let flagsConfiguration = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: flagsConfiguration)

let context = ImmutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait`는 `async`이며 예외를 발생시키지 않습니다. 반환 후에는 공급자가 준비되며 플래그 평가에는 캐시된 값이 사용됩니다.

### 평가 컨텍스트 설정 {#set-the-evaluation-context-1}

평가 컨텍스트는 플래그 평가가 적용되는 사람 및 대상을 식별합니다. 위와 같이 공급자 등록 시 전달하거나 나중에 업데이트합니다.

{{< code-block lang="swift" >}}
let updatedContext = ImmutableContext(
    targetingKey: "user-123",
    structure: ImmutableStructure(attributes: [
        "email": Value.string("user@example.com"),
        "tier":  Value.string("premium")
    ])
)

await OpenFeatureAPI.shared.setEvaluationContextAndWait(evaluationContext: updatedContext)
{{< /code-block >}}

`targetingKey`는 백분율 기반 롤아웃의 무작위화 대상입니다. 동일한 키는 특정 플래그에 대해 항상 동일한 변형을 받습니다.

### 플래그 평가 {#evaluate-flags-1}

전역 OpenFeature 클라이언트를 검색하고 유형화된 getter를 호출합니다.

{{< code-block lang="swift" >}}
let client = OpenFeatureAPI.shared.getClient()

let isNewCheckoutEnabled = client.getBooleanValue(key: "checkout.new", defaultValue: false)

let theme = client.getStringValue(key: "ui.theme", defaultValue: "light")

let maxItems = client.getIntegerValue(key: "cart.items.max", defaultValue: 20)

let priceMultiplier = client.getDoubleValue(key: "pricing.multiplier", defaultValue: 1.0)

let config = client.getObjectValue(
    key: "ui.config",
    defaultValue: Value.structure([
        "color": Value.string("#00A3FF"),
        "fontSize": Value.integer(14)
    ])
)
{{< /code-block >}}

평가는 동기식이며 메인 스레드에서 안전하게 수행할 수 있으며 SDK의 로컬 캐시에서 읽으며 네트워크 요청을 수행하지 않습니다. `getIntegerValue`는 `Int64`를 반환하며, 필요한 경우 호출 사이트에서 `Int`로 캐스팅합니다.

### 플래그 평가 세부 정보 {#flag-evaluation-details-1}

값 외에도 이유, 변형 또는 평가 오류가 필요한 경우 `get<Type>Details` 메서드를 사용하세요.

{{< code-block lang="swift" >}}
let details = client.getStringDetails(key: "paywall.layout", defaultValue: "control")

print(details.value)    // Evaluated value
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Reason (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode) // Error code, if evaluation failed
{{< /code-block >}}

### 공급자 이벤트 관찰 {#observe-provider-events}

<div class="alert alert-info">Datadog OpenFeature 공급자에 대한 공급자 이벤트 관찰은 <code>dd-openfeature-provider-swift</code> 0.2.0 이상에서 사용할 수 있습니다. 버전 0.2.0은 <code>dd-sdk-ios</code> 3.13.0 이상을 사용합니다.</div>

`OpenFeatureAPI.shared.observe()`를 사용하여 OpenFeature 공급자 이벤트에 대응합니다. Datadog OpenFeature 공급자는 기본 `FlagsClient` 상태에 따라 `.ready`, `.stale` 및 `.error`를 전송합니다. OpenFeature SDK는 평가 컨텍스트가 변경될 때 `.reconciling` 및 `.contextChanged`와 같은 수명 주기 이벤트를 전송할 수도 있습니다.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature

final class FeatureFlagEventObserver {
    private var cancellable: AnyCancellable?

    func startObserving() {
        cancellable = OpenFeatureAPI.shared.observe().sink { event in
            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error:
                // The provider cannot evaluate flags.
                break
            case .reconciling:
                // The provider is reconciling after a context change.
                break
            case .contextChanged:
                // The context change completed.
                break
            case .configurationChanged:
                // The provider configuration changed.
                break
            }
        }
    }
}
{{< /code-block >}}

### 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`DatadogOpenFeatureProvider`의 `ExposureHook`을 사용하여 자체 데이터 저장소나 분석 파이프라인에 노출을 기록합니다. 이 후크는 플래그를 평가할 때마다 사용자 코드를 호출하고, 공급자가 Datadog에 노출을 기록할 때 사용하는 것과 동일한 노출 여부를 전달합니다. Datadog으로 노출 전송을 중지하려면 `Flags.enable(with:)`에 전달하는 `Flags.Configuration`에서 `trackExposures` 값을 `false` 값으로 설정합니다. 최소 SDK 요구 사항 및 기타 자세한 내용은 [자체 데이터 저장소에 Feature Flag 노출 기록][7]을 참조하세요.

## 플래그 평가 텔레메트리 및 실험 참여 제어 {#control-flag-evaluation-telemetry-and-experiment-participation}

플래그 평가 텔레메트리 옵트아웃에는 `dd-sdk-ios` 버전 `3.21.0` 이상이 필요합니다. Experimentation 옵트아웃에는 버전 `3.22.0` 이상이 필요합니다. 두 제어 항목은 독립적이며 기본적으로 비활성화되어 있습니다. 공유 개념은 [플래그 평가 및 Experimentation 옵트아웃][3]을 참조하세요.

### 플래그 평가 텔레메트리 제어 {#control-flag-evaluation-telemetry}

버전 `3.21.0` 이상에서는 클라이언트를 생성할 때 텔레메트리 옵트아웃을 활성화합니다. 사용자의 기본 설정을 Boolean `true` 값으로 제공합니다.

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true
))
let context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "dd_evaluation_telemetry_opt_out": .bool(true)
])
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

최신 컨텍스트 업데이트는 할당 새로 고침이 보류 중이거나 실패한 경우를 포함하여 텔레메트리를 즉시 억제합니다. 이 제어 기능은 초기 캐시된 정책을 알 수 없는 동안에도 텔레메트리를 억제합니다. 이전에 기록된 이벤트나 RUM 주석은 삭제하지 않습니다.

### 클라이언트 구성 {#configure-the-client}

Datadog을 초기화하고 Flags를 활성화한 후 클라이언트를 처음 생성할 때 두 제어 항목을 모두 구성합니다. 다음 예시에는 버전 `3.22.0` 이상이 필요합니다. 이는 플래그 평가 텔레메트리를 억제하고 실험 할당에서 사용자를 즉시 제외합니다.

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true,
    experimentationOptOutMode: .immediate
))

let preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
var context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "tier": .string("premium"),
    "dd_evaluation_telemetry_opt_out": .bool(true),
    "dd_experimentation_opt_out_at": .string(preferenceTimestamp)
])

try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

비동기 함수에서 비동기 호출을 실행하고 애플리케이션의 기본 사용자 경험에 맞게 오류를 처리합니다. 기존 클라이언트는 처음 생성한 위치에서 구성하며, 동일한 이름으로 다시 생성하면 원래 구성이 유지됩니다.

활성화되면 플래그 평가 옵트아웃이 새로운 평가 이벤트, 집계된 개수 및 자동 RUM 플래그 주석을 억제합니다. Boolean `true`만 컨텍스트 속성을 활성화합니다. 이는 플래그 값을 변경하거나 실험 노출을 억제하지 않으며, 이전에 기록된 텔레메트리를 삭제하지 않습니다.

버전 `3.22.0`에서 `FlagsError.invalidContext` 및 `FlagEvaluationError.invalidContext`가 추가되었습니다. 업그레이드할 때 모든 오류를 처리하는 switch 문을 업데이트합니다.

### 실험 정책 선택 {#choose-an-experimentation-policy}

| 모드 | 유효한 옵트아웃 타임스탬프가 있는 경우의 동작 |
| --- | --- |
| `.disabled` | 타임스탬프를 무시합니다. 기본값입니다. |
| `.immediate` | 모든 실험 할당을 제외합니다. 일반 기능 할당은 계속 사용할 수 있습니다. |
| `.futureExperimentsOnly` | 타임스탬프 시점 또는 그 이후에 활성화되었거나 활성화 메타데이터가 없는 할당을 제외합니다. 이전 할당은 계속 유효합니다. |

Future-experiments-only 모드는 이전 등록이 아닌 할당 활성화 시간을 확인합니다. 이전 할당을 통해 사용자를 처음으로 할당할 수 있습니다. 두 가지 활성화된 모드가 모두 즉시 적용됩니다. 미래 시점의 타임스탬프를 지정해도 기본 설정 변경이 예약되지 않습니다.

사용자가 옵트아웃을 선택할 때 타임스탬프를 저장하세요. 애플리케이션 재시작 및 기본 설정을 공유하는 클라이언트 전반에서 이를 재사용하세요. `2026-10-30T12:00:00Z`처럼 시간대가 포함된 유효한 타임스탬프를 사용하세요. 활성화된 모드에서 유효하지 않은 타임스탬프를 사용하면 할당 요청이 방지되며, 평가 결과 유효하지 않은 컨텍스트 오류와 함께 애플리케이션 기본값이 반환됩니다.

활성화된 실험 모드를 사용하려면 선택된 정책에 대한 백엔드 지원이 필요합니다. 컨텍스트 변경 중에는 일치하는 할당을 사용할 수 있을 때까지 평가에서 애플리케이션 기본값이 반환됩니다. 이는 컨텍스트에 옵트아웃 타임스탬프가 없는 경우에도 적용됩니다.

### 기본 설정 업데이트 {#update-the-preference}

다른 클라이언트를 생성하는 대신 기존 클라이언트의 컨텍스트를 업데이트하세요. 타겟팅 키 및 기타 애플리케이션 속성을 유지하세요. 플래그 평가 텔레메트리를 재개하려면 `dd_evaluation_telemetry_opt_out`을 불리언 `false`로 설정하세요. 실험을 다시 허용하려면 `dd_experimentation_opt_out_at`을 제거하세요.

{{< code-block lang="swift" >}}
var updatedAttributes = context.attributes
updatedAttributes["dd_evaluation_telemetry_opt_out"] = .bool(false)
updatedAttributes.removeValue(forKey: "dd_experimentation_opt_out_at")
context = FlagsEvaluationContext(
    targetingKey: context.targetingKey,
    attributes: updatedAttributes
)
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

이러한 제어 항목은 애플리케이션 동의 시스템을 대체하지 않습니다. 할당 요청 및 허용된 실험 노출에는 여전히 사용자 데이터가 포함될 수 있습니다.

## 나중 평가 시 노출 기록 {#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 표시할 알림 버전을 선택하고, 대상이 알림을 열 때 해당 버전을 확인합니다. 나중에 평가할 때만 노출을 기록하려면 노출 및 평가 텔레메트리를 끈 두 번째 클라이언트를 생성합니다. 다른 모든 평가에는 기본 클라이언트를 유지합니다.

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()
let noExposuresClient = FlagsClient.create(
    configuration: .init(trackExposures: false, trackEvaluations: false),
    name: "no-exposures"
)

let context = FlagsEvaluationContext(targetingKey: "user-123")
try await flagsClient.setEvaluationContext(context)
try await noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
let planned = noExposuresClient.getStringValue(key: "notification-copy", defaultValue: "control")

// When the subject opens the notification: the same variant, and the exposure.
let seen = flagsClient.getStringValue(key: "notification-copy", defaultValue: "control")
{{< /code-block >}}

`trackExposures`
: `false`인 경우, 클라이언트를 통한 평가는 노출이 아닙니다. 클라이언트는 노출 이벤트를 전송하지 않고 노출 캐시에 아무것도 기록하지 않으며, Datadog OpenFeature 공급자의 `ExposureHook`는 이러한 평가에 대한 노출을 수신하지 않습니다. 다른 클라이언트를 통해 동일한 플래그와 대상을 나중에 평가하면 여전히 노출이 전송됩니다.

`trackEvaluations`
: `false`인 경우, 클라이언트를 통한 평가는 평가 이벤트를 전송하지 않으며 RUM에 기능 플래그 평가를 추가하지 않습니다.

두 옵션 모두 기본값은 `true`이며, 해당 옵션으로 생성한 클라이언트에만 적용됩니다. 이 옵션은 `Flags.Configuration` 설정인 `trackExposures`, `trackEvaluations`, `rumIntegrationEnabled`의 범위만 제한할 수 있으며, 꺼진 추적을 다시 켤 수는 없습니다. 어떤 옵션도 플래그 값이나 할당을 변경하지 않습니다.

- 각 클라이언트는 자체 할당을 가져옵니다. 두 클라이언트 모두에 동일한 평가 컨텍스트를 설정하여 동일한 변형을 반환하도록 합니다. 두 가져오기 사이에 할당이 변경되면 클라이언트는 서로 다른 변형을 반환할 수 있습니다.
- 동일한 이름의 클라이언트가 이미 존재하는 경우, `create`에서는 원래 구성의 해당 클라이언트를 반환하고 경고를 기록합니다.
- 실험 결과에는 기록된 노출만 집계됩니다. 대상이 기본 클라이언트를 통한 평가 없이 변형을 경험하면 해당 대상은 결과에서 누락됩니다. 두 번째 클라이언트는 노출을 기록하는 평가 이전에 수행되는 평가에만 사용합니다.

## 할당 다운로드 승인{#authorize-assignment-downloads}

주체 승인을 사용하여 인증된 사용자나 계정으로 할당 다운로드를 제한합니다. [주체 승인][6]의 안내에 따라 OIDC 공급자를 등록하고 환경을 구성합니다.

`dd-sdk-ios` 버전 `3.23.0` 이상에서는 백엔드에서 `FlagsEvaluationContext`의 예약된 `dd_assignment_token` 속성으로 JWT를 전달합니다.

토큰은 공백이 없는 인쇄 가능한 ASCII 문자로 구성된 비어 있지 않은 문자열이어야 합니다. 다른 값은 할당 요청에서 생략됩니다.

{{< code-block lang="swift" >}}
// Obtain this token from your authenticated backend session.
let assignmentToken = "<SUBJECT_JWT>"
let flagsClient = FlagsClient.shared()

do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string(assignmentToken)
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

토큰의 `sub`은 `targetingKey`와 일치해야 하며, `environment_id`은 `Datadog.Configuration.env`에 의해 선택된 환경을 식별해야 합니다. SDK는 `DD-Assignment-Token` 요청 헤더로 토큰을 보냅니다. JWT 클레임을 구문 분석하거나 토큰을 자동으로 새로 고치지 않습니다.

할당 요청이 `401 ASSIGNMENT_AUTHORIZATION_FAILED`을 반환하면 `setEvaluationContext`은 `FlagsError.assignmentAuthorizationFailed`을 발생시킵니다. 토큰 및 공급자 확인 방법은 [할당 다운로드 문제 해결][5]을 참조하세요.

### 토큰 새로 고침 및 주체 변경 {#refresh-tokens-and-change-subjects}

만료 전에 백엔드에서 교체 토큰을 받습니다. 타겟팅 키와 타겟팅 속성을 포함한 전체 컨텍스트와 함께 `setEvaluationContext`을 다시 호출합니다.

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string("<REPLACEMENT_SUBJECT_JWT>")
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

다른 주체의 경우 `targetingKey`을 업데이트하고 동일한 컨텍스트 업데이트에서 해당 주체에 대해 발급된 토큰을 제공합니다. `dd_assignment_token`을 생략하거나 `.null` 또는 빈 문자열로 설정하면 자격 증명이 제거됩니다. 토큰을 제거해도 환경에 대한 권한 부여가 비활성화되지는 않습니다. 각 토큰 업데이트는 할당 다운로드를 트리거합니다. 토큰이 만료되거나 제거되어도 SDK가 이미 다운로드한 할당은 삭제되지 않습니다.

### 토큰 처리 및 프록시 {#token-handling-and-proxies}

SDK는 `dd_assignment_token`을 타겟팅 속성, 저장된 컨텍스트 및 Datadog 텔레메트리에서 제외합니다. 토큰을 애플리케이션 로그에 남기지 않고 서명 개인 키를 백엔드에 보관합니다.

[프록시][4]를 사용하는 경우 `DD-Assignment-Token`을 전달하고 `customFlagsEndpoint`을 최종 HTTPS URL로 설정하여 리디렉션을 방지합니다. 평가 컨텍스트를 통해 자격 증명을 설정합니다. SDK는 사용자 지정 `DD-Assignment-Token` 헤더를 무시합니다.

## 고급 구성 {#advanced-configuration}

`Flags.enable()` API는 아래 나열된 옵션을 포함한 선택적 구성을 허용합니다.

{{< code-block lang="swift" >}}
let config = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: config)
{{< /code-block >}}

`initializationTimeout`
: 첫 번째 평가 컨텍스트가 준비될 때까지 기다리는 최대 시간(초). 시간 초과에는 캐시된 데이터 로드, 할당 가져오기, 응답 읽기 및 디코딩, 준비 상태 게시 과정이 포함됩니다. HTTP 클라이언트의 시간 초과에는 영향을 주지 않습니다. 할당 작업은 시간 초과 후에도 계속되며, 완료되면 클라이언트를 `ready`로 이동할 수 있습니다.

시간 초과는 첫 번째 `setEvaluationContext` 호출에만 적용됩니다. 해당 호출은 작업이 실패하거나 시작되지 않더라도 시간 초과 시간이 소진됩니다. 이후 호출에는 초기화 타이머가 없습니다. 기본값은 `5`초입니다. 시간 초과를 비활성화하려면 `nil`, 0, 음수 값 또는 유한하지 않은 값으로 설정합니다.

<div class="alert alert-info"><code>initializationTimeout</code> 를 사용한 직접 클라이언트 상태 관찰은 <code>dd-sdk-ios</code> 3.17.0 이상.</div>

`trackExposures`
: `true`(기본값)인 경우 SDK는 플래그가 평가될 때 자동으로 _노출 이벤트_를 기록합니다. 이러한 이벤트에는 어떤 플래그에 액세스했는지, 어떤 변형이 제공되었는지, 그리고 어떤 컨텍스트에서 제공되었는지에 대한 메타데이터가 포함되어 있습니다. 이벤트는 Datadog으로 전송되므로 나중에 기능 채택을 분석할 수 있습니다. 텔레메트리 없이 로컬 평가만 필요한 경우에는 이 옵션을 비활성화할 수 있습니다.

`rumIntegrationEnabled`
: `true`(기본값)인 경우 플래그 평가가 RUM에서 추적되므로 사용자 세션과 상관관계를 분석할 수 있습니다. 이를 통해 _“변형 B에서 사용자가 더 많은 오류를 경험하나요?”_와 같은 분석이 가능합니다. 앱에서 RUM을 사용하지 않는다면 이 플래그는 아무런 영향을 미치지 않으며 기본값으로 두어도 안전합니다.

`gracefulModeEnabled`
: `Flags.enable()`을 호출하기 전에 클라이언트를 생성하거나, 동일한 이름으로 중복 클라이언트를 생성하거나, 아직 생성되지 않은 클라이언트를 검색하는 경우 등 SDK가 `FlagsClient` API의 잘못된 사용을 처리하는 방법을 제어합니다.

  그레이스풀 모드의 정확한 동작은 빌드 구성에 따라 달라집니다.

  * **릴리스 빌드**: SDK가 항상 그레이스풀 모드 적용: `Datadog.verbosityLevel`이 구성된 경우에만 오용이 내부적으로 기록됩니다.
  `gracefulModeEnabled = true`(기본값)인 * **디버그 빌드** : SDK가 항상 콘솔에 경고를 기록합니다.
  `gracefulModeEnabled = false`인 * **디버그 빌드** : SDK가 잘못된 API 사용에 대해 `fatalError`를 발생시켜 구성 실수를 조기에 탐지할 수 있도록 하는 fail-fast 접근 방식을 적용합니다.

  개발 또는 QA 단계에 따라 `gracefulModeEnabled`를 조정할 수 있습니다.

`customFlagsEndpoint`
: 플래그 할당을 검색하기 위한 사용자 지정 서버 URL을 구성합니다.

`customExposureEndpoint`
: 플래그 노출 데이터를 전송하기 위한 사용자 지정 서버 URL을 구성합니다.

`customEvaluationEndpoint`
: 플래그 평가 텔레메트리를 전송하기 위한 사용자 지정 서버 URL을 구성합니다.

`customFlagsHeaders`
: `customFlagsEndpoint`에 대한 요청에 첨부할 추가 HTTP 헤더를 설정합니다. 자체 플래그 서비스를 사용할 때 인증이나 라우팅에 유용할 수 있습니다.

## 테스트 {#testing}

위의 예에서는 Datadog의 `FlagsClient` API를 직접 사용합니다. [OpenFeature](https://openfeature.dev/) 브리지를 사용하거나 OpenFeature API를 중심으로 테스트를 작성하는 경우 인메모리 공급자로 대체하여 코드에서 플래그 값을 제어하세요.

실제 `DatadogProvider`를 사용하여 전용 Datadog 테스트 환경에서 테스트하거나 인메모리 `FeatureProvider`로 교체하여 테스트 코드에서 직접 플래그 값을 제어할 수 있습니다. 이 섹션에서는 테스트를 독립적으로, 오프라인에서 실행할 수 있게 해 주는 작은 사용자 지정 `FeatureProvider`을 사용하는 인메모리 방식을 설명합니다.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let statusTracker = ProviderStatusTracker()
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    var status: ProviderStatus { statusTracker.status }

    func observe() -> AnyPublisher<ProviderEvent, Never> { statusTracker.observe() }

    func initialize(initialContext: EvaluationContext?) -> Future<Void, Never> {
        Future { promise in
            self.statusTracker.send(.ready(nil))
            promise(.success(()))
        }
    }

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) -> Future<Void, Never> {
        Future { promise in promise(.success(())) }
    }

    func getBooleanEvaluation(key: String, defaultValue: Bool, context: EvaluationContext?) throws -> ProviderEvaluation<Bool> {
        ProviderEvaluation(value: bools[key] ?? defaultValue, variant: bools[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) throws -> ProviderEvaluation<String> {
        ProviderEvaluation(value: strings[key] ?? defaultValue, variant: strings[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getIntegerEvaluation(key: String, defaultValue: Int64, context: EvaluationContext?) throws -> ProviderEvaluation<Int64> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) throws -> ProviderEvaluation<Double> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) throws -> ProviderEvaluation<Value> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    private struct Metadata: ProviderMetadata { var name: String? }
}

final class CheckoutFlagTests: XCTestCase {
    override func tearDown() {
        OpenFeatureAPI.shared.clearProvider()
    }

    func testNewCheckoutEnabled() async throws {
        let provider = InMemoryTestProvider(bools: ["new-checkout-flow": true])
        await OpenFeatureAPI.shared.setProviderAndWait(provider: provider)

        let client = OpenFeatureAPI.shared.getClient()
        XCTAssertTrue(client.getBooleanValue(key: "new-checkout-flow", defaultValue: false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI.shared`는 전역 싱글톤이므로 한 테스트의 플래그가 다른 테스트로 유출되지 않도록 `tearDown`에서 `clearProvider()`를 호출합니다. `setProviderAndWait(provider:)`는 `async`이며 예외를 발생시키지 않으므로 `try`가 필요하지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ko/account_management/api-app-keys/#client-tokens
[3]: /ko/feature_flags/concepts/opt_out/
[4]: /ko/feature_flags/guide/proxy_sdk_traffic/
[5]: /ko/feature_flags/concepts/subject_authorization/#troubleshoot-assignment-downloads
[6]: /ko/feature_flags/concepts/subject_authorization/
[7]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: https://github.com/DataDog/dd-openfeature-provider-swift/blob/0.3.0/INSTALLATION.md