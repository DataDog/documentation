<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->


## Modificar eventos de RUM {% #modify-rum-events %}

La función de devolución de llamada `beforeSend` le brinda acceso a cada evento recopilado por el SDK de navegador de RUM antes de que se envíe a Datadog. A partir de la [versión 2.13.0][2], `beforeSend` toma dos argumentos: el `event` generado por el SDK de navegador de RUM y el `context` que activó la creación del evento de RUM.

```javascript
function beforeSend(event, context)
```

Los posibles valores de `context` son:

| Tipo de evento de RUM   | Contexto                   |
|------------------|---------------------------|
| Vista             | [Ubicación][3]                  |
| Acción           | [Evento][4] y pila de manejo                     |
| Recurso (XHR)   | [XMLHttpRequest][5], [PerformanceResourceTiming][6] y pila de manejo            |
| Recurso (Fetch) | [Request][7], [Response][8], [PerformanceResourceTiming][6] y pila de manejo      |
| Recurso (Otro) | [PerformanceResourceTiming][6] |
| Error            | [Error][9]                     |
| Tarea larga        | [PerformanceLongTaskTiming][10] |

Por ejemplo, para ocultar las direcciones de correo electrónico en las URL de su aplicación web:
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event) => {
         // remove email from view url
         event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
      },
      ...
   });
   ```
   {% /if %}

   <!-- CDN async -->
   {% if equals($lib_src, "cdn_async") %}
   ```javascript
   window.DD_RUM.onReady(function() {
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      })
   })
   ```
   {% /if %}

   <!-- CDN sync -->
   {% if equals($lib_src, "cdn_sync") %}
   ```javascript
   window.DD_RUM &&
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      });
   ```
   {% /if %}

**Nota**: A diferencia de otros eventos, los eventos de vista se envían varias veces a Datadog para reflejar las actualizaciones que ocurren durante su ciclo de vida. Se puede enviar una actualización de un evento de vista anterior mientras una nueva vista está activa. Datadog recomienda tener en cuenta este comportamiento al modificar el contenido de un evento de vista.

```javascript
beforeSend: (event) => {
    // discouraged, as the current view name could be applied to both the active view and the previous views
    event.view.name = getCurrentViewName()

    // recommended
    event.view.name = getViewNameForUrl(event.view.url)
}
```

Para obtener más ejemplos, consulte la [guía para enriquecer y controlar datos de RUM][11].

## Descartar eventos de RUM {% #drop-rum-events %}

Con la API `beforeSend`, descarte un evento de RUM devolviendo `false`:
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   ...,
   beforeSend: (event) => {
      if (shouldDiscard(event)) {
         return false
      }
      ...
   },
   ...
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            },
            ...
        },
        ...
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            }
            ...
        },
        ...
    });
```
{% /if %}

**Nota**: Los eventos de vista y los eventos de WebSocket (`vital.type:websocket`) no pueden descartarse. Para los eventos de WebSocket, el SDK sigue enviando el evento y registra una advertencia en la consola del navegador.

## Atributos modificables {% #modifiable-attributes %}

Puede actualizar las siguientes propiedades del evento:

| Atributo                      | Tipo   | Descripción                                                                                                                                                                               |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `view.url`                     | Cadena | La URL de la página web activa.                                                                                                                                                           |
| `view.referrer`                | Cadena | La URL de la página web anterior desde la cual se siguió un enlace a la página solicitada actualmente.                                                                                          |
| `view.name`                    | Cadena | El nombre de la vista actual.                                                                                                                                                             |
| `view.performance.lcp.resource_url` | Cadena |   La URL del recurso para el Largest Contentful Paint.                                                                                                                                 |
| `service`                      | Cadena | El nombre del servicio para su aplicación.                                                                                                                                                    |
| `version`                      | Cadena | La versión de la aplicación. Por ejemplo: 1.2.3, 6c44da20 o 2020.02.13.                                                                                                                  |
| `action.target.name`           | Cadena | El elemento con el que interactuó el usuario. Solo para acciones recopiladas automáticamente.                                                                                                      |
| `error.message`                | Cadena | Un mensaje conciso, legible por humanos y de una sola línea que explica el error.                                                                                                                         |
| `error.stack`                 | Cadena | La traza de pila o información complementaria sobre el error.                                                                                                                             |
| `error.resource.url`           | Cadena | La URL del recurso que provocó el error.                                                                                                                                                |
| `resource.url`                 | Cadena | La URL del recurso.                                                                                                                                                                         |
| `vital.websocket.url`          | Cadena | La URL de una conexión WebSocket. Solo para eventos con `vital.type:websocket`. Consulte [Redactar datos confidenciales en URLs de WebSocket][12].                                                        |
| `vital.websocket.requested_protocols` | Array | Los subprotocolos solicitados al abrir una conexión WebSocket. Solo para eventos con `vital.type:websocket`.                                                                              |
| `vital.websocket.selected_protocol` | Cadena | El subprotocolo seleccionado por el servidor para una conexión WebSocket. Solo para eventos con `vital.type:websocket`.                                                                           |
| `vital.websocket.close_reason` | Cadena | El motivo por el cual se cerró una conexión WebSocket. Solo para eventos con `vital.type:websocket`.                                                                                                |
| `long_task.scripts.source_url` | Cadena | La URL del recurso del script                                                                                                                                                                   |
| `long_task.scripts.invoker`    | Cadena | Un nombre significativo que indique cómo se llamó al script                                                                                                                                    |
| `context`                      | Objeto | Atributos agregados con la [Global Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes), la [View Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes) o al generar eventos manualmente (por ejemplo, `addError` y **`addAction`**). |

Las propiedades `vital.websocket.*` requieren el SDK de navegador v7.16.0 o posterior.

El SDK de navegador de RUM ignora las modificaciones realizadas a las propiedades de los eventos que no se enumeran anteriormente. Para obtener más información sobre las propiedades de los eventos, consulte el [repositorio de GitHub del SDK de navegador de RUM][1].

[1]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum-core/src/rumEvent.types.ts
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2130
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Location
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Event
[5]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Request
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Response
[9]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
[11]: /es/real_user_monitoring/guide/enrich-and-control-rum-data
[12]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#redact-sensitive-data-in-websocket-urls
