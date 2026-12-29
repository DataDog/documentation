## 전역 속성 추가 {% #add-global-attributes %}

메인 프로세스의 사용자 지정 속성을 렌더러에서 발생하는 이벤트를 포함한 모든 후속 RUM 이벤트에 첨부합니다.

```typescript
import {
  setGlobalContext,
  setGlobalContextProperty,
  removeGlobalContextProperty,
  clearGlobalContext,
  getGlobalContext,
} from '@datadog/electron-sdk';

setGlobalContext({ team: 'checkout', build: '1.2.3' });

// Update one attribute and leave the others untouched
setGlobalContextProperty('feature_flag', 'new-cart');
removeGlobalContextProperty('feature_flag');

// Read a copy of the current context
const context = getGlobalContext();

clearGlobalContext();
```

SDK는 각 이벤트의 `context` 필드에 속성을 전송합니다. `setGlobalContext`는 전체 컨텍스트를 대체합니다. 단일 속성을 변경하려면 `setGlobalContextProperty`을 사용하세요.

렌더러는 브라우저 SDK에서 `datadogRum.setGlobalContext`로 설정한 자체 전역 컨텍스트를 유지합니다. SDK는 렌더러 이벤트에서 두 컨텍스트를 병합하며, 키 충돌 시 렌더러 값이 우선합니다. [브라우저 SDK에 사용자 지정 컨텍스트 추가][1]를 참조하세요.

[1]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser
