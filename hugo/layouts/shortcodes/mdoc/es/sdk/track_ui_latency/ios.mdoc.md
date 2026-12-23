## Tiempo hasta que la red se estabiliza {% #time-to-network-settled %}

El tiempo hasta que la red se estabiliza (TNS) se calcula automáticamente. Mide el tiempo entre el inicio de una vista y la finalización de todos los recursos que comenzaron dentro de los 100 ms posteriores al inicio de la vista.

Para personalizar el umbral de 100 ms, configure `networkSettledResourcePredicate` con un `TimeBasedTNSResourcePredicate`:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    networkSettledResourcePredicate: TimeBasedTNSResourcePredicate(
        threshold: 0.5 // Set threshold to 0.5s
    )
  )
)
```

Para tener más control sobre qué recursos cuentan como "iniciales", implemente su propio `NetworkSettledResourcePredicate`.

## Interacción hasta la siguiente vista {% #interaction-to-next-view %}

La interacción hasta la siguiente vista (INV) se calcula automáticamente. Utiliza la última acción de toque, clic o deslizamiento que ocurre dentro de un umbral de 3 segundos antes de que comience la vista.

Para personalizar el umbral de 3 segundos, configure `nextViewActionPredicate` con un `TimeBasedINVActionPredicate`:

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    nextViewActionPredicate: TimeBasedINVActionPredicate(
        maxTimeToNextView: 5 // Set threshold to 5s
    )
  )
)
```

Para tener más control sobre qué interacciones cuentan como la "última interacción", implemente su propio `NextViewActionPredicate`.

## Tiempo de carga de la vista {% #view-loading-time %}

Para notificar al SDK que su vista terminó de cargarse, llame a `addViewLoadingTime(overwrite:)` a través de `RUMMonitor.shared()` cuando su vista esté completamente cargada y mostrada:

{% tabs %}
{% tab label="Swift" %}

```swift
@_spi(Experimental) import DatadogRUM

RUMMonitor.shared().addViewLoadingTime(overwrite: false)
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addViewLoadingTimeWithOverwrite:false];
```

{% /tab %}
{% /tabs %}

Use `overwrite` para reemplazar el tiempo de carga calculado previamente para la vista actual. Esta API es experimental y podría cambiar. En Swift, requiere la importación `@_spi(Experimental) import DatadogRUM`.

## Tiempos personalizados {% #custom-timings %}

Para medir cuánto tiempo toma una parte específica de su aplicación, como la aparición de una imagen principal, use `addTiming(name:)`:

{% tabs %}
{% tab label="Swift" %}

```swift
RUMMonitor.shared().addTiming(name: "hero_image")
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addTimingWithName:@"hero_image"];
```

{% /tab %}
{% /tabs %}

Para [crear una medición](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) a partir de un tiempo personalizado en RUM Explorer, use el atributo `@view.custom_timings.<timing_name>`.

## Comprensión de los tiempos de rendimiento {% #understanding-performance-timings %}

Todos los tiempos de vista se miden en relación con el inicio de la vista. El momento exacto en que comienza una vista depende del tipo de instrumentación utilizada para el seguimiento de vistas. Para obtener más detalles, consulte [Instrumentación de vistas frente al ciclo de vida de la aplicación](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle).

## Solución de problemas {% #troubleshooting %}

Al usar los predicados predeterminados `TimeBasedTNSResourcePredicate` y `TimeBasedINVActionPredicate`, los tiempos TNS e INV pueden faltar en casos específicos:

- `@view.interaction_to_next_view_time` (INV) no se establece para una vista si no se rastrearon acciones de toque, clic o deslizamiento en la vista anterior, o si el intervalo entre la última acción de este tipo y el inicio de la vista actual supera los 3 segundos.
- `@view.network_settled_time` (TNS) no está disponible si no se rastrearon recursos durante la vista, o si ninguno comenzó dentro de los 100 ms iniciales de la vista.

Para maximizar la precisión de TNS e INV, considere ajustar los umbrales de tiempo en los predicados predeterminados para alinearlos con el comportamiento de su aplicación, o implemente predicados personalizados adaptados a sus necesidades.

## Mobile vitals {% #mobile-vitals %}

La siguiente telemetría proporciona información sobre el rendimiento de su aplicación, inspirada en marcos como [MetricKit de Apple](https://developer.apple.com/documentation/metrickit). Los Mobile Vitals van de pobre, moderado a bueno. Consúltela en {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}; para ello, seleccione su aplicación.

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para una experiencia de usuario fluida y sin tirones, su aplicación debe renderizar fotogramas a una frecuencia inferior a 60 Hz. RUM rastrea la frecuencia de actualización de la pantalla del hilo principal de la aplicación mediante los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. **Nota:** Las frecuencias de actualización se normalizan en un rango de cero a 60 fps. |
| Renderizados lentos | Con los renderizados lentos, puede monitorear qué vistas tardan más de 16 ms en renderizarse o no alcanzan los 60 Hz, utilizando los mismos atributos de frecuencia de actualización mencionados anteriormente. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. RUM rastrea eventos `long task` con la duración de cualquier tarea que tarde más de 100 ms en completarse, lo que le permite monitorear qué vistas parecen congeladas para sus usuarios finales. |
| Sesiones sin fallos por versión | Se informa un [fallo de la aplicación](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs) debido a una salida inesperada en la aplicación, generalmente causada por una excepción o señal no controlada. RUM rastrea informes completos de fallos y presenta tendencias a lo largo del tiempo con [Error Tracking](/error_tracking/frontend/mobile/ios/). |
| Tasa de bloqueo | Tal como lo define Apple, la tasa de bloqueo de una aplicación corresponde a "la cantidad de segundos por hora que la aplicación no responde, contando solo los períodos de falta de respuesta de más de 250 ms". Para calcular la tasa de veces que su aplicación deja de responder en Datadog, habilite [los informes de aplicaciones que dejan de responder](/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting) y siga las indicaciones de la [sección dedicada](/error_tracking/frontend/mobile/ios/?tab=cocoapods#compute-the-hang-rate-of-your-application). |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la [duración de la batería](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) en los dispositivos de sus usuarios. RUM rastrea los ticks de CPU por segundo para cada vista y la utilización de CPU a lo largo de una sesión. El rango recomendado es <40 para bueno y <60 para moderado. |
| Utilización de memoria | El uso elevado de memoria puede provocar [terminaciones por watchdog](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting), lo que causa una mala experiencia de usuario. RUM rastrea la cantidad de memoria física utilizada por su aplicación en bytes para cada vista, a lo largo de una sesión. El rango recomendado es <200MB para bueno y <400MB para moderado. |

**Nota**: En macOS, no se recopilan la frecuencia de actualización ni los renderizados lentos. Se recopilan CPU, memoria, tareas largas (fotogramas congelados), fallos y bloqueos de aplicaciones. Las tareas largas que se ejecutan dentro del controlador de acciones de un clic del mouse no se reportan.

## Series temporales de rendimiento {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="¡Únase a la vista previa!" btn_hidden=false %}
Las series temporales de rendimiento están en versión preliminar y la recopilación está desactivada de forma predeterminada. Para ver series temporales en Datadog, únase a la vista previa y luego habilite la recopilación en el SDK como se describe en la sección [Habilitar la recopilación](#enable-collection).
{% /callout %}

Las series temporales de rendimiento están disponibles en los SDK de iOS y Android.

Las métricas móviles estándar informan la utilización de memoria promediada durante la vida útil de la visualizar. Las series temporales de rendimiento capturan el uso de memoria y CPU cada segundo durante la duración de la sesión, y muestran los resultados en un gráfico interactivo en los [paneles laterales](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries) de sesión, vista y operación.

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="La sección Performance Timeseries de un panel lateral de RUM, que muestra un gráfico interactivo de Memory y CPU durante una sesión" style="width:100%;" /%}

Una vez habilitada la recopilación, se capturan series temporales para todas las sesiones.

Se recopilan dos series:

- **Uso de CPU**: el porcentaje de la capacidad total de CPU del dispositivo, en todos los núcleos, que consume su aplicación. El valor tiene un tope del 100 %, lo que significa que todos los núcleos se utilizan por completo. Por ejemplo, una aplicación que utiliza completamente 2 núcleos de un dispositivo de 8 núcleos reporta un 25 %. Esto difiere de los ticks de CPU por segundo informados para una visualizar.
- **Memoria**: el mismo valor que el SDK ya recopila para las métricas de memoria de la visualizar. Consulte [recopilación de memoria de las vistas](/real_user_monitoring/setup/data_collected/?platform=ios#view-memory-collection).

### Habilitar la recopilación {% #enable-collection %}

Las series temporales de rendimiento requieren el SDK de iOS 3.21.0 o una versión posterior.

La recopilación de series temporales utiliza una API experimental, por lo que debe optar por participar explícitamente. Establezca la configuración de series temporales en la configuración de RUM antes de habilitar RUM:

```swift
import DatadogCore
@_spi(Experimental) import DatadogRUM

Datadog.initialize(
    with: Datadog.Configuration(clientToken: "<CLIENT_TOKEN>", env: "<ENV_NAME>"),
    trackingConsent: .granted
)

var rumConfig = RUM.Configuration(applicationID: "<RUM_APPLICATION_ID>")
rumConfig.timeseries = .default // CPU + memory
// or, to collect CPU only:
// rumConfig.timeseries = RUM.Configuration.Timeseries(collectTypes: [.cpu])
RUM.enable(with: rumConfig)
```

**Nota**: En watchOS, solo se recopila la memoria.

Para deshabilitar la recopilación de series temporales, pase un conjunto vacío de tipos.

Para encontrar sesiones con datos de series temporales en el [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), filtre por `@session.has_timeseries:true`.
