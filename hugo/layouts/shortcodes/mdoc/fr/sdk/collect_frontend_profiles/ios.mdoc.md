**Remarque** : le profilage n'est pas disponible sur macOS.

{% img src="real_user_monitoring/ios/ios-profiling-ttid.png" alt="Données de profilage iOS dans un événement vital lié au délai avant le premier affichage." style="width:90%;" /%}

Le profilage iOS vous aide à identifier et à optimiser les méthodes lentes lors de moments importants des sessions utilisateur. Le profilage iOS est basé sur l'[API du noyau mach][1] et échantillonne périodiquement tous les threads de l'application pour collecter les piles d'appels. 

### Prérequis {% #prerequisites %}

- Le profilage du lancement de l'application nécessite la version 3.6.0+ du SDK iOS.
- Le profilage continu nécessite la version 3.14.0+ du SDK iOS.

### Configuration {% #setup %}

#### Étape 1 - Configurer RUM {% #step-1-set-up-rum %}
Pour commencer à collecter des données, configurez [Mobile RUM for iOS][3].

#### Étape 2 - Configurer le taux d'échantillonnage du profilage {% #step-2-configure-the-profiling-sampling-rate %}

Initialisez le SDK RUM et configurez les paramètres `applicationLaunchSampleRate` et `continuousSampleRate`, qui sont indépendants l'un de l'autre :

- `applicationLaunchSampleRate` détermine la fréquence à laquelle le temps jusqu'au premier affichage est profilé (par exemple, 5 signifie que le profilage est exécuté lors de 5 lancements sur 100).
- `continuousSampleRate` détermine si le temps jusqu'à l'affichage complet, les blocages de l'application, les tâches longues ou les [Opérations critiques][7] sont profilés (par exemple, 5 signifie que, pour 5 sessions sur 100, le temps jusqu'à l'affichage complet, les blocages de l'application, les tâches longues et les opérations sont profilés).

Les deux taux d'échantillonnage sont appliqués en plus du [taux d'échantillonnage de session RUM][4].

Le profilage du lancement de l'application s'applique à partir du lancement suivant après l'appel de `Profiling.enable`. Le SDK stocke le taux d'échantillonnage et le lit avant l'exécution de `main`.

{% alert level="danger" %}
Si aucune valeur n'est spécifiée, la valeur par défaut pour `applicationLaunchSampleRate` et `continuousSampleRate` est de 5 %.
{% /alert %}

```swift
    import DatadogCore
    import DatadogRUM
    import DatadogProfiling

    // Initialize Datadog SDK with your configuration
    Datadog.initialize(
      with: Datadog.Configuration(
        clientToken: "<client token>",  // From Datadog UI
        env: "<environment>",           // for example, "production", "staging"
        service: "<service name>"       // Your app's service name
      ),
      trackingConsent: trackingConsent  // GDPR compliance setting
    )

    // Enable RUM feature
    RUM.enable(
      with: RUM.Configuration(
        applicationID: "<rum application id>"
      )
    )

    // Enable Profiling feature
    Profiling.enable(with:
        Profiling.Configuration(
            applicationLaunchSampleRate: 5.0,
            continuousSampleRate: 5.0
        )
    )
```

### Explorer les données de profilage {% #explore-profiling-data %}

Vous pouvez utiliser l'attribut `@profiling.has_profile` dans l'explorateur de sessions pour filtrer les événements profilés et étudier quel code a été exécuté et comment il a affecté l'expérience utilisateur. Ceci est disponible pour les sessions, les vues, les erreurs, les tâches longues, les indicateurs vitaux et les opérations.

#### Pendant le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet {% #during-the-time-to-initial-display-and-time-to-full-display %}

Les données de profilage du lancement d'application iOS (échantillonnées par `applicationLaunchSampleRate`) sont jointes à l'événement vital [temps jusqu'à l'affichage initial][5] et s'arrêtent au temps jusqu'à l'affichage initial. Le [temps jusqu'à l'affichage complet][5] est profilé uniquement dans les sessions échantillonnées par `continuousSampleRate`. Vous pouvez accéder aux profils pour le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet depuis le panneau latéral de la session, le panneau latéral de la vue ou directement depuis les panneaux latéraux des indicateurs vitaux.

{% img src="real_user_monitoring/ios/ios-profiling-ttfd.png" alt="Données de profilage iOS dans un événement vital de temps jusqu'à l'affichage complet." style="width:90%;" /%}

Utilisez le **graphe en flammes** pour identifier les fonctions qui consomment le plus de temps écoulé pendant le lancement, la **chronologie des threads** pour observer les modèles d'exécution parallèle, et le **graphe d'appels** pour tracer les dépendances des fonctions. Vous pouvez également télécharger les données de profilage pour une analyse externe ou une investigation plus approfondie.

{% img src="real_user_monitoring/ios/ios-profiling-thread-timeline.png" alt="Données de profilage iOS pour le temps jusqu'à l'affichage initial dans une chronologie de thread." style="width:90%;" /%}

#### Pendant les blocages d'application {% #during-application-hangs %}

Les données de profilage iOS sont jointes aux [blocages d'application][6] dans une session RUM. Vous pouvez accéder aux profils des blocages d'application depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement d'erreur.

{% img src="real_user_monitoring/ios/ios-profiling-app-hang.png" alt="Données de profilage iOS dans un événement de blocage d'application." style="width:90%;" /%}

#### Pendant les tâches longues {% #during-long-tasks %}

Les données de profilage iOS sont jointes aux événements de tâches longues dans une session RUM. Vous pouvez accéder aux profils des tâches longues depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement de tâche longue.

{% img src="real_user_monitoring/ios/ios-profiling-long-task.png" alt="Données de profilage iOS dans un événement de tâche longue." style="width:90%;" /%}

#### Pendant les opérations {% #during-operations %}

Les données de profilage iOS sont jointes aux événements d'opérations dans une session RUM. Vous pouvez accéder aux profils des opérations depuis le panneau latéral de la vue ou depuis le panneau latéral de l'événement d'opération.

{% img src="real_user_monitoring/ios/ios-profiling-operation.png" alt="Données de profilage iOS dans un événement d'opération." style="width:90%;" /%}

#### Dans la page Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience.png" alt="Vue d'ensemble des données de profilage iOS agrégées." style="width:100%;" /%}

La page Profiling, dans [**Real User Monitoring > Investigate > Profiles**][8], vous permet d'analyser et de comparer les données de profilage entre les sessions en un seul endroit. Utilisez-la pour repérer des modèles au niveau du système, comparer les méthodes les plus consommatrices et prioriser les optimisations au lieu d'inspecter les sessions profilées une par une. L'expérience guidée vous accompagne dans les étapes suivantes :

1. **Select a measurement** : Choisissez une mesure de lancement d'application (soit le [time to initial display][5], soit le [time to full display][5]), une tâche longue ou une opération issue des [Critical Operations][7]. Vous pouvez éventuellement filtrer par attributs RUM tels que la version ou le système d'exploitation, ou restreindre la recherche à une distribution spécifique telle que le p95.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_2.png" alt="Étape 2 de l'expérience agrégée de profilage iOS montrant sur quelle mesure se concentrer." style="width:100%;" /%}

2. **Compare (Optional)** : Définissez deux groupes à comparer côte à côte, par exemple selon la version, le type de système d'exploitation ou la plage de centiles, afin d'isoler leurs différences de performance.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_3.png" alt="Étape 3 de l'expérience agrégée de profilage iOS montrant comment comparer." style="width:100%;" /%}

3. **Investigate slowest methods** : Examinez les méthodes qui consomment le plus de temps dans le profil agrégé afin de déterminer lesquelles optimiser en priorité. Explorez la hiérarchie des appels pour comprendre les liens entre ces méthodes et voir où le temps d'exécution est consommé dans la pile ou, si vous avez choisi de comparer, pour voir les différences entre le groupe A et le groupe B.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4a.png" alt="Étape 4 de l'expérience agrégée de profilage iOS montrant les résultats à comparer entre les groupes." style="width:100%;" /%}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4b.png" alt="Étape 4 de l'expérience agrégée de profilage iOS montrant une comparaison de graphes en flamme entre les groupes." style="width:100%;" /%}

#### Analyser les données de profilage avec l'IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][9]** : Ouvrez le panneau latéral d'un événement lent, tel qu'un temps jusqu'à l'affichage initial, un temps jusqu'à l'affichage complet, un blocage d'application, une tâche longue ou une opération. Demandez ensuite à Bits Chat ce qui a ralenti l'événement. Sur la page Profiling, demandez à Bits Chat d'identifier les goulots d'étranglement au niveau du système à travers les sessions.
- **[Datadog MCP Server][10]** : Depuis vos agents IA et vos IDE, recherchez des événements RUM et analysez leurs données de profilage. Nécessite l'[ensemble d'outils `profiling`][11].

[1]: https://developer.apple.com/documentation/kernel/mach
[3]: /fr/real_user_monitoring/application_monitoring/ios
[4]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[5]: /fr/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes
[7]: /fr/real_user_monitoring/track_critical_operations/?tab=ios
[8]: https://app.datadoghq.com/rum/profiling
[9]: /fr/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[10]: /fr/mcp_server/tools/#profiling
[11]: /fr/mcp_server/setup/#toolsets
