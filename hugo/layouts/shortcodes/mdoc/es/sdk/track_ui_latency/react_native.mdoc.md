## Tiempo hasta que la red se estabiliza {% #time-to-network-settled %}

El tiempo hasta que la red se estabiliza (TNS) se calcula automáticamente. Mide el tiempo entre el inicio de una vista y la finalización de todos los recursos que comenzaron dentro del intervalo definido por un umbral a partir del inicio de la vista.

Para personalizar el umbral (0.1 segundos por defecto), establezca `initialResourceThreshold` al inicializar el SDK:

```javascript
DdSdkReactNative.initialize({
    ...
    initialResourceThreshold: 0.5, // Set threshold to 0.5s
})
```

## Tiempo de carga de la vista {% #view-loading-time %}

Para notificar al SDK que su vista terminó de cargarse, llame a `addViewLoadingTime` en `DdRum` cuando su vista esté completamente cargada y lista para mostrarse:

```javascript
DdRum.addViewLoadingTime(true);
```

Utilice el parámetro `overwrite` para reemplazar el tiempo de carga calculado anteriormente para la vista actual. Esta API es experimental.

## Tiempos personalizados {% #custom-timings %}

Para medir cuánto tiempo tarda una parte específica de su aplicación, añada un tiempo personalizado:

```javascript
DdRum.addTiming('<timing-name>');
```

Interaction to Next View aún no está disponible para el SDK de React Native.

## Mobile vitals {% #mobile-vitals %}

La siguiente telemetría proporciona información sobre el rendimiento de su aplicación. Los Mobile Vitals van de pobre, moderado a bueno. Consulte estos datos en {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} y seleccione su aplicación.

| Medición | Descripción |
| --- | --- |
| Frecuencia de actualización | Para una experiencia de usuario fluida y [sin tirones](http://jankfree.org/), su aplicación debe renderizar fotogramas a menos de 60Hz. RUM rastrea la [frecuencia de actualización de la pantalla del hilo principal](https://reactnative.dev/docs/performance#what-you-need-to-know-about-frames) de la aplicación utilizando los atributos de vista `@view.refresh_rate_average` y `@view.refresh_rate_min`. **Nota:** Las frecuencias de actualización se normalizan en un rango de cero a 60fps. |
| Frecuencia de actualización de JS | RUM rastrea la frecuencia de actualización de la pantalla del hilo de JavaScript de la aplicación utilizando los atributos de vista `@view.js_refresh_rate.average`, `@view.js_refresh_rate.min` y `@view.js_refresh_rate.max`. |
| Renderizaciones lentas | Con la renderización lenta, puede hacer un seguimiento de qué vistas tienen una frecuencia de fotogramas promedio inferior a 55fps. |
| Fotogramas congelados | Los fotogramas que tardan más de 700 ms en renderizarse aparecen como bloqueados y sin respuesta en su aplicación. Estos se clasifican como [fotogramas congelados](https://firebase.google.com/docs/perf-mon/screen-traces?platform=ios#frozen-frames). RUM rastrea eventos `long task` con la duración de cualquier tarea que tarde más de 100ms en completarse. |
| Aplicación no responde | Cuando el hilo de la interfaz de usuario de una aplicación se bloquea durante más de 5 segundos, se activa un error (ANR) de `Application Not Responding`. RUM rastrea las ocurrencias de ANR y captura la traza de pila completa que bloquea el hilo principal cuando encuentra un ANR. |
| Sesiones sin fallos por versión | Se registra un [fallo de la aplicación](https://docs.microsoft.com/en-us/appcenter/sdk/crashes/react-native) cuando esta se cierra inesperadamente, por lo general debido a una excepción o señal no controlada. RUM rastrea informes completos de fallos y presenta tendencias a lo largo del tiempo con Error Tracking. |
| Ticks de CPU por segundo | El uso elevado de CPU afecta la [duración de la batería](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) en los dispositivos de sus usuarios. RUM rastrea los ticks de CPU por segundo para cada vista y la utilización de CPU a lo largo de una sesión. El rango recomendado es <40 para bueno y <60 para moderado. |
| Uso de memoria | El uso elevado de memoria puede provocar [fallos por falta de memoria](https://docs.sentry.io/platforms/apple/guides/ios/configuration/out-of-memory/), lo que causa una mala experiencia de usuario. RUM rastrea la cantidad de memoria física utilizada por su aplicación en bytes para cada vista, a lo largo de una sesión. El rango recomendado es <200MB para un nivel bueno y <400MB para uno moderado. |
