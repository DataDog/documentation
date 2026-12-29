<!--
This partial contains advanced configuration instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK, consulte las [instrucciones de configuración de Kotlin Multiplatform][1].

## Parámetros de inicialización {% #initialization-parameters %}

Puede utilizar los siguientes métodos en `Configuration.Builder` al crear la configuración de Datadog para inicializar la biblioteca:

`useSite(DatadogSite)`
: Cambia el destino de los datos a los sitios EU, US1, US3, US5, US1_FED, US2_FED, AP1 y AP2.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Define el tamaño de lote individual para las solicitudes enviadas a Datadog.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Define la frecuencia de las solicitudes realizadas a los puntos finales de Datadog (si hay solicitudes disponibles).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: Define la cantidad de lotes enviados en cada ciclo de carga.

`trackCrashes(Boolean)`
: Le permite controlar si se rastrean o no los bloqueos de JVM/iOS. El valor predeterminado es `true`.

Puede utilizar los siguientes métodos en `RumConfiguration.Builder` al crear la configuración de RUM para habilitar las funciones de RUM:

### Métodos de configuración comunes {% #common-configuration-methods %}

`trackLongTasks(durationThreshold)`
: Habilita el seguimiento de tareas que tardan más de `durationThreshold` en el hilo principal como tareas largas en Datadog. Consulte [Rastreo automático de tareas largas][2] para obtener más información.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: Establece la frecuencia preferida para recopilar las métricas de rendimiento móvil.

`setSessionSampleRate(<sampleRate>)`
: Establece la tasa de muestreo de las sesiones RUM. (Un valor de 0 significa que no se envían eventos RUM. Un valor de 100 significa que se conservan todas las sesiones.) Para obtener más información, consulte [Administrar sesiones][3].

`setSessionListener(RumSessionListener)`
: Establece un listener al que se notifica cuando se inicia una nueva sesión RUM.

`setTelemetrySampleRate`
: La tasa de muestreo para la telemetría interna del SDK utilizada por Datadog. Este debe ser un valor entre `0` y `100`. De forma predeterminada, esto se establece en `20`.

`setViewEventMapper`
: Establece el ViewEventMapper para el ViewEvent de RUM. Puede usar esta implementación de interfaz para modificar los atributos de ViewEvent antes de la serialización.

`setResourceEventMapper`
: Establece el EventMapper para el ResourceEvent de RUM. Puede usar esta implementación de interfaz para modificar los atributos de ResourceEvent antes de la serialización.

`setActionEventMapper`
: Establece el EventMapper para el ActionEvent de RUM. Puede usar esta implementación de interfaz para modificar los atributos de ActionEvent antes de la serialización.

`setErrorEventMapper`
: Establece el EventMapper para el ErrorEvent de RUM. Puede usar esta implementación de interfaz para modificar los atributos de ErrorEvent antes de la serialización.

`setLongTaskEventMapper`
: Establece el EventMapper para el LongTaskEvent de RUM. Puede usar esta implementación de interfaz para modificar los atributos de LongTaskEvent antes de la serialización.

`trackBackgroundEvents`
: Habilitar/deshabilitar el rastreo de eventos RUM cuando no hay actividad en primer plano. De forma predeterminada, los eventos en segundo plano no se rastrean. Habilitar esta función podría aumentar la cantidad de sesiones rastreadas y, por lo tanto, su facturación. Consulte [Rastrear eventos en segundo plano][4].

`trackFrustrations`
: Habilitar/deshabilitar el rastreo de señales de frustración.

### Métodos de configuración de Android {% #android-configuration-methods %}

A estos métodos solo se puede acceder desde el conjunto de fuentes de Android.

`trackNonFatalAnrs(Boolean)`
: Habilita el rastreo de ANR no fatales. Esto está habilitado de forma predeterminada en Android API 29 e inferior, y deshabilitado de forma predeterminada en Android API 30 y superior.

`trackUserInteractions(Array<ViewAttributesProvider>)`
: Permite rastrear interacciones de usuario (como tocar, desplazarse o deslizar). El parámetro también le permite agregar atributos personalizados a los eventos de acción de RUM según el widget con el que interactuó el usuario. Consulte [Rastrear interacciones de usuario][7].

`useViewTrackingStrategy(strategy)`
: Define la estrategia utilizada para rastrear vistas. Consulte [Rastrear vistas automáticamente][5] para obtener más información.

### Métodos de configuración de iOS {% #ios-configuration-methods %}

`trackUiKitViews(UIKitRUMViewsPredicate)`
: Habilita el rastreo automático de `UIViewController`s como vistas RUM. Consulte [Rastrear vistas automáticamente][5] para obtener más información.

`trackUiKitActions(UIKitRUMActionsPredicate)`
: Habilita el rastreo automático de eventos `UITouch` como acciones RUM. La implementación del predicado debe devolver parámetros de acción RUM si la interacción dada debe aceptarse, o `null` para ignorarla. De forma predeterminada, todos los toques son aceptados. Consulte [Rastrear interacciones de usuario][7].

`setAppHangThreshold(Long)`
: Habilita el monitoreo de congelamientos de la aplicación con el umbral indicado (en milisegundos). Consulte [Agregar informes de congelamientos de la aplicación][6] para obtener más información.

## Enriquecer datos RUM {% #enrich-rum-data %}

Para agregar atributos personalizados, información de usuario, información de cuenta, marcadores y más a sus eventos RUM, consulte [Enriquecer datos RUM][8].

[1]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform#automatically-track-long-tasks
[3]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[4]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[5]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#automatically-track-views
[6]: /es/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[7]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform#automatically-track-user-interactions
[8]: /es/real_user_monitoring/enrich_rum_data/
