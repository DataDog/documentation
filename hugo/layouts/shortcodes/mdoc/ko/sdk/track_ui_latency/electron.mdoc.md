Core Web Vitals 및 뷰 로딩 시간은 Browser SDK에 의해 렌더러 프로세스에서 수집됩니다. [Browser SDK의 UI 지연 시간 추적][1]을 참조하세요.

## 사용자 지정 지속 시간 지표 {% #custom-duration-vitals %}

메인 프로세스에서 이미 알고 있는 지속 시간을 기록하거나 시작 호출과 중지 호출 사이의 지속 시간을 측정합니다.

```typescript
import { addDurationVital, startDurationVital, stopDurationVital } from '@datadog/electron-sdk';

addDurationVital('database.migration', {
  startTime: Date.now() - 1_500,
  duration: 1_500,
  context: { database: 'documents' },
});

startDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { source: 'recent-files' },
});
await openDocument();
stopDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { result: 'success' },
});
```

- 시간은 밀리초 단위입니다.
- `vitalKey`을 사용하여 이름은 같지만 서로 겹치는 지속 시간을 측정합니다. 이는 측정을 식별하며 이벤트에는 포함되지 않습니다.
- 보류 중인 지표와 `name` 및 `vitalKey`이 동일한 지표를 시작하면 보류 중인 측정이 대체됩니다.
- SDK는 시작 및 중지 호출의 옵션을 병합하며, 중지 값이 우선합니다. 알 수 없는 지표를 중지해도 아무런 효과가 없습니다.
- 동일한 프로세스에서 측정을 시작하고 중지합니다. 렌더러에서 지속 시간을 측정하려면 이에 해당하는 `@datadog/browser-rum` API를 사용합니다.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
