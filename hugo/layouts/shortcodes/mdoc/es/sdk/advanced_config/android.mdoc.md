<!--
This partial contains advanced configuration instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK, consulte las [instrucciones de configuración de Android][1].

## Parámetros de inicialización {% #initialization-parameters %}

Puede utilizar los siguientes métodos en `Configuration.Builder` al crear la configuración de Datadog para inicializar la biblioteca:

`setFirstPartyHosts()`
: Define los hosts que tienen el rastreo habilitado y tienen recursos de RUM categorizados como `first-party`. Cada entrada acepta un nombre de servidor simple (por ejemplo, `"example.com"`) o un patrón comodín con un solo `*` (por ejemplo, `"*.example.com"`); el comodín debe apuntar a un subdominio de un dominio registrable, por lo que se descartan patrones como `"*.com"`. **Nota**: Si define tipos de encabezado de rastreo personalizados en la configuración de Datadog y utiliza un rastreador registrado con `GlobalTracer`, asegúrese de que los mismos tipos de encabezado de rastreo estén configurados para el SDK en uso.

`useSite(DatadogSite)`
: Cambia los datos de destino a los sitios EU1, US1, US3, US5, US1_FED, US2_FED, AP1 y AP2.

`setRemoteConfigurationId(String)`
: Establece el ID de configuración remota de su aplicación RUM para que pueda actualizar las opciones de configuración compatibles del SDK desde Datadog sin implementar una nueva versión de su aplicación. Consulte [Remote Configuration de RUM][10].

`setFirstPartyHostsWithHeaderType`
: Establece la lista de hosts propios y especifica el tipo de encabezados HTTP utilizados para el rastreo distribuido. Cada entrada acepta un nombre de servidor simple (por ejemplo, `"example.com"`) o un patrón comodín con un solo `*` (por ejemplo, `"*.example.com"`); el comodín debe apuntar a un subdominio de un dominio registrable, por lo que se descartan patrones como `"*.com"`.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Define el tamaño de lote individual para las solicitudes enviadas a Datadog.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Define la frecuencia de las solicitudes realizadas a los endpoints de Datadog (si hay solicitudes disponibles).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: Define el número de lotes enviados en cada ciclo de carga.

`setAdditionalConfiguration`
: Le permite proporcionar valores de configuración adicionales que pueden ser utilizados por el SDK.

`setProxy`
: Habilita un proxy personalizado para cargar datos rastreados a la ingesta de Datadog.

`setEncryption(Encryption)`
: Establezca una función de cifrado aplicada a los datos almacenados localmente en el dispositivo.

`setPersistenceStrategyFactory`
: Le permite utilizar una estrategia de persistencia personalizada.

`setCrashReportsEnabled(Boolean)`
: Le permite controlar si los bloqueos de la JVM se rastrean o no. El valor predeterminado es `true`.

`setBackpressureStrategy(BackPressureStrategy)`
: Defina la estrategia que utiliza el SDK al manejar grandes volúmenes de datos y las colas internas están llenas.

Puede utilizar los siguientes métodos en `RumConfiguration.Builder` al crear la configuración de RUM para habilitar las funciones de RUM:

`trackUserInteractions(Array<ViewAttributesProvider>)`
: Habilita el rastreo de interacciones de usuario (como tocar, desplazarse o deslizar). El parámetro también le permite agregar atributos personalizados a los eventos Action de RUM según el widget con el que interactuó el usuario. Consulte [Rastrear interacciones de usuario][8].

`disableUserInteractionTracking`
: Deshabilita el rastreador automático de interacción del usuario.

`useViewTrackingStrategy(strategy)`
: Define la estrategia utilizada para rastrear vistas. Consulte [Rastrear vistas automáticamente][2] para obtener más información.

`trackLongTasks(durationThreshold)`
: Habilita el rastreo de tareas que tardan más de `durationThreshold` en el hilo principal como tareas largas en Datadog. Consulte [Rastrear tareas largas automáticamente][3] para obtener más información.

`trackNonFatalAnrs(Boolean)`
: Habilita el rastreo de ANR no fatales. Esto está habilitado de forma predeterminada en Android API 29 y versiones anteriores, y deshabilitado de forma predeterminada en Android API 30 y versiones posteriores.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: Establece la frecuencia preferida para recopilar mobile vitals.

`setSessionSampleRate(<sampleRate>)`
: Establece la tasa de muestreo de sesiones RUM. (Un valor de 0 significa que no se envían eventos RUM. Un valor de 100 significa que se conservan todas las sesiones.) Para obtener más información, consulte [Administrar sesiones][4].

`setSessionListener(RumSessionListener)`
: Establece un listener para recibir notificaciones cuando se inicia una nueva sesión de RUM.

`setTelemetrySampleRate`
: La tasa de muestreo para la telemetría interna del SDK utilizada por Datadog. Este debe ser un valor entre `0` y `100`. De forma predeterminada, esto se establece en `20`.

`setViewEventMapper`
: Establece el ViewEventMapper para el RUM ViewEvent. Puede utilizar esta implementación de interfaz para modificar los atributos del ViewEvent antes de la serialización.

`setResourceEventMapper`
: Establece el EventMapper para el RUM ResourceEvent. Puede utilizar esta implementación de interfaz para modificar los atributos del ResourceEvent antes de la serialización.

`setActionEventMapper`
: Establece el EventMapper para el ActionEvent de RUM. Puede utilizar esta implementación de interfaz para modificar los atributos del ActionEvent antes de la serialización.

`setErrorEventMapper`
: Establece el EventMapper para el RUM ErrorEvent. Puede utilizar esta implementación de interfaz para modificar los atributos del ErrorEvent antes de la serialización.

`setInitialResourceIdentifier`
: Establece un identificador personalizado para los recursos de red iniciales utilizados para el cálculo del tiempo de vista [Time-to-Network-Settled][5] (TNS).

`setLastInteractionIdentifier`
: Establece un identificador personalizado para la última interacción de la vista anterior, que se utiliza para calcular el tiempo de [Interaction-to-Next-View][6] (INV).

`setLongTaskEventMapper`
: Establece el EventMapper para el LongTaskEvent de RUM. Puede utilizar esta implementación de interfaz para modificar los atributos de LongTaskEvent antes de la serialización.

`trackBackgroundEvents`
: Habilite o deshabilite el rastreo de eventos de RUM cuando no haya actividad en primer plano. De forma predeterminada, los eventos en segundo plano no se rastrean. Habilitar esta función podría aumentar la cantidad de sesiones rastreadas y, por lo tanto, su facturación. Consulte [Seguimiento de eventos en segundo plano][7].

`trackFrustrations`
: Habilite o deshabilite el rastreo de señales de frustración.

`useCustomEndpoint`
: Utilice RUM para apuntar a un servidor personalizado.

`trackAnonymousUser`
: Cuando está habilitado, el SDK genera un ID de usuario anónimo único y no personal que persiste entre los inicios de la aplicación. Este ID se adjunta a cada sesión de RUM, lo que le permite vincular sesiones que se originan en el mismo usuario/dispositivo sin recopilar datos personales. De forma predeterminada, esto se establece en `true`.

`collectAccessibility`
: Determina si la configuración de accesibilidad se recopila e incluye en los eventos de vista de RUM. De forma predeterminada, esto se establece en `false`.

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar atributos personalizados, información del usuario, información de la cuenta, marcadores y más a sus eventos de RUM, consulte [Enriquecer datos de RUM][9].

[1]: /es/real_user_monitoring/setup/install/?platform=android
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#automatically-track-long-tasks
[4]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[5]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#time-to-network-settled
[6]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#interaction-to-next-view
[7]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[8]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#automatically-track-user-interactions
[9]: /es/real_user_monitoring/enrich_rum_data/
[10]: /es/real_user_monitoring/remote_configuration/
