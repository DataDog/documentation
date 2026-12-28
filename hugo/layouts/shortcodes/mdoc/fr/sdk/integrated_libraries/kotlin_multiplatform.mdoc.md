<!--
This partial contains integrated libraries content for the Kotlin Multiplatform SDK.
It can be included in the Kotlin Multiplatform SDK integrated libraries page or in the unified client_sdks view.
-->

Cette page répertorie les bibliothèques intégrées que vous pouvez utiliser pour les applications Kotlin Multiplatform.

## Ktor {% #ktor %}

Si vous utilisez Ktor pour effectuer des requêtes réseau dans votre application, vous pouvez intégrer le plugin Datadog Ktor pour collecter des informations RUM à leur sujet :

1. [Installez le SDK Datadog Kotlin Multiplatform et activez RUM][1].
2. Ajoutez une dépendance commune à `dd-sdk-kotlin-multiplatform-ktor` si vous utilisez Ktor 2.x, ou `dd-sdk-kotlin-multiplatform-ktor3` pour Ktor 3.x :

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
3. Ajoutez le `Datadog Ktor Plugin` fourni à votre `HttpClient` Ktor :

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

Si vous utilisez Compose Multiplatform, vous pouvez suivre les destinations de navigation en tant que vues RUM sur Android et iOS à partir de votre code commun. Datadog fournit une intégration pour la [bibliothèque Navigation][2] et une pour [Navigation 3][3]. Ces intégrations nécessitent le SDK Datadog Kotlin Multiplatform version 1.10.0 ou ultérieure.

Sur iOS, Compose Multiplatform affiche tous les écrans sur un seul canevas, le SDK ne peut donc pas les suivre automatiquement.

**Remarque**: Ces intégrations ne sont pas prises en charge sur tvOS.

### Navigation {% #navigation %}

1. [Installez le SDK Datadog Kotlin Multiplatform et activez RUM][1].
2. Ajoutez une dépendance commune à `dd-sdk-kotlin-multiplatform-compose-navigation` :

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

3. Sur Android, désactivez le suivi automatique des vues pour éviter de suivre les mêmes écrans deux fois. Consultez la section [Désactiver le suivi automatique des vues sur Android](#disable-automatic-view-tracking-on-android).
4. Appelez `NavigationViewTrackingEffect` à côté de votre `NavHost` et transmettez le `NavController` de votre application :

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

Chaque destination est suivie en tant que vue RUM, identifiée et nommée par sa route. Lorsque `trackArguments` est `true`, les arguments de navigation sont ajoutés à la vue en tant qu'attributs `view.arguments.<name>`.

Pour filtrer les destinations suivies ou leur donner des noms personnalisés, transmettez votre propre `ComponentPredicate<NavDestination>` en tant que `destinationPredicate`. Lorsque le prédicat rejette une destination, la vue précédente reste active, car l'écran précédent peut être encore visible (par exemple, sous une destination de type boîte de dialogue).

### Navigation 3 {% #navigation-3 %}

1. [Installez le SDK Datadog Kotlin Multiplatform et activez RUM][1].
2. Ajoutez une dépendance commune à `dd-sdk-kotlin-multiplatform-compose-navigation3` :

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

3. Sur Android, désactivez le suivi automatique des vues pour éviter de suivre les mêmes écrans deux fois. Consultez la section [Désactiver le suivi automatique des vues sur Android](#disable-automatic-view-tracking-on-android).
4. Appelez `NavigationViewTrackingEffect` à côté de votre `NavDisplay` et transmettez la pile de retour de votre application :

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

L'intégration lit la pile de retour comme un `List`, elle ne dépend donc d'aucun artefact Navigation 3 et fonctionne avec la version de Navigation 3 que votre application utilise. La clé supérieure de la pile de retour est suivie en tant que vue RUM, nommée d'après la classe de la clé. La vue est arrêtée lorsque la pile de retour devient vide.

Vous pouvez personnaliser le suivi avec les paramètres suivants :

`keyPredicate`
: Filtre les clés suivies et leur donne des noms personnalisés. Lorsque le prédicat rejette une clé, la vue précédente reste active, car l'écran précédent peut être encore visible.

`backStackKeyResolver`
: Renvoie la clé de vue RUM de chaque clé de la pile de retour, qui est également utilisée comme URL de la vue. Le résolveur par défaut utilise `hashCode()`, donc l'URL de la vue est un nombre, et vos clés doivent implémenter `hashCode()` de manière cohérente (par exemple, avec des classes de données ou des objets de données). Datadog recommande de renvoyer une chaîne stable, semblable à une route, telle que `"home"` ou `"product/details"`. N'incluez pas de valeurs d'argument, afin d'éviter les URL à cardinalité élevée et d'exposer des données personnelles.

`attributesResolver`
: Ajoute des attributs à la vue RUM de chaque clé de la pile de retour.

### Cycle de vie de la vue {% #view-lifecycle %}

Avec les deux intégrations, la vue active est arrêtée lorsque l'application passe en arrière-plan et redémarrée lorsqu'elle revient au premier plan. Si le prédicat a rejeté la destination ou la clé actuelle, la vue qui reste active est celle qui est redémarrée. La vue est également arrêtée lorsque l'effet de suivi quitte la composition.

### Désactiver le suivi automatique des vues sur Android {% #disable-automatic-view-tracking-on-android %}

Le SDK Android suit les activités en tant que vues RUM par défaut. Pour éviter de suivre deux fois les mêmes écrans, appelez `useViewTrackingStrategy(null)` sur le générateur de configuration RUM. Cette méthode n'est disponible que dans l'ensemble de sources Android, appelez-la donc depuis le code spécifique à la plateforme :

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

### Vérifier la configuration {% #verify-the-setup %}

Pour vérifier l'intégration, naviguez entre quelques écrans dans votre application sur Android et iOS, puis ouvrez [RUM Explorer][4] et vérifiez qu'une vue apparaît pour chaque destination avec le nom attendu.

[1]: /fr/real_user_monitoring/application_monitoring/kotlin_multiplatform/
[2]: https://kotlinlang.org/docs/multiplatform/compose-navigation-routing.html
[3]: https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html
[4]: https://app.datadoghq.com/rum/explorer
