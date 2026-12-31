El SDK de navegador recopila errores de frontend, incluyendo el mensaje de error y la traza de pila cuando esté disponible. Para clasificar y gestionar estos errores en el producto Error Tracking, consulte [Browser Error Tracking][1].

Cuando el SDK de navegador recopila un error:

* El error se captura como un [evento de error][2] en RUM.
* Los [Retention Filters][3] dirigidos a sesiones que contienen un evento de error conservan la sesión actual.
* Las [métricas de RUM][4] `rum.measure.error`, `rum.measure.session.error` y `rum.measure.view.error_free` se actualizan, independientemente de si la sesión se retiene.
* El error se captura en [Error Tracking][5].

Las [Error Tracking rules][6] no se aplican a los _eventos de error_, y RUM sigue registrando eventos de error que coinciden con [Ignored and Excluded issues][7] en Error Tracking. Para evitar que los errores se registren como eventos de error, descártelos antes de que se envíen a Datadog [utilizando la devolución de llamada `beforeSend`][8].

## Reporte automatizado de errores {% #automated-error-reporting %}

Después de habilitar RUM, el SDK de navegador captura automáticamente errores de JavaScript no controlados, rechazos de promesas no controlados y errores reportados (como violaciones de CSP y obsolescencias).

### Fuentes de error {% #error-sources %}

Los errores de frontend provienen de varias fuentes diferentes:

- **agente**: De la ejecución del SDK
- **consola**: De llamadas a la API `console.error()`
- **custom**: enviado con la [`addError`API ](#manual-error-reporting)
- **informe**: De la `ReportingObserver` API
- **fuente**: A partir de excepciones no controladas o rechazos de promesas no controlados en el código fuente

Para obtener los atributos recopilados para los errores, consulte [Data Collected][9].

### Configure Error Tracking para WebAssembly {% #configure-webassembly-error-tracking %}

Para rastrear errores de WebAssembly (WASM), instale el plugin WASM del SDK de navegador. Utilice la misma versión para el plugin y el SDK de navegador RUM:

```shell
npm install --save-exact \
  @datadog/browser-rum@<VERSION> \
  @datadog/browser-plugin-wasm@<VERSION>
```

Registre el plugin cuando inicialice RUM:

```javascript
import { makeWasmPlugin } from '@datadog/browser-plugin-wasm';
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  // ...
  plugins: [makeWasmPlugin()],
});
```

Inicialice RUM antes de cargar cualquier módulo WASM. El plugin observa los módulos creados con las API `WebAssembly` del navegador y agrega sus URL y los ID de compilación a los errores que contienen trazas de pila WASM. Esto permite que Datadog seleccione el ID de compilación correcto cuando una aplicación carga múltiples módulos.

Los errores no controlados se recopilan automáticamente. Para reportar un error WASM controlado, pase el objeto `Error` a [`addError()`](#manual-error-reporting).

Luego, [suba los símbolos de WebAssembly][10] para simbolizar los errores.

## Reporte manual de errores {% #manual-error-reporting %}

Haga un seguimiento de las excepciones controladas, los rechazos de promesas controlados y otros errores que el SDK de navegador no rastrea automáticamente con la API `addError()`:

```javascript
addError(
    error: unknown,
    context?: Context
);
```

**Nota**: [Error Tracking][5] procesa errores que se envían con la fuente establecida en `custom`, `source`, `report` o `console` y que contienen una traza de pila. Los errores enviados con cualquier otra fuente (como `network`) o enviados desde extensiones de navegador no son procesados por Error Tracking.

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Send a custom error with context
const error = new Error('Something wrong occurred.');

datadogRum.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    datadogRum.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    datadogRum.addError(error);
}
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM.onReady(function() {
    window.DD_RUM.addError(error, {
        pageStatus: 'beta',
    });
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    });
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    })
}
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM && window.DD_RUM.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM && window.DD_RUM.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM && window.DD_RUM.addError(error);
}
```

{% /tab %}
{% /tabs %}

### Instrumentación de límites de error de React {% #react-error-boundaries-instrumentation %}

Puede instrumentar los [límites de error de React][11] para hacer un seguimiento de errores de renderizado de React usando la API `addError()` del SDK de navegador RUM.

Los errores de renderizado recopilados contienen una pila de componentes, la cual se desminifica como cualquier otra traza de pila de errores después de que [suba los mapas del código fuente](#upload-debug-symbols-to-get-deobfuscated-stack-traces).

Para instrumentar los límites de error de reacción para su monitoreo, use lo siguiente:

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    datadogRum.addError(renderingError);
  }

  ...
}
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    DD_RUM.onReady(function() {
       DD_RUM.addError(renderingError);
    });
  }

  ...
}
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

     window.DD_RUM &&
       window.DD_RUM.addError(renderingError);

  }

  ...
}
```

{% /tab %}
{% /tabs %}

## Adjunte contexto de error local con dd_context {% #attach-local-error-context-with-dd-context %}

Al capturar errores, puede proporcionar contexto adicional en el momento en que se genera un error. En lugar de pasar información adicional a través de la API `addError()`, adjunte una propiedad `dd_context` directamente a la instancia del error. El SDK de navegador RUM detecta automáticamente esta propiedad y la combina en el contexto del evento de error final.

```javascript
const error = new Error('Something went wrong')
error.dd_context = { component: 'Menu', param: 123, }
throw error
```

## Suba símbolos de depuración para obtener trazas de pila desofuscadas {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Si su código fuente de JavaScript está minificado, suba sus mapas del código fuente a Datadog para desofuscar las trazas de pila. Para cualquier error determinado, puede acceder a la ruta del archivo, el número de línea y el fragmento de código para cada entrada de la traza de pila relacionada.

1. Configure su empaquetador de JavaScript para generar mapas del código fuente que incluyan el código fuente relacionado en el atributo `sourcesContent`. El tamaño de cada mapa del código fuente más el archivo minificado relacionado no debe exceder **800 MB**.
2. Suba los mapas del código fuente con uno de los siguientes métodos:

   {% tabs %}
   {% tab label="Plugin de compilación (recomendado)" %}

   Use un [plugin de compilación de Datadog][12] (webpack, Vite, Rollup, esbuild o Rspack) para inyectar IDs de depuración y subir mapas del código fuente durante su compilación. Por ejemplo, con webpack:

   ```javascript
   // webpack.config.js
   const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

   module.exports = {
     plugins: [
       datadogWebpackPlugin({
         auth: {
           apiKey: process.env.DATADOG_API_KEY,
           site: 'datadoghq.com',
         },
         sourcemaps: {
           debugId: true,
           upload: true,
         },
       }),
     ],
   };
   ```

   {% /tab %}
   {% tab label="Datadog CLI" %}

   1. Agregue `@datadog/datadog-ci` a su archivo `package.json`.
   2. [Cree una clave de API de Datadog dedicada][13] y expórtela como una variable de entorno llamada `DD_API_KEY`. Para sitios distintos a US1, exporte también `DD_SITE` con su [sitio de Datadog][14].
   3. Después de la compilación, inyecte los ID de depuración y suba los mapas del código fuente con sus paquetes de JavaScript:

      ```bash
      datadog-ci sourcemaps inject /path/to/dist
      datadog-ci sourcemaps upload /path/to/dist --debug-id
      ```

   {% /tab %}
   {% /tabs %}

3. Verifique los archivos cargados en la página [Explore RUM Debug Symbols][15].

También puede hacer coincidir los mapas del código fuente por servicio y versión, subir símbolos de depuración de WebAssembly y vincular los cuadros de la traza de pila a su código fuente. Para obtener más detalles, consulte [Subir mapas del código fuente de JavaScript][16].

## Solución de problemas {% #troubleshooting %}

### Error de script {% #script-error %}

Por razones de seguridad, los navegadores ocultan los detalles de los errores provocados por scripts de origen cruzado. Cuando esto sucede, la pestaña {% ui %}Error Details{% /ui %} muestra un error con el mensaje mínimo "Script error."

{% img src="real_user_monitoring/browser/script-error.png" alt="Ejemplo de error de script de Real User Monitoring" style="width:75%;" /%}

Para obtener más información sobre los scripts de origen cruzado y por qué se ocultan los detalles, consulte [CORS][17] y [esta nota sobre los controladores de eventos globales][18]. Algunas posibles razones para este error incluyen:
- Sus archivos de JavaScript están alojados en un nombre de host diferente (por ejemplo, `example.com` incluye activos de `static.example.com`).
- Su sitio web incluye bibliotecas de JavaScript alojadas en una CDN.
- Su sitio web incluye bibliotecas de JavaScript de terceros alojadas en los servidores del proveedor.

Obtenga visibilidad de los scripts de origen cruzado siguiendo estos dos pasos:
1. Llame a las bibliotecas de JavaScript con [`crossorigin="anonymous"`][19].

    Con `crossorigin="anonymous"`, la solicitud para obtener el script se realiza de forma segura. No se reenvían datos confidenciales a través de cookies o autenticación HTTP.

2. Configure el encabezado de respuesta HTTP [`Access-Control-Allow-Origin`][20]:

    - `Access-Control-Allow-Origin: *` para permitir que todos los orígenes obtengan el recurso.
    - `Access-Control-Allow-Origin: example.com` para especificar un único origen permitido. Si el servidor admite clientes de múltiples orígenes, debe devolver el origen para el cliente específico que realiza la solicitud.

[1]: /es/error_tracking/frontend/browser/
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[3]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[4]: /es/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[5]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /es/error_tracking/manage_data_collection
[7]: /es/error_tracking/issue_states#excluding-an-issue
[8]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[9]: /es/real_user_monitoring/setup/data_collected/?platform=browser#error-attributes
[10]: /es/real_user_monitoring/guide/upload-webassembly-symbols/
[11]: https://legacy.reactjs.org/docs/error-boundaries.html
[12]: /es/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
[13]: https://app.datadoghq.com/organization-settings/api-keys
[14]: /es/getting_started/site/
[15]: https://app.datadoghq.com/source-code/setup/rum
[16]: /es/real_user_monitoring/guide/upload-javascript-source-maps/
[17]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[18]: https://developer.mozilla.org/en-US/docs/Web/API/GlobalEventHandlers/onerror#notes
[19]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[20]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
