## Tiempo hasta que la red se estabiliza {% #time-to-network-settled %}

El tiempo hasta que la red se estabiliza (TNS) se calcula automáticamente. Mide el tiempo entre el inicio de una vista y la finalización de todos los recursos que comenzaron dentro de los 0.1 segundos posteriores al inicio de la vista.

Para personalizar el umbral, establezca `initialResourceThreshold` (en segundos) en su `DatadogRumConfiguration`:

```dart
final rumConfiguration = DatadogRumConfiguration(
  applicationId: '<APPLICATION_ID>',
  initialResourceThreshold: 0.5, // Set threshold to 0.5s
);
```

## Interacción con la siguiente vista {% #interaction-to-next-view %}

La interacción con la siguiente vista (INV) se calcula automáticamente a partir de la versión 2.11.0 del SDK de Flutter. Utiliza la última acción de toque o deslizamiento en la vista anterior que ocurrió dentro de los 3 segundos anteriores al inicio de la vista actual.

## Tiempo de carga de la vista {% #view-loading-time %}

Para notificar al SDK que su vista terminó de cargarse, llame a `addViewLoadingTime` en `DatadogSdk.instance.rum` cuando su vista esté completamente cargada y lista para mostrarse:

```dart
DatadogSdk.instance.rum?.addViewLoadingTime();
```

Para reemplazar el tiempo de carga calculado previamente para la vista actual, pase `override: true`. Esta API es experimental y podría cambiar.

## Tiempos personalizados {% #custom-timings %}

Para medir cuánto tiempo tarda una parte específica de su aplicación, como la aparición de una imagen principal, utilice `addTiming`:

```dart
void _onHeroImageLoaded() {
    DatadogSdk.instance.rum?.addTiming("hero_image");
}
```

Para [crear una medición](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) a partir de un tiempo personalizado en RUM Explorer, utilice el atributo `@view.custom_timings.<timing_name>`.

## Mobile Vitals {% #mobile-vitals %}

La siguiente telemetría proporciona información sobre el rendimiento de su aplicación. Los Mobile Vitals van de pobre, moderado a bueno. Para verlas, vaya a {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} y seleccione su aplicación.

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para ofrecer una experiencia de usuario fluida y [sin tirones](https://docs.flutter.dev/perf/ui-performance), su aplicación debe renderizar fotogramas en menos de 60 Hz. RUM rastrea la [frecuencia de actualización de la pantalla del hilo principal](https://docs.flutter.dev/tools/devtools/performance) de la aplicación utilizando los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. **Nota:** Las frecuencias de actualización se normalizan en un rango de cero a 60 fps. |
| Renderizaciones lentas | Con la renderización lenta, puede monitorear qué vistas tardan más de 16 ms o 60 Hz en renderizarse, utilizando los mismos atributos de frecuencia de actualización anteriores. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. RUM rastrea eventos `long task` con la duración de cualquier tarea que tarde más de 100 ms en completarse, lo que le permite monitorear qué vistas parecen congeladas para sus usuarios finales. |
| Aplicación no responde | En Android, cuando el hilo de la interfaz de usuario de una aplicación se bloquea durante más de 5 segundos, se activa un error de `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)). RUM rastrea las ocurrencias de ANR y captura la traza de pila completa que bloquea el hilo principal cuando encuentra un ANR. |
| Sesiones sin fallos por versión | Se informa un [fallo de la aplicación](https://docs.flutter.dev/reference/crash-reporting) debido a una salida inesperada en la aplicación, generalmente causada por una excepción o señal no controlada. RUM rastrea informes completos de fallos y presenta tendencias a lo largo del tiempo con [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter). |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la duración de la batería en los dispositivos de sus usuarios. RUM rastrea los ticks de CPU por segundo para cada vista y la utilización de CPU a lo largo de una sesión. El rango recomendado es <40 para bueno y <60 para moderado. |
| Uso de memoria | El uso elevado de memoria puede provocar [fallos por falta de memoria](https://docs.flutter.dev/perf/best-practices#build-and-display-frames-in-16ms), lo que causa una mala experiencia de usuario. RUM rastrea la cantidad de memoria física utilizada por su aplicación en bytes para cada vista, a lo largo de una sesión. El rango recomendado es <200MB para bueno y <400MB para moderado. |
| Tiempo de construcción del widget | Es el tiempo que se tarda en construir el fotograma en el hilo de la interfaz de usuario. Para garantizar animaciones fluidas, esto no debe exceder los 16 ms para 60 FPS y los 8 ms para 120 FPS. Los valores altos aquí indican que debe revisar cómo optimizar sus métodos de construcción para esta vista. Consulte [Control Build Cost](https://docs.flutter.dev/perf/best-practices#control-build-cost) en la documentación de Flutter. |
| Tiempo de rasterización | Esta es la duración del tiempo que toma rasterizar el marco en el hilo de rasterización. Para garantizar animaciones fluidas, esto no debe exceder los 16 ms para 60 FPS y los 8 ms para 120 FPS. Los valores altos aquí pueden indicar que su vista es compleja de renderizar. Consulte [Identifying Problems in the GPU Graph](https://docs.flutter.dev/perf/ui-performance#identifying-problems-in-the-gpu-graph) en la documentación de Flutter. |

### Habilitar métricas de rendimiento específicas de Flutter {% #enable-flutter-specific-performance-metrics %}

El tiempo de construcción del widget y el tiempo de rasterización se recopilan solo cuando configura `reportFlutterPerformance: true` en `DatadogRumConfiguration`.
