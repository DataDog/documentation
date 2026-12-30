<!--
This partial contains SDK performance impact content for the Android SDK.
-->

Utilisez ces benchmarks pour évaluer l'impact du SDK sur le processeur, la mémoire, le temps de démarrage et la taille de votre application.

### Benchmarks d'impact sur les performances {% #performance-impact-benchmarks %}

Pour simuler l'utilisation typique du SDK Datadog, il a été intégré à l'application [Docile-Alligator/Infinity-For-Reddit][1] et un comportement utilisateur typique (défilement du flux, navigation dans les subreddits) a été simulé.

Les modules SDK suivants ont été ajoutés à l'application :

* `dd-sdk-android-logs`
* `dd-sdk-android-trace`
* `dd-sdk-android-rum`
* `dd-sdk-android-okhttp`
* `dd-sdk-android-glide`

Le SDK a été configuré avec les paramètres par défaut.

Le tableau suivant présente les résultats.

| Mesure       | avec SDK                       | sans SDK    |
|-------------------|---------------------------------|----------------|
| Pic d'utilisation du processeur    | 26,8 %                          | 25,2 %          |
| Pic d'utilisation de la mémoire | 432,6 MB                       | 437 MB         |
| Temps de démarrage de l'application  | 243 ms                         | 228,8 ms       |
| Taille de l'APK          | 11 566 506 octets                 | 11 044 045 octets |
| Utilisation du réseau     | 72,5 KB envoyés, 22,9 KB reçus | sans objet            |

Pour plus de détails sur ces benchmarks, consultez la [documentation sur les performances du SDK][2].

### Benchmarks continus {% #continuous-benchmarks %}

Datadog dispose d'une infrastructure interne de benchmarking continu. Il existe un ensemble interne de tests d'interface utilisateur qui s'exécutent sur une application de benchmark dédiée pour chaque modification apportée au SDK. De cette façon, Datadog est en mesure de détecter rapidement les régressions de performance et d'empêcher qu'elles n'atteignent les versions de production.

Consultez le [code source de l'application de benchmark][3].

[1]: https://github.com/Docile-Alligator/Infinity-For-Reddit
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/sample/benchmark
