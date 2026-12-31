<!--
This partial contains setup instructions for the Browser SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones web con el SDK de navegador de Datadog. El SDK de navegador es compatible con [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] y [Product Analytics][4].

El SDK de navegador es compatible con todos los navegadores modernos de escritorio y móviles.

Si su aplicación utiliza React, Next.js, Angular, Vue, Nuxt, Salesforce Lightning Web Components o Shopify, consulte [Integraciones de frameworks y plataformas](/real_user_monitoring/setup/additional_plugins/?platform=browser#framework-and-platform-integrations) para obtener información sobre la configuración específica de la integración.

## Configuración {% #setup %}

{% collapse-content title="Opción 1: configuración manual del lado del cliente" level="h4" %}

Agregue el SDK directamente a su código frontend cuando necesite un control total sobre la inicialización y la configuración.

{% stepper level="h4" %}

{% step title="Agregar las dependencias" %}
Elija el método de instalación para el SDK de registros del navegador.

{% tabs %}
{% tab label="NPM" %}

Se recomienda la instalación a través del registro de Node Package Manager (npm) para aplicaciones web modernas. El Browser SDK se empaqueta con el resto de su código JavaScript de frontend. No tiene impacto en el rendimiento de carga de la página. Sin embargo, es posible que el SDK pierda errores, recursos y acciones de usuario activados antes de que se inicialice el SDK. Datadog recomienda usar una versión que coincida con el Browser Logs SDK.

Agregue [`@datadog/browser-rum`][5] a su archivo `package.json`, por ejemplo, si utiliza la interfaz de línea de comandos de npm:

```shell
npm install --save @datadog/browser-rum
```

{% /tab %}
{% tab label="CDN asíncrono" %}

Se recomienda la instalación a través de CDN asincrónico para aplicaciones web con objetivos de rendimiento. El Browser SDK se carga desde la CDN de Datadog de forma asincrónica, lo que garantiza que la descarga del SDK no afecte el rendimiento de carga de la página. Sin embargo, es posible que el SDK pierda errores, recursos y acciones de usuario activados antes de que se inicialice el SDK.

Agregue el fragmento de código generado a la etiqueta head de cada página HTML que desee hacer un seguimiento en su aplicación.

{% site-region region="us" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/datadog-rum-v7.js','DD_RUM')
</script>
```

{% /site-region %}

{% /tab %}
{% tab label="CDN síncrono" %}

Se recomienda la instalación a través de CDN sincrónico para recopilar todos los eventos. El Browser SDK se carga desde la CDN de Datadog de forma sincrónica, lo que garantiza que el SDK se cargue primero y recopile todos los errores, recursos y acciones del usuario. Este método puede afectar el rendimiento de carga de la página.

Agregue el fragmento de código generado a la etiqueta head (antes de cualquier otra etiqueta script) de cada página HTML que desee hacer un seguimiento en su aplicación. Colocar la etiqueta script más arriba y cargarla de forma sincrónica garantiza que Datadog RUM pueda recopilar todos los datos de rendimiento y errores.

{% site-region region="us" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/datadog-rum-v7.js"
    type="text/javascript">
</script>
```

{% /site-region %}

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Inicializar el SDK" %}
El SDK debe inicializarse lo antes posible en el ciclo de vida de la aplicación. Esto garantiza que todas las mediciones se capturen correctamente.

En el fragmento de inicialización, establezca un nombre de entorno, un nombre de servicio y un token de cliente. Consulte la lista completa de [parámetros de inicialización][6].

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   applicationId: '<APP_ID>',
   clientToken: '<CLIENT_TOKEN>',
   // `site` refers to the Datadog site parameter of your organization
   // see https://docs.datadoghq.com/getting_started/site/
   site: '<DATADOG_SITE>',
  //  service: 'my-web-application',
  //  env: 'production',
  //  version: '1.0.0',
   remoteConfiguration: {
     id: '<REMOTE_CONFIGURATION_ID>',
   },
});

```

{% alert level="info" %}
Los tipos son compatibles con TypeScript >= 3.8.2. Para versiones anteriores de TypeScript, importe fuentes de JavaScript y utilice variables globales para evitar problemas de compilación.
{% /alert %}

```javascript
import '@datadog/browser-rum/bundle/datadog-rum'

window.DD_RUM.init({
  ...
})
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
<script>
  window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
  })
</script>
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
<script>
    window.DD_RUM && window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
</script>
```

{% /tab %}
{% /tabs %}

El parámetro `remoteConfiguration.id` es opcional. Le permite gestionar la configuración del SDK desde Datadog sin tener que volver a implementar su aplicación. Para obtener más información, consulte [Remote Configuration][12].

Puede ajustar la tasa de muestreo de la sesión con el parámetro `sessionSampleRate`, pero Datadog recomienda utilizar [filtros de retención][13] para controlar el volumen retenido. Para obtener más información, consulte [Manage Sessions][14].

#### Configurar Content Security Policy (CSP) {% #configure-content-security-policy-csp %}

Si utiliza la integración de Content Security Policy (CSP) de Datadog en su sitio, consulte [la documentación de CSP][8] para conocer los pasos de configuración adicionales.
{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" %}
Para cumplir con el RGPD, la CCPA y regulaciones similares, el RUM Browser SDK le permite proporcionar el valor de consentimiento de seguimiento durante la inicialización. Para obtener más información, consulte [Data Security][7].

El parámetro de inicialización `trackingConsent` puede ser uno de los siguientes valores:

1. `"granted"` (predeterminado): El RUM Browser SDK comienza a recopilar datos y los envía a Datadog.
2. `"not-granted"`: El RUM Browser SDK no recopila ningún dato.

Para cambiar el valor de consentimiento de seguimiento después de que el RUM Browser SDK se haya inicializado, utilice la llamada API `setTrackingConsent()`. El RUM Browser SDK cambia su comportamiento de acuerdo con el nuevo valor:

- Cuando se cambia de `"granted"` a `"not-granted"`, la sesión de RUM se detiene y los datos ya no se envían a Datadog.
- Cuando se cambia de `"not-granted"` a `"granted"`, se crea una nueva sesión de RUM si no hay ninguna sesión previa activa, y la recopilación de datos se reanuda.

Este estado no se sincroniza entre pestañas ni persiste entre navegaciones. Es su responsabilidad proporcionar la decisión del usuario durante la inicialización del RUM Browser SDK o mediante el uso de `setTrackingConsent()`.

Cuando se utiliza `setTrackingConsent()` antes de `init()`, el valor proporcionado tiene prioridad sobre el parámetro de inicialización.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', function() {
    datadogRum.setTrackingConsent('granted');
});
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        trackingConsent: 'not-granted'
    });
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.setTrackingConsent('granted');
    });
});
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.init({
  ...,
  trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM && window.DD_RUM.setTrackingConsent('granted');
});
```

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}
Después de inicializar el SDK, RUM comienza a recopilar datos. Para elegir lo que RUM rastrea en su aplicación, continúe a [Habilitar el módulo Datadog RUM][15].
{% /step %}

{% /stepper %}

{% /collapse-content %}

{% collapse-content title="Opción 2: Agentic Onboarding" level="h4" %}

Utilice un flujo de trabajo asistido por IA para configurar e implementar automáticamente el SDK con pasos manuales mínimos.

Utilice la página [Agentic Onboarding][9] para instrumentar su aplicación de navegador mediante Pup CLI o Datadog MCP Server.

{% /collapse-content %}

{% collapse-content title="Opción 3: Autoinstrumentación del lado del servidor (solo RUM y Session Replay)" level="h4" %}

Inyecte el SDK a través de su servidor web o proxy cuando no pueda modificar el código del frontend directamente.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
RUM Auto-Instrumentation no está disponible para el sitio seleccionado ({% region-param key="dd_site_name" /%}). Use [instrumentación del lado del cliente][10] en su lugar.
{% /alert %}
{% /site-region %}

{% alert level="info" %}
La autoinstrumentación del lado del servidor solo admite RUM y Session Replay. Para Error Tracking o Product Analytics, utilice la [configuración manual del lado del cliente][10].
{% /alert %}

RUM Auto-Instrumentation le permite agregar RUM JS al HTML de su aplicación web. Funciona inyectando el RUM Browser SDK en las respuestas HTML que se sirven a través de un servidor web o proxy. Una vez configurada la autoinstrumentación, puede gestionar las configuraciones desde la interfaz de usuario.

RUM Auto-Instrumentation requiere la versión 7.34+ del Datadog Agent.

#### Primeros pasos {% #getting-started %}

Seleccione una plataforma para comenzar a recopilar datos de RUM en su aplicación:

{% alert level="info" %}
Para solicitar soporte para un servidor web que no aparece aquí, [complete este formulario][11].
{% /alert %}

{% card-grid card_width=130 %}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="Java Servlet" tooltip="Java Servlet" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="NGINX" tooltip="NGINX" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="Windows IIS" tooltip="Windows IIS" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="Apache HTTP Server" tooltip="Apache HTTP Server" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="IBM HTTP Server" tooltip="IBM HTTP Server" /%}
{% /card-grid %}

{% partial file="rum-browser-auto-instrumentation-limitations.mdoc.md" /%}

{% /collapse-content %}

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/browser
[3]: /es/session_replay/
[4]: /es/product_analytics/
[5]: https://www.npmjs.com/package/@datadog/browser-rum
[6]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
[7]: /es/data_security/real_user_monitoring/#browser-rum-use-of-cookies
[8]: /es/integrations/content_security_policy_logs/
[9]: /es/agentic_onboarding/
[10]: /es/real_user_monitoring/setup/install/?platform=browser
[11]: https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/
[12]: /es/real_user_monitoring/remote_configuration/
[13]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[15]: /es/real_user_monitoring/setup/enable_rum/?platform=browser
