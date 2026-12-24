<!--
This partial contains integrated libraries content for the Kotlin Multiplatform SDK.
It can be included in the Kotlin Multiplatform SDK integrated libraries page or in the unified client_sdks view.
-->

Esta página enumera las bibliotecas integradas que puede usar para aplicaciones de Kotlin Multiplatform.

## Ktor {% #ktor %}

Si usa Ktor para realizar solicitudes de red en su aplicación, puede integrar el complemento de Datadog para Ktor para recopilar información de RUM sobre ellas:

1. [Instale el SDK de Datadog para Kotlin Multiplatform y habilite RUM][1].
2. Agregue una dependencia común a `dd-sdk-kotlin-multiplatform-ktor` si está usando Ktor 2.x, o `dd-sdk-kotlin-multiplatform-ktor3` para Ktor 3.x:

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            // Use this line if you are using Ktor 2.x
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor:x.x.x")
            // Use this line if you are using Ktor 3.x
            // implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor3:x.x.x")
        }
    }
}
```
3. Agregue la `Datadog Ktor Plugin` proporcionada a su `HttpClient` de Ktor:

```kotlin
val ktorClient = HttpClient {
    install(
        datadogKtorPlugin(
            tracedHosts = mapOf(
                "example.com" to setOf(TracingHeaderType.DATADOG),
                "example.eu" to setOf(TracingHeaderType.DATADOG)
            ),
            traceSampleRate = 100f
        )
    )
}
```

## Compose Multiplatform {% #compose-multiplatform %}

Si usa Compose Multiplatform, puede rastrear destinos de navegación como vistas de RUM en Android e iOS desde su código común. Datadog proporciona una integración para la [biblioteca Navigation][2] y una para [Navigation 3][3]. Estas integraciones requieren la versión 1.10.0 o posterior del SDK de Datadog para Kotlin Multiplatform.

En iOS, Compose Multiplatform renderiza todas las pantallas en un solo lienzo, por lo que el SDK no puede rastrearlas automáticamente.

**Nota**: Estas integraciones no son compatibles con tvOS.

### Navigation {% #navigation %}

1. [Instale el SDK de Datadog para Kotlin Multiplatform y habilite RUM][1].
2. Agregue una dependencia común a `dd-sdk-kotlin-multiplatform-compose-navigation`:

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-compose-navigation:x.x.x")
        }
    }
}
```

3. En Android, deshabilite el seguimiento automático de vistas para evitar rastrear las mismas pantallas dos veces. Consulte la sección [Deshabilitar el seguimiento automático de vistas en Android](#disable-automatic-view-tracking-on-android).
4. Llame a `NavigationViewTrackingEffect` junto a su `NavHost` y pase el `NavController` de su aplicación:

```kotlin
@Composable
fun App() {
    val navController = rememberNavController()
    NavigationViewTrackingEffect(
        navController = navController,
        trackArguments = true,
        destinationPredicate = AcceptAllNavDestinations()
    )

    NavHost(navController = navController, startDestination = "home") {
        // ...
    }
}
```

Cada destino se rastrea como una vista de RUM, identificada y nombrada por su ruta. Cuando `trackArguments` está `true`, los argumentos de navegación se agregan a la vista como atributos `view.arguments.<name>`.

Para filtrar los destinos rastreados o asignarles nombres personalizados, pase su propio `ComponentPredicate<NavDestination>` como `destinationPredicate`. Cuando el predicado rechaza un destino, la vista anterior permanece activa, porque la pantalla anterior puede seguir siendo visible (por ejemplo, debajo de un destino de diálogo).

### Navigation 3 {% #navigation-3 %}

1. [Instale el SDK de Datadog para Kotlin Multiplatform y habilite RUM][1].
2. Agregue una dependencia común a `dd-sdk-kotlin-multiplatform-compose-navigation3`:

```kotlin
kotlin {
    // ...
    sourceSets {
        // ...
        commonMain.dependencies {
            implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-compose-navigation3:x.x.x")
        }
    }
}
```

3. En Android, deshabilite el seguimiento automático de vistas para evitar rastrear las mismas pantallas dos veces. Consulte la sección [Deshabilitar el seguimiento automático de vistas en Android](#disable-automatic-view-tracking-on-android).
4. Llame a `NavigationViewTrackingEffect` junto a su `NavDisplay` y pase la pila de retroceso de su aplicación:

```kotlin
@Composable
fun App() {
    val backStack = rememberNavBackStack(Home)
    NavigationViewTrackingEffect(
        backStack = backStack,
        keyPredicate = AcceptAllNavKeyPredicate(),
        backStackKeyResolver = ScreenKeyResolver
    )

    NavDisplay(backStack = backStack, entryProvider = entryProvider { /* ... */ })
}

object ScreenKeyResolver : BackStackKeyResolver<NavKey> {
    override fun getStableKey(item: NavKey): String = when (item) {
        is Home -> "home"
        is ProductDetails -> "product/details"
        else -> item::class.simpleName.orEmpty()
    }
}
```

La integración lee la pila de retroceso como un `List`, por lo que no depende de ningún artefacto de Navigation 3 y funciona con la versión de Navigation 3 que utiliza su aplicación. La clave superior de la pila de retroceso se rastrea como una vista de RUM, cuyo nombre corresponde al de la clase de la clave. La vista se detiene cuando la pila de retroceso queda vacía.

Puede personalizar el seguimiento con los siguientes parámetros:

`keyPredicate`
: Filtra las claves a las que se les hace seguimiento y les asigna nombres personalizados. Cuando el predicado rechaza una clave, la vista anterior permanece activa, porque la pantalla anterior puede seguir siendo visible.

`backStackKeyResolver`
: Devuelve la clave de la vista de RUM de cada clave de la pila de retroceso, que también se utiliza como URL de la vista. El resolvedor predeterminado utiliza `hashCode()`, por lo que la URL de la vista es un número, y sus claves deben implementar `hashCode()` de manera consistente (por ejemplo, con clases de datos u objetos de datos). Datadog recomienda devolver una cadena estable similar a una ruta, como `"home"` o `"product/details"`. No incluya valores de argumentos para evitar URL de alta cardinalidad y datos personales.

`attributesResolver`
: Agrega atributos a la vista de RUM de cada clave de la pila de retroceso.

### Ciclo de vida de la vista {% #view-lifecycle %}

Con ambas integraciones, la vista activa se detiene cuando la aplicación pasa a segundo plano y se inicia de nuevo cuando vuelve a primer plano. Si el predicado rechazó el destino o la clave actual, la vista que permanece activa es la que vuelve a iniciarse. La vista también se detiene cuando el efecto de seguimiento abandona la composición.

### Deshabilitar el seguimiento automático de vistas en Android {% #disable-automatic-view-tracking-on-android %}

El SDK de Android rastrea las actividades como vistas de RUM de forma predeterminada. Para evitar rastrear las mismas pantallas dos veces, llame a `useViewTrackingStrategy(null)` en el generador de configuración de RUM. Este método solo está disponible en el conjunto de código fuente de Android, así que llámelo desde código específico de la plataforma:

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
    rumConfigurationBuilder.useViewTrackingStrategy(null)
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    // no-op
}
```

### Verifique la configuración {% #verify-the-setup %}

Para verificar la integración, navegue entre algunas pantallas en su aplicación en Android e iOS, luego abra el [RUM Explorer][4] y verifique que aparezca una vista para cada destino con el nombre esperado.

[1]: /es/real_user_monitoring/application_monitoring/kotlin_multiplatform/
[2]: https://kotlinlang.org/docs/multiplatform/compose-navigation-routing.html
[3]: https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html
[4]: https://app.datadoghq.com/rum/explorer
