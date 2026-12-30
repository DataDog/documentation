<!--
This partial contains data collected information for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de RUM para Android genera eventos que tienen atributos asociados. Estos pueden tener valores cuantificables y pueden usarse para mediciones relacionadas con el evento, mientras que otros son valores no cuantificables que se usan para segmentar valores de telemetría (agrupar por) en análisis.

Cada evento RUM tiene todos los [atributos predeterminados](#default-attributes-android), por ejemplo, el tipo de dispositivo (`device.type`) y la información del usuario, como su nombre (`usr.name`) y su país (`geo.country`).

Existen [atributos adicionales que son específicos de un tipo de evento determinado](#event-specific-attributes-android). Por ejemplo, el atributo `view.time_spent` está asociado con eventos de "view" y el `resource.method` está asociado con eventos de "resource".

| Tipo de evento     | Retención | Descripción     |
|----------------|-----------|-------------------|
| Sesión  | 30 días   | Una sesión representa la actividad de un usuario real en su aplicación móvil. Comienza cuando el usuario inicia la aplicación y permanece activa mientras el usuario siga activo. Durante el recorrido del usuario, todos los eventos RUM generados como parte de la sesión comparten el mismo atributo `session.id`. **Nota:** La sesión se restablece después de 15 minutos de inactividad. Si el sistema operativo cierra la aplicación, puede reiniciar la sesión mientras la aplicación está en segundo plano. |
| Vista     | 30 días   | Una vista representa una pantalla única (o un segmento de pantalla) en su aplicación móvil. Una vista comienza y termina cuando se invocan las funciones de devolución de llamada `onActivityResumed` y `onActivityPaused` a través de la interfaz `ActivityLifecycleCallbacks`. Cada instancia se clasifica como una vista distinta. Mientras un usuario permanece en una vista, los atributos de los eventos RUM (errores, recursos y acciones) se asocian a la vista con un `view.id` único.                     |
| Recurso  | 15 días   | Un recurso representa las solicitudes de red a servidores propios, API y proveedores externos en su aplicación móvil. Todas las solicitudes generadas durante una sesión de usuario se asocian a la vista con un `resource.id` único.                                                                                           |
| Error     | 30 días   | Un error representa una excepción o un fallo de la aplicación móvil, asociado a la vista en la que se genera.                                                                                                                                            |
| Acción    | 30 días   | Una acción representa la actividad del usuario en su aplicación móvil (como abrir la aplicación, tocar la pantalla, deslizar el dedo o volver atrás). Cada acción tiene asociado un `action.id` único, que también está asociado a la vista en la que se genera. Cuando se realiza el seguimiento de una acción, otras acciones dentro de los siguientes `100 ms` no se envían, a menos que sean [acciones personalizadas][1].                                                                                                                                             |
| Tarea larga | 15 días | Se genera un evento de tarea larga para cualquier tarea en la aplicación que bloquee el hilo principal durante más tiempo que el umbral de duración especificado. |

El siguiente diagrama ilustra la jerarquía de eventos RUM:

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Jerarquía de eventos RUM" style="width:50%;" /%}

## Atributos predeterminados {% #default-attributes-android %}

RUM recopila atributos comunes para todos los eventos y atributos específicos para cada evento enumerado a continuación [automáticamente][2]. También puede optar por enriquecer los datos de su sesión de usuario mediante el seguimiento de [eventos adicionales][3] o [añadiendo atributos personalizados][4] a los eventos predeterminados según las necesidades de supervisión de su aplicación y análisis de negocio.

### Atributos principales comunes {% #common-core-attributes %}

| Nombre del atributo   | Tipo   | Descripción                 |
|------------------|--------|-----------------------------|
| `application.id` | cadena | El ID de la aplicación Datadog. |
| `application.name` | cadena | El nombre de la aplicación Datadog. |
| `date` | entero  | Inicio del evento en milisegundos desde el inicio de la era Unix. |
| `service` | cadena | El [nombre del servicio unificado][5] para esta aplicación utilizado para correlacionar las sesiones de usuario. |
| `type`     | cadena | El tipo de evento (por ejemplo, `view` o `resource`).             |

### Dispositivo {% #device %}

Los siguientes atributos relacionados con el dispositivo se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo                           | Tipo   | Descripción                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `device.architecture` | cadena | La arquitectura de CPU del dispositivo que reporta el error. |
| `device.brand`  | cadena | La marca del dispositivo según informa el propio dispositivo (System User-Agent).  |
| `device.model`   | cadena | El modelo del dispositivo según informa el propio dispositivo (System User-Agent).    |
| `device.name` | cadena | El nombre del dispositivo según informa el propio dispositivo (System User-Agent).  |
| `device.type`       | cadena | El tipo de dispositivo según informa el propio dispositivo (System User-Agent).      |

### Conectividad {% #connectivity %}

Los siguientes atributos relacionados con la red se adjuntan automáticamente a los eventos de Recurso y Error recopilados por Datadog:

| Nombre del atributo                           | Tipo   | Descripción                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.cellular.carrier_name` | cadena | El nombre del operador de la tarjeta SIM. |
| `connectivity.cellular.technology` | cadena | El tipo de tecnología de radio utilizada para la conexión celular. |
| `connectivity.interfaces` | cadena | La lista de interfaces de red disponibles (por ejemplo, `bluetooth`, `cellular`, `ethernet` o `wifi`). |
| `connectivity.status` | cadena | Estado de la conectividad de red del dispositivo (`connected`, `not connected` o `maybe`). |

### Sistema operativo {% #operating-system %}

Los siguientes atributos relacionados con el SO se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo                           | Tipo   | Descripción                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `os.name`       | cadena | El nombre del SO según informa el dispositivo (System User-Agent).       |
| `os.version`  | cadena | La versión del SO según informa el dispositivo (System User-Agent).  |
| `os.version_major`   | cadena | La versión principal del SO según informa el dispositivo (System User-Agent).   |

### Geolocalización {% #geolocation %}

Los siguientes atributos están relacionados con la geolocalización de direcciones IP. Datadog resuelve estos atributos en el lado del servidor a partir de la dirección IP del cliente en la conexión de entrada. El SDK no accede al GPS del dispositivo ni a la ubicación del sistema operativo.

**Nota**: En redes móviles, la dirección IP se resuelve en la puerta de enlace del operador en lugar de la ubicación física del dispositivo.

**Nota:** Si desea dejar de recopilar atributos de geolocalización, cambie la configuración en los [detalles de su aplicación][6].

| Nombre del atributo                              | Tipo   | Descripción                                                                                                                          |
|:--------------------------------------------|:-------|:-------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`         | cadena | Nombre del país.                                                                                                                 |
| `geo.country_iso_code`     | cadena | Código ISO del país (por ejemplo, `US` para Estados Unidos o `FR` para Francia).                                                  |
| `geo.country_subdivision`     | cadena | Nombre del primer nivel de subdivisión del país (por ejemplo, `California` en Estados Unidos o el departamento `Sarthe` en Francia). |
| `geo.continent_code`       | string | Código ISO del continente (`EU`, `AS`, `NA`, `AF`, `AN`, `SA` o `OC`).                                                                 |
| `geo.continent`       | string | Nombre del continente (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America` o `Oceania`).                    |
| `geo.city`            | string | El nombre de la ciudad (por ejemplo, `San Francisco`, `Paris` o `New York`).                                                                                   |

### Atributos de usuario globales {% #global-user-attributes %}

Puede habilitar [el seguimiento de la información del usuario][7] de forma global para recopilar y aplicar atributos de usuario a todos los eventos de RUM.

| Nombre del atributo   | Tipo   | Descripción                 |
|------------------|--------|-----------------------------|
| `usr.email` | string | Correo electrónico del usuario. |
| `usr.id`     | string | Identificador del usuario. |
| `usr.name` | string | Nombre del usuario. |

### Atributos de la cuenta {% #account-attributes %}

Puede habilitar [el seguimiento de información de la cuenta][7] de forma global para asociar una cuenta, como una organización, un espacio de trabajo o un inquilino, con todos los eventos de RUM.

| Nombre del atributo | Tipo   | Descripción                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | string | Identificador de la cuenta.                                  |
| `account.name` | string | Nombre de la cuenta, que se muestra de forma predeterminada en la interfaz de usuario de RUM.    |

## Atributos específicos del evento {% #event-specific-attributes-android %}

La telemetría consiste en valores cuantificables que pueden utilizarse para mediciones relacionadas con el evento. Los atributos son valores no cuantificables que se utilizan para segmentar los valores de telemetría (agrupar por) en el análisis.

### Atributos de sesión {% #session-attributes %}

| Atributo  | Tipo   | Descripción                |
|------------|--------|----------------------------|
| `session.action.count`      | número      | Recuento de todas las acciones recopiladas para esta sesión. |
| `session.error.count`      | número      | Recuento de todos los errores recopilados para esta sesión.  |
| `session.has_replay` | booleano | Indica si la sesión tiene adjunta una grabación capturada de Session Replay para reproducir visualmente la experiencia del usuario. |
| `session.id` | string | ID único de la sesión. |
| `session.ip` | string | Dirección IP de la sesión extraída de la conexión TCP de la ingesta. Si desea dejar de recopilar este atributo, cambie la configuración en los [detalles de su aplicación][8]. |
| `session.is_active` | booleano | Indica si la sesión está activa actualmente. La sesión finaliza si un usuario abandona la aplicación o la cierra, y caduca después de 4 horas de actividad o 15 minutos de inactividad. |
| `session.initial_view.name` | string | Nombre de la visualización inicial de la sesión. |
| `session.initial_view.url` | string | URL de la visualización inicial de la sesión. |
| `session.last_view.url` | string | URL de la última visualización de la sesión. |
| `session.last_view.name` | string | Nombre de la última visualización de la sesión. |
| `session.long_task.count`      | número      | Recuento de todas las tareas largas recopiladas para esta sesión.  |
| `session.resource.count`         | número      | Recuento de todos los recursos recopilados para esta sesión. |
| `session.type` | string | Tipo de la sesión (`user`). |
| `session.time_spent` | número (ns) | Tiempo dedicado a una sesión. |
| `session.view.count`        | número      | Recuento de todas las visualizaciones recopiladas para esta sesión. |
| `session.useragent` | string | Información del agente de usuario del sistema para interpretar la información del dispositivo. |

### Atributos de la visualización {% #view-attributes %}

Los eventos de acción, error, recurso y tarea larga de RUM contienen información sobre el evento de visualización de RUM activo en el momento de la recopilación.

| Atributo                              | Tipo        | Descripción                                                                                          |
|----------------------------------------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `view.action.count`      | número      | Recuento de todas las acciones recopiladas para esta visualización.                                        |
| `view.error.count`            | número      | Recuento de todos los errores recopilados para esta visualización.                                    |
| `view.id`                      | string | ID único de la visualización inicial correspondiente al evento.                                                                      |
| `view.interaction_to_next_view_time` | número (ns) | Tiempo transcurrido entre la última interacción del usuario en la visualización anterior y el inicio de esta (actual) visualización. |
| `view.is_active`      |    Booleano | Indica si la visualización correspondiente a este evento se considera activa.            |
| `view.loading_time` | número (ns) | Tiempo que tardó la visualización en cargarse, establecido por la llamada `addViewLoadingTime(override:)`. |
| `view.long_task.count`        | número | Recuento de todas las tareas largas recopiladas para esta visualización.                                |
| `view.memory_average` | número (bytes) | Media aritmética exacta de las muestras de memoria residente de proceso completo exitosas recopiladas mientras esta visualización está en primer plano. |
| `view.memory_max` | número (bytes) | Muestra de memoria residente de proceso completo exitosa más grande recopilada mientras esta visualización está en primer plano. |
| `view.name` | string | Nombre personalizable de la visualización correspondiente al evento. |
| `view.network_settled_time` | número (ns) | Tiempo que tardó una visualización en cargarse por completo con todas las llamadas de red relevantes iniciadas al comienzo de la visualización. |
| `view.resource.count`         | número | Recuento de todos los recursos recopilados para esta visualización.                                 |
| `view.time_spent`                             | número (ns) | Tiempo dedicado a esta visualización.                                    |
| `view.url`                     | string | Nombre canónico de la clase correspondiente al evento.                                                           |

#### Recopilación de memoria de la visualización {% #view-memory-collection %}

El SDK de Android lee el valor `VmRSS` de `/proc/self/status`. Este valor mide la memoria residente para todo el proceso de la aplicación. Incluye memoria nativa, el montón de la máquina virtual Java (JVM) o de Android Runtime (ART) y páginas compartidas residentes.

Cada visualización lleva un registro de la media acumulada exacta y del valor máximo de las muestras obtenidas correctamente. Los cálculos se restablecen cuando comienza la visualización, por lo que reflejan solo las muestras recopiladas durante esa visualización y no un promedio móvil que se arrastra de visualizaciones anteriores.

De forma predeterminada, el SDK muestrea la memoria cada 500 ms (`VitalsUpdateFrequency.AVERAGE`) mientras la visualización está en primer plano. Use [`RumConfiguration.setVitalsUpdateFrequency`][11] para cambiar la frecuencia o desactivar la recopilación con `VitalsUpdateFrequency.NEVER`. Si el SDK no puede leer `/proc/self/status`, omite esa muestra sin informar un error.

### Atributos de accesibilidad de la visualización {% #view-accessibility-attributes %}

La recopilación de atributos de accesibilidad está desactivada de forma predeterminada. Para activarla, llame a `collectAccessibility(true)` en su `RumConfiguration.Builder`:

```kotlin
val rumConfig = RumConfiguration.Builder("<APPLICATION_ID>")
    .collectAccessibility(true)
    .build()
```

Se recopilan los siguientes atributos para cada visualización después de activar la recopilación. Los atributos no compatibles con la plataforma se omiten del evento.

| Atributo | Tipo | Descripción |
|---|---|---|
| `view.accessibility.text_size` | número | El tamaño de texto preferido del usuario como factor de escala relativo al predeterminado (`1.0`). Los valores superiores a `1.0` aumentan el tamaño del texto; los valores inferiores a `1.0` lo disminuyen. |
| `view.accessibility.screen_reader_enabled` | Booleano | Si TalkBack está activo. |
| `view.accessibility.invert_colors_enabled` | Booleano | Indica si la inversión de color está habilitada. |
| `view.accessibility.assistive_switch_enabled` | Booleano | Indica si Switch Access está activo. |
| `view.accessibility.closed_captioning_enabled` | Booleano | Indica si los subtítulos están habilitados para la reproducción de medios. |
| `view.accessibility.mono_audio_enabled` | Booleano | Indica si el audio mono está habilitado. |
| `view.accessibility.reduced_animations_enabled` | Booleano | Indica si el usuario prefiere animaciones reducidas (la escala de duración del animador del sistema es `0`). |
| `view.accessibility.single_app_mode_enabled` | Booleano | Indica si el dispositivo está bloqueado en una sola aplicación mediante Screen Pinning. |
| `view.accessibility.speak_selection_enabled` | Booleano | Indica si Select to Speak está habilitado. |
| `view.accessibility.rtl_enabled` | Booleano | Indica si la dirección de diseño de derecha a izquierda está activa. |

### Atributos de recurso {% #resource-attributes %}

| Atributo                              | Tipo           | Descripción                                                                                                                               |
|----------------------------------------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | número (ns)    | Tiempo dedicado a establecer una conexión con el servidor (connectEnd - connectStart).                                                            |
| `resource.dns.duration`        | número (ns)    | Tiempo dedicado a resolver el nombre DNS de la última solicitud (domainLookupEnd - domainLookupStart).                                               |
| `resource.download.duration`   | número (ns)    | Tiempo empleado en descargar la respuesta (responseEnd - responseStart).                                                                         |
| `resource.duration`            | número (ns)        | Tiempo total empleado en cargar el recurso.                                                                                                   |
| `resource.first_byte.duration` | número (ns)    | Tiempo empleado en esperar a que se reciba el primer byte de la respuesta (responseStart - requestStart).                                           |
| `resource.id`                | cadena |  Identificador único del recurso.      |
| `resource.method`                | cadena | El método HTTP (por ejemplo, `POST`, `GET`, `PATCH` o `DELETE`).           |
| `resource.provider.domain`      | cadena | El dominio del proveedor del recurso.                                            |
| `resource.provider.name`      | cadena | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                     |
| `resource.provider.type`  | cadena | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`).              |
| `resource.redirect.duration`   | número (ns)    | Tiempo empleado en solicitudes HTTP posteriores (redirectEnd - redirectStart).                                                                      |
| `resource.size`                | número (bytes) | Tamaño del recurso.                                                                                                                            |
| `resource.ssl.duration`        | número (ns)    | Tiempo empleado en el handshake TLS. Si la última solicitud no es a través de HTTPS, este atributo no aparece (connectEnd - secureConnectionStart). |
| `resource.status_code`             | número | El código de estado de la respuesta.                                                               |
| `resource.type`                | cadena | El tipo de recurso que se está recopilando (por ejemplo, `xhr`, `image`, `font`, `css` o `js`).          |
| `resource.url`              | cadena | La URL del recurso.                                             |

### Atributos de error {% #error-attributes %}

Los errores de frontend se recopilan con Real User Monitoring (RUM). El mensaje de error y la traza de pila se incluyen cuando están disponibles.

| Atributo       | Tipo   | Descripción                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.source`  | cadena | De dónde proviene el error (por ejemplo, `webview`, `logger` o `network`).     |
| `error.type`    | cadena | El tipo de error (o código de error en algunos casos).                   |
| `error.message` | cadena | Un mensaje conciso, legible por humanos y de una sola línea que explica el evento. |
| `error.stack`   | cadena | La traza de pila o información complementaria sobre el error.     |
| `error.issue_id`   | cadena | Identificador único para el problema de error.     |
| `error.category` | cadena | La agrupación de alto nivel para el tipo de error. Los valores posibles son `ANR` o `Exception` |
| `error.file` | cadena | Archivo donde ocurrió el error de la incidencia de Error Tracking. |
| `error.is_crash` | Booleano | Indica si el error provocó que la aplicación fallara. |

### Errores de red {% #network-errors %}

Los errores de red incluyen información sobre solicitudes HTTP fallidas. También se recopilan las siguientes facetas:

| Atributo                      | Tipo   | Descripción                                                                             |
|--------------------------------|--------|-----------------------------------------------------------------------------------------|
| `error.resource.status_code`             | número | El código de estado de la respuesta.                                                               |
| `error.resource.method`                | cadena | El método HTTP (por ejemplo, `POST` o `GET`).           |
| `error.resource.url`                     | cadena | La URL del recurso.                                                                       |
| `error.resource.provider.name`      | cadena | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                                            |
| `error.resource.provider.domain`      | cadena | El dominio del proveedor del recurso.                                            |
| `error.resource.provider.type`      | cadena | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`).                                            |

### Atributos de tiempo de acción {% #action-timing-attributes %}

| Atributo    | Tipo   | Descripción              |
|--------------|--------|--------------------------|
| `action.loading_time` | número (ns) | El tiempo de carga de la acción. |
| `action.long_task.count`        | número      | Recuento de todas las tareas largas recopiladas para esta acción. |
| `action.resource.count`         | número      | Recuento de todos los recursos recopilados para esta acción. |
| `action.error.count`      | número      | Recuento de todos los errores recopilados para esta acción. |

### Atributos de la acción {% #action-attributes %}

| Atributo    | Tipo   | Descripción              |
|--------------|--------|--------------------------|
| `action.id` | cadena | UUID de la acción del usuario. |
| `action.type` | cadena | Tipo de acción del usuario (por ejemplo, `tap` o `application_start`). |
| `action.name` | cadena | Nombre de la acción del usuario. |
| `action.target.name` | string | Elemento con el que interactuó el usuario. Solo para acciones recopiladas automáticamente. |

## Almacenamiento de datos {% #data-storage %}

Antes de que los datos se carguen en Datadog, se almacenan en texto sin formato en el directorio de caché de su aplicación. Esta carpeta de caché está protegida por [Android's Application Sandbox][9], lo que significa que, en la mayoría de los dispositivos, otras aplicaciones no pueden leer estos datos. Sin embargo, si el dispositivo móvil está rooteado, o si alguien altera el kernel de Linux, los datos almacenados podrían volverse legibles.

## Carga de datos {% #data-upload %}

El SDK de RUM para Android le permite enviar a Datadog los datos que necesita teniendo en cuenta el impacto en el ancho de banda del usuario. El SDK de Datadog agrupa y carga los eventos de la siguiente manera:

- Al *recopilar un evento*, el SDK de Datadog añade eventos sin comprimir a un archivo por lotes (utilizando un formato de codificación de etiqueta-longitud-valor, o TLV)
- Al *cargar* (cuando el lote se considera "cerrado"), el SDK de Datadog:
  - Lee el lote y extrae los eventos
  - Descarta eventos View redundantes en RUM (sin optimizaciones en otros flujos)
  - Crea cargas útiles específicas para cada flujo
  - Comprime la carga útil y la envía

## Compatibilidad con el modo Direct Boot {% #direct-boot-mode-support %}

**Nota:** Si su aplicación es compatible con el [modo Direct Boot][10], los datos anteriores al desbloqueo del dispositivo no se capturan, ya que el almacenamiento cifrado con credenciales no está disponible hasta ese momento.

[1]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#manually-track-actions-and-send-custom-events
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android
[4]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[5]: /es/getting_started/tagging/unified_service_tagging/
[6]: /es/data_security/real_user_monitoring/#geolocation
[7]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android
[8]: /es/data_security/real_user_monitoring/#ip-address
[9]: https://source.android.com/security/app-sandbox
[10]: https://developer.android.com/training/articles/direct-boot
[11]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
