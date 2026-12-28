<!--
This partial contains advanced configuration instructions for the Electron SDK.
-->

Si aún no ha configurado el SDK de Electron, siga las [instrucciones de configuración de Electron][ac-intro-1].

[ac-intro-1]: /real_user_monitoring/setup/install/?platform=electron

## Parámetros de inicialización {% #initialization-parameters %}

Pase estos parámetros a `init` en el proceso principal.

| Parámetro | Tipo | Requerido | Predeterminado | Descripción |
|-----------|------|----------|---------|-------------|
| `clientToken` | `string` | Sí | | Token de cliente de Datadog. |
| `applicationId` | `string` | Sí | | ID de aplicación RUM. |
| `site` | `string` | Sí | | Sitio de Datadog, por ejemplo `datadoghq.com`, `datadoghq.eu`, `us3.datadoghq.com`, `us5.datadoghq.com`, `ap1.datadoghq.com`, `ap2.datadoghq.com`, `ddog-gov.com` o `us2.ddog-gov.com`. |
| `service` | `string` | Sí | | Nombre del servicio. |
| `allowedRendererHosts` | `string[]` | Sí | | Nombres de servidor de los renderizadores autorizados para informar a través del proceso principal. Consulte [Nombres de servidor de renderizadores permitidos][ac-init-1]. |
| `env` | `string` | No | | Entorno de la aplicación. |
| `version` | `string` | No | | Versión de la aplicación. |
| `sessionSampleRate` | `number` | No | `100` | Porcentaje de sesiones a recopilar, de `0` a `100`. `0` no recopila sesiones y `100` recopila todas las sesiones. |
| `trackingConsent` | `'granted' \| 'pending' \| 'not-granted'` | No | `'granted'` | Consentimiento inicial de seguimiento del usuario final. Consulte [Consentimiento de seguimiento][ac-init-2]. |
| `logsSampleRate` | `number` | No | `100` | Porcentaje de registros que se conservarán, de `0` a `100`, muestreados de forma independiente para cada registro. Se aplica a los registros del proceso principal y a los registros del renderizador que pasan por el proceso principal. Consulte [Recopilación de registros de Electron][ac-init-3]. |
| `traceSampleRate` | `number` | No | `100` | Porcentaje de trazas del proceso principal que se conservarán cuando no coincida ninguna regla de `traceSamplingRules`, de `0` a `100`. |
| `traceSamplingRules` | `TraceSamplingRule[]` | No | `[]` | Reglas de muestreo ordenadas para las trazas del proceso principal. Consulte [Reglas de muestreo de trazas][ac-init-4]. |
| `sessionReplaySampleRate` | `number` | No | `0` | Porcentaje de sesiones muestreadas que graban Session Replay, de `0` a `100`. `0` deshabilita Session Replay. Consulte [Session Replay][ac-init-5]. |
| `profilingSampleRate` | `number` | No | `0` | Porcentaje de sesiones muestreadas que se perfilan, de `0` a `100`. `0` deshabilita el perfilado del renderizador. Consulte [Perfilado][ac-init-6]. |
| `defaultPrivacyLevel` | `'mask' \| 'allow' \| 'mask-user-input'` | No | `'mask'` | Nivel de privacidad predeterminado para Session Replay en renderizadores. Consulte [Opciones de privacidad de Session Replay][ac-init-7]. |
| `batchSize` | `'SMALL' \| 'MEDIUM' \| 'LARGE'` | No | `'MEDIUM'` | Umbral de tamaño que cierra un archivo por lotes antes de tiempo: `SMALL` es 16 KiB, `MEDIUM` es 512 KiB y `LARGE` es 4 MiB. |
| `uploadFrequency` | `'RARE' \| 'NORMAL' \| 'FREQUENT'` | No | `'NORMAL'` | Con qué frecuencia el SDK carga los lotes pendientes y el intervalo durante el cual se acumulan los eventos: `RARE` es de 30 segundos, `NORMAL` es de 10 segundos y `FREQUENT` es de 5 segundos. |
| `beforeSendRum` | `RumBeforeSend` | No | | Modifique o descarte eventos RUM antes de que se envíen. Consulte [Modificar o descartar eventos RUM][ac-init-8]. |
| `beforeSendLog` | `LogBeforeSend` | No | | Modifique o descarte registros del proceso principal y registros del renderizador que pasan por el proceso principal. Consulte [Filtrar y depurar registros][ac-init-9]. |

{% alert level="info" %}
`sessionReplaySampleRate` y `profilingSampleRate` se aplican solo a sesiones muestreadas. Con `sessionSampleRate: 0`, ninguna sesión registra Session Replay ni se perfila.
{% /alert %}

[ac-init-1]: #allowed-renderer-hosts
[ac-init-2]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[ac-init-3]: /logs/log_collection/electron/
[ac-init-4]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[ac-init-5]: /session_replay/setup_and_configuration/?platform=electron
[ac-init-6]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[ac-init-7]: /session_replay/privacy_options/?platform=electron
[ac-init-8]: /real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[ac-init-9]: /logs/log_collection/electron/#filter-and-scrub-logs

## Hosts de renderizador permitidos {% #allowed-renderer-hosts %}

`allowedRendererHosts` enumera los renderizadores que pueden informar a través del proceso principal. Un renderizador que no está permitido ejecuta el Browser SDK por su cuenta, y sus eventos no pasan por el proceso principal.

| Valor | Permite |
|-------|--------|
| `['example.com']` | Renderizadores en `example.com` y cualquier subdominio. |
| `['*.example.com']` | Solo subdominios de `example.com`. |
| `['myapp']` | Renderizadores que utilizan un protocolo personalizado con el nombre de servidor `myapp`, por ejemplo `app://myapp/index.html`. |
| `['file://']` | Todos los renderizadores `file://`. El filtrado a nivel de ruta no es posible para `file://`. |
| `['*']` | Todos los renderizadores, incluido `file://`. |
| `[]` | Ningún renderizador. |

Para un protocolo personalizado como `app://`, utilice el nombre de servidor, que es la parte entre `://` y el primer `/`.

{% alert level="warning" %}
Utilice `['*']` solo para desarrollo. En producción, enumere los nombres de servidor específicos que carga su aplicación.
{% /alert %}

## Rastrear operaciones {% #track-operations %}

Para rastrear los pasos de flujos de trabajo críticos orientados al usuario, como el inicio de sesión o el pago, desde el proceso principal, utilice `startOperation`, `succeedOperation` y `failOperation`. Consulte [Rastrear operaciones críticas][ac-ops-1].

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar contexto personalizado, información del usuario y más a sus eventos de RUM, consulte [Enriquecer datos de RUM][ac-ops-2].

[ac-ops-1]: /real_user_monitoring/track_critical_operations/
[ac-ops-2]: /real_user_monitoring/enrich_rum_data/
