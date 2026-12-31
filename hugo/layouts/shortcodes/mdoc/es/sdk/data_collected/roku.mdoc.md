<!--
This partial contains data collected information for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de RUM para Roku genera eventos que tienen telemetría y atributos asociados. La telemetría consiste en valores cuantificables que pueden utilizarse para mediciones relacionadas con el evento. Los atributos son valores no cuantificables que se utilizan para segmentar valores de telemetría (agrupar por) en análisis.

Cada evento RUM tiene todos los [atributos predeterminados](#default-attributes-roku), por ejemplo, el tipo de dispositivo (`device.type`) y la información del usuario, como su nombre (`usr.name`) y su país (`geo.country`).

Existen [atributos adicionales específicos para un tipo de evento determinado](#event-specific-attributes-roku). Por ejemplo, la telemetría `view.loading_time` está asociada con eventos de vista, y el atributo `resource.method` está asociado con eventos de recurso.

| Tipo de evento | Retención | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sesión    | 30 días   | Una sesión representa la actividad de un usuario real en su canal de Roku. Comienza cuando el usuario inicia el canal y la sesión permanece activa mientras el usuario siga activo. Durante el recorrido del usuario, todos los eventos RUM generados como parte de la sesión comparten el mismo atributo `session.id`. **Nota:** La sesión se restablece después de 15 minutos de inactividad. Si el canal falla o el sistema operativo Roku lo cierra de forma forzada, la sesión se restablece. |
| Vista       | 30 días   | Una vista representa una pantalla única (o segmento de pantalla) en su canal de Roku. Una vista comienza cuando usted llama a la función `startView` y se detiene cuando se inicia una nueva vista. Cada ocurrencia se clasifica como una vista distinta. Mientras un usuario permanece en una vista, los atributos de evento RUM (Errores, Recursos y Acciones) se adjuntan a la vista con un `view.id` único.                                                                               |
| Recurso   | 15 días   | Un recurso representa solicitudes de red a hosts de primera parte, API y proveedores de terceros en su canal de Roku. Todas las solicitudes generadas durante una sesión de usuario están vinculadas a la vista con un `resource.id` único.                                                                                                                                                                                                                        |
| Error      | 30 días   | Un error representa una excepción o un cierre inesperado del canal de Roku y está vinculado a la vista en la que se genera.                                                                                                                                                                                                                                                                                                                               |
| Acción     | 30 días   | Una acción representa la actividad del usuario en su canal de Roku (como un clic en el control remoto). Cada acción tiene un `action.id` único y está vinculada a la vista en la que se genera.                                                                                                                                                                                                                                                               |
| Tarea larga  | 15 días   | Se genera un evento de tarea larga para cualquier tarea en la aplicación que bloquee el hilo principal durante más tiempo que el umbral de duración especificado.                                                                                                                                                                                                                                                                                                   |

El siguiente diagrama ilustra la jerarquía de eventos RUM:

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Jerarquía de eventos RUM" style="width:50%;" /%}

## Atributos predeterminados {% #default-attributes-roku %}

RUM recopila automáticamente atributos comunes a todos los eventos y atributos específicos de cada uno de los eventos que se enumeran a continuación. También puede enriquecer los datos de las sesiones de usuario mediante el seguimiento de [eventos adicionales][2] o la incorporación de [atributos personalizados][2] a los eventos predeterminados, según las necesidades de monitoreo de su aplicación y de análisis de negocios.

### Atributos principales comunes {% #common-core-attributes %}

| Nombre del atributo   | Tipo    | Descripción                                                                         |
| ---------------- | ------- | ----------------------------------------------------------------------------------- |
| `date`           | entero | Inicio del evento en milisegundos desde la época Unix.                                      |
| `type`           | cadena  | El tipo de evento (por ejemplo, `view` o `resource`).                          |
| `service`        | cadena  | El [nombre del servicio unificado][4] para esta aplicación utilizado para correlacionar las sesiones de usuario. |
| `application.id` | cadena  | El ID de la aplicación Datadog.                                                         |

### Dispositivo {% #device %}

Los siguientes atributos relacionados con el dispositivo se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo                       | Tipo   | Descripción                                                                                             |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------- |
| `device.type`                        | cadena | El tipo de dispositivo según lo reportado por el dispositivo (System User-Agent).                                          |
| `device.brand`                       | cadena | La marca del dispositivo según lo reportado por el dispositivo (System User-Agent).                                         |
| `device.model`                       | cadena | El modelo del dispositivo según lo reportado por el dispositivo (System User-Agent).                                         |
| `device.name`                        | cadena | El nombre del dispositivo según lo reportado por el dispositivo (System User-Agent).                                          |

### Sistema operativo {% #operating-system %}

Los siguientes atributos relacionados con el SO se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo     | Tipo   | Descripción                                                         |
| ------------------ | ------ | ------------------------------------------------------------------- |
| `os.name`          | cadena | El nombre del SO según lo reportado por el dispositivo (System User-Agent).          |
| `os.version`       | cadena | La versión del SO según lo reportado por el dispositivo (System User-Agent).       |
| `os.version_major` | cadena | La versión principal del SO según lo reportado por el dispositivo (System User-Agent). |

### Geolocalización {% #geolocation %}

Los siguientes atributos están relacionados con la geolocalización de direcciones IP.

**Nota:** Si desea dejar de recopilar atributos de geolocalización, cambie la configuración en los [detalles de la aplicación][9].

| Nombre del atributo            | Tipo   | Descripción                                                                                                                               |
| :------------------------ | :----- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `geo.country`             | cadena | Nombre del país.                                                                                                                      |
| `geo.country_iso_code`    | cadena | Código ISO del país (por ejemplo, `US` para Estados Unidos o `FR` para Francia).                                                     |
| `geo.country_subdivision` | cadena | Nombre del primer nivel de subdivisión del país (por ejemplo, `California` en Estados Unidos o el departamento `Sarthe` en Francia). |
| `geo.continent_code`      | cadena | Código ISO del continente (`EU`, `AS`, `NA`, `AF`, `AN`, `SA` o `OC`).                                                                  |
| `geo.continent`           | cadena | Nombre del continente (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` o `Oceania`).                    |
| `geo.city`                | cadena | El nombre de la ciudad (por ejemplo, `San Francisco`, `Paris` o `New York`).                                                              |

### Atributos globales de usuario {% #global-user-attributes %}

Puede habilitar el [seguimiento de la información del usuario][5] globalmente para recopilar y aplicar atributos de usuario a todos los eventos RUM.

| Nombre del atributo | Tipo   | Descripción             |
| -------------- | ------ | ----------------------- |
| `user.id`      | cadena | Identificador del usuario. |
| `usr.name`     | cadena | Nombre del usuario.       |
| `usr.email`    | cadena | Correo electrónico del usuario.      |

## Atributos específicos del evento {% #event-specific-attributes-roku %}

La telemetría consiste en valores cuantificables que pueden utilizarse para mediciones relacionadas con el evento. Los atributos son valores no cuantificables que se utilizan para segmentar valores de telemetría (agrupar por) en análisis.

### Atributos de sesión {% #session-attributes %}

| Nombre del atributo            | Tipo        | Descripción                                                                       |
| ------------------------- | ----------- | --------------------------------------------------- |
| `session.action.count`    | number      | Recuento de todas las acciones recopiladas para esta sesión.    |
| `session.error.count`     | number      | Recuento de todos los errores recopilados para esta sesión.     |
| `session.id`                | string  | ID único de la sesión.                                                                                                                                                                                     |
| `session.initial_view.name` | string  | Nombre de la visualización inicial de la sesión.                                                                                                                                                                      |
| `session.initial_view.url`  | string  | URL de la visualización inicial de la sesión.                                                                                                                                                                       |
| `session.ip`                | string  | Dirección IP de la sesión extraída de la conexión TCP de la ingesta. Si desea dejar de recopilar este atributo, cambie la configuración en los [detalles de la aplicación][8].                                |
| `session.is_active`         | Boolean | Indica si la sesión está activa actualmente. La sesión finaliza si un usuario abandona la aplicación o cierra la ventana del navegador, y caduca después de 4 horas de actividad o 15 minutos de inactividad. |
| `session.last_view.name`    | string  | Nombre de la última visualización de la sesión.                                                                                                                                                                         |
| `session.last_view.url`     | string  | URL de la última visualización de la sesión.                                                                                                                                                                          |
| `session.long_task.count` | number      | Recuento de todas las tareas largas recopiladas para esta sesión. |
| `session.resource.count`  | number      | Recuento de todos los recursos recopilados para esta sesión.  |
| `session.time_spent`      | number (ns) | Tiempo dedicado a una sesión.                            |
| `session.type`              | string  | Tipo de la sesión (`user`).                                                                                                                                                                                 |
| `session.useragent`         | string  | Información del agente de usuario del sistema para interpretar la información del dispositivo.                                                                                                                                                              |
| `session.view.count`      | number      | Recuento de todas las visualizaciones recopiladas para esta sesión.      |

### Atributos de la visualización {% #view-attributes %}

Los eventos de acción, error, recurso y tarea larga de RUM contienen información sobre el evento de visualización de RUM activo en el momento de la recopilación.

| Atributo                 | Tipo        | Descripción                                                                  |
| ---------------------- | ----------- | ---------------------------------------------------------------------------- |
| `view.action.count`    | number      | Recuento de todas las acciones recopiladas para esta visualización.                                |
| `view.error.count`     | number      | Recuento de todos los errores recopilados para esta visualización.                                 |
| `view.id`      | string | ID único de la visualización inicial correspondiente al evento. |
| `view.is_active`       | boolean     | Indica si la visualización correspondiente a este evento se considera activa. |
| `view.long_task.count` | number      | Recuento de todas las tareas largas recopiladas para esta visualización.                             |
| `view.name`    | string | Nombre personalizable de la visualización correspondiente al evento. |
| `view.resource.count`  | number      | Recuento de todos los recursos recopilados para esta visualización.                              |
| `view.time_spent`      | number (ns) | Tiempo dedicado a esta visualización.                                                     |
| `view.url`     | string | Nombre canónico de la clase correspondiente al evento.   |

### Atributos de recurso {% #resource-attributes %}

| Nombre del atributo                   | Tipo           | Descripción                                                                                                                                |
| ------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `resource.connect.duration`    | number (ns)    | Tiempo dedicado a establecer una conexión con el servidor (connectEnd - connectStart).                                                            |
| `resource.dns.duration`        | number (ns)    | Tiempo dedicado a resolver el nombre DNS de la última solicitud (domainLookupEnd - domainLookupStart).                                               |
| `resource.download.duration`   | number (ns)    | Tiempo dedicado a descargar la respuesta (responseEnd - responseStart).                                                                         |
| `resource.duration`            | number (ns)    | Tiempo total dedicado a cargar el recurso.                                                                                                    |
| `resource.first_byte.duration` | number (ns)    | Tiempo transcurrido esperando a que se reciba el primer byte de respuesta (responseStart - RequestStart).                                           |
| `resource.id`              | string | Identificador único del recurso.                                                          |
| `resource.method`          | string | El método HTTP (por ejemplo, `POST`, `GET`, `PATCH` o `DELETE`).                         |
| `resource.provider.domain` | string | El dominio del proveedor del recurso.                                                               |
| `resource.provider.name`   | string | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                                           |
| `resource.provider.type`   | string | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`).       |
| `resource.redirect.duration`   | number (ns)    | Tiempo transcurrido en solicitudes HTTP posteriores (redirectEnd - redirectStart).                                                                      |
| `resource.size`                | number (bytes) | Tamaño del recurso.                                                                                                                             |
| `resource.ssl.duration`        | number (ns)    | Tiempo dedicado al protocolo de enlace TLS. Si la última solicitud no es a través de HTTPS, este atributo no aparece (connectEnd - secureConnectionStart). |
| `resource.status_code`     | number | El código de estado de la respuesta.                                                                   |
| `resource.type`            | string | El tipo de recurso que se está recopilando (por ejemplo, `xhr`, `image`, `font`, `css` o `js`). |
| `resource.url`             | string | La URL del recurso.                                                                           |

### Atributos de error {% #error-attributes %}

Los errores de frontend se recopilan con Real User Monitoring (RUM). El mensaje de error y la traza de pila se incluyen cuando están disponibles.

| Atributo        | Tipo   | Descripción                                                                       |
| ---------------- | ------ | --------------------------------------------------------------------------------- |
| `error.source`   | string | De dónde proviene el error (por ejemplo, `webview`, `logger` o `network`). |
| `error.type`     | string | El tipo de error (o código de error en algunos casos).                                     |
| `error.message`  | string | Un mensaje breve, de una sola línea y fácil de leer que explica el evento.                  |
| `error.stack`    | string | La traza de pila o información complementaria sobre el error.                     |
| `error.issue_id` | string | El identificador único del problema asociado al error.                                        |

### Errores de red {% #network-errors %}

Los errores de red incluyen información sobre solicitudes HTTP fallidas. También se recopilan las siguientes facetas:

| Atributo                        | Tipo   | Descripción                                                                           |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `error.resource.status_code`     | number | El código de estado de la respuesta.                                                             |
| `error.resource.method`          | string | El método HTTP (por ejemplo, `POST` o `GET`).                                       |
| `error.resource.url`             | string | La URL del recurso.                                                                     |
| `error.resource.provider.name`   | string | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                                     |
| `error.resource.provider.domain` | string | El dominio del proveedor del recurso.                                                         |
| `error.resource.provider.type`   | string | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`). |

### Atributos de tiempo de la acción {% #action-timing-attributes %}

| Nombre del atributo             | Tipo        | Descripción                                        |
| ------------------------ | ----------- | -------------------------------------------------- |
| `action.error.count`     | number      | Recuento de todos los errores recopilados para esta acción.     |
| `action.id`          | string | UUID de la acción del usuario.                                                         |
| `action.loading_time`    | number (ns) | El tiempo de carga de la acción.                    |
| `action.long_task.count` | number      | Recuento de todas las tareas largas recopiladas para esta acción. |
| `action.name`        | string | Nombre de la acción del usuario.                                                         |
| `action.resource.count`  | number      | Recuento de todos los recursos recopilados para esta acción.  |
| `action.target.name` | string | Elemento con el que interactuó el usuario. Solo para acciones recopiladas automáticamente. |
| `action.type`        | string | Tipo de la acción del usuario (por ejemplo, `tap` o `application_start`).             |

## Almacenamiento de datos {% #data-storage %}

Antes de que los datos se carguen en Datadog, se almacenan en texto sin formato en el [directorio de caché][6] de su canal, lo que significa que otras aplicaciones no pueden leer estos datos.

**Nota**: El sistema operativo puede eliminar los datos en cualquier momento, lo que podría resultar en la pérdida de datos en algunos casos poco frecuentes.

[2]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=roku
[4]: /es/getting_started/tagging/unified_service_tagging/
[5]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=roku
[6]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs
[8]: /es/data_security/real_user_monitoring/#ip-address
[9]: /es/data_security/real_user_monitoring/#geolocation
