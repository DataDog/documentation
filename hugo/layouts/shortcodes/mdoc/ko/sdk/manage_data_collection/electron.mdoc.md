## 추적 동의 {% #tracking-consent %}

GDPR 및 CCPA와 같은 규정을 준수할 수 있도록 SDK는 최종 사용자의 추적 동의에 따라 데이터를 수집하고 전송합니다.

| 값 | 동작 |
|-------|----------|
| `'granted'` (기본값) | SDK가 데이터를 수집하고 전송합니다. |
| `'pending'` | SDK가 데이터를 수집하여 디스크에 보관합니다. 동의가 부여되면 데이터를 전송하고, 거부되면 데이터를 삭제합니다. |
| `'not-granted'` | SDK는 새 데이터를 보관하거나 전송하지 않습니다. 동의를 통해 이전에 저장된 데이터는 계속 전송됩니다. |

시작 시 확인된 동의 상태로 SDK를 초기화하고, 최종 사용자가 응답하면 `setTrackingConsent`을 사용해 동의 상태를 업데이트합니다.

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

- 동의를 거부하면 세션이 종료됩니다. 다음 `'pending'` 또는 `'granted'` 값은 새 세션을 시작합니다. `'pending'`와 `'granted'` 사이를 이동해도 세션은 유지됩니다.
- 동의가 거부되었거나, 보류 중이었다가 거부된 상태에서 시작된 RUM 이벤트, 로그, 스팬, 프로필 및 Session Replay 기록은 나중에 동의가 다시 부여되더라도 전송되지 않습니다.
- SDK는 다음 실행 시 동의 상태를 복원하지 않으므로 실행할 때마다 동의 상태를 전달합니다. 동의가 보류 중인 동안 보관된 데이터는 결정이 내려지지 않으면 다음 실행 시 삭제됩니다.
- `init`의 처리가 완료된 후 `setTrackingConsent`을 호출합니다. 그보다 먼저 호출하면 무시될 수 있습니다.
- 유효하지 않은 `trackingConsent` 값이 전달되면 `init` 호출이 중단됩니다. `setTrackingConsent`에 전달된 유효하지 않은 값은 `'not-granted'` 값으로 처리됩니다.
- SDK는 Electron의 크래시 리포터를 시작하며, 이는 동의 여부와 관계없이 로컬에 네이티브 크래시 덤프를 기록합니다. 다음 실행 시 크래시는 발생 당시의 동의 상태를 기준으로 평가된 후, 다음 실행 시의 동의 상태에 따라 전송되거나 보관되거나 폐기됩니다. 덤프는 어떤 경우든 삭제됩니다.
- 메인 프로세스가 수행하는 요청은 동의가 `'granted'` 또는 `'pending'`일 때 추적 헤더를 포함하므로, 동의가 부여된 경우 해당 추적은 전송된 데이터와 연결됩니다. 동의가 거부된 경우 요청은 추적 헤더를 포함하지 않습니다.

### 렌더러 프로세스 {% #renderer-processes %}

메인 프로세스에서 동의를 설정합니다. 이는 메인 프로세스를 통해 보고하는 `allowedRendererHosts`에 의해 허용된 렌더러에 적용됩니다. 다른 렌더러는 자체 `trackingConsent` 설정을 사용하여 Browser SDK를 독립적으로 실행합니다.

메인 프로세스를 통해 보고하는 렌더러의 경우, Browser SDK는 동의 여부를 알지 못하며 계속 데이터를 수집합니다. 따라서 다음이 적용됩니다.

- **추적 헤더**: Browser SDK가 추적하는 요청(`allowedTracingUrls`)은 동의 여부와 관계없이 추적 헤더를 포함합니다.
- **거부 후 동의가 부여될 때 열려 있는 뷰**: 열려 있는 페이지의 뷰는 다음 업데이트 시 새 세션으로 이동하며, 새 세션이 Datadog에 나타납니다.
  - 다른 데이터와 달리, 뷰는 동의가 거부되었거나 보류 중이었다가 거부된 상태에서 시작되었더라도 전송됩니다.
  - 뷰에는 시작 시점부터 측정된 모든 데이터가 포함됩니다.
  - 이전 세션에는 더 이상 해당 뷰가 나열되지 않습니다.
  - 새 세션에서 Session Replay는 다음 뷰부터만 페이지를 재생합니다.

## 데이터 저장 {% #data-storage %}

SDK는 이벤트를 Datadog에 업로드하기 전에 디스크에 저장합니다. 이벤트는 애플리케이션 재시작 후에도 보존되므로, 예기치 않은 종료 전에 수집된 데이터는 다음 실행 시 전송됩니다.

SDK가 저장된 이벤트를 일괄 처리하고 업로드하는 방식을 조정하려면 메인 프로세스 `init` 호출에서 `batchSize` 및 `uploadFrequency`을 설정합니다. [초기화 파라미터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
