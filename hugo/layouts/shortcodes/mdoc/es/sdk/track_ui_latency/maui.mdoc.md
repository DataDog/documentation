Time to Network Settled e Interaction to Next View no están disponibles para el SDK de .NET MAUI.

## Establezca el tiempo de carga de la vista {% #set-the-view-loading-time %}

El SDK puede registrar cuánto tiempo tardó una vista en volverse interactiva. Llame a `AddViewLoadingTime` desde el código de la página que sabe cuándo la vista está completamente lista:

```csharp
// Record the view's loading time once
DdRum.AddViewLoadingTime(overwrite: false);
```

Pase `overwrite: true` para reemplazar un valor registrado previamente para la misma vista.

## Agregue su propia medición de rendimiento {% #add-your-own-performance-timing %}

Además de los atributos predeterminados de RUM, puede medir dónde pasa su tiempo la aplicación con la API `AddTiming`. La medida de tiempo es relativa al inicio de la vista de RUM actual. Por ejemplo, puede medir cuánto tiempo tarda en aparecer su imagen principal:

```csharp
void OnHeroImageLoaded()
{
    DdRum.AddTiming("hero_image");
}
```

Después de enviar la medición, esta estará accesible como `@view.custom_timings.<timing_name>`, por ejemplo, `@view.custom_timings.hero_image`. Debe [crear una medición](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) antes de graficarla en los análisis de RUM o en los paneles.

## Mobile Vitals {% #mobile-vitals %}

Una aplicación de .NET MAUI se ejecuta sobre el entorno de ejecución nativo de Android o iOS, por lo que RUM informa Mobile Vitals para la plataforma subyacente. Los Mobile Vitals van de pobre, moderado a bueno. Véalos navegando a {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} y seleccionando su aplicación. Seleccione la pestaña que coincida con la plataforma en la que se está ejecutando su aplicación.

{% tabs %}
{% tab label="Android" %}

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para una experiencia de usuario fluida y [sin tirones](https://developer.android.com/topic/performance/vitals/render#common-jank), su aplicación debe renderizar fotogramas en menos de 60Hz. RUM rastrea la [frecuencia de actualización de la pantalla del hilo principal](https://developer.android.com/guide/topics/media/frame-rate) de la aplicación utilizando los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. |
| Renderizaciones lentas | Con la renderización lenta, puede monitorear qué vistas tardan más de 16ms o 60Hz en renderizarse, utilizando los mismos atributos de frecuencia de actualización anteriores. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. Estos se clasifican como [fotogramas congelados](https://developer.android.com/topic/performance/vitals/frozen). |
| Aplicación sin respuesta | Cuando el hilo de la interfaz de usuario de una aplicación se bloquea durante más de 5 segundos, se activa un error de `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)). |
| Sesiones sin fallos por versión | Se informa un [fallo de la aplicación](https://developer.android.com/topic/performance/vitals/crash) debido a una salida inesperada en la aplicación, generalmente causada por una excepción o señal no controlada. |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la [duración de la batería](https://developer.android.com/topic/performance/power) en los dispositivos de sus usuarios. El rango recomendado es <40 para bueno y <60 para moderado. |
| Utilización de memoria | El uso elevado de memoria puede provocar [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError), lo que hace que la aplicación falle. El rango recomendado es <200MB para bueno y <400MB para moderado. |

{% /tab %}
{% tab label="iOS" %}

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para una experiencia de usuario fluida y sin tirones, su aplicación debe renderizar fotogramas en menos de 60Hz. RUM rastrea la frecuencia de actualización de la pantalla del hilo principal de la aplicación utilizando los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. |
| Renderizaciones lentas | Con la renderización lenta, puede monitorear qué vistas tardan más de 16ms o 60Hz en renderizarse, utilizando los mismos atributos de frecuencia de actualización anteriores. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. |
| Sesiones sin fallos por versión | Se informa un [fallo de la aplicación](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs) debido a una salida inesperada en la aplicación, generalmente causada por una excepción o señal no controlada. |
| Tasa de bloqueo | Tal como lo define Apple, la tasa de bloqueo de una aplicación corresponde a "la cantidad de segundos por hora que la aplicación no responde, contando solo los períodos de falta de respuesta de más de 250 ms". |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la [duración de la batería](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) en los dispositivos de sus usuarios. El rango recomendado es <40 para bueno y <60 para moderado. |
| Utilización de memoria | El uso elevado de memoria puede provocar terminaciones por watchdog, lo que causa una mala experiencia de usuario. El rango recomendado es <200MB para la categoría "bueno" y <400MB para la categoría "moderado". |

{% /tab %}
{% /tabs %}
