<!--
This partial contains advanced configuration instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK RUM iOS, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration de RUM iOS][1].

## Paramètres d'initialisation {% #initialization-parameters %}

**Remarque**: Les options marquées comme non disponibles sur macOS n'existent pas dans les builds macOS du SDK ; leur utilisation dans du code destiné à macOS provoque donc une erreur de build. Pour une solution de contournement, consultez [la prise en charge de macOS][15].

Vous pouvez utiliser les propriétés suivantes dans `Datadog.Configuration` lors de la création de la configuration Datadog pour initialiser la bibliothèque :

`backgroundTasksEnabled`
: Cet indicateur détermine si les méthodes `UIApplication` `beginBackgroundTask(expirationHandler:)` et `endBackgroundTask:` sont utilisées pour effectuer des envois de données en arrière-plan. L'activation de cet indicateur peut augmenter de 30 secondes la durée pendant laquelle l'application fonctionne en arrière-plan. Les tâches sont normalement arrêtées lorsqu'il n'y a aucune donnée à envoyer ou qu'un obstacle empêche l'envoi, comme l'absence de connexion Internet ou une batterie faible. Par défaut, cet indicateur est défini sur `false`. Non disponible sur macOS.

`batchProcessingLevel`
: Le niveau de traitement par lots définit le nombre maximal de lots traités séquentiellement sans délai au cours d'un cycle de lecture et d'envoi de données. La valeur par défaut est `.medium`.

`batchSize`
: Définit la taille souhaitée des lots de données envoyés à Datadog. Cette valeur influe sur la taille et le nombre de requêtes effectuées par le SDK RUM iOS (des lots plus petits signifient plus de requêtes, mais chaque requête est de plus petite taille). Les valeurs disponibles incluent : `.small`, `.medium` et `.large`.

`bundle`
: L'objet bundle qui contient l'exécutable actuel.

`clientToken`
: Soit le jeton client RUM (qui prend en charge RUM, la journalisation et l'APM), soit le jeton client standard (qui prend en charge la journalisation et l'APM).

`encryption`
: Chiffrement des données à utiliser pour la persistance des données sur disque en fournissant un objet conforme au protocole `DataEncryption`.

`env`
: Le nom de l'environnement envoyé à Datadog. Cela peut être utilisé pour filtrer les événements par différents environnements (tels que `staging` ou `production`).

`proxyConfiguration`
: Un attribut de configuration de proxy qui peut être utilisé pour activer un proxy personnalisé afin d'envoyer les données suivies au service d'ingestion de Datadog.

`remoteConfiguration`
: (Facultatif) Une Remote Configuration avec un `id` et un `customURL` facultatif, utilisée pour gérer depuis Datadog les paramètres pris en charge par le SDK. Disponible à partir de la version 3.17.0 du SDK. Pour plus d'informations, consultez [Remote Configuration][10].

`serverDateProvider`
: Une interface de synchronisation NTP personnalisée. Par défaut, le SDK Datadog se synchronise avec des pools NTP dédiés fournis par le [projet NTP Pool][8]. L'utilisation de pools différents ou la définition d'une implémentation `ServerDateProvider` sans opération entraîne une désynchronisation de l'instance du SDK et des serveurs Datadog. Cela peut entraîner des décalages temporels importants dans les sessions RUM ou les traces distribuées.

`service`
: Le nom du service associé aux données envoyées à Datadog. La valeur par défaut est l'identifiant du bundle de l'application.

`site`
: L'endpoint du serveur Datadog vers lequel les données sont envoyées. La valeur par défaut est `.us1`.

`uploadFrequency`
: La fréquence souhaitée d'envoi des données à Datadog. Les valeurs disponibles incluent : `.frequent`, `.average` et `.rare`.

### Configuration RUM {% #rum-configuration %}

Vous pouvez utiliser les propriétés suivantes dans `RUM.Configuration` lors de l'activation de RUM :

`actionEventMapper`
: Définit le rappel de nettoyage des données pour les actions. Cela peut être utilisé pour modifier ou supprimer des événements d'action avant qu'ils ne soient envoyés à Datadog. Pour plus d'informations, consultez [Modifier ou supprimer des événements RUM][3].

`appHangThreshold`
: Définit le seuil de signalement des blocages de l'application. La valeur minimale autorisée pour cette option est de `0.1` secondes. Pour désactiver le signalement, définissez cette valeur sur `nil`. Pour plus d'informations, consultez [Ajouter le signalement des blocages de l'application][7].

`appKitViewsPredicate`
: (macOS uniquement) Active le suivi de `NSViewControllers` en tant que vues RUM. Vous pouvez utiliser l'implémentation par défaut en définissant `DefaultAppKitRUMViewsPredicate` ou implémenter [votre propre `AppKitRUMViewsPredicate`][12] selon les besoins de votre application. Par défaut, ceci est défini sur `nil`.

`applicationID`
: L'identifiant d'application RUM.

`collectAccessibility`
: Détermine si les paramètres d'accessibilité sont collectés et inclus dans les événements de vue RUM. Par défaut, ceci est défini sur `false`. Sur macOS, seuls certains attributs d'accessibilité sont collectés. Consultez [les attributs d'accessibilité de la vue][16].

`customEndpoint`
: Une URL de serveur personnalisée pour l'envoi de données RUM.

`errorEventMapper`
: Le rappel de nettoyage des données pour les erreurs. Il peut être utilisé pour modifier ou supprimer des événements d'erreur avant qu'ils ne soient envoyés à Datadog. Pour plus d'informations, consultez [Modifier ou supprimer des événements RUM][3].

`featureFlags`
: Active ou désactive des comportements spécifiques du SDK. Par exemple, `[.trackScrollAndSwipeActions: false]` désactive le suivi des actions de défilement et de balayage.

`longTaskEventMapper`
: Le rappel de nettoyage des données pour les tâches longues. Il peut être utilisé pour modifier ou supprimer des événements de tâche longue avant qu'ils ne soient envoyés à Datadog. Pour plus d'informations, consultez [Modifier ou supprimer des événements RUM][3].

`longTaskThreshold`
: Le seuil pour le suivi des tâches longues RUM (en secondes). Par défaut, ceci est défini sur `0.1` secondes.

`macOSActionsPredicate`
: (macOS uniquement) Active le suivi des clics utilisateur et des sélections d'éléments de menu en tant qu'actions RUM. Vous pouvez utiliser l'implémentation par défaut en définissant `DefaultMacOSRUMActionsPredicate` ou implémenter [votre propre `MacOSRUMActionsPredicate`][13] selon les besoins de votre application. Par défaut, ceci est défini sur `nil`.

`networkSettledResourcePredicate`
: Le prédicat utilisé pour classer les ressources « initiales » lors du calcul de la métrique temporelle Time-to-Network-Settled (TNS) de la vue.

`nextViewActionPredicate`
: Le prédicat utilisé pour classer la « dernière » action pour le calcul du temps Interaction-to-Next-View (INV).

`onSessionStart`
: (Facultatif) La méthode appelée lorsque RUM démarre la session.

`resourceEventMapper`
: Le rappel de nettoyage des données pour les ressources. Il peut être utilisé pour modifier ou supprimer des événements de ressource avant qu'ils ne soient envoyés à Datadog. Pour plus d'informations, consultez [Modifier ou supprimer des événements RUM][3].

`sessionSampleRate`
: Le taux d'échantillonnage pour les sessions RUM. La valeur `sessionSampleRate` doit être comprise entre `0.0` et `100.0`. Une valeur de `0.0` signifie qu'aucune session n'est envoyée, tandis que `100.0` signifie que toutes les sessions sont envoyées à Datadog. La valeur par défaut est `100.0`. Pour plus d'informations, consultez [Gérer les sessions][9].

`swiftUIActionsPredicate`
: Permet de suivre les interactions SwiftUI en tant qu'actions RUM. Vous pouvez utiliser l'implémentation par défaut en définissant `DefaultSwiftUIRUMActionsPredicate` ou implémenter [votre propre `SwiftUIRUMActionsPredicate`][4] personnalisée pour votre application. Non disponible sur macOS.

`swiftUIViewsPredicate`
: Permet de suivre les vues SwiftUI en tant que vues RUM. Vous pouvez utiliser l'implémentation par défaut en définissant `DefaultSwiftUIRUMViewsPredicate` ou implémenter [votre propre `SwiftUIRUMViewsPredicate`][5] personnalisée pour votre application.

`telemetrySampleRate`
: Le taux d'échantillonnage pour la télémétrie interne du SDK, que Datadog utilise pour surveiller le SDK. Il doit s'agir d'une valeur comprise entre `0` et `100`. Par défaut, cette valeur est définie sur `20`.

`trackAnonymousUser`
: Lorsque cette option est activée, le SDK génère un identifiant utilisateur anonyme unique et non personnel qui est conservé entre les lancements de l'application. Cet identifiant est attaché à chaque session RUM, ce qui vous permet de lier les sessions provenant du même utilisateur/appareil sans collecter de données personnelles. Par défaut, cette valeur est définie sur `true`.

`trackBackgroundEvents`
: Détermine si les événements RUM sont suivis lorsqu'aucune vue n'est active. Par défaut, cette valeur est définie sur `false`. Non disponible sur macOS, où certains événements suivis alors qu'aucune vue n'est active sont conservés dans une vue `NoActiveView` après le démarrage de la première vue. Consultez [Suivre les événements en arrière-plan][14].

`trackFrustrations`
: Détermine si le suivi automatique des frustrations des utilisateurs est activé. Par défaut, cette valeur est définie sur `true`.

`trackMemoryWarnings`
: Détermine si le suivi automatique des avertissements de mémoire est activé. Par défaut, cette valeur est définie sur `true`. Non disponible sur macOS.

`trackSlowFrames`
: Détermine si le SDK suit les images lentes pour les vues. Par défaut, cette valeur est définie sur `true`. Non disponible sur macOS.

`trackWatchdogTerminations`
: Détermine si le SDK doit suivre les arrêts d'application effectués par Watchdog. Le paramètre par défaut est `false`. Non disponible sur macOS.

`uiKitActionsPredicate`
: Active le suivi des interactions utilisateur (appuis) en tant qu'actions RUM. Vous pouvez utiliser l'implémentation par défaut de `predicate` en définissant `DefaultUIKitRUMActionsPredicate` ou implémenter [votre propre `UIKitRUMActionsPredicate`][4] personnalisée pour votre application. Non disponible sur macOS.

`uiKitViewsPredicate`
: Active le suivi de `UIViewControllers` en tant que vues RUM. Vous pouvez utiliser l'implémentation par défaut de `predicate` en définissant `DefaultUIKitRUMViewsPredicate` ou implémenter [votre propre `UIKitRUMViewsPredicate`][5] personnalisée pour votre application. Non disponible sur macOS.

`urlSessionTracking`
: Active le suivi des tâches `URLSession` (requêtes réseau) en tant que ressources RUM. Le paramètre `firstPartyHostsTracing` définit les hôtes classés comme ressources `first-party` (si RUM est activé) et pour lesquels des informations de traçage sont injectées (si la fonctionnalité de traçage est activée). Le paramètre `resourceAttributesProvider` définit une fermeture permettant de fournir des attributs personnalisés pour les ressources interceptées, qui est appelée pour chaque ressource collectée par le SDK RUM iOS. Cette fermeture est appelée avec des informations sur la tâche et peut renvoyer des attributs de ressource personnalisés ou `nil` si aucun attribut ne doit être joint. Le paramètre `disallowList` définit les [modèles d'URL à exclure du suivi][6]. Le paramètre `trackResourceHeaders` configure les en-têtes HTTP capturés pour les ressources. Il est défini sur `.disabled` par défaut. Utilisez `.defaults` pour capturer un ensemble d'en-têtes par défaut.

`viewEventMapper`
: Le rappel de nettoyage des données pour les vues. Cela peut être utilisé pour modifier les événements de vue avant qu'ils ne soient envoyés à Datadog. Pour plus d'informations, consultez [Modifier ou supprimer des événements RUM][3].

`vitalsUpdateFrequency`
: La fréquence préférée pour la collecte des indicateurs vitaux mobiles. Les valeurs disponibles incluent : `.frequent` (toutes les 100 ms), `.average` (toutes les 500 ms) et `.rare` (toutes les 1 s). Définissez sur `nil` pour désactiver la surveillance des indicateurs vitaux.

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter des attributs personnalisés, des informations utilisateur, des informations de compte et d'autres contextes à vos événements RUM, consultez [Enrichir les données RUM][11].

[1]: /fr/real_user_monitoring/setup/install/?platform=ios
[2]: https://app.datadoghq.com/rum/application/create
[3]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios
[4]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#automatically-track-user-interactions
[5]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views
[6]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#exclude-urls-from-rum-resource-tracking
[7]: /fr/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[8]: https://www.ntppool.org/en/
[9]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[10]: /fr/real_user_monitoring/remote_configuration/
[11]: /fr/real_user_monitoring/enrich_rum_data/
[12]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[13]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[14]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[15]: /fr/real_user_monitoring/setup/install/?platform=ios#macos-support
[16]: /fr/real_user_monitoring/setup/data_collected/?platform=ios#view-accessibility-attributes
