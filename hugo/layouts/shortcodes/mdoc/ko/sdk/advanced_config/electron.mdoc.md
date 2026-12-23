<!--
This partial contains advanced configuration instructions for the Electron SDK.
-->

아직 Electron SDK를 설정하지 않았다면 [Electron 설정 지침][ac-intro-1]을 따르세요.

[ac-intro-1]: /real_user_monitoring/setup/install/?platform=electron

## 초기화 파라미터 {% #initialization-parameters %}

이 파라미터를 메인 프로세스의 `init`에 전달하세요.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `clientToken` | `string` | 예 | | Datadog 클라이언트 토큰 |
| `applicationId` | `string` | 예 | | RUM 애플리케이션 ID |
| `site` | `string` | 예 | | Datadog 사이트(예: `datadoghq.com`, `datadoghq.eu`, `us3.datadoghq.com`, `us5.datadoghq.com`, `ap1.datadoghq.com`, `ap2.datadoghq.com`, `ddog-gov.com` 또는 `us2.ddog-gov.com`). |
| `service` | `string` | 예 | | 서비스 이름 |
| `allowedRendererHosts` | `string[]` | 예 | | 메인 프로세스를 통해 보고하도록 허용된 렌더러의 호스트 이름 [허용된 렌더러 호스트][ac-init-1]를 참조하세요. |
| `env` | `string` | 아니요 | | 애플리케이션 환경 |
| `version` | `string` | 아니요 | | 애플리케이션 버전 |
| `sessionSampleRate` | `number` | 아니요 | `100` | 수집할 세션의 비율(`0`에서 `100`까지) `0`이면 세션을 수집하지 않으며, `100`이면 모든 세션을 수집합니다. |
| `trackingConsent` | `'granted' \| 'pending' \| 'not-granted'` | 아니요 | `'granted'` | 최종 사용자의 초기 추적 동의 [추적 동의][ac-init-2]를 참조하세요. |
| `logsSampleRate` | `number` | 아니요 | `100` | 유지할 로그의 비율(`0`에서 `100`까지, 각 로그를 독립적으로 샘플링) 메인 프로세스 로그 및 메인 프로세스를 거치는 렌더러 로그에 적용됩니다. [Electron 로그 수집][ac-init-3]을 참조하세요. |
| `traceSampleRate` | `number` | 아니요 | `100` | 일치하는 `traceSamplingRules` 규칙이 없을 때 유지할 메인 프로세스 트레이스의 비율(`0`에서 `100`까지) |
| `traceSamplingRules` | `TraceSamplingRule[]` | 아니요 | `[]` | 메인 프로세스 트레이스에 대한 순서가 지정된 샘플링 규칙 [트레이스 샘플링 규칙][ac-init-4]을 참조하세요. |
| `sessionReplaySampleRate` | `number` | 아니요 | `0` | Session Replay를 기록하는 샘플링된 세션의 비율(`0`에서 `100`까지) `0`이면 Session Replay가 비활성화됩니다. [Session Replay][ac-init-5]을 참조하세요. |
| `profilingSampleRate` | `number` | 아니요 | `0` | 샘플링된 세션 중 프로파일링되는 세션의 비율(`0`부터 `100`까지) `0`은 렌더러 프로파일링을 비활성화합니다. [Profiling][ac-init-6]을 참조하세요. |
| `defaultPrivacyLevel` | `'mask' \| 'allow' \| 'mask-user-input'` | 아니요 | `'mask'` | 렌더러의 Session Replay에 대한 기본 개인정보 보호 수준 [Session Replay 개인정보 보호 옵션][ac-init-7]을 참조하세요. |
| `batchSize` | `'SMALL' \| 'MEDIUM' \| 'LARGE'` | 아니요 | `'MEDIUM'` | 배치 파일을 조기에 닫는 크기 임계값: `SMALL`은 16 KiB, `MEDIUM`은 512 KiB, `LARGE`은 4 MiB입니다. |
| `uploadFrequency` | `'RARE' \| 'NORMAL' \| 'FREQUENT'` | 아니요 | `'NORMAL'` | SDK가 대기 중인 배치를 업로드하는 빈도 및 이벤트가 누적되는 기간: `RARE`은 30초, `NORMAL`은 10초, `FREQUENT`은 5초입니다. |
| `beforeSendRum` | `RumBeforeSend` | 아니요 | | 전송 전 RUM 이벤트 수정 또는 삭제 [RUM 이벤트 수정 또는 삭제][ac-init-8]를 참조하세요. |
| `beforeSendLog` | `LogBeforeSend` | 아니요 | | 메인 프로세스 로그와 메인 프로세스를 거치는 렌더러 로그의 수정 또는 삭제 [로그 필터링 및 민감 정보 제거][ac-init-9]를 참조하세요. |

{% alert level="info" %}
`sessionReplaySampleRate` 및 `profilingSampleRate`은 샘플링된 세션에만 적용됩니다. `sessionSampleRate: 0`을 사용하면 어떤 세션도 Session Replay를 기록하지 않으며 프로파일링되지도 않습니다.
{% /alert %}

[ac-init-1]: #allowed-renderer-hosts
[ac-init-2]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[ac-init-3]: /logs/log_collection/electron/
[ac-init-4]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[ac-init-5]: /session_replay/setup_and_configuration/?platform=electron
[ac-init-6]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[ac-init-7]: /session_replay/privacy_options/?platform=electron
[ac-init-8]: /real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[ac-init-9]: /logs/log_collection/electron/#filter-and-scrub-logs

## 허용된 렌더러 호스트 {% #allowed-renderer-hosts %}

`allowedRendererHosts`은 메인 프로세스를 통해 보고할 수 있는 렌더러를 나열합니다. 허용되지 않은 렌더러는 Browser SDK를 자체적으로 실행하며, 해당 이벤트는 메인 프로세스를 거치지 않습니다.

| 값 | 허용 |
|-------|--------|
| `['example.com']` | `example.com` 및 모든 하위 도메인의 렌더러 |
| `['*.example.com']` | `example.com`의 하위 도메인만 해당 |
| `['myapp']` | 호스트 이름이 `myapp`인 사용자 지정 프로토콜을 사용하는 렌더러(예: `app://myapp/index.html`) |
| `['file://']` | 모든 `file://` 렌더러 `file://`의 경우 경로 수준 필터링은 불가능합니다. |
| `['*']` | `file://`을 포함한 모든 렌더러 |
| `[]` | 렌더러 없음 |

`app://`와 같은 사용자 지정 프로토콜의 경우 `://`와 첫 번째 `/` 사이의 부분인 호스트 이름을 사용하세요.

{% alert level="warning" %}
`['*']`은 개발용으로만 사용하세요. 운영 환경에서는 애플리케이션이 로드하는 특정 호스트 이름을 나열하세요.
{% /alert %}

## 작업 추적 {% #track-operations %}

메인 프로세스에서 로그인이나 결제와 같은 중요한 사용자 대면 워크플로의 단계를 추적하려면 `startOperation`, `succeedOperation` 및 `failOperation`을 사용하세요. [중요 작업 추적][ac-ops-1]을 참조하세요.

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 컨텍스트, 사용자 정보 등을 추가하려면 [RUM 데이터 보강][ac-ops-2]을 참조하세요.

[ac-ops-1]: /real_user_monitoring/track_critical_operations/
[ac-ops-2]: /real_user_monitoring/enrich_rum_data/
