<!--
This partial contains troubleshooting content for the Electron SDK.
It can be included in the Electron SDK troubleshooting page or in the unified client_sdks view.
-->

##  개요 {% #overview %}

Datadog Electron SDK에서 예기치 않은 동작이 발생하면 이 가이드를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요.

##  런타임 문제 {% #runtime-issues %}

### `init` 완료 전에 열린 브라우저 창의 추적 누락 {% #browser-windows-opened-before-init-completes-are-not-tracked %}

`init` 완료 전에 열린 창은 다시 로드할 때까지 추적되지 않습니다. 해당 창은 세션을 활성 상태로 유지하는 상호 작용조차 전송하지 않습니다. 최종 사용자가 이러한 창과만 상호 작용하는 경우, 15분 동안 활동이 없으면 세션이 만료되고 새 세션이 시작되지 않습니다.

이 문제를 해결하려면 [메인 프로세스에서 SDK 초기화][2]에 설명된 대로 브라우저 창을 만들기 전에 `init` 완료를 기다리세요. 창을 더 일찍 열어야 하는 경우 `init` 완료 후 다시 로드하세요. 최종 사용자의 동의를 기다리려면 호출을 미루는 대신 시작 시 `trackingConsent: 'pending'` 값을 사용하여 `init` 호출을 하세요. [추적 동의][8]를 참조하세요.

### `init` 호출의 `false` 반환 {% #the-init-call-returns-false %}

구성이 유효하지 않으면 `init` 호출은 `false` 값을 반환합니다.

이 문제를 해결하려면 `init`에 전달된 구성을 확인하세요. 실행할 때마다 `init` 호출을 한 번만 하세요. 나중에 추적 동의를 변경하려면 `init` 호출을 반복하는 대신 `setTrackingConsent` 호출을 하세요. [추적 동의][8]를 참조하세요.

###  렌더러 이벤트가 누락됨 {% #renderer-events-are-missing %}

메인 프로세스는 호스트가 `allowedRendererHosts`에 나열된 렌더러의 이벤트만 허용합니다. 호스트가 나열되지 않은 렌더러는 메인 프로세스를 통해 보고하지 않습니다. 해당 브라우저 SDK는 자체적으로 실행되므로 해당 이벤트는 애플리케이션 세션의 일부가 아닙니다.

이를 해결하려면 렌더러 페이지의 호스트를 `allowedRendererHosts`에 추가하세요. 사용자 지정 프로토콜의 경우 URL의 호스트 이름 구성 요소를 사용하세요. 예를 들어, `app://myapp/index.html`의 경우 `myapp` 값을 사용하세요. 지원되는 패턴은 [허용된 렌더러 호스트][3]를 참조하세요.

또한 렌더러가 로드한 페이지에 [브라우저 SDK가 설정되어 있는지][4] 확인하세요.

### 프로필이 수집되지 않음 {% #no-profiles-are-collected %}

렌더러 프로파일링은 JS Self-Profiling API에 의존하며, 이 API는 페이지가 `Document-Policy: js-profiling` HTTP 응답 헤더와 함께 제공되어야 합니다. `file://`에서 로드된 페이지는 기본적으로 이 헤더와 함께 제공되지 않으므로 프로파일링을 사용할 수 없습니다.

이를 해결하려면 `protocol.handle`으로 처리하는 사용자 지정 프로토콜이나 로컬 HTTP 서버와 같이 응답 헤더를 제어할 수 있는 프로토콜을 통해 렌더러를 제공하세요. 사용자 지정 프로토콜을 사용하는 경우, 앱이 준비되기 전에 `standard` 및 `secure` 권한을 사용하여 권한 있는 프로토콜로 등록하세요. 전체 설정은 [프론트엔드 프로필 수집][5]을 참조하세요.

### 사용자 지정 지속 시간 바이탈이 중지되지 않음 {% #a-custom-duration-vital-never-stops %}

SDK는 `startDurationVital`와 `stopDurationVital`가 동일한 프로세스에서 실행될 때만 지속 시간 바이탈을 기록합니다. 메인 프로세스에서 시작된 바이탈은 렌더러 프로세스에서 중지할 수 없으며, 그 반대도 마찬가지입니다.

이를 해결하려면 동일한 프로세스에서 바이탈을 시작하고 중지하세요. 렌더러 프로세스에서는 해당 `@datadog/browser-rum` API를 직접 사용하세요. [사용자 지정 지속 시간 바이탈][6]을 참조하세요.

### 일부 이벤트가 `beforeSendRum`에 의해 삭제되지 않음 {% #some-events-are-not-dropped-by-beforesendrum %}

`beforeSendRum`에서 `false`를 반환하는 경우에만 이벤트가 삭제됩니다. 다른 반환 값은 이벤트를 유지합니다. 뷰, 실행 컨텍스트 및 네이티브 충돌 이벤트는 삭제할 수 없습니다.

이를 해결하려면 삭제 가능한 이벤트에 대해 `false`를 반환하고, 다른 이벤트의 편집 가능한 필드를 대신 수정하세요. [RUM 이벤트 수정 또는 삭제][7]를 참조하세요.

[1]: /ko/help
[2]: /ko/real_user_monitoring/setup/install/?platform=electron#initialize-the-sdk-in-the-main-process
[3]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ko/real_user_monitoring/setup/install/?platform=browser
[5]: /ko/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[6]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[7]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[8]: /ko/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
