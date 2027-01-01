## Recopilación automatizada de recursos {% #automated-resource-collection %}

Después de habilitar RUM, el SDK de navegador recopila automáticamente recursos y activos para cada vista de RUM (carga de página): [XMLHttpRequest][1] (XHR) y solicitudes Fetch, pero también imágenes, archivos CSS, activos de JavaScript y archivos de fuentes. Se genera un evento de recurso RUM para cada uno de ellos, con tiempos y metadatos detallados.

Los recursos RUM heredan todo el contexto relacionado con la vista RUM activa en el momento de la recopilación.

### Recopilación temprana de datos {% #early-data-collection %}

A partir de la versión 7 del SDK de navegador, el SDK recopila automáticamente las solicitudes XHR y Fetch y los recursos que se generan antes de que se inicialice. Algunos recursos tempranos pueden carecer de propiedades, como el código de estado.

En las versiones v6.21.0 a v6.x del SDK de navegador, establezca el parámetro de inicialización `trackEarlyRequests` en `true` para habilitar la recopilación temprana de datos. El parámetro se eliminó en la v7. Consulte la [guía de actualización del SDK de navegador][16].

{% alert level="danger" %}
Si utiliza `beforeSend`, las propiedades asociadas con las solicitudes tempranas pueden estar indefinidas.
{% /alert %}

Por ejemplo:

```javascript
window.DD_RUM.init({
    ...
    beforeSend(event, eventContext) {
      if (event.type === 'resource' && event.resource.type === 'xhr') {
        eventContext.xhr.response // This might now break because `eventContext.xhr` is not necessarily defined
      }
    }
})
```

### Identificar recursos de terceros {% #identify-third-party-resources %}

RUM infiere el nombre y la categoría del proveedor del recurso a partir del componente de servidor de la URL del recurso. Si el servidor de la URL del recurso coincide con el servidor de la URL de la página actual, la categoría se establece en `first party`. De lo contrario, la categoría es `cdn`, `analytics` o `social`, por ejemplo.

## Rastrear solicitudes GraphQL {% #track-graphql-requests %}

El SDK de navegador puede enriquecer automáticamente las solicitudes GraphQL con metadatos específicos de la operación, lo que facilita la identificación y depuración de operaciones individuales en RUM.

Configure `allowedGraphQlUrls` durante la inicialización del SDK para especificar qué endpoints deben tratarse como GraphQL:

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    allowedGraphQlUrls: [
        "https://api.example.com/graphql",
    ]
})
```

Para recopilar datos adicionales, utilice la configuración extendida:

```javascript
datadogRum.init({
    allowedGraphQlUrls: [
        {
            match: "https://api.example.com/graphql",
            trackPayload: true,          // Include GraphQL query (limited to 32 KB)
            trackResponseErrors: true    // Capture GraphQL errors from responses
        }
    ]
})
```

Para las solicitudes coincidentes, el SDK extrae automáticamente el tipo de operación, el nombre de la operación, las variables y, opcionalmente, la carga útil de la consulta GraphQL y los errores de respuesta. Consulte [Atributos de GraphQL][2] para obtener la lista completa de atributos recopilados.

**Nota**: Puede modificar las variables de GraphQL en la [función de devolución de llamada `beforeSend`][3] si es necesario (por ejemplo, para ocultar datos confidenciales).

## Rastrear conexiones WebSocket {% #track-websocket-connections %}

{% callout url="" header="Vista previa" btn_hidden=true %}
El seguimiento de WebSocket está en vista previa. La opción `betaTrackWebSockets` y los atributos recopilados pueden cambiar antes de la disponibilidad general. No necesita solicitar acceso. Para habilitarlo, establezca `betaTrackWebSockets` en `true`.
{% /callout %}

El SDK de navegador puede recopilar conexiones [WebSocket][13]. Cada conexión se reporta como un evento de recurso RUM con `resource.type:websocket`. El evento resume el tiempo de vida rastreado de la conexión: cuánto tiempo tomó abrirla, cuánto tiempo permaneció abierta, cómo se cerró y cuántos mensajes se intercambiaron en cada dirección. Utilice estos eventos en RUM Explorer para investigar conexiones fallidas, lentas o cerradas inesperadamente.

Esta función requiere el SDK de navegador v7.16.0 o posterior.

### Configurar el seguimiento de WebSocket {% #set-up-websocket-tracking %}

Establezca [`betaTrackWebSockets`][14] en `true` durante la inicialización del SDK. Las conexiones WebSocket solo se recopilan cuando está habilitada la recopilación de recursos (`trackResources: true`).

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    trackResources: true,
    betaTrackWebSockets: true
})
```

El SDK reporta las conexiones que aún están abiertas cuando el usuario abandona la página o la sesión finaliza. El atributo `resource.websocket.tracking_end_reason` indica por qué se detuvo el seguimiento. Consulte los [atributos de WebSocket][15].

### Ocultar datos confidenciales en las URL de WebSocket {% #redact-sensitive-data-in-websocket-urls %}

El SDK elimina automáticamente la cadena de consulta de las URL de WebSocket. El resto de la URL, incluida la ruta y cualquier credencial, se recopila tal cual. Si contiene datos confidenciales, como un identificador en la ruta, ocúltelo mediante la [función de devolución de llamada `beforeSend`][3].

Datadog construye el recurso WebSocket a partir de los eventos que envía el SDK, por lo que no puede modificar el evento de recurso en sí. En su lugar, modifique los eventos del SDK de tipo `vital` donde `vital.type` es `websocket`.

Puede modificar las siguientes propiedades de estos eventos:

| Atributo                             | Tipo   | Descripción                                                        |
| ------------------------------------- | ------ | ------------------------------------------------------------------ |
| `vital.websocket.url`                 | Cadena | La URL de una conexión WebSocket.                                 |
| `vital.websocket.requested_protocols` | Matriz | Los subprotocolos solicitados al abrir una conexión WebSocket.    |
| `vital.websocket.selected_protocol`   | Cadena | El subprotocolo seleccionado por el servidor para una conexión WebSocket. |
| `vital.websocket.close_reason`        | Cadena | El motivo por el que se cerró una conexión WebSocket.                      |

Por ejemplo, para ocultar un identificador de sala en la URL de WebSocket:

```javascript
datadogRum.init({
    ...,
    betaTrackWebSockets: true,
    beforeSend: (event) => {
        if (event.type === 'vital' && event.vital.type === 'websocket') {
            // The URL is not present on every WebSocket event, so check that it exists
            if (event.vital.websocket.url) {
                event.vital.websocket.url = event.vital.websocket.url.replace(/\/rooms\/[^/]+/, '/rooms/REDACTED')
            }
        }
        return true
    }
})
```

Aplique la ocultación a cada evento `websocket`, no solo a un nombre de evento específico. El SDK envía varios eventos `websocket` por conexión, y más de uno de ellos incluye la URL.

**Nota**: Los eventos de WebSocket no se pueden descartar con `beforeSend`. Si `beforeSend` devuelve `false` para un evento de WebSocket, el SDK aún envía el evento y registra una advertencia en la consola del navegador. Para dejar de recopilar conexiones de WebSocket, elimine `betaTrackWebSockets` de su configuración.

## Recopilar encabezados de red {% #collect-network-headers %}

Para recopilar encabezados de solicitud y respuesta en recursos, configure `trackResourceHeaders`. Consulte [`RumInitConfiguration.trackResourceHeaders`][4] para obtener detalles de configuración y [Encabezados de red de recursos][5] para conocer los atributos recopilados.

## Vincular recursos RUM a rastreos de APM {% #link-rum-resources-to-apm-traces %}

Para obtener visibilidad de extremo a extremo en las solicitudes a medida que se mueven a través de las capas de su stack, conecte sus datos RUM con los rastreos de backend correspondientes. Esto le permite:

* Localizar problemas de backend que resultaron en un error visible para el usuario.
* Identificar en qué medida los usuarios se ven afectados por un problema en su stack.
* Ver solicitudes completas de extremo a extremo en los gráficos de llama, lo que le permite navegar entre RUM y APM y viceversa con un contexto preciso.

Consulte [Seguimiento de trazas del frontend al backend][6] para obtener información sobre cómo configurar esta función.

{% img src="real_user_monitoring/browser/resource_performance_graph.png" alt="Información de rastreo de APM para un recurso RUM" /%}

## Recursos de origen cruzado {% #cross-origin-resources %}

Ciertos tiempos y atributos de recursos se recopilan mediante la [API de tiempos de recursos][7]. Sin embargo, cuando un recurso proviene de una URL diferente a la de la página actual (por ejemplo, una aplicación web alojada en `www.example.com` que carga recursos desde `static.example.com`), la política de seguridad del navegador restringe el acceso a parte de esta información.

### Temporización de recursos {% #resource-timings %}

Para recopilar datos detallados de temporización de recursos, agregue el encabezado de respuesta HTTP `Timing-Allow-Origin` a sus recursos de origen cruzado. Por ejemplo, para otorgar acceso a la temporización de recursos a cualquier origen, use `Timing-Allow-Origin: *`. Para obtener más información sobre CORS, consulte [Información de temporización de origen cruzado][8] en MDN Web Docs.

### Código de estado del recurso {% #resource-status-code %}

Para recopilar el código de estado del recurso, agregue el encabezado de respuesta HTTP `Access-Control-Allow-Origin` y el atributo `crossorigin` a las etiquetas HTML relevantes para permitir el acceso a recursos de origen cruzado. Por ejemplo, para otorgar acceso al código de estado del recurso a cualquier origen, use `Access-Control-Allow-Origin: *` y agregue `crossorigin="anonymous"` a sus etiquetas HTML. Para obtener más información, consulte [`Access-Control-Allow-Origin`el encabezado][9] y [`crossorigin`el atributo][10] en MDN Web Docs.

**Nota**: Es posible que algunos campos no estén disponibles en todos los navegadores. Por ejemplo, `resource.status_code` no está disponible en Safari. Consulte [Compatibilidad del navegador][11].

Para obtener información sobre la temporización y los atributos recopilados para los recursos, consulte [Datos recopilados][12].

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /es/real_user_monitoring/setup/data_collected/?platform=browser#graphql-attributes
[3]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[4]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackresourceheaders
[5]: /es/real_user_monitoring/setup/data_collected/?platform=browser#resource-network-headers
[6]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[7]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Resource_timing#cross-origin_timing_information
[9]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
[10]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[11]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/responseStatus#browser_compatibility
[12]: /es/real_user_monitoring/setup/data_collected/?platform=browser#resource-timing-attributes
[13]: https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
[14]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#betatrackwebsockets
[15]: /es/real_user_monitoring/setup/data_collected/?platform=browser#websocket-attributes
[16]: /es/real_user_monitoring/guide/browser-sdk-upgrade/#early-requests-always-collected
