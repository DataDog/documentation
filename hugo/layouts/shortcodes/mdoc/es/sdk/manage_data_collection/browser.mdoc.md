Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog](/real_user_monitoring/setup/install/?platform=browser).

### Acceder al contexto interno {% #access-the-internal-context %}

Después de inicializar el RUM Browser SDK, puede acceder al contexto interno del SDK. Esto proporciona identificadores y metadatos principales que el SDK utiliza internamente, como los ID de sesión y los detalles de la aplicación.

Puede explorar los siguientes atributos:

| Atributo      | Descripción                                                       |
| -------------- | ----------------------------------------------------------------- |
| application_id | ID de la aplicación.                                            |
| session_id     | ID de la sesión.                                                |
| user_action    | Objeto que contiene el ID de la acción (o undefined si no se encuentra ninguna acción). |
| view           | Objeto que contiene detalles sobre el evento de vista actual.           |

Para obtener más información, consulte [Datos recopilados por RUM para navegador][1].

Por ejemplo:

```json
{
  application_id : "xxx",
  session_id : "xxx",
  user_action: { id: "xxx" },
  view : {
    id : "xxx",
    referrer : "",
    url: "http://localhost:8080/",
    name: "homepage"
  }
}
```

Opcionalmente, puede utilizar el parámetro `startTime` para obtener el contexto de un momento específico. Si se omite el parámetro, se devuelve el contexto actual.

```typescript
getInternalContext (startTime?: 'number' | undefined)
```

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function () {
  window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% /tabs %}

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
