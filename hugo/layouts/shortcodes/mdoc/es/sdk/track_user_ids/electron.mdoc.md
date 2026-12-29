Adjunte la identidad del usuario y de la cuenta a todos los eventos y trazas de RUM posteriores. El SDK propaga la identidad a los eventos del renderizador automáticamente.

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

- `setUserInfo` y `setAccountInfo` requieren un `id`. El SDK ignora las llamadas a `setUserInfo` sin uno y registra una advertencia.
- `addUserExtraInfo` fusiona los atributos en el `extraInfo` del usuario y funciona incluso antes de que se llame a `setUserInfo`. Ignora los campos estándar `id`, `name` y `email`.
- `addAccountExtraInfo` requiere una llamada previa a `setAccountInfo`. Ignora los campos estándar `id` y `name`.
- Establezca un atributo en `null` para eliminarlo.
- `getUserInfo` y `getAccountInfo` devuelven una copia del valor actual o `undefined` si no se ha establecido ninguno.
