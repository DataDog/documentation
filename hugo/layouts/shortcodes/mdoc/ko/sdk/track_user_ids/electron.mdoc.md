모든 후속 RUM 이벤트와 트레이스에 사용자 및 계정 식별 정보를 첨부합니다. SDK는 식별 정보를 렌더러 이벤트에 자동으로 전파합니다.

```typescript
import {
  setUserInfo,
  clearUserInfo,
  addUserExtraInfo,
  setAccountInfo,
  clearAccountInfo,
  addAccountExtraInfo,
} from '@datadog/electron-sdk';

// On login
setUserInfo({ id: 'user-123', name: 'Alice', email: 'alice@example.com' });
setAccountInfo({ id: 'account-456', name: 'Acme Corp' });

// Add custom attributes
addUserExtraInfo({ plan: 'premium', role: 'admin' });
addAccountExtraInfo({ tier: 'enterprise', region: 'us' });

// Remove a custom attribute
addUserExtraInfo({ role: null });

// On logout
clearUserInfo();
clearAccountInfo();
```

- `setUserInfo` 및 `setAccountInfo`에는 `id`가 필요합니다. SDK는 필수 항목 없이 이루어진 `setUserInfo` 호출을 무시하고 경고를 기록합니다.
- `addUserExtraInfo` 속성을 사용자 `extraInfo`에 병합하며, `setUserInfo` 호출 전에도 작동합니다. 표준 필드 `id`, `name` 및 `email`을 무시합니다.
- `addAccountExtraInfo` 이전 `setAccountInfo` 호출이 필요합니다. 표준 필드 `id` 및 `name`를 무시합니다.
- 속성을 `null`로 설정하면 제거됩니다.
- `getUserInfo` `getAccountInfo`도 현재 값의 복사본을 반환하며, 설정된 값이 없으면 `undefined`를 반환합니다.
