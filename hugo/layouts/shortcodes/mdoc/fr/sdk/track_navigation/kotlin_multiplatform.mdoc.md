## Suivre automatiquement les vues {% #automatically-track-views %}

### Android {% #android %}

Pour suivre automatiquement vos vues (telles que les activités et les fragments), fournissez une stratégie de suivi lors de l'initialisation. Selon l'architecture de votre application, vous pouvez choisir l'une des stratégies suivantes :

`ActivityViewTrackingStrategy`
: Chaque activité de votre application est considérée comme une vue distincte.

`FragmentViewTrackingStrategy`
: Chaque fragment de votre application est considéré comme une vue distincte.

`MixedViewTrackingStrategy`
: Chaque activité ou fragment de votre application est considéré comme une vue distincte.

`NavigationViewTrackingStrategy`
: Recommandé pour les utilisateurs de la bibliothèque Android Jetpack Navigation. Chaque destination de navigation est considérée comme une vue distincte.

Par exemple, pour définir chaque fragment comme une vue distincte, utilisez la configuration suivante lorsque vous [activez RUM][1] :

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

Pour `ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` ou `MixedViewTrackingStrategy`, vous pouvez filtrer quel `Fragment` ou `Activity` est suivi en tant que vue RUM en fournissant une implémentation `ComponentPredicate` dans le constructeur :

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

**Remarque** : par défaut, la bibliothèque utilise `ActivityViewTrackingStrategy`. Si vous décidez de ne pas fournir de stratégie de suivi des vues, vous devez envoyer manuellement les vues en appelant vous-même les méthodes `startView` et `stopView`.

### iOS {% #ios %}

Pour suivre automatiquement les vues (`UIViewController`s), utilisez la méthode `trackUiKitViews` lors de l'activation de RUM. Par défaut, les vues sont nommées avec le nom de classe du contrôleur de vue. Pour le personnaliser, fournissez votre propre implémentation de `uiKitViewsPredicate` qui est conforme à l'interface `UIKitRUMViewsPredicate`.

À l'intérieur de l'implémentation de `createView(viewController: UIViewController)`, votre application doit décider si une instance `UIViewController` donnée doit démarrer la vue RUM (valeur de retour) ou non (retourner `null`). La valeur `RUMView` renvoyée doit spécifier le `name` et peut fournir des `attributes` supplémentaires pour la vue RUM créée.

Par exemple, vous pouvez configurer le prédicat pour utiliser une vérification de type explicite pour chaque contrôleur de vue dans votre application :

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

Vous pouvez même proposer une solution plus dynamique en fonction de l'architecture de votre application.

**Remarque** : par défaut, le suivi des vues UIKit n'est pas activé.

## Suivre les vues manuellement {% #manually-track-views %}

En plus du [suivi automatique des vues](#automatically-track-views), vous pouvez également suivre manuellement des vues distinctes spécifiques (telles que des activités et des fragments). Arrêtez le suivi lorsque la vue n'est plus visible.

```kotlin
// to start view
GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)

// to stop view
GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
```

Pour les attributs collectés, consultez [Données collectées][2].

[1]: /fr/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
