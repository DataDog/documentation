## Tiempo hasta la estabilización de la red {% #time-to-network-settled %}

El tiempo hasta la estabilización de la red (TNS) se calcula automáticamente. Mide el tiempo entre el inicio de una vista y la finalización de todos los recursos que comenzaron dentro de los 100 ms del inicio de la vista.

Para personalizar el umbral de 100 ms, configure `setInitialResourceIdentifier()` con un `TimeBasedInitialResourceIdentifier`:

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.networksettled.TimeBasedInitialResourceIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setInitialResourceIdentifier(TimeBasedInitialResourceIdentifier(500)) // Set threshold to 0.5s
   .build()
```

Para tener más control sobre qué recursos cuentan como "iniciales", implemente su propio `InitialResourceIdentifier`.

## Interacción a la siguiente vista {% #interaction-to-next-view %}

La interacción a la siguiente vista (INV) se calcula automáticamente. Utiliza la última acción de toque, clic o deslizamiento que ocurre dentro de un umbral de 3 segundos antes de que comience la vista.

Para personalizar el umbral de 3 segundos, configure `setLastInteractionIdentifier()` con un `TimeBasedInteractionIdentifier`:

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.interactiontonextview.TimeBasedInteractionIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setLastInteractionIdentifier(TimeBasedInteractionIdentifier(5000)) // Set threshold to 5s
   .build()
```

Para tener más control sobre qué interacciones cuentan como la "última interacción", implemente su propio `LastInteractionIdentifier`.

## Tiempo de carga de la vista {% #view-loading-time %}

Para notificar al SDK que su vista terminó de cargarse, llame a `addViewLoadingTime(override=)` mediante `GlobalRumMonitor` cuando su vista esté completamente cargada y visible:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override = false)
}
```

{% /tab %}
{% tab label="Java" %}

```java
@OptIn(markerClass = ExperimentalRumApi.class)
public void onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override);
}
```

{% /tab %}
{% /tabs %}

Use `override` para reemplazar el tiempo de carga calculado previamente para la vista actual. Esta API es experimental y podría cambiar.

## Tiempos personalizados {% #custom-timings %}

Para medir cuánto tiempo tarda una parte específica de su aplicación, como la aparición de una imagen principal, use `addTiming`:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onHeroImageLoaded() {
      GlobalRumMonitor.get().addTiming("hero_image")
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onHeroImageLoaded() {
   GlobalRumMonitor.get().addTiming("hero_image");
}
```

{% /tab %}
{% /tabs %}

## Realizar el seguimiento automático de tareas largas {% #automatically-track-long-tasks %}

Las operaciones de larga duración realizadas en el hilo principal pueden afectar el rendimiento visual y la reactividad de su aplicación. Para realizar el seguimiento de estas operaciones, defina el umbral de duración por encima del cual una tarea se considera demasiado larga.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build()
```

Por ejemplo, para reemplazar la duración predeterminada de `100 ms`, establezca un umbral personalizado en su configuración.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build();
```

Por ejemplo, para reemplazar la duración predeterminada de `100 ms`, establezca un umbral personalizado en su configuración.

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build();
```

{% /tab %}
{% /tabs %}

## Cómo entender los tiempos de rendimiento {% #understanding-performance-timings %}

Todos los tiempos de vista se miden en relación con el inicio de la vista. El momento exacto en que comienza una vista depende del tipo de instrumentación utilizada para el seguimiento de vistas. Para obtener más detalles, consulte [Instrumentación de vistas frente al ciclo de vida de la aplicación](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#views-instrumentation-versus-app-life-cycle).

## Solución de problemas {% #troubleshooting %}

Cuando se usan los predicados predeterminados `TimeBasedInitialResourceIdentifier` y `TimeBasedInteractionIdentifier`, es posible que falten los tiempos de TNS e INV en casos específicos:

- `@view.interaction_to_next_view_time` (INV) no se establece para la primera vista de una sesión si no se realizó el seguimiento de acciones de toque, clic o deslizamiento en la vista anterior, o si el intervalo entre la última acción de este tipo y el inicio de la vista actual supera los 3 segundos.
- `@view.network_settled_time` (TNS) no está disponible si no se realizó el seguimiento de recursos durante la vista, o si ninguno comenzó dentro de los 100 ms iniciales de la vista.

Para maximizar la precisión de TNS e INV, considere ajustar los umbrales de tiempo en los predicados predeterminados para alinearlos con el comportamiento de su aplicación, o implemente predicados personalizados adaptados a sus necesidades.

## Mobile Vitals {% #mobile-vitals %}

La siguiente telemetría proporciona información sobre el rendimiento de su aplicación, inspirada en marcos de trabajo como [Android Vitals](https://developer.android.com/topic/performance/vitals). Los Mobile Vitals van de pobre, moderado a bueno. Consulte estas métricas en {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} y seleccione su aplicación.

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para una experiencia de usuario fluida y [sin tirones](https://developer.android.com/topic/performance/vitals/render#common-jank), su aplicación debe renderizar fotogramas en menos de 60 Hz. RUM rastrea la [frecuencia de actualización de la pantalla del hilo principal](https://developer.android.com/guide/topics/media/frame-rate) de la aplicación utilizando los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. **Nota:** Las frecuencias de actualización se normalizan en un rango de cero a 60 fps. Por ejemplo, si su aplicación se ejecuta a 100 fps en un dispositivo capaz de renderizar 120 fps, Datadog informa 50 fps en {% ui %}Mobile Vitals{% /ui %}. |
| Renderizaciones lentas | Con la renderización lenta, puede monitorear qué vistas tardan más de 16 ms o 60 Hz en renderizarse, utilizando los mismos atributos de frecuencia de actualización anteriores. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. Estos se clasifican como [fotogramas congelados](https://developer.android.com/topic/performance/vitals/frozen). RUM rastrea eventos de `long task` con la duración de cualquier tarea que tarde más de 100 ms en completarse, lo que le permite monitorear qué vistas parecen congeladas para sus usuarios finales. |
| Aplicación sin respuesta | Cuando el hilo de la interfaz de usuario de una aplicación se bloquea durante más de 5 segundos, se produce un error `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)). RUM rastrea las ocurrencias de ANR y captura la traza de pila completa que bloquea el hilo principal cuando encuentra un ANR. |
| Sesiones sin cierres inesperados por versión | Se reporta un [cierre inesperado de la aplicación](https://developer.android.com/topic/performance/vitals/crash) cuando esta se cierra inesperadamente, generalmente debido a una excepción o señal no controlada. RUM rastrea informes completos de cierres inesperados y presenta tendencias a lo largo del tiempo con [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=android). |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la [duración de la batería](https://developer.android.com/topic/performance/power) en los dispositivos de sus usuarios. RUM rastrea los ticks de CPU por segundo para cada vista y la utilización de CPU a lo largo de una sesión. El rango recomendado es <40 para bueno y <60 para moderado. |
| Utilización de memoria | El uso elevado de memoria puede provocar [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError), lo que hace que la aplicación se cierre inesperadamente. RUM rastrea la cantidad de memoria física utilizada por su aplicación en bytes para cada vista, a lo largo de una sesión. El rango recomendado es <200MB para bueno y <400MB para moderado. |

## Series temporales de rendimiento {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="¡Únase a la vista previa!" btn_hidden=false %}
Las series temporales de rendimiento están en versión preliminar y la recopilación está desactivada de forma predeterminada. Para ver series temporales en Datadog, únase a la vista previa y luego habilite la recopilación en el SDK como se describe en la sección [Habilitar recopilación](#enable-collection).
{% /callout %}

Las series temporales de rendimiento están disponibles en los SDK de iOS y Android.

Las métricas móviles estándar informan la utilización de memoria promediada durante la vida útil de la visualizar. Las series temporales de rendimiento capturan el uso de memoria y CPU cada segundo a lo largo de la sesión y muestran los resultados en un gráfico interactivo en los [paneles laterales](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries) de sesión, vista y operación.

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="La sección de series temporales de rendimiento de un panel lateral de RUM, que muestra un gráfico interactivo de memoria y CPU a lo largo de una sesión" style="width:100%;" /%}

Una vez habilitada la recopilación, se capturan series temporales para todas las sesiones.

Se recopilan dos series:

- **Uso de CPU**: el porcentaje de la capacidad total de CPU del dispositivo, en todos los núcleos, que consume su aplicación. El valor tiene un límite del 100 %, lo que significa que todos los núcleos están totalmente utilizados. Por ejemplo, una aplicación que utiliza completamente 2 núcleos de un dispositivo de 8 núcleos reporta un 25 %. Esto difiere de los ticks de CPU por segundo informados para una visualizar.
- **Memoria**: el mismo valor que el SDK ya recopila para las métricas de memoria de la visualizar. Consulte [la recopilación de memoria de vistas](/real_user_monitoring/setup/data_collected/?platform=android#view-memory-collection).

### Habilitar recopilación {% #enable-collection %}

Las series temporales de rendimiento requieren el SDK de Android 3.16.0 o posterior.

La recopilación de series temporales utiliza una API experimental, por lo que debe habilitarla explícitamente. Establezca la configuración de series temporales en la configuración de RUM antes de habilitar RUM:

```kotlin
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.ExperimentalRumApi
import com.datadog.android.rum.Rum
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.timeseries.TimeseriesConfiguration
import com.datadog.android.rum.timeseries.TimeseriesType

val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>"
).build()
Datadog.initialize(context, configuration, TrackingConsent.GRANTED)

@OptIn(ExperimentalRumApi::class)
val rumConfig = RumConfiguration.Builder("<RUM_APPLICATION_ID>")
    .setTimeseriesConfiguration(TimeseriesConfiguration.DEFAULT) // CPU + memory
    // or, to collect CPU only:
    // .setTimeseriesConfiguration(TimeseriesConfiguration(setOf(TimeseriesType.CPU)))
    .build()
Rum.enable(rumConfig)
```

Para deshabilitar la recopilación de series temporales, pase un conjunto vacío de tipos.

Para encontrar sesiones con datos de series temporales en el [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), filtre por `@session.has_timeseries:true`.
