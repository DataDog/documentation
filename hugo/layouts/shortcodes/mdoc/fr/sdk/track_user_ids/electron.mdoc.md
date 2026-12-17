Associez l'identité de l'utilisateur et du compte à tous les événements et traces RUM ultérieurs. Le SDK propage automatiquement l'identité aux événements de rendu.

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

- `setUserInfo` et `setAccountInfo` nécessitent un `id`. Le SDK ignore les appels `setUserInfo` sans celui-ci et enregistre un avertissement.
- `addUserExtraInfo` fusionne les attributs dans le `extraInfo` de l'utilisateur et fonctionne même avant que `setUserInfo` ne soit appelé. Il ignore les champs standard `id`, `name` et `email`.
- `addAccountExtraInfo` nécessite un appel `setAccountInfo` préalable. Il ignore les champs standard `id` et `name`.
- Attribuez la valeur `null` à un attribut pour le supprimer.
- `getUserInfo` et `getAccountInfo` renvoient une copie de la valeur actuelle ou `undefined` si aucune n'est définie.
