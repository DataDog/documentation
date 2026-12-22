<!--
This partial contains advanced configuration instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

아직 SDK를 설정하지 않았다면 [Android 설정 지침][1]을 참조하세요.

## 초기화 파라미터 {% #initialization-parameters %}

라이브러리를 초기화하기 위해 Datadog 구성을 생성할 때 `Configuration.Builder`에서 다음 메서드를 사용할 수 있습니다.

`setFirstPartyHosts()`
: 트레이싱이 활성화되고 RUM 리소스가 `first-party`으로 분류된 호스트를 정의합니다. 각 항목에는 일반 호스트 이름(예: `"example.com"`)이나 `*` 하나만 포함한 와일드카드 패턴(예: `"*.example.com"`)을 사용할 수 있으며, 와일드카드는 등록 가능한 도메인의 하위 도메인을 대상으로 해야 하므로 `"*.com"`과 같은 패턴은 삭제됩니다. **참고**: Datadog 구성에서 사용자 지정 트레이싱 헤더 유형을 정의하고 `GlobalTracer`에 등록된 트레이서를 사용 중인 경우, 사용 중인 SDK에도 동일한 트레이싱 헤더 유형을 설정해야 합니다.

`useSite(DatadogSite)`
: 대상 데이터를 EU1, US1, US3, US5, US1_FED, US2_FED, AP1 및 AP2 사이트로 전환합니다.

`setRemoteConfigurationId(String)`
: RUM 애플리케이션의 Remote Configuration ID를 설정하여 애플리케이션의 새 버전을 배포하지 않고도 Datadog에서 지원되는 SDK 설정을 업데이트할 수 있습니다. [RUM Remote Configuration][10]을 참조하세요.

`setFirstPartyHostsWithHeaderType`
: 퍼스트 파티 호스트 목록을 설정하고 분산 트레이싱에 사용되는 HTTP 헤더 유형을 지정합니다. 각 항목에는 일반 호스트 이름(예: `"example.com"`)이나 `*` 하나만 포함한 와일드카드 패턴(예: `"*.example.com"`)을 사용할 수 있으며, 와일드카드는 등록 가능한 도메인의 하위 도메인을 대상으로 해야 하므로 `"*.com"`와 같은 패턴은 삭제됩니다.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Datadog으로 전송되는 요청의 개별 배치 크기를 정의합니다.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Datadog 엔드포인트로 이루어지는 요청의 빈도를 정의합니다(요청이 가능한 경우).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: 각 업로드 주기마다 전송되는 배치 수를 정의합니다.

`setAdditionalConfiguration`
: SDK에서 사용할 수 있는 추가 구성 값을 제공할 수 있습니다.

`setProxy`
: 추적된 데이터를 Datadog의 수집 서버로 업로드하기 위한 사용자 지정 프록시를 활성화합니다.

`setEncryption(Encryption)`
: 장치에 로컬로 저장된 데이터에 적용되는 암호화 함수를 설정합니다.

`setPersistenceStrategyFactory`
: 사용자 지정 지속성 전략을 사용할 수 있습니다.

`setCrashReportsEnabled(Boolean)`
: JVM 충돌 추적 여부를 제어할 수 있습니다. 기본값은 `true`입니다.

`setBackpressureStrategy(BackPressureStrategy)`
: 데이터 양이 많고 내부 대기열이 가득 찼을 때 SDK가 사용하는 전략을 정의합니다.

RUM 기능을 활성화하기 위해 RUM 구성을 생성할 때 `RumConfiguration.Builder`에서 다음 메서드를 사용할 수 있습니다.

`trackUserInteractions(Array<ViewAttributesProvider>)`
: 사용자 상호작용(탭, 스크롤, 스와이프 등) 추적을 활성화합니다. 또한 이 매개변수를 사용하면 사용자가 상호작용한 위젯을 기반으로 RUM Action 이벤트에 사용자 지정 속성을 추가할 수 있습니다. [사용자 상호작용 추적][8]을 참조하세요.

`disableUserInteractionTracking`
: 사용자 상호작용 자동 추적기를 비활성화합니다.

`useViewTrackingStrategy(strategy)`
: 뷰를 추적하는 데 사용되는 전략을 정의합니다. 자세한 내용은 [뷰 자동 추적][2]을 참조하세요.

`trackLongTasks(durationThreshold)`
: 메인 스레드에서 `durationThreshold`보다 오래 걸리는 작업을 Datadog에서 장기 작업으로 추적하도록 활성화합니다. 자세한 내용은 [장기 작업 자동 추적][3]을 참조하세요.

`trackNonFatalAnrs(Boolean)`
: 치명적이지 않은 ANR 추적을 활성화합니다. 이 기능은 Android API 29 이하에서는 기본적으로 활성화되어 있고, Android API 30 이상에서는 기본적으로 비활성화되어 있습니다.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: 모바일 바이탈 데이터를 수집하는 선호 빈도를 설정합니다.

`setSessionSampleRate(<sampleRate>)`
: RUM 세션 샘플링 비율을 설정합니다. (0으로 설정하면 RUM 이벤트가 전송되지 않습니다. 100으로 설정하면 모든 세션이 유지됩니다.) 자세한 내용은 [세션 관리][4]를 참조하세요.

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

`setInitialResourceIdentifier`
: [Time-to-Network-Settled][5] (TNS) 뷰 타이밍 계산에 사용되는 초기 네트워크 리소스에 대한 사용자 지정 식별자를 설정합니다.

`setLastInteractionIdentifier`
: [Interaction-to-Next-View][6] (INV) 타이밍 계산에 사용되는 이전 뷰의 마지막 상호작용에 대한 사용자 지정 식별자를 설정합니다.

`setLongTaskEventMapper`
: RUM LongTaskEvent에 대한 EventMapper를 설정합니다. 이 인터페이스 구현을 사용하여 직렬화 전에 LongTaskEvent 속성을 수정할 수 있습니다.

`trackBackgroundEvents`
: 포그라운드에서 활동이 없을 때 RUM 이벤트 추적을 활성화/비활성화합니다. 기본적으로 백그라운드 이벤트는 추적되지 않습니다. 이 기능을 활성화하면 추적되는 세션 수가 증가하여 청구 금액에 영향을 줄 수 있습니다. [백그라운드 이벤트 추적][7]을 참조하세요.

`trackFrustrations`
: 불만족 신호 추적을 활성화/비활성화합니다.

`useCustomEndpoint`
: RUM을 사용하여 사용자 지정 서버를 타겟팅합니다.

`trackAnonymousUser`
: 활성화하면 SDK는 앱 실행 간에 유지되는 고유하고 비개인적인 익명 사용자 ID를 생성합니다. 이 ID는 각 RUM 세션에 첨부되어, 개인 데이터를 수집하지 않고 동일 사용자/장치에서 발생한 세션을 연결할 수 있습니다. 기본값은 `true`입니다.

`collectAccessibility`
: 접근성 설정이 수집되어 RUM 뷰 이벤트에 포함되는지 여부를 결정합니다. 기본값은 `false`입니다.

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 속성, 사용자 정보, 계정 정보, 기능 플래그 등을 추가하려면 [RUM 데이터 보강][9]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/install/?platform=android
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#automatically-track-long-tasks
[4]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[5]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#time-to-network-settled
[6]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#interaction-to-next-view
[7]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[8]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#automatically-track-user-interactions
[9]: /ko/real_user_monitoring/enrich_rum_data/
[10]: /ko/real_user_monitoring/remote_configuration/
