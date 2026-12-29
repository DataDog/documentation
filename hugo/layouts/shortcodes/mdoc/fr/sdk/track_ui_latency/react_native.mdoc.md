## Temps jusqu'à la stabilisation du réseau {% #time-to-network-settled %}

Le temps jusqu'à la stabilisation du réseau (TNS) est calculé automatiquement. Il mesure le temps écoulé entre le début d'une vue et l'achèvement de toutes les ressources dont le chargement a commencé dans un délai défini après le début de la vue.

Pour personnaliser le seuil (0,1 seconde par défaut), définissez `initialResourceThreshold` lors de l'initialisation du SDK :

```javascript
DdSdkReactNative.initialize({
    ...
    initialResourceThreshold: 0.5, // Set threshold to 0.5s
})
```

## Temps de chargement de la vue {% #view-loading-time %}

Pour indiquer au SDK que votre vue a fini de charger, appelez `addViewLoadingTime` sur `DdRum` lorsque votre vue est entièrement chargée et prête à être affichée :

```javascript
DdRum.addViewLoadingTime(true);
```

Utilisez le paramètre `overwrite` pour remplacer le temps de chargement précédemment calculé pour la vue actuelle. Cette API est expérimentale.

## Mesures de durée personnalisées {% #custom-timings %}

Pour mesurer la durée d'une partie spécifique de votre application, ajoutez une mesure de durée personnalisée :

```javascript
DdRum.addTiming('<timing-name>');
```

Interaction to Next View n'est pas encore disponible pour le SDK React Native.

## Indicateurs de performance mobile {% #mobile-vitals %}

La télémétrie suivante fournit des informations sur les performances de votre application. Les Mobile Vitals sont classés comme médiocres, modérés ou bons. Affichez-les en accédant à {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} et en sélectionnant votre application.

| Mesure | Description |
| --- | --- |
| Fréquence de rafraîchissement | Pour une expérience utilisateur fluide et [sans saccades](http://jankfree.org/), votre application doit afficher les images à une fréquence inférieure à 60 Hz. RUM suit la [fréquence de rafraîchissement de l'affichage du thread principal](https://reactnative.dev/docs/performance#what-you-need-to-know-about-frames) de l'application à l'aide des attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. **Remarque :** Les taux de rafraîchissement sont normalisés sur une plage de zéro à 60 fps. |
| Fréquence de rafraîchissement JS | RUM suit la fréquence de rafraîchissement de l'affichage du thread JavaScript de l'application à l'aide des attributs de vue `@view.js_refresh_rate.average`, `@view.js_refresh_rate.min` et `@view.js_refresh_rate.max`. |
| Rendus lents | Avec un rendu lent, vous pouvez surveiller quelles vues ont une fréquence d'images moyenne inférieure à 55 fps. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. Celles-ci sont classées comme [images figées](https://firebase.google.com/docs/perf-mon/screen-traces?platform=ios#frozen-frames). RUM suit les événements `long task` et la durée de toute tâche dont l'exécution prend plus de 100 ms. |
| Application ne répond pas | Lorsque le thread UI d'une application est bloqué pendant plus de 5 secondes, une erreur `Application Not Responding` (ANR) se déclenche. RUM suit les occurrences d'ANR et capture l'intégralité de la trace de pile qui bloque le thread principal lorsqu'il rencontre un ANR. |
| Sessions sans plantage par version | Un [plantage de l'application](https://docs.microsoft.com/en-us/appcenter/sdk/crashes/react-native) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception ou un signal non géré. RUM suit les rapports de plantage complets et présente les tendances au fil du temps avec Error Tracking. |
| Cycles de processeur par seconde | Une utilisation élevée du processeur affecte l'[autonomie de la batterie](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) des appareils de vos utilisateurs. RUM suit les cycles de processeur par seconde pour chaque vue et l'utilisation du processeur au cours d'une session. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire | Une utilisation élevée de la mémoire peut entraîner des [plantages par manque de mémoire](https://docs.sentry.io/platforms/apple/guides/ios/configuration/out-of-memory/), ce qui nuit à l'expérience utilisateur. RUM suit la quantité de mémoire physique utilisée par votre application en octets pour chaque vue, au cours d'une session. La plage recommandée est <200 MB pour de bonnes performances et <400 MB pour des performances modérées. |
