---
description: iOS 애플리케이션에서 로그를 수집합니다.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: 소스 코드
  text: dd-sdk-ios 소스 코드
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: iOS Log Collection
---
## 개요 {#overview}

[Datadog의 `dd-sdk-ios` 클라이언트 측 로깅 라이브러리][1]를 사용해 iOS 애플리케이션에서 Datadog으로 로그를 보내고 다음 기능을 활용하세요.

* 네이티브 방식으로 JSON 형식의 로그를 Datadog에 기록합니다.
* 기본 속성을 사용하고 전송되는 각 로그에 사용자 지정 속성을 추가합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량을 최적화합니다.

`dd-sdk-ios` 라이브러리는 iOS 15 이상을 지원합니다.

**참고**: 이 라이브러리는 프리뷰 버전에서 macOS 12 이상도 지원합니다. macOS에서는 Swift Package Manager를 사용하여 설치하세요. 자세한 내용은 [지원되는 버전][8]을 참조하세요.

## 설정 {#setup}

1. 사용 중인 패키지 관리자에 따라 라이브러리를 종속성으로 선언합니다. Swift Package Manager 사용을 권장합니다.

{{< tabs >}}
{{% tab "SPM(Swift Package Manager)" %}}

Apple의 Swift Package Manager를 사용하여 통합하려면 다음 항목을 `Package.swift`에 종속성으로 추가합니다.

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "2.0.0"))
```

프로젝트에서 다음 라이브러리를 연결합니다.

```
DatadogCore
DatadogLogs
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

[CocoaPods][6]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
pod 'DatadogCore'
pod 'DatadogLogs'
```

[6]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

[Carthage][7]를 사용하여 `dd-sdk-ios`를 설치할 수 있습니다.

```
github "DataDog/dd-sdk-ios"
```

Xcode에서 다음 프레임워크를 연결합니다.

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogLogs.xcframework
```

[7]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

2. 애플리케이션 컨텍스트와 [Datadog 클라이언트 토큰][2]으로 라이브러리를 초기화합니다. 보안을 위해 클라이언트 토큰을 사용해야 하며, [Datadog API 키][3]는 iOS 애플리케이션의 IPA 바이트 코드에서 클라이언트 측에 노출되므로 `dd-sdk-ios` 라이브러리를 구성하는 데 사용할 수 없습니다.

클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][2]를 참조하세요.

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .eu1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us3,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us5,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us1_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us2_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap2,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .uk1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

GDPR 규정을 준수하려면 SDK 초기화 시 `trackingConsent` 값이 필요합니다.
`trackingConsent`에는 다음 값 중 하나를 지정할 수 있습니다.

- `.pending`: SDK는 데이터를 수집하고 배치로 묶지만 Datadog으로 전송하지는 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
- `.granted`: SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
- `.notGranted`: SDK가 데이터를 전혀 수집하지 않아 로그, 트레이스, RUM 이벤트가 Datadog으로 전송되지 않습니다.

SDK를 초기화한 후 추적 동의 값을 변경하려면 `Datadog.set(trackingConsent:)` API 호출을 사용합니다.

SDK는 새 값에 따라 동작을 변경합니다. 예를 들어 현재 추적 동의 값이 `.pending`이라면 다음과 같이 동작합니다.

- 값을 `.granted`로 변경하면 SDK가 현재 및 향후 모든 데이터를 Datadog으로 전송합니다.
- 값을 `.notGranted`로 변경하면 SDK가 현재 데이터를 모두 삭제하고 향후 데이터 수집을 중단합니다.

데이터가 Datadog에 업로드되기 전에 [애플리케이션 샌드박스][6]의 캐시 디렉터리(`Library/Caches`)에 일반 텍스트로 저장됩니다. 캐시 디렉터리는 장치에 설치된 다른 앱에서 읽을 수 없습니다.

애플리케이션을 작성할 때 개발 로그를 활성화하여 제공된 수준 이상의 우선순위를 가진 SDK의 모든 내부 메시지를 콘솔에 로그로 기록하세요.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}

3. `Logger`를 구성하세요. <br>
**참고**: `Logs.enable()` 호출 *후*에 로거를 생성해야 합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let logger = Logger.create(
	with: Logger.Configuration(
		name: "<logger name>",
		networkInfoEnabled: true,
		remoteLogThreshold: .info,
		consoleLogFormat: .shortWith(prefix: "[iOS App] ")
	)
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDLoggerConfiguration *configuration = [[DDLoggerConfiguration alloc] init];
configuration.networkInfoEnabled = YES;
configuration.remoteLogThreshold = [DDLogLevel info];
configuration.printLogsToConsole = YES;

DDLogger *logger = [DDLogger createWithConfiguration:configuration];
```
{{% /tab %}}
{{< /tabs >}}

4. 다음 방법 중 하나를 사용하여 사용자 지정 로그 항목을 Datadog으로 직접 전송하세요.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.debug("A debug message.")
logger.info("Some relevant information?")
logger.notice("Have you noticed?")
logger.warn("An important warning…")
logger.error("An error was met!")
logger.critical("Something critical happened!")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger debug:@"A debug message."];
[logger info:@"Some relevant information?"];
[logger notice:@"Have you noticed?"];
[logger warn:@"An important warning…"];
[logger error:@"An error was met!"];
[logger critical:@"Something critical happened!"];
```
{{% /tab %}}
{{< /tabs >}}

**참고:** 새로 생성된 RUM 뷰에 사용자 지정 iOS 로그를 추가하려면 `viewDidAppear` 메서드를 적용하세요. `viewDidAppear` 발생 전인 `viewDidLoad` 시점에 로그가 적용되면 해당 로그는 기술적으로 여전히 활성 뷰인 이전 RUM 뷰에 적용됩니다.

5. (선택 사항) 로그 메시지와 함께 `attributes` 맵을 제공하여 전송된 로그에 속성을 추가합니다. 맵의 각 항목은 속성으로 추가됩니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.info("Clicked OK", attributes: ["context": "onboarding flow"])
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger info:@"Clicked OK" attributes:@{@"context": @"onboarding flow"}];
```
{{% /tab %}}
{{< /tabs >}}

## 고급 로깅 {#advanced-logging}

### 초기화 {#initialization}

`Logger.Configuration`에서 로거를 초기화하여 Datadog으로 로그를 보낼 때 다음 메서드를 사용할 수 있습니다:

| 메서드 | 설명 |
|---|---|
| `Logger.Configuration.networkInfoEnabled` | 모든 로그에 `network.client.*` 속성을 추가하세요. 기본적으로 기록되는 데이터는 `reachability` (`yes`, `no`, `maybe`), `available_interfaces` (`wifi`, `cellular` 등), `sim_carrier.name` (예: `AT&T - US`), `sim_carrier.technology` (`3G`, `LTE` 등) 및 `sim_carrier.iso_country` (예: `US`)입니다. |
| `Logger.Configuration.service` | Datadog으로 전송되는 모든 로그에 첨부된 `service` [표준 특성][4]의 값을 설정합니다. |
| `Logger.Configuration.consoleLogFormat` | 디버거 콘솔로 로그를 보냅니다. |
| `Logger.Configuration.remoteSampleRate` | Datadog으로 전송되는 로그의 샘플링 비율을 설정합니다. |
| `Logger.Configuration.name` | Datadog으로 전송되는 모든 로그에 첨부된 `logger.name` 속성의 값을 설정합니다. |

### 전역 구성 {#global-configuration}

특정 로거가 보내는 모든 로그에 태그와 속성을 추가하거나 제거하려면 아래 메서드를 사용하세요.

#### 전역 태그 {#global-tags}

##### 태그 추가 {#add-tags}

`addTag(withKey:value:)` 메서드를 사용하여 특정 로거가 보내는 모든 로그에 태그를 추가합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds a tag "build_configuration:debug"
logger.addTag(withKey: "build_configuration", value: "debug")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addTagWithKey:@"build_configuration" value:@"debug"];
```
{{% /tab %}}
{{< /tabs >}}

`<TAG_VALUE>`은 `String`여야 합니다.

##### 태그 제거 {#remove-tags}

`removeTag(withKey:)` 메서드를 사용하여 특정 로거가 보내는 모든 로그에서 태그를 제거합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes any tag starting with "build_configuration"
logger.removeTag(withKey: "build_configuration")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeTagWithKey:@"build_configuration"];
```
{{% /tab %}}
{{< /tabs >}}

자세한 내용은 [태그 시작하기][5]를 참조하세요.

#### 전역 속성 {#global-attributes}

##### 속성 추가 {#add-attributes}

기본적으로 로거가 보내는 모든 로그에 다음 속성이 추가됩니다.

* `http.useragent` 및 추출된 `device` 및 `OS` 속성
* `network.client.ip` 및 추출된 지리적 속성(`country`, `city`)
* `logger.version`, Datadog SDK 버전
* `logger.thread_name`, (`main`, `background`)
* `version`, `Info.plist`에서 추출된 클라이언트 앱 버전
* `environment`, SDK를 초기화하는 데 사용된 환경 이름

`addAttribute(forKey:value:)` 메서드를 사용하여 특정 로거가 보내는 모든 로그에 사용자 지정 속성을 추가합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value for this logger instance.
logger.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

서비스 이름이나 환경과 같은 속성을 모든 Logs 인스턴스에 전역적으로 추가하려면 다음을 사용합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value in all Logs instances.
Logs.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

`<ATTRIBUTE_VALUE>`에는 `String`, `Date`, 사용자 지정 `Codable` 데이터 모델 등 `Encodable`를 준수하는 모든 값을 사용할 수 있습니다.

##### 속성 제거 {#remove-attributes}

`removeAttribute(forKey:)` 메서드를 사용하여 특정 로거가 보내는 모든 로그에서 사용자 지정 속성을 제거합니다.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from this logger instance.
logger.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

모든 Logs 인스턴스에서 전역 속성 제거:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from all logger instances.
Logs.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-ios
[2]: /ko/account_management/api-app-keys/#client-tokens
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/logs/processing/attributes_naming_convention/
[5]: /ko/getting_started/tagging/
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[8]: /ko/real_user_monitoring/setup/install/?platform=ios#supported-versions