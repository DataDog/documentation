<!--
This partial contains advanced configuration instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

RUM iOS SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [RUM iOS 설정 설명서][1]를 참조하세요.

## 초기화 파라미터 {% #initialization-parameters %}

**참고:**: macOS에서 사용할 수 없다고 표시된 옵션은 SDK의 macOS 빌드에 존재하지 않으므로, macOS용으로 빌드되는 코드에서 이를 사용하면 빌드 오류가 발생합니다. 해결 방법은 [macOS 지원][15]을 참조하세요.

Datadog 구성을 생성할 때 `Datadog.Configuration`에서 다음 속성을 사용하여 라이브러리를 초기화할 수 있습니다.

`backgroundTasksEnabled`
: 이 플래그는 `UIApplication` 메서드 `beginBackgroundTask(expirationHandler:)` 및 `endBackgroundTask:`이 백그라운드 업로드를 수행하는 데 사용되는지 여부를 결정합니다. 이 플래그를 활성화하면 앱이 백그라운드에서 작동하는 시간이 30초 증가할 수 있습니다. 업로드할 내용이 없거나 인터넷 연결 불가, 배터리 부족 등 업로드를 방해하는 상황이 발생하면 일반적으로 작업이 중단됩니다. 기본적으로 이 플래그는 `false`로 설정됩니다. macOS에서는 사용할 수 없습니다.

`batchProcessingLevel`
: 배치 처리 수준은 하나의 읽기/업로드 주기 내에서 지연 없이 순차적으로 처리되는 최대 배치 수를 정의합니다. 기본값은 `.medium`입니다.

`batchSize`
: Datadog에 업로드되는 배치 데이터의 선호 크기를 설정합니다. 이 값은 RUM iOS SDK가 수행하는 요청 수와 크기에 영향을 줍니다(배치가 작으면 요청 수는 많아지지만 각 요청의 크기는 작아집니다). 사용 가능한 값에는 : `.small`, `.medium`, `.large`이 포함됩니다.

`bundle`
: 현재 실행 파일이 포함된 번들 객체입니다.

`clientToken`
: RUM, Logging, APM을 지원하는 RUM 클라이언트 토큰 또는 Logging과 APM을 지원하는 일반 클라이언트 토큰입니다.

`encryption`
: `DataEncryption` 프로토콜을 준수하는 객체를 제공하여 온디스크 데이터 지속성에 사용하는 데이터 암호화입니다.

`env`
: Datadog으로 전송되는 환경 이름입니다. 이를 통해 `staging` 또는 `production`와 같은 다양한 환경에 따라 이벤트를 필터링할 수 있습니다.

`proxyConfiguration`
: 추적한 데이터를 Datadog 수집 서버로 업로드할 때 커스텀 프록시를 사용할 수 있는 프록시 구성 속성입니다.

`remoteConfiguration`
: (선택 사항) Datadog에서 지원되는 SDK 설정을 관리하는 데 사용되는 `id` 및 선택적 `customURL`이 포함된 Remote Configuration입니다. SDK 버전 3.17.0부터 사용할 수 있습니다. 자세한 내용은 [Remote Configuration][10]을 참조하세요.

`serverDateProvider`
: 커스텀 NTP 동기화 인터페이스입니다. 기본적으로 Datadog SDK는 [NTP Pool Project][8]에서 제공하는 전용 NTP 풀과 동기화합니다. 다른 풀을 사용하거나 동작 없는 `ServerDateProvider` 구현을 설정하면 SDK 인스턴스와 Datadog 서버 간에 시간 동기화가 깨집니다. 이로 인해 RUM 세션이나 분산 트레이스에서 상당한 시간 차이가 발생할 수 있습니다.

`service`
: Datadog으로 전송되는 데이터와 연결된 서비스 이름입니다. 기본값은 애플리케이션 번들 식별자입니다.

`site`
: 데이터가 전송되는 Datadog 서버 엔드포인트입니다. 기본값은 `.us1`입니다.

`uploadFrequency`
: Datadog으로 데이터를 업로드하는 선호 빈도입니다. 사용 가능한 값은 : `.frequent`, `.average`, `.rare`입니다.

### RUM 구성 {% #rum-configuration %}

RUM을 활성화할 때 `RUM.Configuration`에서 다음 속성을 사용할 수 있습니다.

`actionEventMapper`
: 액션의 데이터 스크러빙 콜백을 설정합니다. 이를 사용하여 액션 이벤트가 Datadog으로 전송되기 전에 수정하거나 삭제할 수 있습니다. 자세한 내용은 [RUM 이벤트 수정 또는 삭제][3]를 참조하세요.

`appHangThreshold`
: 앱이 멈춤 상태일 때 보고할 임계값을 설정합니다. 이 옵션의 최소 허용 값은 `0.1`초입니다. 보고를 비활성화하려면 이 값을 `nil`로 설정하세요. 자세한 내용은 [앱 멈춤 보고 추가][7]를 참조하세요.

`appKitViewsPredicate`
: (macOS 전용) `NSViewControllers`에 대한 RUM 뷰 추적을 활성화합니다. `DefaultAppKitRUMViewsPredicate`로 설정하여 기본 구현을 사용하거나 앱에 맞는 [자체 `AppKitRUMViewsPredicate`][12] 구현을 작성할 수 있습니다. 기본값은 `nil`입니다.

`applicationID`
: RUM 애플리케이션 식별자입니다.

`collectAccessibility`
: 접근성 설정이 수집되어 RUM 뷰 이벤트에 포함되는지 여부를 결정합니다. 기본값은 `false`입니다. macOS에서는 일부 접근성 속성만 수집됩니다. [뷰 접근성 속성][16]을 참조하세요.

`customEndpoint`
: RUM 데이터를 전송할 커스텀 서버 URL입니다.

`errorEventMapper`
: 오류의 데이터 스크러빙 콜백입니다. 이를 사용하여 오류 이벤트가 Datadog으로 전송되기 전에 수정하거나 삭제할 수 있습니다. 자세한 내용은 [RUM 이벤트 수정 또는 삭제][3]를 참조하세요.

`featureFlags`
: 특정 SDK 동작을 켜거나 끕니다. 예를 들어, `[.trackScrollAndSwipeActions: false]`는 스크롤 및 스와이프 액션 추적을 끕니다.

`longTaskEventMapper`
: 긴 작업의 데이터 스크러빙 콜백입니다. 이를 사용하여 긴 작업 이벤트가 Datadog으로 전송되기 전에 수정하거나 삭제할 수 있습니다. 자세한 내용은 [RUM 이벤트 수정 또는 삭제][3]를 참조하세요.

`longTaskThreshold`
: RUM 긴 작업 추적의 임계값(초 단위)입니다. 기본값은 `0.1`초입니다.

`macOSActionsPredicate`
: (macOS 전용) 사용자 클릭 및 메뉴 항목 선택을 RUM 액션으로 추적하는 기능을 활성화합니다. `DefaultMacOSRUMActionsPredicate`로 설정하여 기본 구현을 사용하거나 앱에 맞는 [자체 `MacOSRUMActionsPredicate`][13] 구현을 작성할 수 있습니다. 기본값은 `nil`입니다.

`networkSettledResourcePredicate`
: Time-to-Network-Settled(TNS) 뷰 타이밍 계산에서 '초기' 리소스를 분류하는 데 사용되는 조건자입니다.

`nextViewActionPredicate`
: Interaction-to-Next-View(INV) 타이밍 계산에서 '마지막' 액션을 분류하는 데 사용되는 조건자입니다.

`onSessionStart`
: (선택 사항) RUM이 세션을 시작할 때 호출되는 메서드입니다.

`resourceEventMapper`
: 리소스의 데이터 스크러빙 콜백입니다. 이를 사용하여 리소스 이벤트가 Datadog으로 전송되기 전에 수정하거나 삭제할 수 있습니다. 자세한 내용은 [RUM 이벤트 수정 또는 삭제][3]를 참조하세요.

`sessionSampleRate`
: RUM 세션의 샘플링 비율입니다. `sessionSampleRate` 값은 `0.0`와 `100.0` 사이여야 합니다. `0.0`은 세션이 전송되지 않음을 의미하며, `100.0`은 모든 세션이 Datadog으로 전송됨을 의미합니다. 기본값은 `100.0`입니다. 자세한 내용은 [세션 관리][9]를 참조하세요.

`swiftUIActionsPredicate`
: SwiftUI 상호작용을 RUM 액션으로 추적하는 기능을 활성화합니다. `DefaultSwiftUIRUMActionsPredicate`로 설정하여 기본 구현을 사용하거나 앱에 맞는 [자체 `SwiftUIRUMActionsPredicate`][4] 구현을 작성할 수 있습니다. macOS에서는 사용할 수 없습니다.

`swiftUIViewsPredicate`
: SwiftUI 뷰를 RUM 뷰로 추적하는 기능을 활성화합니다. `DefaultSwiftUIRUMViewsPredicate`로 설정하여 기본 구현을 사용하거나 앱에 맞는 [자체 `SwiftUIRUMViewsPredicate`][5] 구현을 작성할 수 있습니다.

`telemetrySampleRate`
: Datadog이 SDK를 모니터링하는 데 사용하는 SDK 내부 텔레메트리의 샘플링 비율입니다. 값은 `0`에서 `100` 사이여야 합니다. 기본값은 `20`입니다.

`trackAnonymousUser`
: 활성화하면 SDK는 앱을 다시 실행해도 유지되는 고유한 개인 식별 정보가 없는 익명 사용자 ID를 생성합니다. 이 ID는 각 RUM 세션에 첨부되어, 개인 데이터를 수집하지 않고 동일 사용자/장치에서 발생한 세션을 연결할 수 있습니다. 기본값은 `true`입니다.

`trackBackgroundEvents`
: 활성 뷰가 없을 때 RUM 이벤트를 추적할지 여부를 결정합니다. 기본값은 `false`입니다. macOS에서는 사용할 수 없으며, 활성 뷰가 없을 때 추적된 일부 이벤트는 첫 번째 뷰가 시작된 후 `NoActiveView` 뷰에 유지됩니다. [백그라운드 이벤트 추적][14]을 참조하세요.

`trackFrustrations`
: 사용자 불만의 자동 추적을 활성화할지 여부를 결정합니다. 기본값은 `true`입니다.

`trackMemoryWarnings`
: 메모리 경고 자동 추적을 활성화할지 여부를 결정합니다. 기본값은 `true`입니다. macOS에서는 사용할 수 없습니다.

`trackSlowFrames`
: SDK가 뷰의 느린 프레임을 추적할지 여부를 결정합니다. 기본값은 `true`입니다. macOS에서는 사용할 수 없습니다.

`trackWatchdogTerminations`
: Watchdog이 실행한 애플리케이션 종료를 SDK가 추적할지 여부를 결정합니다. 기본 설정은 `false`입니다. macOS에서는 사용할 수 없습니다.

`uiKitActionsPredicate`
: 사용자 상호작용(탭)을 RUM 액션으로 추적하는 기능을 활성화합니다. `DefaultUIKitRUMActionsPredicate`를 설정하여 `predicate`의 기본 구현을 사용하거나 앱에 맞게 [자체 `UIKitRUMActionsPredicate`][4]을 구현할 수 있습니다. macOS에서는 사용할 수 없습니다.

`uiKitViewsPredicate`
: `UIViewControllers`를 RUM 뷰로 추적하도록 활성화합니다. `DefaultUIKitRUMViewsPredicate`를 설정하여 `predicate`의 기본 구현을 사용하거나 앱에 맞게 [자체 `UIKitRUMViewsPredicate`][5]을 구현할 수 있습니다. macOS에서는 사용할 수 없습니다.

`urlSessionTracking`
: `URLSession` 작업(네트워크 요청)을 RUM 리소스로 추적하도록 활성화합니다. `firstPartyHostsTracing` 파라미터는 RUM이 활성화된 경우 `first-party` 리소스로 분류되고 추적 기능이 활성화된 경우 추적 정보가 주입되는 호스트를 정의합니다. `resourceAttributesProvider` 파라미터는 RUM iOS SDK가 수집하는 각 리소스에 대해 호출되며, 인터셉트된 리소스의 사용자 지정 속성을 제공하는 클로저를 정의합니다. 이 클로저는 작업 정보를 전달받아 호출되며, 사용자 지정 리소스 속성을 반환하거나 첨부할 속성이 없는 경우 `nil`을 반환할 수 있습니다. `disallowList` 파라미터는 [추적에서 제외할 URL 패턴][6]을 정의합니다. `trackResourceHeaders` 파라미터는 리소스에 대해 캡처할 HTTP 헤더를 구성합니다. 기본값은 `.disabled`입니다. 기본 헤더 세트를 캡처하려면 `.defaults`을 사용하세요.

`viewEventMapper`
: 조회 이벤트의 데이터 스크러빙 콜백입니다. 이를 사용하여 조회 이벤트가 Datadog으로 전송되기 전에 조회 이벤트를 수정할 수 있습니다. 자세한 내용은 [RUM 이벤트 수정 또는 삭제][3]를 참조하세요.

`vitalsUpdateFrequency`
: 모바일 바이탈 데이터를 수집하는 선호 빈도입니다. 사용 가능한 값은 `.frequent`(100ms마다), `.average`(500ms마다), `.rare`(1s마다)입니다. vitals 모니터링을 비활성화하려면 `nil`로 설정하세요.

## RUM 데이터 보강{% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 속성, 사용자 정보, 계정 정보 및 기타 컨텍스트를 추가하려면 [RUM 데이터 보강][11]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/install/?platform=ios
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios
[4]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#automatically-track-user-interactions
[5]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views
[6]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#exclude-urls-from-rum-resource-tracking
[7]: /ko/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[8]: https://www.ntppool.org/en/
[9]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[10]: /ko/real_user_monitoring/remote_configuration/
[11]: /ko/real_user_monitoring/enrich_rum_data/
[12]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[13]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[14]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[15]: /ko/real_user_monitoring/setup/install/?platform=ios#macos-support
[16]: /ko/real_user_monitoring/setup/data_collected/?platform=ios#view-accessibility-attributes
