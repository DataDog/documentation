## Agregar atributos globales {% #add-global-attributes %}

Adjunte atributos personalizados del proceso principal a todos los eventos RUM subsiguientes, incluidos los eventos de los renderizadores.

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

El SDK envía los atributos en el campo `context` de cada evento. `setGlobalContext` reemplaza todo el contexto. Para cambiar un solo atributo, use `setGlobalContextProperty`.

Los renderizadores mantienen su propio contexto global, establecido con `datadogRum.setGlobalContext` en el SDK de navegador. El SDK combina ambos contextos en los eventos del renderizador, y el valor del renderizador prevalece en caso de conflicto de claves. Consulte [Agregar contexto personalizado para el SDK de navegador][1].

[1]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser
