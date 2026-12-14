---
description: 복잡한 애플리케이션 아키텍처 및 멀티 테넌트 시나리오를 위해 RUM 모바일 SDK의 여러 명명된 인스턴스를 구성하고 관리하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: 탐색기에서 RUM 데이터 시각화하기
title: 모바일 SDK의 여러 인스턴스 사용
---
## 개요 {#overview}


<div class="alert alert-info">SDK의 여러 인스턴스를 사용하려면 해당 버전을 사용해야 합니다. <code>2.0.0</code> 또는 그 이상. <a href="https://docs.datadoghq.com/real_user_monitoring/guide/mobile-sdk-upgrade">RUM 모바일 SDK 업그레이드</a> 가이드를 참조하세요.</div>

이 가이드에 따라 SDK의 여러 명명된 인스턴스를 사용하세요. SDK의 많은 메서드는 선택적으로 SDK 인스턴스를 인수로 사용합니다. 제공된 인스턴스가 없으면 호출은 기본(이름 없는) SDK 인스턴스와 연결됩니다.

**참고**: SDK 인스턴스 이름은 애플리케이션 실행 간에 일관되어야 합니다. SDK 이벤트의 저장 경로는 이에 따라 달라집니다.

**참고**: Session Replay는 한 번에 하나의 코어에서만 실행할 수 있습니다. 다른 코어로 전환하려면 먼저 Session Replay가 실행 중인 코어를 중지하세요.

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val namedSdkInstance = Datadog.initialize("myInstance", context, configuration, trackingConsent)

val userInfo = UserInfo(...)
Datadog.setUserInfo(userInfo, sdkCore = namedSdkInstance)

Logs.enable(logsConfig, namedSdkInstance)
val logger = Logger.Builder(namedSdkInstance)
    // ...
    .build()

Trace.enable(traceConfig, namedSdkInstance)

// OpenTelemetry (recommended)
val tracer  = GlobalOpenTelemetry.get().getTracer("...")

// Datadog API
val tracer = DatadogTracing.newTracerBuilder(namedSdkInstance)
    // ...
    .build()

Rum.enable(rumConfig, namedSdkInstance)
GlobalRumMonitor.get(namedSdkInstance)

NdkCrashReports.enable(namedSdkInstance)

WebViewTracking.enable(webView, allowedHosts, namedSdkInstance)

SessionReplay.enable(sessionReplayConfig, namedSdkInstance)
```

**참고**:
WebView 구성 요소에서 계측이 작동하려면 WebView에서 JavaScript를 활성화하는 것이 매우 중요합니다. 이를 활성화하려면 다음 코드 조각을 사용할 수 있습니다.

```kotlin
webView.settings.javaScriptEnabled = true
```

`Datadog.getInstance(<name>)`을 호출하여 명명된 SDK 인스턴스를 검색하고 `Datadog.isInitialized(<name>)` 메서드를 사용하여 특정 SDK 인스턴스가 초기화되었는지 확인할 수 있습니다.

{{% /tab %}}
{{% tab "iOS" %}}

```swift
import DatadogCore
import DatadogRUM
import DatadogLogs
import DatadogTrace

let core = Datadog.initialize(
    with: configuration,
    trackingConsent: trackingConsent,
    instanceName: "my-instance"
)

RUM.enable(
    with: RUM.Configuration(applicationID: "<RUM Application ID>"),
    in: core
)

Logs.enable(in: core)

Trace.enable(in: core)

SessionReplay.enable(with: sessionReplayConfig, in: core)
```

명명된 SDK 인스턴스가 초기화되면 `Datadog.sdkInstance(named: "<name>")`을 호출하여 검색하고 아래와 같이 사용할 수 있습니다.

```swift
import DatadogCore

let core = Datadog.sdkInstance(named: "my-instance")
```

### 로그 {#logs}

```swift
import DatadogLogs

let logger = Logger.create(in: core)
```

### 트레이스 {#trace}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

### RUM {#rum}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

{{% /tab %}}
{{< /tabs >}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}