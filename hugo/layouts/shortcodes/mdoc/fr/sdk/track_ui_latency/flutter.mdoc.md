## Temps de stabilisation réseau {% #time-to-network-settled %}

Le temps de stabilisation réseau (TNS) est calculé automatiquement. Il mesure le temps entre le début d'une vue et l'achèvement de toutes les ressources ayant démarré dans les 0,1 seconde suivant le début de la vue.

Pour personnaliser le seuil, définissez `initialResourceThreshold` (en secondes) dans votre `DatadogRumConfiguration` :

```dart
final rumConfiguration = DatadogRumConfiguration(
  applicationId: '<APPLICATION_ID>',
  initialResourceThreshold: 0.5, // Set threshold to 0.5s
);
```

## Interaction vers la vue suivante {% #interaction-to-next-view %}

L'interaction vers la vue suivante (INV) est calculée automatiquement, à partir de la version 2.11.0 du SDK Flutter. Elle utilise la dernière action d'appui ou de balayage dans la vue précédente survenue dans les 3 secondes précédant le début de la vue actuelle.

## Temps de chargement de la vue {% #view-loading-time %}

Pour notifier le SDK que votre vue a fini de charger, appelez `addViewLoadingTime` sur `DatadogSdk.instance.rum` lorsque votre vue est entièrement chargée et prête à être affichée :

```dart
DatadogSdk.instance.rum?.addViewLoadingTime();
```

Pour remplacer le temps de chargement précédemment calculé pour la vue actuelle, passez `override: true`. Cette API est expérimentale et pourrait changer.

## Temps personnalisés {% #custom-timings %}

Pour mesurer le temps nécessaire à une partie spécifique de votre application, comme l'apparition d'une image principale, utilisez `addTiming` :

```dart
void _onHeroImageLoaded() {
    DatadogSdk.instance.rum?.addTiming("hero_image");
}
```

Pour [créer une mesure](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) à partir d'un temps personnalisé dans l'explorateur RUM, utilisez l'attribut `@view.custom_timings.<timing_name>`.

## Indicateurs clés mobiles {% #mobile-vitals %}

La télémétrie suivante fournit des informations sur les performances de votre application. Les Mobile Vitals sont classés comme médiocres, modérés ou bons. Affichez-les en accédant à {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} et en sélectionnant votre application.

| Mesure | Description |
| --- | --- |
| Fréquence de rafraîchissement | Pour une expérience utilisateur fluide et [sans saccades](https://docs.flutter.dev/perf/ui-performance), votre application doit afficher des images à une fréquence inférieure à 60 Hz. RUM suit la [fréquence de rafraîchissement de l'affichage du thread principal](https://docs.flutter.dev/tools/devtools/performance) de l'application à l'aide des attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. **Remarque :** Les fréquences de rafraîchissement sont normalisées sur une plage de zéro à 60 fps. |
| Rendus lents | Le suivi des rendus lents vous permet de repérer les vues dont le rendu prend plus de 16 ms ou 60 Hz, à l'aide des mêmes attributs de fréquence de rafraîchissement que ci-dessus. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. RUM suit les événements `long task` et enregistre la durée de toute tâche qui prend plus de 100 ms, ce qui vous permet de repérer les vues qui semblent figées pour vos utilisateurs finaux. |
| Application qui ne répond pas | Sur Android, lorsque le thread d'interface utilisateur d'une application est bloqué pendant plus de 5 secondes, une erreur `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) se déclenche. RUM suit les occurrences d'ANR et capture l'intégralité de la trace de pile qui bloque le thread principal lorsqu'il rencontre un ANR. |
| Sessions sans plantage par version | Un [plantage d'application](https://docs.flutter.dev/reference/crash-reporting) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception non gérée ou un signal non géré. RUM suit les rapports de plantage complets et présente les tendances au fil du temps avec [Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter). |
| Ticks CPU par seconde | Une utilisation élevée du CPU affecte l'autonomie de la batterie des appareils de vos utilisateurs. RUM suit les ticks CPU par seconde pour chaque vue et l'utilisation du CPU au cours d'une session. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire | Une utilisation élevée de la mémoire peut entraîner des [plantages par manque de mémoire](https://docs.flutter.dev/perf/best-practices#build-and-display-frames-in-16ms), ce qui nuit à l'expérience utilisateur. RUM suit la quantité de mémoire physique utilisée par votre application en octets pour chaque vue, au cours d'une session. La plage recommandée est <200 Mo pour de bonnes performances et <400 Mo pour des performances modérées. |
| Temps de construction du widget | Il s'agit de la durée nécessaire pour construire l'image sur le thread d'interface utilisateur. Pour des animations fluides, cela ne doit pas dépasser 16 ms pour 60 FPS et 8 ms pour 120 FPS. Des valeurs élevées ici signifient que vous devez chercher à optimiser vos méthodes de construction pour cette vue. Consultez [Control Build Cost](https://docs.flutter.dev/perf/best-practices#control-build-cost) dans la documentation Flutter. |
| Temps de rastérisation | Il s'agit de la durée nécessaire pour rastériser l'image sur le thread de rastérisation. Pour des animations fluides, cela ne doit pas dépasser 16 ms pour 60 FPS et 8 ms pour 120 FPS. Des valeurs élevées ici peuvent signifier que votre vue est complexe à afficher. Consultez [Identifying Problems in the GPU Graph](https://docs.flutter.dev/perf/ui-performance#identifying-problems-in-the-gpu-graph) dans la documentation Flutter. |

### Activer les métriques de performance spécifiques à Flutter {% #enable-flutter-specific-performance-metrics %}

Le temps de construction du widget et le temps de rastérisation ne sont collectés que lorsque vous définissez `reportFlutterPerformance: true` dans `DatadogRumConfiguration`.
