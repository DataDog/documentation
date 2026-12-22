後続のすべての RUM (リアルユーザーモニタリング) イベントおよびトレースに、ユーザーとアカウントの識別情報を関連付けます。SDK (ソフトウェア開発キット) は、その識別情報をレンダラーイベントに自動的に伝播します。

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

- `setUserInfo` と `setAccountInfo` には `id` が必要です。SDK は、 がない `setUserInfo` 呼び出しを無視し、警告をログに記録します。
- `addUserExtraInfo`属性をユーザー `extraInfo` にマージし、`setUserInfo` が呼び出される前でも機能します。標準フィールドの `id`、`name`、および `email` は無視されます。
- `addAccountExtraInfo`事前に `setAccountInfo` の呼び出しが必要です。標準フィールドの `id` および `name` は無視されます。
-  属性を `null` に設定すると、その属性が削除されます。
- `getUserInfo`と `getAccountInfo` は現在の値のコピーを返し、値が設定されていない場合は `undefined` を返します。
