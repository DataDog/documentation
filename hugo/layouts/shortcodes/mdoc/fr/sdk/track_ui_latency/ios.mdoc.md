## Temps de stabilisation du réseau {% #time-to-network-settled %}

Le temps de stabilisation du réseau (TNS) est calculé automatiquement. Il mesure le temps entre le début d'une vue et l'achèvement de toutes les ressources ayant démarré dans les 100 ms suivant le début de la vue.

Pour personnaliser le seuil de 100 ms, définissez `networkSettledResourcePredicate` avec un `TimeBasedTNSResourcePredicate` :

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    networkSettledResourcePredicate: TimeBasedTNSResourcePredicate(
        threshold: 0.5 // Set threshold to 0.5s
    )
  )
)
```

Pour plus de contrôle sur les ressources comptabilisées comme « initiales », implémentez votre propre `NetworkSettledResourcePredicate`.

## Délai entre l'interaction et la vue suivante {% #interaction-to-next-view %}

Le délai entre l'interaction et la vue suivante (INV) est calculé automatiquement. Il utilise la dernière action de tapotement, de clic ou de balayage effectuée dans les 3 secondes précédant le début de la vue.

Pour personnaliser le seuil de 3 secondes, définissez `nextViewActionPredicate` avec un `TimeBasedINVActionPredicate` :

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    nextViewActionPredicate: TimeBasedINVActionPredicate(
        maxTimeToNextView: 5 // Set threshold to 5s
    )
  )
)
```

Pour plus de contrôle sur les interactions comptabilisées comme « dernière interaction », implémentez votre propre `NextViewActionPredicate`.

## Temps de chargement de la vue {% #view-loading-time %}

Pour indiquer au SDK que le chargement de votre vue est terminé, appelez `addViewLoadingTime(overwrite:)` via `RUMMonitor.shared()` lorsque votre vue est entièrement chargée et affichée :

{% tabs %}
{% tab label="Swift" %}

```swift
@_spi(Experimental) import DatadogRUM

RUMMonitor.shared().addViewLoadingTime(overwrite: false)
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addViewLoadingTimeWithOverwrite:false];
```

{% /tab %}
{% /tabs %}

Utilisez `overwrite` pour remplacer le temps de chargement précédemment calculé pour la vue actuelle. Cette API est expérimentale et pourrait changer. En Swift, cela nécessite l'importation de `@_spi(Experimental) import DatadogRUM`.

## Mesures de temps personnalisées {% #custom-timings %}

Pour mesurer le temps nécessaire à une partie spécifique de votre application, comme l'apparition d'une image principale, utilisez `addTiming(name:)` :

{% tabs %}
{% tab label="Swift" %}

```swift
RUMMonitor.shared().addTiming(name: "hero_image")
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addTimingWithName:@"hero_image"];
```

{% /tab %}
{% /tabs %}

Pour [créer une mesure](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) à partir d'une mesure de temps personnalisée dans l'explorateur RUM, utilisez l'attribut `@view.custom_timings.<timing_name>`.

## Comprendre les mesures de temps liées aux performances {% #understanding-performance-timings %}

Toutes les mesures de temps d'une vue sont effectuées par rapport au début de cette vue. Le moment exact où une vue démarre dépend du type d'instrumentation utilisé pour le suivi des vues. Pour plus de détails, consultez [Instrumentation des vues par rapport au cycle de vie de l'application](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle).

## Dépannage {% #troubleshooting %}

Lors de l'utilisation des `TimeBasedTNSResourcePredicate` et `TimeBasedINVActionPredicate` par défaut, les mesures de temps TNS et INV peuvent être absentes dans certains cas :

- `@view.interaction_to_next_view_time` (INV) n'est pas défini pour une vue si aucune action de type appui, clic ou balayage n'a été suivie dans la vue précédente, ou si l'intervalle entre la dernière action de ce type et le début de la vue actuelle dépasse 3 secondes.
- `@view.network_settled_time` (TNS) est indisponible si aucune ressource n'a été suivie pendant la vue, ou si aucune n'a démarré dans les 100 ms initiales de la vue.

Pour maximiser la précision de TNS et INV, envisagez d'ajuster les seuils de temps dans les prédicats par défaut pour les aligner sur le comportement de votre application, ou implémentez des prédicats personnalisés adaptés à vos besoins.

## Indicateurs de performance mobiles {% #mobile-vitals %}

La télémétrie suivante fournit un aperçu des performances de votre application et s'inspire de frameworks tels que [MetricKit d'Apple](https://developer.apple.com/documentation/metrickit). Les Mobile Vitals sont classés comme médiocres, modérés ou bons. Affichez-les en accédant à {% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %} et en sélectionnant votre application.

| Mesure | Description |
| --- | --- |
| | Pour une expérience utilisateur fluide et sans saccades, votre application doit afficher des images à une fréquence inférieure à 60 Hz. RUM suit le taux de rafraîchissement de l'affichage du thread principal de l'application à l'aide des attributs de vue `@view.refresh_rate_average` et `@view.refresh_rate_min`. **Remarque :** Les taux de rafraîchissement sont normalisés sur une plage de zéro à 60 fps. |
| Rendus lents | Avec les rendus lents, vous pouvez surveiller quelles vues prennent plus de 16 ms ou 60 Hz à s'afficher, en utilisant les mêmes attributs de taux de rafraîchissement ci-dessus. |
| Images figées | Les images qui prennent plus de 700 ms à s'afficher apparaissent comme bloquées et ne répondent pas dans votre application. RUM suit les événements `long task` avec la durée pour toute tâche prenant plus de 100 ms à se terminer, vous permettant de surveiller quelles vues semblent figées pour vos utilisateurs finaux. |
| Sessions sans plantage par version | Un [plantage d'application](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs) est signalé en raison d'une fermeture inattendue de l'application, généralement causée par une exception ou un signal non géré. RUM suit les rapports de plantage complets et présente les tendances au fil du temps avec [Error Tracking](/error_tracking/frontend/mobile/ios/). |
| Taux de blocage | Tel que défini par Apple, le taux de blocage d'une application correspond au « nombre de secondes par heure pendant lesquelles l'application ne répond pas, en ne comptant que les périodes d'absence de réponse supérieures à 250 ms. » Pour calculer le taux de blocage de votre application sur Datadog, activez le [rapport de blocage d'application](/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting) et suivez la [section dédiée](/error_tracking/frontend/mobile/ios/?tab=cocoapods#compute-the-hang-rate-of-your-application). |
| Cycles du processeur par seconde | Une utilisation élevée du processeur affecte l'[autonomie de la batterie](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/) des appareils de vos utilisateurs. RUM suit les cycles du processeur par seconde pour chaque vue et l'utilisation du processeur au cours d'une session. La plage recommandée est de moins de 40 pour être considérée comme bonne, et de moins de 60 pour être considérée comme modérée. |
| Utilisation de la mémoire| Une utilisation élevée de la mémoire peut entraîner des [arrêts par le système de surveillance](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting), ce qui nuit à l'expérience utilisateur. RUM suit la quantité de mémoire physique utilisée par votre application en octets pour chaque vue, au cours d'une session. La plage recommandée est <200 Mo pour de bonnes performances et <400 Mo pour des performances modérées. |

**Remarque** : sur macOS, le taux de rafraîchissement et les rendus lents ne sont pas collectés. L'utilisation du processeur et de la mémoire, les tâches longues (images figées), les plantages et les blocages de l'application sont collectés. Les tâches longues qui s'exécutent dans le gestionnaire d'actions d'un clic de souris ne sont pas signalées.

## Séries temporelles de performance {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="Participez à la version préliminaire !" btn_hidden=false %}
Les séries temporelles de performance sont en version préliminaire et la collecte est désactivée par défaut. Pour afficher les séries temporelles dans Datadog, participez à la version préliminaire, puis activez la collecte dans le SDK comme décrit dans la section [Activer la collecte](#enable-collection).
{% /callout %}

Les séries temporelles de performance sont disponibles sur les SDK iOS et Android.

Les indicateurs mobiles standard rapportent l'utilisation de la mémoire en moyenne sur la durée de vie de la vue. Les séries temporelles de performance capturent l'utilisation de la mémoire et du processeur chaque seconde pendant toute la durée de la session, et affichent les résultats sur un graphique interactif dans les [panneaux latéraux](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries) de session, de vue et d'opération.

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="La section Performance Timeseries d'un panneau latéral RUM, affichant un graphique interactif Memory and CPU sur la durée d'une session" style="width:100%;" /%}

Une fois la collecte activée, les séries temporelles sont capturées pour toutes les sessions.

Deux séries sont collectées :

- **Utilisation du processeur** : le pourcentage de la capacité totale du processeur de l'appareil, sur l'ensemble des cœurs, consommé par votre application. La valeur est plafonnée à 100 %, ce qui signifie que tous les cœurs sont entièrement utilisés. Par exemple, une application utilisant entièrement 2 cœurs d'un appareil à 8 cœurs rapporte 25 %. Ceci diffère des cycles processeur par seconde rapportés pour une vue.
- **Mémoire** : la même valeur que le SDK collecte déjà pour les indicateurs de mémoire des vues. Voir [la collecte de la mémoire des vues](/real_user_monitoring/setup/data_collected/?platform=ios#view-memory-collection).

### Activer la collecte {% #enable-collection %}

Les séries temporelles de performance nécessitent le SDK iOS 3.21.0 ou une version ultérieure.

La collecte de séries temporelles utilise une API expérimentale, vous devez donc l'activer explicitement. Définissez la configuration des séries temporelles dans la configuration RUM avant d'activer RUM :

```swift
import DatadogCore
@_spi(Experimental) import DatadogRUM

Datadog.initialize(
    with: Datadog.Configuration(clientToken: "<CLIENT_TOKEN>", env: "<ENV_NAME>"),
    trackingConsent: .granted
)

var rumConfig = RUM.Configuration(applicationID: "<RUM_APPLICATION_ID>")
rumConfig.timeseries = .default // CPU + memory
// or, to collect CPU only:
// rumConfig.timeseries = RUM.Configuration.Timeseries(collectTypes: [.cpu])
RUM.enable(with: rumConfig)
```

**Remarque** : sur watchOS, seule la mémoire est collectée.

Pour désactiver la collecte de séries temporelles, transmettez un ensemble de types vide.

Pour trouver des sessions avec des données de séries temporelles dans [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), filtrez sur `@session.has_timeseries:true`.
