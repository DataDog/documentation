## Seguimiento automatizado {% #automated-tracking %}

Los SDK de Android e iOS subyacentes miden automáticamente el tiempo hasta la visualización inicial (TTID). No se requiere configuración para TTID.

## Seguimiento manual {% #manual-tracking %}

El tiempo hasta la visualización completa (TTFD) no se mide automáticamente. Llame a `GlobalRumMonitor.get().reportAppFullyDisplayed()` cuando su aplicación alcance su propia definición de "completamente renderizada". Solo la primera llamada en una sesión RUM tiene algún efecto.

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onHomeScreenLoaded() {
    GlobalRumMonitor.get().reportAppFullyDisplayed()
}
```

`reportAppFullyDisplayed` está marcado como `@ExperimentalRumApi`, así que habilite su uso explícitamente.

Si el tiempo hasta la visualización completa no está definido, el SDK solo recopila TTID.
