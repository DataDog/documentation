## Seguimiento manual {% #manual-tracking %}

El SDK de C++ no mide el inicio de la aplicación automáticamente. Reporte ambos hitos usted mismo. Estas API requieren la versión 0.6.0 o posterior del SDK de C++.

- Llame a `ReportAppDisplayInitialized()` cuando la aplicación presente su primer fotograma interactivo. El SDK reporta el tiempo desde el inicio del proceso hasta esta llamada como el tiempo hasta la visualización inicial (TTID).
- Llame a `ReportAppFullyDisplayed()` cuando la aplicación esté completamente cargada e interactiva. El SDK reporta el tiempo desde el inicio del proceso hasta esta llamada como el tiempo hasta la visualización completa (TTFD).

```cpp
// After the first interactive frame is presented
rum->ReportAppDisplayInitialized();

// After the application is fully loaded and interactive
rum->ReportAppFullyDisplayed();
```

Llame a cada método como máximo una vez. Las llamadas posteriores se ignoran.
