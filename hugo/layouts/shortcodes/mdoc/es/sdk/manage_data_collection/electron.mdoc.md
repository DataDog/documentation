## Consentimiento de seguimiento {% #tracking-consent %}

Para ayudarle a cumplir con regulaciones como GDPR y CCPA, el SDK recopila y envía datos de acuerdo con el consentimiento de seguimiento del usuario final.

| Valor | Comportamiento |
|-------|----------|
| `'granted'` (predeterminado) | El SDK recopila y envía datos. |
| `'pending'` | El SDK recopila datos y los mantiene en el disco. Envía los datos si se otorga el consentimiento y los elimina si se rechaza el consentimiento. |
| `'not-granted'` | El SDK no guarda ni envía datos nuevos. Los datos almacenados anteriormente con consentimiento se siguen enviando. |

Inicialice el SDK con el consentimiento conocido al inicio y actualícelo con `setTrackingConsent` cuando el usuario final responda:

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

- Rechazar el consentimiento finaliza la sesión. El siguiente valor de `'pending'` o `'granted'` inicia una nueva sesión. Moverse entre `'pending'` y `'granted'` mantiene la sesión.
- Los eventos de RUM, registros, spans, perfiles y grabaciones de Session Replay que comienzan mientras se rechaza el consentimiento, o mientras está pendiente y luego se rechaza, no se envían, incluso si se informan después de que se vuelve a otorgar el consentimiento.
- El SDK no restaura el consentimiento en el siguiente inicio, así que páselo en cada inicio. Los datos guardados mientras el consentimiento está pendiente se eliminan en el siguiente inicio si no se tomó ninguna decisión.
- Llame a `setTrackingConsent` después de que `init` se resuelva. Una llamada anterior podría ignorarse.
- Un valor `trackingConsent` no válido aborta `init`. Un valor no válido pasado a `setTrackingConsent` se maneja como `'not-granted'`.
- El SDK inicia el generador de informes de fallos de Electron, que escribe volcados de fallos nativos localmente independientemente del consentimiento. En el siguiente inicio, un fallo se evalúa según el consentimiento en el momento en que ocurrió, luego se envía, se guarda o se descarta de acuerdo con el consentimiento de ese inicio. Su volcado se elimina de cualquier manera.
- Las solicitudes que realiza el proceso principal llevan encabezados de trazas cuando el consentimiento es `'granted'` o `'pending'`, por lo que sus trazas se vinculan con los datos enviados si se otorga el consentimiento. No llevan ninguno cuando se rechaza el consentimiento.

### Procesos de renderizado {% #renderer-processes %}

Establezca el consentimiento en el proceso principal. Se aplica a los renderizadores permitidos por `allowedRendererHosts`, los cuales informan a través del proceso principal. Otros renderizadores ejecutan el Browser SDK por su cuenta, con su propia configuración de `trackingConsent`.

En el caso de los renderizadores que informan a través del proceso principal, al Browser SDK no se le informa sobre el consentimiento y sigue recopilando datos. Como resultado:

- **Encabezados de trazas**: Las solicitudes que rastrea el Browser SDK (`allowedTracingUrls`) llevan encabezados de trazas independientemente del consentimiento.
- **Vistas abiertas cuando se otorga el consentimiento después de una negativa**: La vista de una página abierta se traslada a la nueva sesión en su próxima actualización, y la nueva sesión aparece en Datadog.
  - A diferencia de otros datos, la vista se envía incluso si comenzó mientras se rechazaba el consentimiento o mientras este estaba pendiente y luego se rechazó.
  - La vista incluye todo lo que midió desde que comenzó.
  - La sesión anterior ya no enumera la vista.
  - En la nueva sesión, Session Replay reproduce la página solo a partir de su siguiente vista.

## Almacenamiento de datos {% #data-storage %}

El SDK almacena los eventos en el disco antes de cargarlos a Datadog. Los eventos se conservan durante los reinicios de la aplicación, por lo que los datos recopilados antes de un cierre inesperado se envían en el siguiente inicio.

Para ajustar cómo el SDK agrupa y carga los eventos almacenados, configure `batchSize` y `uploadFrequency` en la llamada `init` del proceso principal. Consulte [Parámetros de inicialización][1].

[1]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
