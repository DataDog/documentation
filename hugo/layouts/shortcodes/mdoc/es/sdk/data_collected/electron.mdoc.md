<!--
This partial contains data collected information for the Electron SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de Electron recopila datos de dos fuentes:

- **Los procesos de renderizado** se monitorean con el SDK del navegador. Las vistas, acciones, recursos, errores y otros eventos de renderizado siguen la referencia de [datos recopilados del navegador][1].
- **El proceso principal** se monitorea con el SDK de Electron, que genera eventos RUM, y con `dd-trace-js`, que genera trazas.

Cada evento tiene atributos. Consulte la sección [Atributos compartidos](#shared-attributes). Los atributos cuantificables se pueden usar para mediciones relacionadas con el evento, mientras que los atributos no cuantificables se pueden usar para filtrar y agrupar la telemetría en análisis (agrupar por). Puede enriquecer aún más sus datos [agregando contexto global][2].

## Eventos RUM del proceso principal {% #main-process-rum-events %}

| Tipo de evento | Retención | Descripción |
|------------|-----------|-------------|
| Sesión    | 30 días   | Una sesión representa un período de uso continuo en su aplicación. Todos los eventos RUM generados durante la sesión, tanto en el proceso principal como en los procesos de renderizado, comparten el mismo `session.id`. |
| Error      | 30 días   | Un error representa una excepción o problema en el proceso principal, como un error de Node.js no detectado o un fallo nativo. |
| Recurso   | 15 días   | Un recurso representa una solicitud de red realizada por el proceso principal. |
| Vital      | 15 días   | Un vital representa un [vital de duración personalizada][dc-events-1] o un paso de [operación][dc-events-2] registrado en el proceso principal. |

Los eventos del proceso principal no están vinculados a una vista.

[dc-events-1]: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[dc-events-2]: /real_user_monitoring/track_critical_operations/

## Contexto de ejecución {% #execution-context %}

Un contexto de ejecución es una unidad de ejecución de código, como un proceso del sistema operativo de su aplicación. Los eventos llevan los siguientes atributos para identificar el proceso que los generó:

| Nombre del atributo             | Tipo   | Descripción |
|----------------------------|--------|-------------|
| `execution_context.id`     | cadena | Identificador único (UUID) del contexto de ejecución. |
| `execution_context.type`   | cadena | Tipo del contexto de ejecución: `main-process` o `renderer-process`. |
| `execution_context.name`   | cadena | Nombre del contexto de ejecución. Consulte la siguiente tabla. |

El nombre del proceso principal es `Main Process`. El nombre de un proceso de renderizado se deriva de la URL de su ventana, después de que la página se carga:

| URL de la ventana                                         | Nombre |
|----------------------------------------------------|------|
| Servidor externo (por ejemplo, `https://example.com`) | Origen y ruta. La consulta, el fragmento y las credenciales se eliminan. |
| `localhost` o un protocolo personalizado como `app://`  | Ruta, consulta y hash. |
| `file://`                                          | Nombre de archivo, seguido de cualquier consulta y hash. |

Los nombres se truncan a 200 caracteres. Puede modificar `execution_context.name` en [`beforeSendRum`][3].

Para filtrar eventos por proceso en el RUM Explorer, utilice la faceta `execution_context.type`. Por ejemplo, `@execution_context.type:main-process` muestra solo los eventos generados por el proceso principal.

## Trazas del proceso principal {% #main-process-traces %}

El SDK de Electron utiliza y configura `dd-trace-js`, por lo que el rastreo no requiere configuración adicional. El SDK genera trazas para la siguiente actividad del proceso principal:

- Solicitudes de red
- Ejecución de comandos

Para controlar cuántas trazas se conservan, consulte [Reglas de muestreo de trazas][4].

## Atributos compartidos {% #shared-attributes %}

Los siguientes atributos se adjuntan a los eventos del proceso principal y de los procesos de renderizado.

### Atributos principales comunes {% #common-core-attributes %}

| Nombre del atributo     | Tipo    | Descripción |
|--------------------|---------|-------------|
| `application.id`   | cadena  | El ID de la aplicación RUM. |
| `date`             | entero | Inicio del evento en milisegundos desde la época. |
| `service`          | cadena  | El [nombre de servicio unificado][5] para esta aplicación. Los eventos del proceso principal informan el `service` establecido en el SDK de Electron `init`. Los eventos de renderizado informan el `service` establecido en el SDK del navegador `init`. |
| `env`              | cadena  | La etiqueta de entorno (por ejemplo, `production` o `staging`), establecida con el parámetro de inicialización `env`. |
| `version`          | cadena  | La versión de la aplicación. Los eventos del proceso principal informan el `version` establecido en el SDK de Electron `init`. Los eventos de renderizado informan el `version` establecido en el SDK del navegador `init`. |
| `type`             | cadena  | El tipo de evento (por ejemplo, `session`, `error` o `resource`). |

Para los parámetros de inicialización, consulte [Parámetros de inicialización][6]. Para elegir valores de `service` y `version` que coincidan con sus mapas de código fuente cargados, consulte [Prepare sus mapas de código fuente][9].

### Sistema operativo {% #operating-system %}

Datadog deriva los siguientes atributos del agente de usuario que el SDK envía con sus cargas. El SDK construye este agente de usuario a partir del sistema operativo, su versión y la arquitectura de la CPU.

| Nombre del atributo     | Tipo   | Descripción |
|--------------------|--------|-------------|
| `os.name`          | cadena | El nombre del sistema operativo, según lo informado en el agente de usuario. |
| `os.version`       | cadena | La versión del sistema operativo, según lo informado en el agente de usuario. Los agentes de usuario de Linux no incluyen la versión del sistema operativo. |
| `os.version_major` | cadena | La versión principal del sistema operativo, según lo informado en el agente de usuario. |

### Dispositivo {% #device %}

Datadog deriva el siguiente atributo del mismo agente de usuario.

| Nombre del atributo | Tipo   | Descripción |
|----------------|--------|-------------|
| `device.type`  | cadena | El tipo de dispositivo, según lo informado en el agente de usuario. |

### Geolocalización {% #geolocation %}

Datadog resuelve los atributos de geolocalización (`geo.country`, `geo.city` y otros) a partir de la dirección IP del cliente. Para dejar de recopilarlos, cambie la configuración en los [detalles de su aplicación][7].

### Atributos de usuario y cuenta {% #user-and-account-attributes %}

Los eventos del proceso principal y de los procesos de renderizado incluyen la información del usuario (`usr.id`, `usr.name`, `usr.email`) y de la cuenta (`account.id`, `account.name`) que usted configure. Consulte [Información de usuario y cuenta][8].

### Contexto global {% #global-context %}

Los atributos configurados con el contexto global se envían en el campo `context` de los eventos. Los procesos de renderizado mantienen su propio contexto global, configurado con el SDK del navegador. Ambos contextos se combinan en los eventos de renderizado, y el valor del contexto de renderizado prevalece cuando una clave está presente en ambos. Consulte [Contexto global][2].

## Almacenamiento de datos {% #data-storage %}

El SDK almacena eventos en el disco antes de subirlos a Datadog. Los eventos se conservan entre los reinicios de la aplicación, por lo que los datos recopilados antes de un cierre inesperado se envían en el siguiente inicio.

El [consentimiento de seguimiento][10] decide qué conserva y envía el SDK. Mientras el consentimiento sea `'pending'`, el SDK mantiene los datos en el disco hasta que el usuario final decida. Elimina los datos guardados mientras el consentimiento está pendiente si no se toma ninguna decisión antes del siguiente inicio. Cuando el consentimiento es `'not-granted'`, el SDK no almacena datos nuevos.

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=electron
[3]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[4]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[5]: /es/getting_started/tagging/unified_service_tagging/
[6]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[7]: /es/data_security/real_user_monitoring/#geolocation
[8]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=electron
[9]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#prepare-your-source-maps
[10]: /es/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
