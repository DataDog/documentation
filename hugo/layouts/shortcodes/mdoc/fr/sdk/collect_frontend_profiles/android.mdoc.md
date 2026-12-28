{% img src="real_user_monitoring/android/android-profiling-ttid.png" alt="Données de profilage Android dans un événement d'indicateur de performance de délai d'affichage initial." style="width:90%;" /%}

Le profilage Android vous aide à identifier et à optimiser les méthodes lentes lors de moments importants des sessions utilisateur. Le profilage Android est basé sur l'[API Android ProfilingManager][1] et échantillonne le processeur de l'appareil pour collecter les piles d'appels de méthodes à partir du processus de l'application.

{% alert level="warning" %}
Seuls les appareils exécutant Android 15 (niveau d'API 35) ou supérieur génèrent des données de profilage. Android 16 (niveau d'API 36) ou supérieur est requis pour générer des traces système ANR.
{% /alert %}

### Prérequis {% #prerequisites %}

- Le profilage Android nécessite la version 3.16.0+ du SDK Android.

### Configuration {% #setup %}

#### Étape 1 - Configurer RUM {% #step-1-set-up-rum %}

Pour commencer à collecter des données, configurez [Mobile RUM for Android][3].

#### Étape 2 - Configurer le taux d'échantillonnage du profilage {% #step-2-configure-the-profiling-sampling-rate %}

Initialisez le SDK RUM et configurez les paramètres `setApplicationLaunchSampleRate` et `setContinuousSampleRate`, qui sont indépendants l'un de l'autre :

- `setApplicationLaunchSampleRate` détermine la fréquence à laquelle le temps jusqu'au premier affichage est profilé (par exemple, 15 signifie que le profilage s'exécute sur 15 lancements sur 100).
- `setContinuousSampleRate` détermine si le délai d'affichage complet, les erreurs « application ne répond pas » (ANR), les tâches longues ou les [Opérations critiques][4] font l'objet d'un profilage (par exemple, 15 signifie que le délai d'affichage complet, les ANR, les tâches longues et les opérations font l'objet d'un profilage dans 15 sessions sur 100).

Les deux taux d'échantillonnage sont appliqués en plus du [taux d'échantillonnage de session RUM][5]. 

{% alert level="danger" %}
Si aucune valeur n'est spécifiée, la valeur par défaut pour `setApplicationLaunchSampleRate` et `setContinuousSampleRate` est de 15 %.
{% /alert %}

```kotlin
  class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
              clientToken = "<CLIENT_TOKEN>",
              env = "<ENV_NAME>",
              variant = "<APP_VARIANT_NAME>"
          ).build()

          Datadog.initialize(this, configuration, trackingConsent)

          // Enable RUM (required for Profiling)
          val rumConfig = RumConfiguration.Builder(applicationId)
              .build()
          Rum.enable(rumConfig)

          // Enable Profiling
          Profiling.enable(
              ProfilingConfiguration.Builder()
                  .setApplicationLaunchSampleRate(15f)
                  .setContinuousSampleRate(15f)
                  .build()
          )
      }
  }
```

{% alert level="warning" %}
Le volume total de profils peut ne pas correspondre au pourcentage configuré dans `setApplicationLaunchSampleRate` ou `setContinuousSampleRate`. Cette variation résulte de [limitations de débit][6] au sein du collecteur de données, notamment la prise en charge du profilage sur les appareils plus anciens et la fréquence de profilage maximale par appareil.
{% /alert %}

L'[API ProfilingManager][7] prend également en charge la désactivation de la limitation de débit dans les versions de débogage.

#### Étape 3 – (Facultatif) Désactiver le profilage ANR avec des traces système {% #step-3-optional-disable-anr-profiling-with-system-traces %}

Sur les appareils exécutant Android 16 (niveau d'API 36) ou supérieur, le SDK enregistre un déclencheur ANR auprès de l'[API ProfilingManager][2]. Lorsque le système détecte un ANR dans votre application, il capture une [trace système][10] de la période précédant l'ANR. Le SDK signale l'ANR comme une erreur RUM et y joint la trace système.

Le profilage ANR avec traces système est activé par défaut et fonctionne indépendamment de `setContinuousSampleRate`. Les traces système sont collectées uniquement pour les sessions suivies par le [taux d'échantillonnage de session RUM][5].

Les traces système aident à diagnostiquer les ANR, généralement causés par une contention entre threads, des opérations d'E/S bloquantes ou des retards de communication interprocessus (IPC), plutôt que par des calculs gourmands en ressources CPU. Une trace système montre les états des threads et les événements au niveau du système au fil du temps, ce qui met en évidence ces causes.

Pour désactiver le profilage ANR avec traces système, ajoutez `enableAnrTrigger(false)` à l'appel `ProfilingConfiguration.Builder()` de l'étape 2 :

```kotlin
  Profiling.enable(
      ProfilingConfiguration.Builder()
          .setApplicationLaunchSampleRate(15f)
          .setContinuousSampleRate(15f)
          .enableAnrTrigger(false)
          .build()
  )
```

{% alert level="info" %}
Le système applique ses propres [limites de fréquence][6] au profilage déclenché par événement, de sorte qu'une trace système n'est pas nécessairement jointe à chaque ANR.
{% /alert %}

### Explorer les données de profilage {% #explore-profiling-data %}

Vous pouvez utiliser l'attribut `@profiling.has_profile` dans Sessions Explorer pour filtrer les événements profilés et examiner quel code a été exécuté et comment il a affecté l'expérience de l'utilisateur. Cette fonctionnalité est disponible pour les sessions, les vues, les erreurs, les tâches longues, les indicateurs de performance et les opérations.

#### Pendant le délai d'affichage initial et le délai d'affichage complet {% #during-the-time-to-initial-display-and-time-to-full-display %}

Les données de profilage du lancement d'une application Android sont jointes aux événements des indicateurs de performance [délai d'affichage initial][8] et [délai d'affichage complet][8] d'une session RUM. Vous pouvez accéder aux profils du délai d'affichage initial et du délai d'affichage complet depuis le panneau latéral de la session, celui de la vue ou directement depuis les panneaux latéraux des indicateurs de performance.

{% img src="real_user_monitoring/android/android-profiling-ttfd.png" alt="Données de profilage Android pour un événement de délai d'affichage complet." style="width:90%;" /%}

Utilisez le **graphe de flammes** pour identifier les méthodes qui consomment le plus de temps CPU pendant le lancement, la **chronologie des threads** pour observer les schémas d'exécution parallèle et le **graphe d'appels** pour retracer les dépendances entre méthodes. Vous pouvez également télécharger les données de profilage pour une analyse externe ou une investigation plus approfondie.

{% img src="real_user_monitoring/android/android-profiling-thread-timeline.png" alt="Données de profilage Android pour le délai d'affichage initial dans la chronologie des threads." style="width:90%;" /%}

#### Lors des erreurs « application ne répond pas » {% #during-application-not-responding-errors %}

Les données de profilage Android sont jointes aux erreurs [« application ne répond pas » (ANR)][9] dans une session RUM. Vous pouvez accéder aux profils des erreurs ANR depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement d'erreur.

{% img src="real_user_monitoring/android/android-profiling-anr-1.png" alt="Données de profilage Android pour une erreur « application ne répond pas », affichant l'onglet System Trace avec une contention de verrou sur le thread principal." style="width:90%;" /%}

Sur les appareils exécutant Android 16 (niveau d'API 36) ou supérieur, les erreurs ANR peuvent également inclure une trace système capturée par le système d'exploitation au moment où l'ANR s'est produit. Utilisez la trace système pour rechercher ce qui a bloqué le thread principal, comme une contention de verrouillage, des E/S ou du travail sur d'autres threads. Pour plus d'informations, consultez la section [Étape 3 - (Facultatif) Désactiver le profilage ANR avec les traces système](#step-3---optional-disable-anr-profiling-with-system-traces).

#### Pendant les tâches longues {% #during-long-tasks %}

Les données de profilage Android sont jointes aux événements de tâches longues dans une session RUM. Vous pouvez accéder aux profils des tâches longues depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement de tâche longue.

{% img src="real_user_monitoring/android/android-profiling-long-task.png" alt="Données de profilage Android pour un événement de tâche longue." style="width:90%;" /%}

#### Pendant les opérations {% #during-operations %}

Les données de profilage Android sont jointes aux événements d'opérations dans une session RUM. Vous pouvez accéder aux profils des opérations depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement d'opération.

{% img src="real_user_monitoring/android/android-profiling-operation.png" alt="Données de profilage Android pour une opération." style="width:90%;" /%}

#### Dans la page Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience.png" alt="Expérience globale de profilage Android." style="width:100%;" /%}

La page Profiling, dans [**Real User Monitoring > Investigate > Profiles**][13], vous permet d'analyser et de comparer les données de profilage entre les sessions en un seul endroit. Utilisez-la pour repérer les tendances au niveau du système, comparer les méthodes les plus gourmandes en ressources et prioriser les optimisations au lieu d'inspecter les sessions profilées une par une. L'expérience guidée vous accompagne dans les étapes suivantes :

1. **Sélectionner une mesure** : Choisissez une mesure de lancement d'application (soit le [délai d'affichage initial][11], soit le [délai d'affichage complet][12]), une tâche longue ou une opération depuis [Opérations critiques][4]. Si vous le souhaitez, filtrez par attributs RUM tels que la version ou le système d'exploitation, ou limitez les résultats à une distribution précise, telle que p95.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_2.png" alt="Étape 2 de l'expérience globale de profilage Android montrant sur quelle mesure se concentrer." style="width:100%;" /%}

2. **Comparer (facultatif)** : Définissez deux groupes à comparer côte à côte — par exemple, différentes versions, types de système d'exploitation ou plages de centiles — pour isoler les différences de performance entre eux.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_3.png" alt="Étape 3 de l'expérience globale de profilage Android montrant comment comparer." style="width:100%;" /%}

3. **Étudier les méthodes les plus lentes** : Examinez quelles méthodes prennent le plus de temps dans le profil agrégé afin de déterminer lesquelles optimiser en priorité. Explorez la hiérarchie des appels pour voir comment ces méthodes sont liées et où le temps est consacré dans la pile d'appels ou, si vous avez choisi de comparer, observez les différences entre les groupes A et B.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4a.png" alt="Étape 4 de l'expérience de profilage agrégé Android montrant les résultats à comparer entre les groupes." style="width:100%;" /%}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4b.png" alt="Étape 4 de l'expérience de profilage agrégé Android montrant une comparaison de graphes en flammes entre les groupes." style="width:100%;" /%}

#### Analyser les données de profilage avec l'IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][14]** : Ouvrez le panneau latéral d'un événement lent, comme un délai d'affichage initial ou complet, une erreur ANR, une tâche longue ou une opération. Demandez ensuite à Bits Chat ce qui a rendu l'événement lent. Sur la page Profiling, demandez à Bits Chat d'identifier les goulots d'étranglement au niveau du système à travers les sessions.
- **[Datadog MCP Server][15]** : Depuis vos agents IA et vos IDE, recherchez des événements RUM et analysez leurs données de profilage. Nécessite l'[`profiling` ensemble d'outils][16].

[1]: https://developer.android.com/topic/performance/tracing/profiling-manager/overview
[2]: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
[3]: /fr/real_user_monitoring/application_monitoring/android
[4]: /fr/real_user_monitoring/track_critical_operations/?tab=android
[5]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[6]: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected#how-rate-limiting-works
[7]: https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode
[8]: /fr/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android
[9]: /fr/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[10]: https://developer.android.com/topic/performance/tracing
[11]: https://developer.android.com/topic/performance/issues/launch-time#time-initial
[12]: https://developer.android.com/topic/performance/issues/launch-time#time-full
[13]: https://app.datadoghq.com/rum/profiling
[14]: /fr/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[15]: /fr/mcp_server/tools/#profiling
[16]: /fr/mcp_server/setup/#toolsets
