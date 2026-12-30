<!--
This partial contains data collected information for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de RUM para C++ genera eventos que tienen atributos asociados. Los atributos cuantificables se pueden usar para mediciones relacionadas con el evento, mientras que los atributos no cuantificables se pueden usar para segmentar la telemetría en el análisis (agrupar por).

Cada evento de RUM tiene todos los [atributos predeterminados](#default-attributes-cpp), por ejemplo, el tipo de dispositivo (`device.type`) y la información del usuario, como su nombre (`usr.name`) y su país (`geo.country`). También existen [atributos específicos del evento](#event-specific-attributes-cpp). Puede enriquecer aún más sus datos de sesión [agregando atributos personalizados][1].

## Eventos {% #events %}

| Tipo de evento | Retención | Descripción |
|------------|-----------|-------------|
| Sesión    | 30 días   | Una sesión representa un periodo de uso continuo en su aplicación. Comienza con la primera llamada a `StartView()` y permanece activa mientras la aplicación esté en uso. Todos los eventos de RUM generados durante la sesión comparten el mismo `session.id`. **Nota:** La sesión se restablece después de 15 minutos de inactividad y caduca después de 4 horas de actividad continua. |
| Vista       | 30 días   | Una vista corresponde a una pantalla o escena lógica, rastreada manualmente usando `StartView()` y `StopView()`. Todos los eventos (errores, recursos y acciones) generados mientras una vista está activa se adjuntan a ella con un `view.id` único. |
| Recurso   | 15 días   | Un recurso representa una solicitud de red, rastreada manualmente usando `StartResource()` y `StopResource()`. Los recursos están asociados con la vista activa. |
| Error      | 30 días   | Un error representa una excepción o problema en la aplicación, reportado con `AddError()` o capturado automáticamente como un fallo de la aplicación. Los errores se adjuntan a la vista activa. |
| Acción     | 30 días   | Una acción representa un evento significativo de la aplicación o del usuario, rastreado con `AddAction()` para eventos instantáneos o `StartAction()` y `StopAction()` para los continuos. Las acciones se adjuntan a la vista activa. |

El siguiente diagrama ilustra la jerarquía de eventos de RUM:

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="Jerarquía de eventos de RUM" style="width:50%;" /%}

## Atributos predeterminados {% #default-attributes-cpp %}

De forma predeterminada, RUM recopila atributos comunes para todos los eventos y los atributos específicos del evento que se enumeran a continuación. Puede enriquecer aún más sus datos de sesión [agregando atributos personalizados][1].

### Atributos principales comunes {% #common-core-attributes %}

| Nombre del atributo     | Tipo    | Descripción |
|--------------------|---------|-------------|
| `application.id`   | string  | El ID de la aplicación RUM. |
| `application.name` | string  | El nombre de la aplicación RUM. |
| `date`             | integer | Inicio del evento en milisegundos desde epoch. |
| `service`          | string  | El [nombre de servicio unificado][2] para esta aplicación. |
| `env`              | string  | La etiqueta de entorno (por ejemplo, `production` o `staging`). |
| `version`          | string  | La versión de la aplicación establecida con `SetVersion()`. |
| `type`             | string  | El tipo de evento (por ejemplo, `view` o `error`). |

### Sistema operativo {% #operating-system %}

Los siguientes atributos relacionados con el OS se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo      | Tipo   | Descripción |
|---------------------|--------|-------------|
| `os.name`           | string | El nombre del OS según lo reportado por el sistema (por ejemplo, `Windows`, `macOS` o `Linux`). |
| `os.version`        | string | La cadena de versión del OS (por ejemplo, `10.0.22631` o `14.2.1`). |
| `os.version_major`  | string | El componente principal de la versión (por ejemplo, `10`, `14` o `22`). |
| `os.build`          | string | El identificador de compilación del OS (por ejemplo, `22631.6491`, `23C71`). Se omite si no está disponible. |

### Dispositivo {% #device %}

Los siguientes atributos relacionados con el dispositivo se adjuntan automáticamente a todos los eventos recopilados por Datadog:

| Nombre del atributo        | Tipo   | Descripción |
|-----------------------|--------|-------------|
| `device.type`         | string | El tipo de dispositivo (por ejemplo, `desktop`). |
| `device.name`         | string | El nombre del dispositivo (por ejemplo, `MacBookPro`, `Latitude 7420`). |
| `device.model`        | string | El identificador del modelo del dispositivo (por ejemplo, `MacBookPro16,1`). |
| `device.brand`        | string | La marca o el fabricante del dispositivo (por ejemplo, `Apple`, `Dell Inc.`). |
| `device.architecture` | string | La arquitectura de la CPU (por ejemplo, `x86_64`, `arm64`). |
| `device.locale`       | string | La configuración regional del sistema como etiqueta de idioma (por ejemplo, `en-US`, `fr-FR`). |
| `device.time_zone`    | string | El identificador de zona horaria de IANA (por ejemplo, `America/New_York`, `Europe/Berlin`). |

### Geolocalización {% #geolocation %}

Los siguientes atributos están relacionados con la geolocalización de direcciones IP. Datadog resuelve estos atributos en el lado del servidor a partir de la dirección IP del cliente en la conexión de ingesta. El SDK no accede al GPS ni a la ubicación del OS del dispositivo.

**Nota:** Si desea dejar de recopilar atributos de geolocalización, cambie la configuración en los [detalles de su aplicación][4].

| Nombre del atributo             | Tipo   | Descripción |
|----------------------------|--------|-------------|
| `geo.country`              | string | Nombre del país. |
| `geo.country_iso_code`     | string | Código ISO del país (por ejemplo, `US` para Estados Unidos o `FR` para Francia). |
| `geo.country_subdivision`  | string | Nombre del primer nivel de subdivisión del país (por ejemplo, `California` en Estados Unidos). |
| `geo.continent_code`       | string | Código ISO del continente (`EU`, `AS`, `NA`, `AF`, `AN`, `SA`, `OC`). |
| `geo.continent`            | string | Nombre del continente (`Europe`, `Australia`, `North America`, `Africa`, `Antarctica`, `South America`, `Oceania`). |
| `geo.city`                 | string | El nombre de la ciudad (por ejemplo, `San Francisco`, `Paris` o `New York`). |

### Atributos de usuario globales {% #global-user-attributes %}

Puede habilitar [el seguimiento de la información del usuario][5] globalmente para recopilar atributos de usuario y aplicarlos a todos los eventos de RUM.

| Nombre del atributo | Tipo   | Descripción |
|----------------|--------|-------------|
| `usr.id`       | string | Identificador del usuario. |
| `usr.name`     | string | Nombre del usuario. |
| `usr.email`    | string | Correo electrónico del usuario. |

### Atributos de la cuenta {% #account-attributes %}

Puede habilitar [el seguimiento de información de la cuenta][5] globalmente para asociar una cuenta (como una organización, un workspace o un tenant) con la sesión actual.

| Nombre del atributo | Tipo   | Descripción |
|----------------|--------|-------------|
| `account.id`   | string | Identificador de la cuenta. |
| `account.name` | string | Nombre de la cuenta. |

## Atributos específicos del evento {% #event-specific-attributes-cpp %}

### Sesión {% #session %}

| Atributo              | Tipo        | Descripción |
|------------------------|-------------|-------------|
| `session.id`           | string      | ID único de la sesión. |
| `session.type`         | string      | Tipo de la sesión (`user`). |
| `session.is_active`    | Boolean     | Indica si la sesión está activa. La sesión finaliza después de 15 minutos de inactividad o 4 horas de actividad continua. |
| `session.ip`           | string      | Dirección IP de la sesión extraída de la conexión TCP del intake. Si desea dejar de recopilar este atributo, cambie la configuración en sus [detalles de la aplicación][6]. |
| `session.time_spent`   | number (ns) | Tiempo dedicado a la sesión. |
| `session.view.count`   | number      | Recuento de todas las vistas recopiladas para esta sesión. |
| `session.action.count` | number      | Recuento de todas las acciones recopiladas para esta sesión. |
| `session.error.count`  | number      | Recuento de todos los errores recopilados para esta sesión. |
| `session.resource.count` | number    | Recuento de todos los recursos recopilados para esta sesión. |
| `session.initial_view.name` | string | Nombre de la visualización inicial de la sesión. |
| `session.initial_view.url`  | string | URL de la vista inicial de la sesión. |
| `session.last_view.name`    | string | Nombre de la última vista de la sesión. |
| `session.last_view.url`     | string | URL de la última vista de la sesión. |

### Vista {% #view %}

| Nombre del atributo          | Tipo        | Descripción |
|-------------------------|-------------|-------------|
| `view.id`               | string      | Un identificador único para la vista. |
| `view.name`             | string      | El nombre proporcionado a `StartView()`. |
| `view.url`              | string      | Igual que `view.name` para aplicaciones nativas. |
| `view.time_spent`       | number (ns) | Tiempo transcurrido en la vista. |
| `view.is_active`        | Boolean     | Indica si la vista está activa. |
| `view.error.count`      | number      | Cantidad de errores generados durante esta vista. |
| `view.action.count`     | number      | Cantidad de acciones generadas durante esta vista. |
| `view.resource.count`   | number      | Cantidad de recursos rastreados durante esta vista. |

### Recurso {% #resource %}

| Nombre del atributo           | Tipo        | Descripción |
|--------------------------|-------------|-------------|
| `resource.id`            | string      | Un identificador único para el recurso. |
| `resource.type`          | string      | El tipo de recurso que se está recopilando (por ejemplo, `native`, `image`, `fetch`, `xhr`, `css` o `js`). |
| `resource.method`        | string      | El método HTTP (por ejemplo, `GET`, `POST`, `PUT` o `DELETE`). |
| `resource.url`           | string      | La URL del recurso. |
| `resource.status_code`   | number      | El código de estado de respuesta HTTP. |
| `resource.duration`      | number (ns) | Tiempo empleado en cargar el recurso. |
| `resource.size`          | number (bytes) | Tamaño del cuerpo de la respuesta en bytes. |

### Error {% #error %}

Los errores de frontend se recopilan con Real User Monitoring (RUM). El mensaje de error y la traza de pila se incluyen cuando están disponibles.

| Nombre del atributo   | Tipo    | Descripción |
|------------------|---------|-------------|
| `error.source`   | string  | De dónde proviene el error (por ejemplo, `source`, `network` o `custom`). |
| `error.type`     | string  | La cadena de tipo o clase de error proporcionada a `AddError()`. |
| `error.message`  | string  | Un mensaje conciso, legible por humanos y de una sola línea que explica el evento. |
| `error.stack`    | string  | La traza de pila o información complementaria sobre el error. |
| `error.category` | string  | Agrupación de alto nivel para el tipo de error. Valores posibles: `Exception`, `Network`. |
| `error.is_crash` | Boolean | `true` si el error provocó que la aplicación fallara. |

#### Errores de red {% #network-errors %}

Los errores de red incluyen información sobre solicitudes HTTP fallidas. También se recopilan los siguientes facets:

| Atributo                       | Tipo   | Descripción |
|---------------------------------|--------|-------------|
| `error.resource.status_code`    | number | El código de estado de la respuesta. |
| `error.resource.method`         | string | El método HTTP (por ejemplo, `POST` o `GET`). |
| `error.resource.url`            | string | La URL del recurso. |

### Acción {% #action %}

| Nombre del atributo          | Tipo        | Descripción |
|-------------------------|-------------|-------------|
| `action.id`             | string      | Un identificador único para la acción. |
| `action.type`           | string      | El tipo de acción (por ejemplo, `tap`, `click`, `scroll`, `swipe` o `custom`). |
| `action.target.name`    | string      | El nombre proporcionado a `AddAction()` o `StartAction()`. |
| `action.loading_time`   | number (ns) | Duración de la acción. |
| `action.error.count`    | number      | Cantidad de errores que ocurrieron mientras esta acción estaba activa. |
| `action.resource.count` | number      | Cantidad de recursos rastreados mientras esta acción estaba activa. |

## Almacenamiento de datos {% #data-storage %}

El SDK almacena eventos en el disco antes de cargarlos a Datadog. Los eventos se conservan tras los reinicios de la aplicación, por lo que los datos recopilados antes de un apagado inesperado se envían en el siguiente inicio. El SDK administra el uso del disco automáticamente, eliminando los eventos más antiguos cuando se alcanzan los límites. Puede configurar la ubicación de almacenamiento usando `SetApplicationStoragePath()` en `CoreConfig`. Consulte [Ubicación de almacenamiento de eventos][3] para obtener más detalles.

[1]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=cpp
[2]: /es/getting_started/tagging/unified_service_tagging/
[3]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#application-storage-path
[4]: /es/data_security/real_user_monitoring/#geolocation
[5]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=cpp
[6]: /es/data_security/real_user_monitoring/#ip-address
