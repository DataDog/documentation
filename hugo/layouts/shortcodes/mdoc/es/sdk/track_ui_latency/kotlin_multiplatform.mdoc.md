## Tiempo de carga de la vista {% #view-loading-time %}

Para notificar al SDK que su vista terminó de cargarse, llame a `addViewLoadingTime` a través de `GlobalRumMonitor.get()` cuando su vista esté completamente cargada y mostrada:

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
    GlobalRumMonitor.get().addViewLoadingTime(overwrite = false)
}
```

Establezca `overwrite` en `true` para reemplazar el tiempo de carga calculado previamente para la vista actual. Llame a este método solo una vez por vista. Esta API está marcada como `@ExperimentalRumApi` y podría cambiar.

## Tiempos personalizados {% #custom-timings %}

Para medir cuánto tiempo tarda una parte específica de su aplicación, como la aparición de una imagen principal, utilice `addTiming`:

```kotlin
fun onHeroImageLoaded() {
    GlobalRumMonitor.get().addTiming("hero_image")
}
```

Para [crear una medición][1] a partir de un tiempo personalizado en el RUM Explorer, utilice el atributo `@view.custom_timings.<timing_name>`.

## Rastrear automáticamente tareas largas {% #automatically-track-long-tasks %}

Las operaciones de larga duración realizadas en el hilo principal pueden afectar el rendimiento visual y la reactividad de su aplicación. Para realizar un seguimiento de estas operaciones, defina el umbral de duración por encima del cual una tarea se considera demasiado larga.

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

## Métricas vitales móviles {% #mobile-vitals %}

Los SDK de Android e iOS subyacentes recopilan métricas vitales móviles, como la frecuencia de actualización, el uso de CPU y el uso de memoria. Para conocer las métricas vitales móviles recopiladas en cada plataforma, consulte las métricas vitales móviles para [Android](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals) y [iOS](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals).

Para cambiar la frecuencia con la que se recopilan las métricas vitales móviles, utilice `setVitalsUpdateFrequency`:

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .setVitalsUpdateFrequency(VitalsUpdateFrequency.AVERAGE)
  .build()
```

Los valores disponibles son `FREQUENT`, `AVERAGE`, `RARE` y `NEVER`.

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures
