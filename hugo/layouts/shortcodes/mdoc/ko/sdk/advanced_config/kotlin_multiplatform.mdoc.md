<!--
This partial contains advanced configuration instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

아직 SDK를 설정하지 않았다면, [Kotlin Multiplatform 설정 지침][1]을 참조하세요.

## 초기화 파라미터 {% #initialization-parameters %}

라이브러리를 초기화하기 위해 Datadog 구성을 생성할 때 `Configuration.Builder`에서 다음 메서드를 사용할 수 있습니다.

`useSite(DatadogSite)`
: 대상 데이터를 EU, US1, US3, US5, US1_FED, US2_FED, AP1 및 AP2 사이트로 전환합니다.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Datadog으로 전송되는 요청의 개별 배치 크기를 정의합니다.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Datadog 엔드포인트로 이루어지는 요청 빈도를 정의합니다(요청이 가능한 경우).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: 각 업로드 주기마다 전송되는 배치 수를 정의합니다.

`trackCrashes(Boolean)`
: JVM/iOS 크래시 추적 여부를 제어할 수 있습니다. 기본값은 `true`입니다.

RUM 기능을 활성화하기 위해 RUM 구성을 생성할 때 `RumConfiguration.Builder`에서 다음 메서드를 사용할 수 있습니다.

### 공통 구성 방법 {% #common-configuration-methods %}

`trackLongTasks(durationThreshold)`
: 메인 스레드에서 `durationThreshold`을 초과하는 시간이 걸리는 작업을 Datadog에서 긴 작업으로 추적하도록 설정합니다. 자세한 내용은 [긴 작업 자동 추적][2]을 참조하세요.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: 모바일 바이탈 데이터를 수집할 때 원하는 빈도를 설정합니다.

`setSessionSampleRate(<sampleRate>)`
: RUM 세션 샘플링 비율을 설정합니다. (0은 RUM 이벤트가 전송되지 않음을 의미합니다. 100은 모든 세션이 유지됨을 의미합니다.) 자세한 내용은 [세션 관리][3]를 참조하세요.

`setSessionListener(RumSessionListener)`
: 새 RUM 세션이 시작될 때 알림을 받을 리스너를 설정합니다.

`setTelemetrySampleRate`
: Datadog에서 사용하는 SDK 내부 텔레메트리의 샘플링 비율입니다. 값은 `0`에서 `100` 사이여야 합니다. 기본값은 `20`입니다.

`setViewEventMapper`
: RUM ViewEvent에 대한 ViewEventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 ViewEvent 속성을 수정할 수 있습니다.

`setResourceEventMapper`
: RUM ResourceEvent에 대한 EventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 ResourceEvent 속성을 수정할 수 있습니다.

`setActionEventMapper`
: RUM ActionEvent에 대한 EventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 ActionEvent 속성을 수정할 수 있습니다.

`setErrorEventMapper`
: RUM ErrorEvent에 대한 EventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 ErrorEvent 속성을 수정할 수 있습니다.

`setLongTaskEventMapper`
: RUM LongTaskEvent에 대한 EventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 LongTaskEvent 속성을 수정할 수 있습니다.

`trackBackgroundEvents`
: 포그라운드에서 활동이 없을 때 RUM 이벤트 추적을 활성화/비활성화합니다. 기본적으로 백그라운드 이벤트는 추적되지 않습니다. 이 기능을 활성화하면 추적되는 세션 수가 증가하여 청구 금액도 늘어날 수 있습니다. [백그라운드 이벤트 추적][4]을 참조하세요.

`trackFrustrations`
: 불만족 신호 추적을 활성화/비활성화합니다.

### Android 구성 방법 {% #android-configuration-methods %}

이 메서드는 Android 소스 세트에서만 액세스할 수 있습니다.

`trackNonFatalAnrs(Boolean)`
: 치명적이지 않은 ANR 추적을 활성화합니다. 이 기능은 Android API 29 이하에서는 기본적으로 활성화되어 있으며, Android API 30 이상에서는 기본적으로 비활성화되어 있습니다.

`trackUserInteractions(Array<ViewAttributesProvider>)`
: 사용자 상호작용(탭, 스크롤, 스와이프 등) 추적을 활성화합니다. 이 매개변수를 사용하면 사용자가 상호작용한 위젯을 기반으로 RUM 작업 이벤트에 사용자 지정 속성을 추가할 수도 있습니다. [사용자 상호작용 추적][7]을 참조하세요.

`useViewTrackingStrategy(strategy)`
: 뷰를 추적하는 데 사용되는 전략을 정의합니다. 자세한 내용은 [뷰 자동 추적][5]을 참조하세요.

### iOS 구성 방법 {% #ios-configuration-methods %}

`trackUiKitViews(UIKitRUMViewsPredicate)`
: `UIViewController`에 대한 RUM 뷰 자동 추적을 활성화합니다. 자세한 내용은 [뷰 자동 추적][5]을 참조하세요.

`trackUiKitActions(UIKitRUMActionsPredicate)`
: `UITouch` 이벤트를 RUM 작업으로 자동 추적하도록 활성화합니다. 술어 구현은 주어진 상호작용을 수락해야 하는 경우 RUM 작업 매개변수를 반환해야 하며, 무시하려면 `null` 값을 반환해야 합니다. 기본적으로 모든 터치는 수락됩니다. [사용자 상호작용 추적][7]을 참조하세요.

`setAppHangThreshold(Long)`
: 지정된 임계값(밀리초 단위)으로 앱 멈춤 모니터링을 활성화합니다. 자세한 내용은 [앱 멈춤 보고 추가][6]를 참조하세요.

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 속성, 사용자 정보, 계정 정보, 기능 플래그 등을 추가하려면 [RUM 데이터 보강][8]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform#automatically-track-long-tasks
[3]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[4]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[5]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#automatically-track-views
[6]: /ko/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[7]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform#automatically-track-user-interactions
[8]: /ko/real_user_monitoring/enrich_rum_data/
