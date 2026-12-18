## Ajouter des attributs globaux {% #add-global-attributes %}

Attachez des attributs personnalisés du processus principal à tous les événements RUM ultérieurs, y compris les événements provenant des moteurs de rendu.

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

Le SDK envoie les attributs dans le champ `context` de chaque événement. `setGlobalContext` remplace l'intégralité du contexte. Pour modifier un seul attribut, utilisez `setGlobalContextProperty`.

Les moteurs de rendu conservent leur propre contexte global, défini avec `datadogRum.setGlobalContext` dans le SDK du navigateur. Le SDK fusionne les deux contextes pour les événements des moteurs de rendu, et la valeur du moteur de rendu prévaut en cas de conflit de clé. Consultez [Ajouter un contexte personnalisé pour le SDK du navigateur][1].

[1]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser
