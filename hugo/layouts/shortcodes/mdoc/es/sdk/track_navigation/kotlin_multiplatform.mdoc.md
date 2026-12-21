## Realice un seguimiento automático de las vistas {% #automatically-track-views %}

### Android {% #android %}

Para realizar un seguimiento automático de sus vistas (como actividades y fragmentos), proporcione una estrategia de seguimiento durante la inicialización. Dependiendo de la arquitectura de su aplicación, puede elegir una de las siguientes estrategias:

`ActivityViewTrackingStrategy`
: Cada actividad en su aplicación se considera una vista distinta.

`FragmentViewTrackingStrategy`
: Cada fragmento en su aplicación se considera una vista distinta.

`MixedViewTrackingStrategy`
: Cada actividad o fragmento de su aplicación se considera una vista distinta.

`NavigationViewTrackingStrategy`
: Recomendado para usuarios de la biblioteca Android Jetpack Navigation. Cada destino de Navigation se considera una vista distinta.

Por ejemplo, para establecer cada fragmento como una vista distinta, utilice la siguiente configuración al [habilitar RUM][1]:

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
    rumConfigurationBuilder.useViewTrackingStrategy(
        FragmentViewTrackingStrategy(...)
    )
}
```

Para `ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` o `MixedViewTrackingStrategy`, puede filtrar qué `Fragment` o `Activity` se rastrea como una vista RUM proporcionando una implementación de `ComponentPredicate` en el constructor:

```kotlin
val strategy = ActivityViewTrackingStrategy(
    trackExtras = true,
    componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
    }
)
```

**Nota**: De forma predeterminada, la biblioteca utiliza `ActivityViewTrackingStrategy`. Si decide no proporcionar una estrategia de seguimiento de vistas, debe enviar las vistas manualmente llamando usted mismo a los métodos `startView` y `stopView`.

### iOS {% #ios %}

Para realizar un seguimiento automático de las vistas (`UIViewController`), utilice el método `trackUiKitViews` al habilitar RUM. De forma predeterminada, las vistas se nombran con el nombre de la clase del controlador de vista. Para personalizarlo, proporcione su propia implementación de `uiKitViewsPredicate` que cumpla con la interfaz `UIKitRUMViewsPredicate`.

Dentro de la implementación de `createView(viewController: UIViewController)`, su aplicación debe decidir si una instancia de `UIViewController` determinada debe iniciar la vista RUM (valor de retorno) o no (retornar `null`). El valor `RUMView` devuelto debe especificar el `name` y puede proporcionar `attributes` adicionales para la vista RUM creada.

Por ejemplo, puede configurar el predicado para usar una verificación de tipo explícita para cada controlador de vista en su aplicación:

```kotlin
class YourCustomPredicate: UIKitRUMViewsPredicate {

    override fun createView(viewController: UIViewController): RUMView? {
        return when (viewController) {
          is HomeViewController -> RUMView("Home")
          is DetailsViewController -> RUMView("Details")
          else -> null
        }
    }
}
```

Incluso puede crear una solución más dinámica dependiendo de la arquitectura de su aplicación.

**Nota**: De forma predeterminada, el seguimiento de vistas de UIKit no está habilitado.

## Seguimiento manual de vistas {% #manually-track-views %}

Además de [realizar un seguimiento automático de las vistas](#automatically-track-views), también puede realizar un seguimiento manual de vistas distintas específicas (como actividades y fragmentos). Deje de realizar el seguimiento cuando la vista ya no sea visible.

```kotlin
// to start view
GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)

// to stop view
GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
```

Para los atributos recopilados, consulte [Datos recopilados][2].

[1]: /es/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[2]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
