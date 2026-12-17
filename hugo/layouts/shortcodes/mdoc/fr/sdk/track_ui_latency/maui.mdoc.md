Les mesures Time to Network Settled et Interaction to Next View ne sont pas disponibles pour le SDK .NET MAUI.

## Définir le temps de chargement de la vue {% #set-the-view-loading-time %}

Le SDK peut enregistrer le temps nécessaire pour qu'une vue devienne interactive. Appelez `AddViewLoadingTime` depuis le code de la page qui sait quand la vue est entièrement prête :

```csharp
// Record the view's loading time once
DdRum.AddViewLoadingTime(overwrite: false);
```

Passez `overwrite: true` pour remplacer une valeur précédemment enregistrée pour la même vue.

## Ajouter votre propre mesure de performance {% #add-your-own-performance-timing %}

En plus des attributs par défaut de RUM, vous pouvez mesurer où votre application passe son temps avec l'API `AddTiming`. La mesure de temps est relative au début de la vue RUM actuelle. Par exemple, vous pouvez mesurer le temps nécessaire à l'apparition de votre image principale :

```csharp
void OnHeroImageLoaded()
{
    DdRum.AddTiming("hero_image");
}
```

Une fois la mesure envoyée, elle est accessible en tant que `@view.custom_timings.<timing_name>`, par exemple `@view.custom_timings.hero_image`. Vous devez [créer une mesure](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) avant de pouvoir l'afficher dans les analyses RUM ou dans les dashboards.

## Indicateurs vitaux mobiles {% #mobile-vitals %}

Une application .NET MAUI s'exécute sur l'environnement d'exécution natif Android ou iOS ; RUM affiche donc les indicateurs vitaux mobiles de la plateforme sous-jacente. Les Mobile Vitals sont classés comme médiocres, modérés ou bons. Affichez-les en accédant à {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} et en sélectionnant votre application. Sélectionnez l'onglet qui correspond à la plateforme sur laquelle votre application s'exécute.

{% tabs %}
{% tab label="Android" %}

| Mesure | Description |
| --- | --- |
| Fréquence de rafraîchissement | Pour une expérience utilisateur fluide et [sans saccades](https://developer.android.com/topic/performance/vitals/render#common-jank), votre application doit afficher des images à une fréquence inférieure à 60 Hz. RUM suit la [fréquence de rafraîchissement de l'affichage du thread principal](https://developer.android.com/guide/topics/media/frame-rate) de l'application en utilisant les attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. |
| Rendus lents | Grâce au suivi des rendus lents, vous pouvez repérer les vues dont le rendu prend plus de 16 ms ou dont la fréquence de rafraîchissement est inférieure à 60 Hz, à l'aide des attributs de fréquence de rafraîchissement mentionnés ci-dessus. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. Ces rendus sont classés comme [images figées](https://developer.android.com/topic/performance/vitals/frozen). |
| Application ne répond pas | Lorsque le thread d'interface utilisateur d'une application est bloqué pendant plus de 5 secondes, une erreur `Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) se déclenche. |
| Sessions sans plantage par version | Un [plantage de l'application](https://developer.android.com/topic/performance/vitals/crash) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception ou un signal non géré. |
| Ticks du processeur par seconde | Une utilisation élevée du processeur affecte l'[autonomie de la batterie](https://developer.android.com/topic/performance/power) des appareils de vos utilisateurs. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire | Une utilisation élevée de la mémoire peut entraîner une erreur [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError), ce qui provoque le plantage de l'application. La plage recommandée est <200 Mo pour de bonnes performances et <400 Mo pour des performances modérées. |

{% /tab %}
{% tab label="iOS" %}

| Mesure | Description |
| --- | --- |
| Fréquence de rafraîchissement | Pour une expérience utilisateur fluide et sans saccades, votre application doit afficher des images à une fréquence inférieure à 60 Hz. RUM suit la fréquence de rafraîchissement de l'affichage du thread principal de l'application à l'aide des attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. |
| Rendus lents | Vous pouvez repérer les vues dont le rendu prend plus de 16 ms ou dont la fréquence de rafraîchissement est inférieure à 60 Hz, à l'aide des mêmes attributs de fréquence de rafraîchissement que ci-dessus. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. |
| Sessions sans plantage par version | Un [plantage de l'application](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception ou un signal non géré. |
| Taux de blocage | Tel que défini par Apple, le taux de blocage d'une application correspond au « nombre de secondes par heure pendant lesquelles l'application ne répond pas, en ne comptant que les périodes d'absence de réponse supérieures à 250 ms. » |
| Ticks du processeur par seconde | Une utilisation élevée du processeur affecte l'[autonomie de la batterie](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) des appareils de vos utilisateurs. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire | Une utilisation élevée de la mémoire peut entraîner des terminaisons par le watchdog, ce qui nuit à l'expérience utilisateur. La plage recommandée est <200 MB pour de bonnes performances et <400 MB pour des performances modérées. |

{% /tab %}
{% /tabs %}
