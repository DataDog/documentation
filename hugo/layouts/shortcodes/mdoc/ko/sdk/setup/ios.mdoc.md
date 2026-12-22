<!--
This partial contains setup instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog iOS SDK를 사용하여 Apple 플랫폼 애플리케이션을 계측하는 방법을 설명합니다.

iOS SDK는 iOS, iPadOS, macOS, tvOS, watchOS, visionOS를 포함한 Apple 생태계를 지원합니다. [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][3], [Session Replay][4]를 지원합니다. 플랫폼별 지원 버전은 [지원 버전](#supported-versions)을 참조하세요.

## 전제 조건 {% #prerequisites %}

시작하기 전에 다음이 필요합니다.
- Xcode 26 이상
- 지원되는 Apple 플랫폼 배포 대상(플랫폼별 최소 OS 버전은 [지원 버전](#supported-versions) 참조)
- RUM 또는 Error Tracking이 활성화된 Datadog 계정

## 설정 {% #setup %}

**설정 방법을 선택하세요.**

- **[Agentic Onboarding (in Preview)][5]**: AI 코딩 에이전트(Cursor, Claude Code)를 사용하여 프롬프트 하나로 iOS 애플리케이션을 자동으로 계측하세요. 에이전트가 프로젝트 구조를 감지하고 RUM SDK를 구성해 줍니다.
- **수동 설정**(아래): 지침에 따라 iOS 애플리케이션에 RUM SDK를 수동으로 추가하고 구성하세요.

### 수동 설정 {% #manual-setup %}

Apple 플랫폼 애플리케이션에서 Datadog으로 RUM 데이터를 전송하려면 다음 단계를 완료하세요.

{% stepper level="h4" %}

{% step title="종속성 추가" %}
선호하는 패키지 관리자를 사용하여 프로젝트에 iOS SDK를 추가하세요. Datadog은 Swift Package Manager(SPM) 사용을 권장합니다.

**참고**: macOS 앱에서는 SDK 버전 3.23.0 이상과 Swift Package Manager를 사용하세요. macOS에서는 CocoaPods 및 Carthage가 지원되지 않습니다.

{% tabs %}
{% tab label="Swift Package Manager (SPM)" %}

Apple의 Swift Package Manager를 사용하여 통합하려면 다음 항목을 `Package.swift`에 종속성으로 추가합니다.

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

프로젝트에서 다음 라이브러리를 연결합니다.

```
DatadogCore
DatadogRUM
```

{% /tab %}
{% tab label="CocoaPods" %}

[CocoaPods][20]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
pod 'DatadogCore'
pod 'DatadogRUM'
```


{% /tab %}
{% tab label="Carthage" %}

[Carthage][21]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
github "DataDog/dd-sdk-ios"
```

{% alert level="info" %}
Datadog은 사전 구축된 Carthage 바이너리를 제공하지 않습니다. 즉, Carthage가 소스에서 SDK를 빌드합니다.
{% /alert %}

SDK를 빌드하고 통합하려면 다음을 실행합니다.

```
carthage bootstrap --use-xcframeworks --no-use-binaries
```

빌드 후 다음 XCFramework를 Xcode 프로젝트의 'Frameworks, Libraries, and Embedded Content' 섹션에 추가합니다.

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogRUM.xcframework
```


{% /tab %}
{% /tabs %}
{% /step %}

{% step title="SDK 초기화" %}

초기화 스니펫에서 환경 이름, 서비스 이름 및 클라이언트 토큰을 설정합니다.

SDK는 앱 수명 주기에서 가능한 한 빨리, 구체적으로 `AppDelegate`의 `application(_:didFinishLaunchingWithOptions:)` 콜백에서 초기화되어야 합니다. `AppDelegate`은 앱 수명 주기 이벤트를 처리하는 앱의 기본 진입점입니다. 

여기에서 초기화하면 SDK가 애플리케이션 시작 시간을 포함한 모든 측정값을 올바르게 캡처할 수 있습니다. SwiftUI로 빌드된 앱의 경우 `@UIApplicationDelegateAdaptor`를 사용하여 `AppDelegate`에 연결할 수 있습니다.

**참고**: macOS에서는 `NSApplicationDelegate`에서 가능한 한 빨리, 예를 들어 `applicationWillFinishLaunching(_:)`에서 SDK를 초기화하세요. SwiftUI로 빌드된 앱의 경우 `@NSApplicationDelegateAdaptor`를 사용하세요.

{% alert level="warning" %}
SDK를 다른 곳(예: 뷰 로딩 중 나중에)에서 초기화하면 특히 앱 시작 성능과 관련하여 텔레메트리가 부정확하거나 누락될 수 있습니다.
{% /alert %}

애플리케이션의 새 버전을 배포하지 않고 Datadog에서 지원되는 SDK 설정을 관리하려면 선택적 `remoteConfiguration` 매개변수를 원격 구성 ID로 설정하세요. 자세한 내용은 [Remote Configuration][9]을 참조하세요.

데이터를 보호하려면 클라이언트 토큰을 사용하세요. [Datadog API 키][6]만 사용하여 `dd-sdk-ios` 라이브러리를 구성하면 iOS 애플리케이션의 바이트코드에서 클라이언트 측에 해당 키가 노출됩니다. 클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][7]를 참조하세요.

{% site-region region="us" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

// Initialize Datadog SDK with your configuration
Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",  // From Datadog UI
    env: "<environment>",             // for example, "production", "staging"
    service: "<service name>",        // Your app's service name
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent  // GDPR compliance setting
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

// Initialize Datadog SDK with your configuration
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";  // Your app's service name
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];  // GDPR compliance setting
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .eu1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us3,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us5,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us1_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us2_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap2,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .uk1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

iOS SDK는 SDK 초기화 중에 제공하는 옵션을 기반으로 사용자 세션을 자동으로 추적합니다. 기타 초기화 매개변수에 대한 자세한 내용은 [고급 구성][10]을 참조하세요.

`sessionSampleRate` 매개변수를 사용하여 세션 샘플링 속도를 조정할 수 있지만, Datadog은 [보존 필터][18]를 사용하여 보존되는 데이터의 양을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리][19]를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR 규정을 준수하기 위해(유럽 사용자를 대상으로 하는 앱에 필수), iOS SDK는 초기화 시 추적 동의 값이 필요합니다.

`trackingConsent` 설정에는 다음 값 중 하나를 지정할 수 있습니다.

1. `.pending`: iOS SDK는 데이터를 수집하고 배치로 묶지만 Datadog으로 전송하지는 않습니다. iOS SDK는 새로운 추적 동의 값을 기다렸다가 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
2. `.granted`: iOS SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
3. `.notGranted`: iOS SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 이벤트가 Datadog으로 전송되지 않습니다.

iOS SDK를 초기화한 후 **추적 동의 값을 변경하려면** `Datadog.set(trackingConsent:)` API 호출을 사용합니다. iOS SDK는 새 값에 따라 동작을 변경합니다.

예를 들어 현재 추적 동의 값이 `.pending`이라면 다음과 같이 동작합니다.

- 값을 `.granted`로 변경하면 iOS SDK가 현재 데이터와 향후 수집되는 모든 데이터를 Datadog으로 전송합니다.
- 값을 `.notGranted`로 변경하면 iOS SDK가 현재 데이터를 모두 삭제하고 이후에는 데이터를 수집하지 않습니다.
{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}

RUM을 구성하고 시작하려면 [Datadog RUM 모듈 활성화](/real_user_monitoring/setup/enable_rum/?platform=ios)를 참조하세요.
{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

iOS SDK는 사용자 장치가 오프라인 상태일 때 데이터 가용성을 유지합니다. 네트워크 연결이 불안정하거나 배터리 잔량이 적은 경우, 모든 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 배치는 네트워크를 사용할 수 있고 배터리가 충분할 때 전송됩니다. 네트워크 업로드가 실패하면, 배치는 성공적으로 전송될 수 있을 때까지 보관됩니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다.

**참고**: 디스크의 데이터가 너무 오래되면 자동으로 삭제되어 iOS SDK가 너무 많은 디스크 공간을 사용하는 것을 방지합니다.

## 지원 버전 {% #supported-versions %}

Datadog iOS SDK는 iOS, iPadOS, macOS, tvOS, watchOS 및 visionOS 등 모든 Apple 플랫폼에서 Real User Monitoring을 계측하는 단일 SDK입니다. 이 섹션을 사용하여 각 플랫폼에서 사용할 수 있는 최소 OS 버전, 종속성 관리자 및 Datadog 모듈을 확인하세요.

RUM iOS SDK는 다음 플랫폼 및 버전을 지원합니다.

| 플랫폼 | 지원 | 버전 | 참고 |
|--------|-------------|---------|-------|
| iOS | {% x/ %} | 15+ | |
| iPadOS | {% x/ %} | 15+ | |
| tvOS | {% x/ %} | 15+ | |
| visionOS | {% x/ %} | 1.0+ | |
| watchOS | {% x/ %} | 9+ | |
| macOS (iPad용으로 설계됨) | {% x/ %} | 15+ | |
| macOS (Catalyst) | 부분 지원 | 12+ | Catalyst는 빌드 모드에서만 지원되므로, macOS 타겟은 빌드되지만 SDK 기능이 이 타겟에서 작동하지 않을 수 있습니다. |
| macOS | {% x/ %} | 12+ | 미리 보기 SDK 3.23.0 이상 및 Swift Package Manager가 필요합니다. [macOS 지원](#macos-support) 섹션을 참조하세요. |
| Linux | | n/a | |

### 플랫폼별 모듈 지원 {% #module-support-by-platform %}

| Module | iOS | macOS | tvOS | watchOS | visionOS | Notes |
|--------|-----|-------|------|---------|----------|-------|
| DatadogCore | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogLogs | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogTrace | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogCrashReporting | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogRUM | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | watchOS: 자동 뷰/액션 추적, 프레임 속도 모니터링 및 메모리 경고 감지는 사용할 수 없습니다. macOS: 차이점은 [macOS 지원](#macos-support) 섹션을 참조하세요. |
| DatadogFlags | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogProfiling | {% x/ %} | | {% x/ %} | | {% x/ %} | watchOS 및 macOS에서는 사용할 수 없습니다. |
| DatadogSessionReplay | {% x/ %} | | | | | macOS, tvOS, watchOS 및 visionOS에서는 사용할 수 없습니다. |
| DatadogWebViewTracking | {% x/ %} | {% x/ %} | | | {% x/ %} | tvOS 및 watchOS에서는 사용할 수 없습니다. WebViewTracking은 이러한 플랫폼에서 사용할 수 없는 브라우저 렌더링 기능이 필요합니다. |

### macOS 지원 {% #macos-support %}

{% alert level="info" %}
macOS 지원은 Preview 상태입니다.
{% /alert %}

iOS SDK는 SDK 버전 3.23.0부터 AppKit 또는 SwiftUI로 빌드된 네이티브 macOS 앱을 지원합니다. 대부분의 기능은 iOS와 동일하게 작동합니다. 주요 차이점은 다음과 같습니다.

- Swift Package Manager를 사용하여 SDK를 설치합니다. macOS에서는 CocoaPods 및 Carthage가 지원되지 않습니다.
- Session Replay 및 Profiling은 사용할 수 없습니다.
- 뷰와 액션을 자동으로 추적하려면 RUM을 활성화할 때 `appKitViewsPredicate` 및 `macOSActionsPredicate`를 설정합니다. 자세한 내용은 [탐색 추적][23] 및 [사용자 상호작용 추적][24]을 참조하세요.
- 자동으로 추적된 액션은 `tap`가 아닌 `click` 유형으로 보고됩니다.
- 첫 번째 뷰가 시작된 후, 활성 뷰가 없는 동안 추적된 오류, 리소스 및 액션과 같은 이벤트는 `NoActiveView`라는 이름의 뷰에 보관됩니다. `trackBackgroundEvents` 옵션은 macOS에 존재하지 않습니다. 자세한 내용은 [백그라운드 이벤트 추적][25]을 참조하세요.
- Watchdog 종료, 메모리 경고, 느린 프레임 및 백그라운드 업로드 작업은 사용할 수 없습니다.
- AppKit이 포착하는 예외는 충돌로 보고되지 않습니다. 자세한 내용은 [macOS에서 충돌 및 앱 중단 보고][26]를 참조하세요.

이러한 옵션은 macOS에 존재하지 않습니다.

- `uiKitViewsPredicate`
- `uiKitActionsPredicate`
- `swiftUIActionsPredicate`
- `trackBackgroundEvents`
- `trackWatchdogTerminations`
- `trackMemoryWarnings`
- `trackSlowFrames`
- `backgroundTasksEnabled`

macOS용으로도 빌드되는 코드에서 이를 사용하면 빌드가 실패합니다. Swift에서는 인수 목록 내에 `#if`를 사용할 수 없으므로, 이러한 옵션을 이니셜라이저에 전달하지 말고 `#if !os(macOS)` 블록에서 `configuration.trackBackgroundEvents = true`와 같이 속성으로 설정합니다.

**참고**: Mac Catalyst 앱과 Mac에서 실행되는 iPad 앱은 네이티브 macOS 지원 대상이 아니라 위 표의 macOS (Catalyst) 및 macOS (Designed for iPad) 행에 해당합니다.

### Xcode {% #xcode %}

SDK는 최신 버전의 [Xcode][11]를 사용하여 빌드되지만, App Store 제출을 위한 [최소 지원 Xcode 버전][12]과 항상 하위 호환성을 유지합니다.

### 종속성 관리자 {% #dependency-managers %}

iOS SDK는 다음 종속성 관리자를 지원합니다.

- Swift Package Manager
- CocoaPods
- Carthage

**참고**: macOS에서는 Swift Package Manager만 지원됩니다.

### 언어 {% #languages %}

| 언어 | 버전 |
|----------|---------|
| Swift | 6 |
| Objective-C | 2.0 |

### UI 프레임워크 계측 {% #ui-framework-instrumentation %}

| 프레임워크 | 자동 | 수동 |
|--------|-------|-------|
| UIKit | {% x/ %} | {% x/ %} |
| AppKit (macOS) | {% x/ %} | {% x/ %} |
| SwiftUI | {% x/ %} | {% x/ %} |

### 네트워크 호환성 {% #network-compatibility %}

| 프레임워크 | 자동 | 수동 |
|--------|-------|-------|
| URLSession | {% x/ %} | {% x/ %} |
| [Alamofire][13] | {% x/ %} | {% x/ %} |
| [Apollo GraphQL][14] | {% x/ %} | {% x/ %} |
| [SDWebImage][15] | {% x/ %} | {% x/ %} |
| [OpenAPI Generator][16] | {% x/ %} | {% x/ %} |
| SwiftNIO | | |

### 종속성 {% #dependencies %}

Datadog iOS SDK는 다음 타사 라이브러리에 종속됩니다.

- [KSCrash][17] 2.5.1, `DatadogCrashReporting`에서 사용됨
- [opentelemetry-swift-core][22] 2.5.0, `DatadogTrace`에서 사용됨

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/
[3]: /ko/product_analytics/
[4]: /ko/session_replay/
[5]: /ko/agentic_onboarding/?tab=realusermonitoring
[6]: /ko/account_management/api-app-keys/#api-keys
[7]: /ko/account_management/api-app-keys/#client-tokens
[9]: /ko/real_user_monitoring/remote_configuration/
[10]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[11]: https://developer.apple.com/xcode/
[12]: https://developer.apple.com/news/?id=fxu2qp7b
[13]: /ko/real_user_monitoring/setup/additional_plugins/?platform=ios#alamofire
[14]: /ko/real_user_monitoring/setup/additional_plugins/?platform=ios#apollo-graphql
[15]: /ko/real_user_monitoring/setup/additional_plugins/?platform=ios#sdwebimage
[16]: /ko/real_user_monitoring/setup/additional_plugins/?platform=ios#openapi-generator
[17]: https://github.com/kstenerud/KSCrash
[18]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[20]: https://cocoapods.org/
[21]: https://github.com/Carthage/Carthage
[22]: https://github.com/open-telemetry/opentelemetry-swift-core
[23]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[24]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[25]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[26]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#crash-and-app-hang-reporting-on-macos
