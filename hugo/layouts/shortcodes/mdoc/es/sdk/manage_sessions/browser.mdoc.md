## Configure la tasa de muestreo de sesiones {% #configure-the-session-sample-rate %}

De forma predeterminada, el SDK de navegador recopila el 100% de las sesiones. Para controlar cuántas sesiones envía el SDK a Datadog, establezca el parámetro `sessionSampleRate` (un porcentaje) al inicializar RUM:

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: '<DATADOG_SITE>',
    sessionSampleRate: 100,
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    });
```

{% /tab %}
{% /tabs %}

Cuando una sesión se excluye del muestreo, el SDK no recopila ninguna vista de página ni telemetría asociada para esa sesión.

Puede ajustar la tasa de muestreo de sesiones, pero Datadog recomienda usar [filtros de retención][1] para controlar el volumen retenido.

## Recupere el ID de sesión {% #retrieve-the-session-id %}

Para obtener el ID de la sesión actual, lea `session_id` del contexto interno del SDK:

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const sessionId = datadogRum.getInternalContext()?.session_id;
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    const sessionId = window.DD_RUM.getInternalContext()?.session_id;
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
const sessionId = window.DD_RUM && window.DD_RUM.getInternalContext()?.session_id;
```

{% /tab %}
{% /tabs %}

Para ver los otros atributos disponibles en el contexto interno, consulte [Acceder al contexto interno][2].

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /es/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=browser#access-the-internal-context
