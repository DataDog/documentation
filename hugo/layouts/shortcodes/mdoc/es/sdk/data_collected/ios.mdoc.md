<!--
This partial contains data collected information for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de RUM para iOS genera eventos que tienen telemetría y atributos asociados. La telemetría consiste en valores cuantificables que se pueden utilizar para mediciones relacionadas con el evento. Los atributos son valores no cuantificables que se utilizan para segmentar valores de telemetría (agrupar por) en análisis.

Cada evento RUM tiene todos los [atributos predeterminados](#default-attributes-ios), por ejemplo, el tipo de dispositivo (`device.type`) y la información del usuario, como su nombre (`usr.name`) y su país (`geo.country`).

Existen [atributos adicionales específicos para un tipo de evento determinado](#event-specific-attributes-ios). Por ejemplo, la telemetría `view.loading_time` está asociada con eventos de vista, y el atributo `resource.method` está asociado con eventos de recurso.

| Tipo de evento | Retención | Descripción                         |
|------------|-----------|-------------------------------------|
| Sesión    | 30 días   | Una sesión representa la actividad de un usuario real en su aplicación móvil. Comienza cuando el usuario inicia la aplicación y la sesión permanece activa mientras el usuario siga activo. Durante el recorrido del usuario, todos los eventos RUM generados como parte de la sesión comparten el mismo atributo `session.id`. **Nota:** La sesión se restablece después de 15 minutos de inactividad. Si el sistema operativo cierra la aplicación, puede restablecer la sesión mientras la aplicación está en segundo plano.|
| Vista       | 30 días   | Una vista representa una pantalla única (o segmento de pantalla) en su aplicación móvil. Una vista comienza y termina cuando se notifican las devoluciones de llamada `viewDidAppear(animated:)` y `viewDidDisappear(animated:)` en la clase `UIViewController`. Las `UIViewControllers` individuales se clasifican como vistas distintas. Mientras un usuario permanece en una vista, los atributos de evento RUM (Errores, Recursos, Acciones) se adjuntan a la vista con un `view.id` único.                           |
| Recurso   | 15 días   | Un recurso representa solicitudes de red a hosts propios, API y proveedores externos en su aplicación móvil. Todas las solicitudes generadas durante una sesión de usuario se adjuntan a la vista con un `resource.id` único.                                                                       |
| Error      | 30 días   | Un error representa una excepción o un fallo de la aplicación móvil, vinculado a la vista en la que se genera.                                                                                                                                                                                        |
| Acción     | 30 días   | Una acción representa la actividad del usuario en su aplicación móvil (por ejemplo, inicio de la aplicación, toque, deslizamiento o retroceso). Cada acción tiene un `action.id` único asociado a la vista en la que se genera. Cuando se rastrea una acción, las demás acciones que ocurren dentro de los siguientes `100 ms` no se envían, a menos que sean [acciones personalizadas][1].                                                                                                                                                 |
| Tarea larga | 15 días | Se genera un evento de tarea larga para cualquier tarea en la aplicación que bloquee el hilo principal durante más tiempo que el umbral de duración especificado. |

El siguiente diagrama ilustra la jerarquía de eventos RUM:

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Jerarquía de eventos RUM" style="width:50%;" /%}

## Atributos predeterminados {% #default-attributes-ios %}

De forma predeterminada, RUM recopila atributos comunes para todos los eventos y atributos específicos de eventos enumerados a continuación. También puede enriquecer los datos de su sesión de usuario con [eventos adicionales][2] además de los eventos predeterminados, según sus necesidades de monitoreo de aplicaciones y análisis de negocios.

### Atributos principales comunes {% #common-core-attributes %}

| Nombre del atributo   | Tipo    | Descripción                                                                        |
|------------------|---------|------------------------------------------------------------------------------------|
| `date`           | entero | Inicio del evento en milisegundos desde la época Unix.                                               |
| `type`           | cadena  | El tipo de evento (por ejemplo, `view` o `resource`).                         |
| `service`        | cadena  | El [nombre del servicio unificado][7] de esta aplicación que se utiliza para correlacionar las sesiones de usuario. |
| `application.id` | cadena  | El ID de la aplicación Datadog.                                                        |
| `application.name` | cadena  | El nombre de la aplicación Datadog.                                                        |

### Dispositivo {% #device %}

Los siguientes atributos relacionados con el dispositivo se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo                       | Tipo   | Descripción                                                                                              |
|--------------------------------------|--------|----------------------------------------------------------------------------------------------------------|
| `device.architecture`                | cadena | La arquitectura de CPU del dispositivo que reporta el error.                                          |
| `device.battery_level`                | número | El nivel actual de batería del dispositivo (0.0 a 1.0).                                                    |
| `device.brand`                       | cadena | La marca del dispositivo según lo informa el dispositivo (System User-Agent).                                          |
| `device.brightness_level`             | número | El nivel actual de brillo de la pantalla (0.0 a 1.0).                                                        |
| `device.locale`                      | cadena | La configuración regional del usuario como una etiqueta de idioma que combina idioma y región (por ejemplo, 'en-US').                        |
| `device.locales`                     | matriz (cadena) | Lista ordenada de los idiomas del sistema preferidos por el usuario como etiquetas de idioma IETF.                     |
| `device.model`                       | cadena | El modelo del dispositivo según lo informa el dispositivo (System User-Agent).                                          |
| `device.name`                        | cadena | El nombre del dispositivo según lo informa el dispositivo (System User-Agent).                                           |
| `device.power_saving_mode`             | Booleano | Si el dispositivo está en modo de ahorro de energía.                                                             |
| `device.time_zone`                    | cadena | El identificador de zona horaria actual del dispositivo.                                                               |
| `device.type`                        | cadena | El tipo de dispositivo según lo informa el dispositivo (System User-Agent).                                           |

**Nota**: En macOS, `device.type` es `desktop`, `device.brand` es `Apple` y `device.model` es el identificador del modelo de Mac (por ejemplo, `MacBookPro18,3`). `device.battery_level` y `device.brightness_level` no se recopilan en macOS y `device.power_saving_mode` siempre es `false`.

### Conectividad {% #connectivity %}

Los siguientes atributos relacionados con la red se adjuntan automáticamente a los eventos de Recurso y Error recopilados por Datadog:

| Nombre del atributo                           | Tipo   | Descripción                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.status`                | cadena | Estado de la conectividad de red del dispositivo (`connected`, `not_connected`, `maybe`).                           |
| `connectivity.interfaces`            | cadena | La lista de interfaces de red disponibles (por ejemplo, `bluetooth`, `cellular`, `ethernet` o `wifi`). |
| `connectivity.cellular.technology`   | cadena | El tipo de tecnología de radio utilizada para la conexión celular.                                              |
| `connectivity.cellular.carrier_name` | cadena | El nombre del operador de la SIM.                                                                              |

**Nota**: Los atributos `connectivity.cellular` no se recopilan en macOS.

### Sistema operativo {% #operating-system %}

Los siguientes atributos relacionados con el SO se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo     | Tipo   | Descripción                                                               |
|--------------------|--------|---------------------------------------------------------------------------|
| `os.build`         | cadena | El número de compilación del SO.                                                      |
| `os.name`          | string | El nombre del SO según lo reportado por el dispositivo (System User-Agent).                |
| `os.version`       | string | La versión del SO según lo reportado por el dispositivo (System User-Agent).             |
| `os.version_major` | string | La versión principal del SO según lo reportado por el dispositivo (System User-Agent).       |

**Nota**: En macOS, `os.name` es `macOS`.

### Geolocalización {% #geolocation %}

Los siguientes atributos están relacionados con la geolocalización de direcciones IP. Datadog resuelve estos atributos en el lado del servidor a partir de la dirección IP del cliente en la conexión de entrada. El SDK no accede al GPS ni a la ubicación del sistema operativo del dispositivo.

**Nota**: En redes móviles, la dirección IP se resuelve en la puerta de enlace del operador en lugar de la ubicación física del dispositivo.

**Nota:** Si desea dejar de recopilar atributos de geolocalización, cambie la configuración en los [detalles de su aplicación][4].

| Nombre del atributo                     | Tipo   | Descripción                                                                                                                               |
|------------------------------------|--------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`                      | string | Nombre del país                                                                                                                       |
| `geo.country_iso_code`             | string | Código ISO del país (por ejemplo, `US` para Estados Unidos o `FR` para Francia).                                                  |
| `geo.country_subdivision`          | string | Nombre del primer nivel de subdivisión del país (por ejemplo, `California` en Estados Unidos o el departamento `Sarthe` en Francia). |
| `geo.continent_code`               | string | Código ISO del continente (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`).                                                                     |
| `geo.continent`                    | string | Nombre del continente (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`).                        |
| `geo.city`                         | string | El nombre de la ciudad (por ejemplo, `San Francisco`, `Paris` o `New York`).                                                                                       |

### Atributos de usuario globales {% #global-user-attributes %}

Puede habilitar el [seguimiento de la información del usuario][3] globalmente para recopilar y aplicar atributos de usuario a todos los eventos de RUM.

| Nombre del atributo | Tipo   | Descripción             |
|----------------|--------|-------------------------|
| `usr.id`      | string | Identificador del usuario. |
| `usr.name`     | string | Nombre del usuario.       |
| `usr.email`    | string | Correo electrónico del usuario.      |

## Atributos específicos del evento {% #event-specific-attributes-ios %}

### Atributos de sesión {% #session-attributes %}

| Atributo                    | Tipo        | Descripción                                         |
|---------------------------|-------------|-----------------------------------------------------|
| `session.action.count`    | number      | Recuento de todas las acciones recopiladas para esta sesión.    |
| `session.error.count`     | number      | Recuento de todos los errores recopilados para esta sesión.     |
| `session.long_task.count` | number      | Recuento de todas las tareas largas recopiladas para esta sesión. |
| `session.has_replay` | Boolean | Indica si la sesión tiene adjunta una grabación capturada de Session Replay para reproducir visualmente la experiencia del usuario. |
| `session.id`                 | string | ID único de la sesión.                                                  |
| `session.initial_view.url`   | string | URL de la vista inicial de la sesión.                                     |
| `session.initial_view.name` | string | Nombre de la visualización inicial de la sesión.                                    |
| `session.ip`                 | string | Dirección IP de la sesión extraída de la conexión TCP de la ingesta. Si desea dejar de recopilar este atributo, cambie la configuración en los [detalles de la aplicación][5]. |
| `session.is_active`          | Boolean | Indica si la sesión está activa actualmente. La sesión finaliza si un usuario navega fuera de la aplicación o cierra la ventana del navegador, y caduca después de 4 horas de actividad o 15 minutos de inactividad.                               |
| `session.last_view.url`      | string | URL de la última vista de la sesión.                                        |
| `session.last_view.name`     | string | Nombre de la última vista de la sesión.                                       |
| `session.resource.count`  | number      | Recuento de todos los recursos recopilados para esta sesión.  |
| `session.time_spent`      | number (ns) | Tiempo dedicado a una sesión.                            |
| `session.type`               | string | Tipo de la sesión (`user`).                                              |
| `session.useragent`          | string | Información del agente de usuario del sistema para interpretar la información del dispositivo.                            |
| `session.view.count`      | number      | Recuento de todas las vistas recopiladas para esta sesión.      |

### Atributos de la vista {% #view-attributes %}

Los eventos de acción, error, recurso y tarea larga de RUM contienen información sobre el evento de vista RUM activo en el momento de la recopilación.

| Atributo                | Tipo        | Descripción                                                                  |
|-----------------------|-------------|------------------------------------------------------------------------------|
| `view.action.count`   | number      | Recuento de todas las acciones recopiladas para esta vista.                                |
| `view.error.count`    | number      | Recuento de todos los errores recopilados para esta vista.                                 |
| `view.is_active`      | Boolean     | Indica si la vista correspondiente a este evento se considera activa. |
| `view.id`      | string | ID único de la vista inicial correspondiente al evento.  |
| `view.loading_time` | number (ns) | Tiempo que tardó en cargarse la vista, establecido mediante la llamada addViewLoadingTime(overwrite:). |
| `view.long_task.count`        | number      | Recuento de todas las tareas largas recopiladas para esta vista.                     |
| `view.interaction_to_next_view_time` | number (ns) | Tiempo entre la última interacción del usuario en la vista anterior y el inicio de esta vista (actual). |
| `view.memory_average` | number (bytes) | Media aritmética exacta de las muestras de memoria de todo el proceso obtenidas correctamente mientras esta vista está en pantalla. |
| `view.memory_max` | number (bytes) | La mayor muestra de memoria de todo el proceso obtenida correctamente mientras esta vista está en pantalla. |
| `view.name`    | string | Nombre personalizable de la vista correspondiente al evento.       |
| `view.network_settled_time` | number (ns) | Tiempo que tardó una vista en iniciarse por completo al comienzo de la vista. |
| `view.resource.count` | number      | Recuento de todos los recursos recopilados para esta vista.                              |
| `view.time_spent`     | number (ns) | Tiempo dedicado a esta vista.                                                     |
| `view.url`     | string | URL de la clase `UIViewController` correspondiente al evento. |

#### Recopilación de memoria de la vista {% #view-memory-collection %}

El SDK de iOS lee el valor `phys_footprint` de la estructura `task_vm_info` del proceso. Este valor mide la huella de memoria física de la aplicación.

Cada vista registra la media acumulada exacta y el valor máximo de las muestras obtenidas correctamente. Los cálculos se restablecen cuando comienza la vista, por lo que solo reflejan las muestras recopiladas durante esa vista, no un promedio móvil transferido de vistas anteriores.

De forma predeterminada, el SDK toma muestras de memoria cada 500 ms (`.average`). Use [`vitalsUpdateFrequency`][8] para cambiar la frecuencia (`.frequent` para tomar muestras cada 100 ms o `.rare` para tomarlas cada 1 s) o deshabilite la recopilación de datos vitales configurándola en `nil`. Si el SDK no puede leer `task_vm_info`, omite esa muestra sin informar un error.

### Atributos de accesibilidad de la vista {% #view-accessibility-attributes %}

La recopilación de atributos de accesibilidad está deshabilitada de forma predeterminada. Para habilitarla, configure `collectAccessibility` en `true` en su `RUMConfiguration`:

```swift
var config = RUM.Configuration(applicationID: "<APPLICATION_ID>")
config.collectAccessibility = true
RUM.enable(with: config)
```

Los siguientes atributos se recopilan para cada vista después de habilitar la recopilación. Los atributos no admitidos en la plataforma se omiten del evento.

| Atributo | Tipo | Descripción |
|---|---|---|
| `view.accessibility.text_size` | cadena | La categoría de tamaño de texto preferida del usuario (por ejemplo, `UICTContentSizeCategoryM`). |
| `view.accessibility.screen_reader_enabled` | Booleano | Si VoiceOver está activo. |
| `view.accessibility.bold_text_enabled` | Booleano | Si la configuración de texto en negrita de todo el sistema está habilitada. |
| `view.accessibility.reduce_transparency_enabled` | Booleano | Si la configuración de reducir transparencia de todo el sistema está habilitada. |
| `view.accessibility.reduce_motion_enabled` | Booleano | Si la configuración de reducir movimiento de todo el sistema está habilitada. |
| `view.accessibility.button_shapes_enabled` | Booleano | Indica si las formas de los botones están activadas. |
| `view.accessibility.invert_colors_enabled` | Booleano | Indica si la inversión de color está activada. |
| `view.accessibility.increase_contrast_enabled` | Booleano | Indica si el ajuste de aumento de contraste de todo el sistema está activado. |
| `view.accessibility.assistive_switch_enabled` | Booleano | Indica si Switch Control está activo. |
| `view.accessibility.assistive_touch_enabled` | Booleano | Indica si AssistiveTouch está activo. |
| `view.accessibility.video_autoplay_enabled` | Booleano | Indica si la reproducción automática de video está activada. |
| `view.accessibility.closed_captioning_enabled` | Booleano | Indica si los subtítulos opcionales están activados para la reproducción de contenido multimedia. |
| `view.accessibility.mono_audio_enabled` | Booleano | Indica si el audio mono está activado. |
| `view.accessibility.shake_to_undo_enabled` | Booleano | Indica si el gesto Shake to Undo está activado. |
| `view.accessibility.reduced_animations_enabled` | Booleano | Indica si el usuario prefiere animaciones reducidas o transiciones de fundido cruzado. |
| `view.accessibility.should_differentiate_without_color` | Booleano | Indica si el sistema diferencia los elementos de la interfaz sin depender únicamente del color. |
| `view.accessibility.grayscale_enabled` | Booleano | Si el modo de pantalla en escala de grises está activado. |
| `view.accessibility.single_app_mode_enabled` | Booleano | Si el dispositivo está bloqueado en una sola aplicación mediante Guided Access. |
| `view.accessibility.on_off_switch_labels_enabled` | Booleano | Si las etiquetas de interruptor de encendido/apagado están activadas. |
| `view.accessibility.speak_screen_enabled` | Booleano | Si la función Speak Screen está activada. |
| `view.accessibility.speak_selection_enabled` | Booleano | Si la función Speak Selection está activada. |
| `view.accessibility.rtl_enabled` | Booleano | Si la dirección de diseño de derecha a izquierda está activa. |

**Nota**: En macOS, solo se recopilan `increase_contrast_enabled`, `should_differentiate_without_color`, `reduce_transparency_enabled`, `reduce_motion_enabled`, `invert_colors_enabled`, `screen_reader_enabled`, `assistive_switch_enabled` y `rtl_enabled`. Los otros atributos de accesibilidad no se envían.

### Atributos de recurso {% #resource-attributes %}

| Atributo                         | Tipo           | Descripción                                                                                     |
|--------------------------------|----------------|-------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | número (ns)    | Tiempo dedicado a establecer una conexión con el servidor (connectEnd - connectStart).                  |
| `resource.dns.duration`        | número (ns)    | Tiempo dedicado a resolver el nombre DNS de la última solicitud (domainLookupEnd - domainLookupStart).     |
| `resource.download.duration`   | número (ns)    | Tiempo dedicado a descargar la respuesta (responseEnd - responseStart).                               |
| `resource.duration`            | número         | Tiempo total empleado en cargar el recurso.                                                         |
| `resource.first_byte.duration` | número (ns)    | Tiempo empleado esperando a que se reciba el primer byte de la respuesta (responseStart - requestStart). |
| `resource.id`              | cadena | Identificador único del recurso.                                                       |
| `resource.method`          | cadena | El método HTTP (por ejemplo, `POST`, `GET`, `PATCH` o `DELETE`).                       |
| `resource.provider.name`   | cadena | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                                        |
| `resource.provider.domain` | cadena | El dominio del proveedor del recurso.                                                            |
| `resource.provider.type`   | cadena | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`).        |
| `resource.redirect.duration`   | número (ns)    | Tiempo empleado en solicitudes HTTP subsiguientes (redirectEnd - redirectStart).                            |
| `resource.size`                | número (bytes) | Tamaño del recurso.                                                                        |
| `resource.ssl.duration`        | número (ns)    | Tiempo empleado en la negociación TLS.                                                               |
| `resource.status_code`     | número | El código de estado de la respuesta.                                                                |
| `resource.type`            | cadena | El tipo de recurso que se está recopilando (por ejemplo, `xhr`, `image`, `font`, `css` o `js`). |
| `resource.url`             | cadena | La URL del recurso.                                                                        |

### Atributos de error {% #error-attributes %}

Los errores de frontend se recopilan con Real User Monitoring (RUM). El mensaje de error y la traza de pila se incluyen cuando están disponibles.

| Atributo        | Tipo   | Descripción                                                                      |
|------------------|--------|----------------------------------------------------------------------------------|
| `error.source`   | cadena | De dónde proviene el error (por ejemplo, `webview`, `logger` o `network`). |
| `error.type`     | cadena | El tipo de error (o código de error en algunos casos).                                    |
| `error.message`  | cadena | Un mensaje conciso, legible por humanos y de una sola línea que explica el evento.                |
| `error.stack`    | cadena | La traza de pila o información complementaria sobre el error.                    |
| `error.issue_id` | cadena | La traza de pila o información complementaria sobre el error. |
| `error.category` | cadena | La agrupación de alto nivel para el tipo de error. Los valores posibles son `App Hang`, `Exception`, `Watchdog Termination`, `Memory Warning` o `Network`. |
| `error.file` | cadena | Archivo donde ocurrió el problema encontrado por Error Tracking. |
| `error.is_crash` | Booleano | Indica si el error provocó que la aplicación se cerrara de forma inesperada. |
| `freeze.duration` | int64 | Duración del bloqueo del hilo principal (en nanosegundos). Esto solo es compatible con App Hangs. |

### Errores de red {% #network-errors %}

Los errores de red incluyen información sobre solicitudes HTTP fallidas. También se recopilan las siguientes facetas:

| Atributo                        | Tipo   | Descripción                                                                       |
|----------------------------------|--------|-----------------------------------------------------------------------------------|
| `error.resource.status_code`     | número | El código de estado de la respuesta.                                                         |
| `error.resource.method`          | cadena | El método HTTP (por ejemplo, `POST` o `GET`).                                      |
| `error.resource.url`             | cadena | La URL del recurso.                                                                 |
| `error.resource.provider.name`   | cadena | El nombre del proveedor del recurso. El valor predeterminado es `unknown`.                                 |
| `error.resource.provider.domain` | cadena | El dominio del proveedor del recurso.                                                     |
| `error.resource.provider.type`   | cadena | El tipo de proveedor del recurso (por ejemplo, `first-party`, `cdn`, `ad` o `analytics`). |

### Atributos de acción {% #action-attributes %}

| Atributo                  | Tipo        | Descripción                                   |
|-------------------------|-------------|-----------------------------------------------|
| `action.error.count`    | número      | Cantidad de errores emitidos por esta acción.    |
| `action.id`          | cadena | UUID de la acción del usuario.                                                        |
| `action.loading_time`   | número (ns) | El tiempo de carga de la acción.               |
| `action.long_task.count`        | número      | Cantidad de tareas largas recopiladas para esta acción. |
| `action.name`        | cadena | Nombre de la acción del usuario.                                                        |
| `action.resource.count` | número      | Cantidad de recursos emitidos por esta acción. |
| `action.target.name` | string | Elemento con el que interactuó el usuario. Solo para acciones recopiladas automáticamente. |
| `action.type`        | cadena | Tipo de acción del usuario (por ejemplo, `tap` o `application_start`).                           |

## Almacenamiento de datos {% #data-storage %}

Antes de que los datos se carguen en Datadog, se almacenan en texto sin formato en el directorio de caché (`Library/Caches`) de su [sandbox de aplicación][6], que ninguna otra aplicación instalada en el dispositivo puede leer.

[1]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#manually-track-actions-and-send-custom-events
[2]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=ios
[3]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[4]: /es/data_security/real_user_monitoring/#geolocation
[5]: /es/data_security/real_user_monitoring/#ip-address
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[7]: /es/getting_started/tagging/unified_service_tagging/
[8]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#rum-configuration
