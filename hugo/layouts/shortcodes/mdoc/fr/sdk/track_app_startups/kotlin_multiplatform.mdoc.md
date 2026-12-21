## Suivi automatisé {% #automated-tracking %}

Les SDK Android et iOS sous-jacents mesurent automatiquement le temps jusqu'au premier affichage (TTID). Aucune configuration n'est requise pour le TTID.

## Suivi manuel {% #manual-tracking %}

Le temps jusqu'à l'affichage complet (TTFD) n'est pas mesuré automatiquement. Appelez `GlobalRumMonitor.get().reportAppFullyDisplayed()` lorsque votre application atteint sa propre définition de « entièrement affichée ». Seul le premier appel dans une session RUM a un effet.

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onHomeScreenLoaded() {
    GlobalRumMonitor.get().reportAppFullyDisplayed()
}
```

`reportAppFullyDisplayed` est marqué `@ExperimentalRumApi`, vous devez donc l'activer pour l'utiliser.

Si le temps jusqu'à l'affichage complet n'est pas défini, le SDK collecte uniquement le TTID.
