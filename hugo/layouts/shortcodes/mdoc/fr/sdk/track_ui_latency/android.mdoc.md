## Temps de mise en réseau établi {% #time-to-network-settled %}

Le temps de mise en réseau établi (TNS) est calculé automatiquement. Il mesure le temps entre le début d'une vue et l'achèvement de toutes les ressources ayant démarré dans les 100 ms suivant le début de la vue.

Pour personnaliser le seuil de 100 ms, définissez `setInitialResourceIdentifier()` avec un `TimeBasedInitialResourceIdentifier` :

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.networksettled.TimeBasedInitialResourceIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setInitialResourceIdentifier(TimeBasedInitialResourceIdentifier(500)) // Set threshold to 0.5s
   .build()
```

Pour plus de contrôle sur les ressources comptabilisées comme « initiales », implémentez votre propre `InitialResourceIdentifier`.

## Interaction vers la vue suivante {% #interaction-to-next-view %}

L'interaction vers la vue suivante (INV) est calculée automatiquement. Elle utilise la dernière action de tapotement, de clic ou de balayage survenue dans les 3 secondes précédant le début de la vue.

Pour personnaliser le seuil de 3 secondes, définissez `setLastInteractionIdentifier()` avec un `TimeBasedInteractionIdentifier` :

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.interactiontonextview.TimeBasedInteractionIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setLastInteractionIdentifier(TimeBasedInteractionIdentifier(5000)) // Set threshold to 5s
   .build()
```

Pour plus de contrôle sur les interactions comptabilisées comme « dernière interaction », implémentez votre propre `LastInteractionIdentifier`.

## Temps de chargement de la vue {% #view-loading-time %}

Pour notifier le SDK que votre vue a fini de se charger, appelez `addViewLoadingTime(override=)` via `GlobalRumMonitor` lorsque votre vue est entièrement chargée et affichée :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override = false)
}
```

{% /tab %}
{% tab label="Java" %}

```java
@OptIn(markerClass = ExperimentalRumApi.class)
public void onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override);
}
```

{% /tab %}
{% /tabs %}

Utilisez `override` pour remplacer le temps de chargement précédemment calculé pour la vue actuelle. Cette API est expérimentale et pourrait changer.

## Mesures de durée personnalisées {% #custom-timings %}

Pour mesurer la durée d'une partie spécifique de votre application, comme l'apparition d'une image principale, utilisez `addTiming` :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onHeroImageLoaded() {
      GlobalRumMonitor.get().addTiming("hero_image")
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onHeroImageLoaded() {
   GlobalRumMonitor.get().addTiming("hero_image");
}
```

{% /tab %}
{% /tabs %}

## Suivre automatiquement les tâches longues {% #automatically-track-long-tasks %}

Les opérations de longue durée effectuées sur le thread principal peuvent avoir un impact sur les performances visuelles et la réactivité de votre application. Pour suivre ces opérations, définissez le seuil de durée au-delà duquel une tâche est considérée comme trop longue.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build()
```

Par exemple, pour remplacer la durée `100 ms` par défaut, définissez un seuil personnalisé dans votre configuration.

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build();
```

Par exemple, pour remplacer la durée `100 ms` par défaut, définissez un seuil personnalisé dans votre configuration.

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build();
```

{% /tab %}
{% /tabs %}

## Comprendre les durées liées aux performances {% #understanding-performance-timings %}

Toutes les durées des vues sont mesurées par rapport au début de la vue. Le moment exact où une vue commence dépend du type d'instrumentation utilisé pour le suivi des vues. Pour plus de détails, consultez [Instrumentation des vues par rapport au cycle de vie de l'application](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#views-instrumentation-versus-app-life-cycle).

## Dépannage {% #troubleshooting %}

Lors de l'utilisation des `TimeBasedInitialResourceIdentifier` et `TimeBasedInteractionIdentifier` par défaut, les mesures TNS et INV peuvent être manquantes dans certains cas :

- `@view.interaction_to_next_view_time` (INV) n'est pas défini pour la première vue d'une session si aucune action de type appui, clic ou balayage n'a été suivie dans la vue précédente, ou si l'intervalle entre la dernière action de ce type et le début de la vue actuelle dépasse 3 secondes.
- `@view.network_settled_time` (TNS) n'est pas disponible si aucune ressource n'a été suivie pendant la vue, ou si aucune n'a démarré dans les 100 ms initiales de la vue.

Pour maximiser la précision de TNS et INV, envisagez d'ajuster les seuils de temps dans les prédicats par défaut pour les aligner sur le comportement de votre application, ou implémentez des prédicats personnalisés adaptés à vos besoins.

## Indicateurs de performance mobile {% #mobile-vitals %}

La télémétrie suivante, inspirée de frameworks tels qu'[Android Vitals](https://developer.android.com/topic/performance/vitals), donne un aperçu des performances de votre application. Les Mobile Vitals sont classés comme médiocres, modérés ou bons. Affichez-les en accédant à {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} et en sélectionnant votre application.

| Mesure | Description |
| --- | --- |
| Fréquence de rafraîchissement | Pour une expérience utilisateur fluide et [sans saccades](https://developer.android.com/topic/performance/vitals/render#common-jank), votre application doit produire des images à une fréquence inférieure à 60 Hz. RUM suit la [fréquence de rafraîchissement de l'affichage du thread principal](https://developer.android.com/guide/topics/media/frame-rate) de l'application à l'aide des attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. **Remarque :** Les fréquences de rafraîchissement sont normalisées sur une plage de 0 à 60 images/s. Par exemple, si votre application s'exécute à 100 images/s sur un appareil capable d'afficher 120 images/s, Datadog indique 50 images/s dans {% ui %}Mobile Vitals{% /ui %}. |
| Rendus lents | Vous pouvez surveiller les vues dont le rendu dépasse 16 ms ou dont la fréquence de rafraîchissement est inférieure à 60 Hz, à l'aide des mêmes attributs de fréquence de rafraîchissement que ci-dessus. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. Celles-ci sont classées comme [images figées](https://developer.android.com/topic/performance/vitals/frozen). RUM suit les événements `long task` et la durée de toute tâche qui prend plus de 100 ms, ce qui vous permet de repérer les vues qui semblent figées aux yeux de vos utilisateurs finaux. |
| L'application ne répond pas | Lorsque le thread de l'interface utilisateur d'une application est bloqué pendant plus de 5 secondes, une erreur `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) se produit. RUM suit les occurrences d'ANR et capture l'intégralité de la trace de pile qui bloque le thread principal lorsqu'il rencontre un ANR. |
| Sessions sans plantage par version | Un [plantage d'application](https://developer.android.com/topic/performance/vitals/crash) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception ou un signal non géré. RUM suit les rapports de plantage complets et présente les tendances au fil du temps avec [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=android). |
| Ticks du processeur par seconde | Une utilisation élevée du processeur réduit l'[autonomie de la batterie](https://developer.android.com/topic/performance/power) des appareils de vos utilisateurs. RUM suit les ticks du processeur par seconde pour chaque vue et l'utilisation du processeur au cours d'une session. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire | Une utilisation élevée de la mémoire peut entraîner une erreur [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError), qui provoque le plantage de l'application. RUM suit la quantité de mémoire physique utilisée par votre application en octets pour chaque vue, au cours d'une session. La plage recommandée est <200 Mo pour de bonnes performances et <400 Mo pour des performances modérées. |

## Séries temporelles de performance {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="Rejoignez la version préliminaire !" btn_hidden=false %}
Les séries temporelles de performance sont en version préliminaire et la collecte est désactivée par défaut. Pour afficher les séries temporelles dans Datadog, rejoignez la version préliminaire, puis activez la collecte dans le SDK comme décrit dans la section [Activer la collecte](#enable-collection).
{% /callout %}

Les séries temporelles de performance sont disponibles sur les SDK iOS et Android.

Les indicateurs mobiles standard rapportent l'utilisation de la mémoire en moyenne sur la durée de vie de la vue. Les séries temporelles de performance capturent l'utilisation de la mémoire et du processeur chaque seconde pendant toute la durée de la session, et affichent les résultats sur un graphique interactif dans les [panneaux latéraux](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries) de session, de vue et d'opération.

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="La section Performance Timeseries d'un panneau latéral RUM, affichant un graphique interactif de la mémoire et du processeur sur la durée d'une session" style="width:100%;" /%}

Une fois la collecte activée, les séries temporelles sont capturées pour toutes les sessions.

Deux séries sont collectées :

- **Utilisation du processeur** : le pourcentage de la capacité totale du processeur de l'appareil, sur l'ensemble des cœurs, consommé par votre application. La valeur est plafonnée à 100 %, ce qui signifie que tous les cœurs sont entièrement utilisés. Par exemple, une application utilisant entièrement 2 cœurs d'un appareil à 8 cœurs indique 25 %. Ceci diffère des cycles processeur par seconde rapportés pour une vue.
- **Mémoire** : la même valeur que le SDK collecte déjà pour les indicateurs de mémoire des vues. Voir [la collecte de mémoire des vues](/real_user_monitoring/setup/data_collected/?platform=android#view-memory-collection).

### Activer la collecte {% #enable-collection %}

Les séries temporelles de performance nécessitent le SDK Android 3.16.0 ou une version ultérieure.

La collecte de séries temporelles utilise une API expérimentale, vous devez donc l'activer explicitement. Définissez la configuration des séries temporelles dans la configuration RUM avant d'activer RUM :

```kotlin
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.ExperimentalRumApi
import com.datadog.android.rum.Rum
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.timeseries.TimeseriesConfiguration
import com.datadog.android.rum.timeseries.TimeseriesType

val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>"
).build()
Datadog.initialize(context, configuration, TrackingConsent.GRANTED)

@OptIn(ExperimentalRumApi::class)
val rumConfig = RumConfiguration.Builder("<RUM_APPLICATION_ID>")
    .setTimeseriesConfiguration(TimeseriesConfiguration.DEFAULT) // CPU + memory
    // or, to collect CPU only:
    // .setTimeseriesConfiguration(TimeseriesConfiguration(setOf(TimeseriesType.CPU)))
    .build()
Rum.enable(rumConfig)
```

Pour désactiver la collecte de séries temporelles, transmettez un ensemble de types vide.

Pour trouver des sessions avec des données de séries temporelles dans le [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), filtrez sur `@session.has_timeseries:true`.
