## Temps de chargement d'une vue {% #view-loading-time %}

Pour notifier le SDK que votre vue a fini de se charger, appelez `addViewLoadingTime` via `GlobalRumMonitor.get()` lorsque votre vue est entièrement chargée et affichée :

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
    GlobalRumMonitor.get().addViewLoadingTime(overwrite = false)
}
```

Définissez `overwrite` sur `true` pour remplacer le temps de chargement précédemment calculé pour la vue actuelle. Appelez cette méthode une seule fois par vue. Cette API est marquée `@ExperimentalRumApi` et pourrait changer.

## Chronométrages personnalisés {% #custom-timings %}

Pour mesurer le temps nécessaire à une partie spécifique de votre application, comme l'apparition d'une image principale, utilisez `addTiming` :

```kotlin
fun onHeroImageLoaded() {
    GlobalRumMonitor.get().addTiming("hero_image")
}
```

Pour [créer une mesure][1] à partir d'un chronométrage personnalisé dans RUM Explorer, utilisez l'attribut `@view.custom_timings.<timing_name>`.

## Suivre automatiquement les tâches longues {% #automatically-track-long-tasks %}

Les opérations longues effectuées sur le thread principal peuvent avoir un impact sur les performances visuelles et la réactivité de votre application. Pour suivre ces opérations, définissez le seuil de durée au-delà duquel une tâche est considérée comme trop longue.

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

## Indicateurs de performance mobile {% #mobile-vitals %}

Les SDK Android et iOS sous-jacents collectent des indicateurs de performance mobile, tels que le taux de rafraîchissement, l'utilisation du processeur et l'utilisation de la mémoire. Pour connaître les indicateurs de performance mobile collectés sur chaque plateforme, consultez les indicateurs de performance mobile pour [Android](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals) et [iOS](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals).

Pour modifier la fréquence de collecte des indicateurs de performance mobile, utilisez `setVitalsUpdateFrequency` :

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .setVitalsUpdateFrequency(VitalsUpdateFrequency.AVERAGE)
  .build()
```

Les valeurs disponibles sont `FREQUENT`, `AVERAGE`, `RARE` et `NEVER`.

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures
