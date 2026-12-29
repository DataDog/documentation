## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

El rastreo automático de acciones se configura por plataforma, desde los conjuntos de fuentes específicos de la plataforma:

- **Android**: Llame a `trackUserInteractions()` en `RumConfiguration.Builder` para rastrear toques, desplazamientos y deslizamientos. El parámetro opcional `Array<ViewAttributesProvider>` agrega atributos personalizados a los eventos de acción de RUM según el widget con el que interactuó el usuario.
- **iOS**: Llame a `trackUiKitActions()` en `RumConfiguration.Builder` para rastrear `UITouch` eventos como acciones de RUM. Para filtrar o renombrar acciones, pase una implementación de `UIKitRUMActionsPredicate` que devuelva parámetros de acción de RUM para las interacciones que se aceptarán, o `null` para ignorarlas. De forma predeterminada, se aceptan todos los toques.

```kotlin
// in common source set
val rumConfig = RumConfiguration.Builder(applicationId)
  .apply {
    platformSpecificSetup(this)
  }
  .build()

internal expect fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
)

// in Android source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUserInteractions()
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUiKitActions()
}
```

Para obtener la lista completa de métodos de configuración de RUM, consulte [Parámetros de inicialización][1].

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Además de [rastrear acciones automáticamente](#automatically-track-user-interactions), también puede rastrear acciones de usuario personalizadas específicas (como toques, clics y desplazamientos) con `RumMonitor#addAction`. Para el rastreo continuo de acciones (por ejemplo, rastrear el desplazamiento de un usuario por una lista), use `RumMonitor#startAction` y `RumMonitor#stopAction`.

El tipo de acción debe ser uno de los siguientes: "custom", "click", "tap", "scroll", "swipe", "back".

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

Para los atributos recopilados, consulte [Datos recopilados][2].

[1]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[2]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
