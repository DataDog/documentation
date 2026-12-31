<!--
This partial contains advanced configuration instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK de RUM para iOS, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de RUM para iOS][1].

## Parámetros de inicialización {% #initialization-parameters %}

**Nota**: Las opciones marcadas como no disponibles en macOS no existen en las compilaciones del SDK para macOS, por lo que usarlas en código que se compila para macOS provoca un error de compilación. Para obtener una solución alternativa, consulte [soporte para macOS][15].

Puede usar las siguientes propiedades en `Datadog.Configuration` al crear la configuración de Datadog para inicializar la biblioteca:

`backgroundTasksEnabled`
: Este indicador determina si los métodos `UIApplication` `beginBackgroundTask(expirationHandler:)` y `endBackgroundTask:` se utilizan para realizar cargas en segundo plano. Habilitar este indicador podría aumentar en 30 segundos la cantidad de tiempo que la aplicación opera en segundo plano. Las tareas normalmente se detienen cuando no hay nada que cargar o cuando se encuentra un obstáculo para la carga, como no tener conexión a Internet o tener poca batería. De forma predeterminada, este indicador está establecido en `false`. No disponible en macOS.

`batchProcessingLevel`
: El nivel de procesamiento por lotes define el número máximo de lotes procesados secuencialmente sin demora dentro de un ciclo de lectura/carga. El valor predeterminado es `.medium`.

`batchSize`
: Establece el tamaño preferido de los datos por lotes cargados en Datadog. Este valor afecta el tamaño y la cantidad de solicitudes realizadas por el SDK de RUM para iOS (los lotes pequeños implican más solicitudes, pero cada solicitud es más pequeña). Los valores disponibles incluyen: `.small` , `.medium` y `.large`.

`bundle`
: El objeto bundle que contiene el ejecutable actual.

`clientToken`
: Ya sea el token de cliente RUM (que admite RUM, Logging y APM) o el token de cliente regular (que admite Logging y APM).

`encryption`
: Cifrado de datos para usar en la persistencia de datos en disco al proporcionar un objeto que cumpla con el protocolo `DataEncryption`.

`env`
: El nombre del entorno que se envía a Datadog. Esto se puede utilizar para filtrar eventos por diferentes entornos (como `staging` o `production`).

`proxyConfiguration`
: Un atributo de configuración de proxy que se puede utilizar para habilitar un proxy personalizado para cargar datos rastreados a la ingesta de Datadog.

`remoteConfiguration`
: (Opcional) Una configuración remota con un `id` y un `customURL` opcional, utilizada para administrar los ajustes compatibles del SDK desde Datadog. Disponible a partir de la versión 3.17.0 del SDK. Para obtener más información, consulte [Remote Configuration][10].

`serverDateProvider`
: Una interfaz de sincronización NTP personalizada. De forma predeterminada, el SDK de Datadog se sincroniza con grupos NTP dedicados proporcionados por el [proyecto NTP Pool][8]. Usar grupos diferentes o configurar una implementación `ServerDateProvider` que no realiza ninguna operación provoca una desincronización entre la instancia del SDK y los servidores de Datadog. Esto puede provocar cambios de tiempo significativos en las sesiones de RUM o en los rastreos distribuidos.

`service`
: El nombre del servicio asociado con los datos enviados a Datadog. El valor predeterminado es el identificador del bundle de la aplicación.

`site`
: El punto de conexión del servidor de Datadog al que se envían los datos. El valor predeterminado es `.us1`.

`uploadFrequency`
: La frecuencia preferida de carga de datos a Datadog. Los valores disponibles incluyen: `.frequent` , `.average` y `.rare`.

### Configuración de RUM {% #rum-configuration %}

Puede utilizar las siguientes propiedades en `RUM.Configuration` al habilitar RUM:

`actionEventMapper`
: Establece la devolución de llamada de depuración de datos para las acciones. Esto se puede utilizar para modificar o descartar eventos de acción antes de que se envíen a Datadog. Para obtener más información, consulte [Modificar o descartar eventos de RUM][3].

`appHangThreshold`
: Establece el umbral para informar cuando una aplicación deja de responder. El valor mínimo permitido para esta opción es `0.1` segundos. Para deshabilitar los informes, establezca este valor en `nil`. Para obtener más información, consulte [Agregar informes de aplicaciones que dejan de responder][7].

`appKitViewsPredicate`
: (solo macOS) Habilita el seguimiento de `NSViewControllers` como vistas de RUM. Puede utilizar la implementación predeterminada estableciendo `DefaultAppKitRUMViewsPredicate` o implementar [su propia `AppKitRUMViewsPredicate`][12] personalizada para su aplicación. De forma predeterminada, esto se establece en `nil`.

`applicationID`
: El identificador de la aplicación RUM.

`collectAccessibility`
: Determina si la configuración de accesibilidad se recopila e incluye en los eventos de vista de RUM. De forma predeterminada, esto se establece en `false`. En macOS, solo se recopilan algunos atributos de accesibilidad. Consulte [Ver atributos de accesibilidad][16].

`customEndpoint`
: Una URL de servidor personalizada para enviar datos de RUM.

`errorEventMapper`
: La devolución de llamada de depuración de datos para errores. Esto se puede utilizar para modificar o descartar eventos de error antes de que se envíen a Datadog. Para obtener más información, consulte [Modificar o descartar eventos de RUM][3].

`featureFlags`
: Activa o desactiva comportamientos específicos del SDK. Por ejemplo, `[.trackScrollAndSwipeActions: false]` desactiva el seguimiento de acciones de desplazamiento y deslizamiento.

`longTaskEventMapper`
: La devolución de llamada de depuración de datos para tareas largas. Esto se puede utilizar para modificar o descartar eventos de tareas largas antes de que se envíen a Datadog. Para obtener más información, consulte [Modificar o descartar eventos de RUM][3].

`longTaskThreshold`
: El umbral para el seguimiento de tareas largas de RUM (en segundos). De forma predeterminada, esto se establece en `0.1` segundos.

`macOSActionsPredicate`
: (Solo macOS) Habilita el seguimiento de clics de usuario y selecciones de elementos de menú como acciones de RUM. Puede utilizar la implementación predeterminada configurando `DefaultMacOSRUMActionsPredicate` o implementar [su propia `MacOSRUMActionsPredicate`][13] personalizada para su aplicación. De forma predeterminada, esto se establece en `nil`.

`networkSettledResourcePredicate`
: El predicado utilizado para clasificar los recursos "iniciales" para el cálculo del tiempo de la vista Time-to-Network-Settled (TNS).

`nextViewActionPredicate`
: El predicado utilizado para clasificar la "última" acción para el cálculo del tiempo Interaction-to-Next-View (INV).

`onSessionStart`
: (Opcional) El método que se llama cuando RUM inicia la sesión.

`resourceEventMapper`
: La devolución de llamada de depuración de datos para recursos. Esto se puede utilizar para modificar o descartar eventos de recursos antes de que se envíen a Datadog. Para obtener más información, consulte [Modificar o descartar eventos de RUM][3].

`sessionSampleRate`
: La tasa de muestreo para las sesiones de RUM. El valor de `sessionSampleRate` debe estar entre `0.0` y `100.0`. Un valor de `0.0` significa que no se envían sesiones, mientras que `100.0` significa que todas las sesiones se envían a Datadog. El valor predeterminado es `100.0`. Para obtener más información, consulte [Administrar sesiones][9].

`swiftUIActionsPredicate`
: Habilita el rastreo de interacciones de SwiftUI como acciones de RUM. Puede usar la implementación predeterminada configurando `DefaultSwiftUIRUMActionsPredicate` o implementar [su propia `SwiftUIRUMActionsPredicate`][4] personalizada para su aplicación. No disponible en macOS.

`swiftUIViewsPredicate`
: Habilita el rastreo de vistas de SwiftUI como vistas de RUM. Puede usar la implementación predeterminada configurando `DefaultSwiftUIRUMViewsPredicate` o implementar [su propia `SwiftUIRUMViewsPredicate`][5] personalizada para su aplicación.

`telemetrySampleRate`
: La tasa de muestreo para la telemetría interna del SDK, que Datadog utiliza para monitorear el SDK. Este debe ser un valor entre `0` y `100`. De forma predeterminada, esto se establece en `20`.

`trackAnonymousUser`
: Cuando está habilitado, el SDK genera un ID de usuario anónimo único y no personal que persiste en los inicios de la aplicación. Este ID se adjunta a cada sesión de RUM, lo que le permite vincular sesiones que se originan en el mismo usuario/dispositivo sin recopilar datos personales. De forma predeterminada, esto se establece en `true`.

`trackBackgroundEvents`
: Determina si los eventos de RUM se rastrean cuando no hay ninguna vista activa. De forma predeterminada, esto se establece en `false`. No disponible en macOS, donde algunos eventos rastreados mientras no hay ninguna vista activa se mantienen en una vista `NoActiveView` después de que se inicia la primera vista. Consulte [Rastrear eventos en segundo plano][14].

`trackFrustrations`
: Determina si el rastreo automático de frustraciones del usuario está habilitado. De forma predeterminada, esto está configurado en `true`.

`trackMemoryWarnings`
: Determina si el rastreo automático de advertencias de memoria está habilitado. De forma predeterminada, esto está configurado en `true`. No disponible en macOS.

`trackSlowFrames`
: Determina si el SDK rastrea fotogramas lentos para las vistas. De forma predeterminada, esto está configurado en `true`. No disponible en macOS.

`trackWatchdogTerminations`
: Determina si el SDK debe rastrear las terminaciones de la aplicación realizadas por Watchdog. La configuración predeterminada es `false`. No disponible en macOS.

`uiKitActionsPredicate`
: Habilita el rastreo de interacciones de usuario (toques) como acciones de RUM. Puede usar la implementación predeterminada de `predicate` configurando `DefaultUIKitRUMActionsPredicate` o implementar [su propia `UIKitRUMActionsPredicate`][4] personalizada para su aplicación. No disponible en macOS.

`uiKitViewsPredicate`
: Habilita el rastreo de `UIViewControllers` como vistas de RUM. Puede usar la implementación predeterminada de `predicate` configurando `DefaultUIKitRUMViewsPredicate` o implementar [su propia `UIKitRUMViewsPredicate`][5] personalizada para su aplicación. No disponible en macOS.

`urlSessionTracking`
: Habilita el rastreo de tareas `URLSession` (solicitudes de red) como recursos de RUM. El parámetro `firstPartyHostsTracing` define los hosts que se clasifican como recursos `first-party` (si RUM está habilitado) y a los que se les inyecta información de rastreo (si la función de rastreo está habilitada). El parámetro `resourceAttributesProvider` define una closure que proporciona atributos personalizados para los recursos interceptados y se llama para cada recurso recopilado por el SDK de RUM para iOS. Esta closure se llama con información de la tarea y puede devolver atributos de recurso personalizados o `nil` si no se deben adjuntar atributos. El parámetro `disallowList` define [patrones de URL para excluir del rastreo][6]. El parámetro `trackResourceHeaders` configura qué encabezados HTTP se capturan para los recursos. Está establecido en `.disabled` de forma predeterminada. Use `.defaults` para capturar un conjunto predeterminado de encabezados.

`viewEventMapper`
: La devolución de llamada de depuración de datos para vistas. Esto se puede usar para modificar eventos de vista antes de que se envíen a Datadog. Para obtener más información, consulte [Modificar o descartar eventos de RUM][3].

`vitalsUpdateFrequency`
: La frecuencia preferida para recopilar mobile vitals. Los valores disponibles incluyen: `.frequent` (cada 100ms), `.average` (cada 500ms) y `.rare` (cada 1s). Establezca en `nil` para deshabilitar el monitoreo de vitals.

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar atributos personalizados, información de usuario, información de cuenta y otro contexto a sus eventos de RUM, consulte [Enriquecer los datos de RUM][11].

[1]: /es/real_user_monitoring/setup/install/?platform=ios
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios
[4]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#automatically-track-user-interactions
[5]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views
[6]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#exclude-urls-from-rum-resource-tracking
[7]: /es/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[8]: https://www.ntppool.org/en/
[9]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[10]: /es/real_user_monitoring/remote_configuration/
[11]: /es/real_user_monitoring/enrich_rum_data/
[12]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[13]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[14]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[15]: /es/real_user_monitoring/setup/install/?platform=ios#macos-support
[16]: /es/real_user_monitoring/setup/data_collected/?platform=ios#view-accessibility-attributes
