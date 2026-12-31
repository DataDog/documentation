## 세션 샘플링 속도 구성 {% #configure-the-session-sample-rate %}

수집할 세션의 비율을 제어하려면 메인 프로세스의 `init` 호출에서 `sessionSampleRate`을 `0`에서 `100` 사이의 값으로 설정합니다. `0`은 세션을 수집하지 않으며, `100`(기본값)은 모든 세션을 수집합니다.

```typescript
await init({
  // ...
  sessionSampleRate: 80,
});
```

메인 프로세스는 자체 세션과 이를 통해 보고하는 렌더러 프로세스의 세션을 관리합니다. `sessionPersistence`를 포함하여 렌더러 `datadogRum.init` 호출에 설정된 샘플링 옵션은 무시됩니다.

`sessionReplaySampleRate` 및 `profilingSampleRate`은 샘플링된 세션에만 적용됩니다. `sessionSampleRate: 0`를 사용하면 어떤 세션에서도 Session Replay가 기록되거나 프로파일링이 수행되지 않습니다.

## 세션 중지 {% #stop-a-session %}

예를 들어 최종 사용자가 공유 또는 키오스크 장치에서 로그아웃할 때 현재 세션을 종료하려면 메인 프로세스에서 `stopSession`을 호출합니다. 어느 창에서든 최종 사용자가 다음에 상호작용하면 새 세션이 시작됩니다.

```typescript
import { stopSession } from '@datadog/electron-sdk';

stopSession();
```

## 세션 만료 {% #session-expiration %}

메인 프로세스와 렌더러 프로세스에서 세션 중에 생성된 모든 RUM 이벤트는 동일한 `session.id`을 공유합니다. `init`가 완료되기 전에 열린 창은 세션을 활성 상태로 유지하는 상호작용을 포함하여 데이터를 전송하지 않습니다. 최종 사용자가 그러한 창에서만 상호작용하는 경우, 15분 동안 활동이 없으면 세션이 만료되고 새로운 세션이 시작되지 않습니다. 자세한 내용은 [문제 해결][1]을 참조하세요.

[1]: /ko/real_user_monitoring/reference/troubleshooting/?platform=electron#browser-windows-opened-before-init-completes-are-not-tracked
