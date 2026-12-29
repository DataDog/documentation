## Suivre les vues automatiquement {% #automatically-track-views %}

{% alert level="info" %}
Si votre application utilise Jetpack Compose, les vues créées avec Compose nécessitent la bibliothèque Compose dédiée. Voir [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose).
{% /alert %}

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

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(FragmentViewTrackingStrategy(...))
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
 .useViewTrackingStrategy(new FragmentViewTrackingStrategy(...))
 .build();
```

{% /tab %}
{% /tabs %}


Pour `ActivityViewTrackingStrategy`, `FragmentViewTrackingStrategy` ou `MixedViewTrackingStrategy`, vous pouvez filtrer les `Fragment` ou `Activity` à suivre en tant que vues RUM en fournissant une implémentation de `ComponentPredicate` dans le constructeur :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(
    ActivityViewTrackingStrategy(
      trackExtras = true,
      componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
      })
    )
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .useViewTrackingStrategy(new ActivityViewTrackingStrategy(
        true,
        new ComponentPredicate<Activity>() {
            @Override
            public boolean accept(Activity component) {
                return true;
            }

            @Override
            public String getViewName(Activity component) {
                return null;
            }
        }
    ))
    .build();
```

{% /tab %}
{% /tabs %}

**Remarque** : par défaut, la bibliothèque utilise `ActivityViewTrackingStrategy`. Pour suivre les vues uniquement manuellement, désactivez le suivi automatique avec `.useViewTrackingStrategy(null)`, puis envoyez les vues en appelant vous-même les méthodes `startView` et `stopView`. Si vous omettez `.useViewTrackingStrategy(null)`, le suivi d'activité par défaut reste activé.

## Suivre les vues manuellement {% #manually-track-views %}

En plus du [suivi automatique des vues](#automatically-track-views), vous pouvez également suivre des vues distinctes spécifiques (telles que les activités et les fragments) lorsqu'elles deviennent visibles et interactives dans le cycle de vie `onResume()`. Arrêtez le suivi lorsque la vue n'est plus visible. Le plus souvent, cette méthode doit être appelée dans le `Activity` ou `Fragment` au premier plan :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)
}

fun onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes);
}

public void onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes);
}
```

{% /tab %}
{% /tabs %}

Pour les attributs collectés, consultez [Données collectées][2].

## Instrumentation des vues par rapport au cycle de vie de l'application {% #views-instrumentation-versus-app-life-cycle %}

Le SDK RUM Android propose diverses stratégies pour [suivre automatiquement les vues](#automatically-track-views) comme les activités, les fragments ou les destinations de navigation. Vous pouvez également suivre les vues manuellement en appelant directement les API RUM. Le moment précis où une vue démarre ou s'arrête dépend de la stratégie de suivi choisie ou de l'instrumentation manuelle :

- Activités (`ActivityViewTrackingStrategy`) : Lorsque vous utilisez cette stratégie, le SDK démarre automatiquement une vue RUM lorsque l'activité passe au premier plan (`onResume`) et l'arrête lorsqu'elle quitte le premier plan (`onPause`).
- Fragments (`FragmentViewTrackingStrategy`) : Chaque `Fragment` de votre application est suivi en tant que vue RUM distincte. Le SDK démarre la vue dans la méthode de cycle de vie `onResume` du Fragment et l'arrête dans `onPause`.
- Mixte (`MixedViewTrackingStrategy`) : Les activités et les fragments deviennent chacun des vues RUM distinctes basées sur leurs événements de cycle de vie respectifs (`onResume` et `onPause`).
- Navigation (`NavigationViewTrackingStrategy`) : Chaque destination de navigation est traitée comme une vue RUM distincte, de sorte que les limites de la vue s'alignent sur les événements de navigation dans votre graphe.
- Suivi manuel des vues : Lorsque vous [effectuez le suivi manuel des vues](#manually-track-views) à l'aide des API `GlobalRumMonitor`, la vue démarre précisément lorsque vous appelez la méthode `startView(...)` et s'arrête lorsque vous appelez la méthode `stopView()`.

Lorsque l'application passe en arrière-plan (par exemple, l'utilisateur appuie sur le bouton d'accueil ou change d'application), RUM arrête automatiquement la vue actuelle. Par conséquent, il n'y a aucune vue active tant que l'application reste en arrière-plan. Comme le modèle de données de RUM nécessite une vue active pour corréler et capturer les événements, tous les événements générés en arrière-plan sont ignorés par défaut. Pour capturer ces événements à la place, consultez la page [Suivi des événements en arrière-plan](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android).

**Remarque** : Si vous effectuez le suivi manuel des vues, vous devez définir si la vue doit être arrêtée lorsque l'application quitte le premier plan.

[1]: /fr/real_user_monitoring/setup/enable_rum/?platform=android
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=android#view-attributes
