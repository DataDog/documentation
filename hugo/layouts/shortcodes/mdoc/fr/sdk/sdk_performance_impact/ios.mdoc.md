<!--
This partial contains SDK performance impact content for the iOS SDK.
-->

Utilisez ces benchmarks pour évaluer l'impact du SDK sur le processeur, la mémoire, le temps de démarrage et la taille de votre application.

### Benchmarks d'impact sur les performances {% #performance-impact-benchmarks %}

Pour simuler l'utilisation typique du SDK Datadog, il a été intégré à l'application [Beam][1] et un comportement utilisateur type (défilement du flux, navigation dans les subreddits) a été simulé.

Fonctionnalités du SDK utilisées :
1. Instrumentation RUM de base pour le suivi des vues, des actions et des ressources
2. Journalisation
3. Tracing

Le tableau suivant présente les résultats.

| Mesure       | avec le SDK                        | sans le SDK |
|-------------------|---------------------------------|-------------|
| Pic d'utilisation CPU    | 44 %                             | 40 %         |
| Pic d'utilisation mémoire | 72,4 MB                         | 67,96 MB    |
| Temps de démarrage de l'application  | Aucun impact significatif           | Aucun impact significatif |
| Taille du bundle       | 23,6 MB                         | 22,2 MB     |
| Utilisation réseau     | 21,88 KB envoyés, 1,68 KB reçus | n/a         |

Pour plus de détails sur ces benchmarks, consultez la [documentation sur les performances du SDK][2].

### Benchmarks continus {% #continuous-benchmarks %}

Datadog dispose d'une infrastructure interne de benchmarking continu. Des tests d'interface utilisateur sont exécutés automatiquement sur une application de benchmark à chaque modification du SDK. Cela permet à Datadog de détecter rapidement les régressions de performance et d'éviter qu'elles n'atteignent les versions de production.

Consultez le [code source de l'application de benchmark sur GitHub][3].

[1]: https://github.com/awkward/beam
[2]: https://github.com/DataDog/dd-sdk-ios/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-ios/tree/develop/BenchmarkTests
