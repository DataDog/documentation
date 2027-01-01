<!--
This partial contains advanced configuration instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK, consultez les [instructions de configuration de Kotlin Multiplatform][1].

## Paramètres d'initialisation {% #initialization-parameters %}

Vous pouvez utiliser les méthodes suivantes dans `Configuration.Builder` lors de la création de la configuration Datadog pour initialiser la bibliothèque :

`useSite(DatadogSite)`
: Bascule les données cibles vers les sites EU, US1, US3, US5, US1_FED, US2_FED, AP1 et AP2.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Définit la taille de chaque lot pour les requêtes envoyées à Datadog.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Définit la fréquence des requêtes effectuées vers les points de terminaison Datadog (si des requêtes sont disponibles).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: Définit le nombre de lots envoyés à chaque cycle d'envoi.

`trackCrashes(Boolean)`
: Vous permet de contrôler si les plantages JVM/iOS sont suivis ou non. La valeur par défaut est `true`.

Vous pouvez utiliser les méthodes suivantes dans `RumConfiguration.Builder` lors de la création de la configuration RUM pour activer les fonctionnalités RUM :

### Méthodes de configuration courantes {% #common-configuration-methods %}

`trackLongTasks(durationThreshold)`
: Active le suivi des tâches prenant plus de `durationThreshold` sur le thread principal en tant que tâches longues dans Datadog. Consultez [Suivi automatique des tâches longues][2] pour plus d'informations.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: Définit la fréquence souhaitée pour la collecte des indicateurs de performance mobile.

`setSessionSampleRate(<sampleRate>)`
: Définit le taux d'échantillonnage des sessions RUM. (Une valeur de 0 signifie qu'aucun événement RUM n'est envoyé. Une valeur de 100 signifie que toutes les sessions sont conservées.) Pour plus d'informations, consultez [Gérer les sessions][3].

`setSessionListener(RumSessionListener)`
: Définit un écouteur à avertir lorsqu'une nouvelle session RUM démarre.

`setTelemetrySampleRate`
: Le taux d'échantillonnage pour la télémétrie interne du SDK utilisée par Datadog. Il doit s'agir d'une valeur comprise entre `0` et `100`. Par défaut, cette valeur est définie sur `20`.

`setViewEventMapper`
: Définit le ViewEventMapper pour le ViewEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du ViewEvent avant la sérialisation.

`setResourceEventMapper`
: Définit l'EventMapper pour le ResourceEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du ResourceEvent avant la sérialisation.

`setActionEventMapper`
: Définit l'EventMapper pour l'ActionEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs de l'ActionEvent avant la sérialisation.

`setErrorEventMapper`
: Définit l'EventMapper pour l'ErrorEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs de l'ErrorEvent avant la sérialisation.

`setLongTaskEventMapper`
: Définit l'EventMapper pour le LongTaskEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du LongTaskEvent avant la sérialisation.

`trackBackgroundEvents`
: Activer/désactiver le suivi des événements RUM lorsqu'aucune activité n'a lieu au premier plan. Par défaut, les événements en arrière-plan ne sont pas suivis. L'activation de cette fonctionnalité peut augmenter le nombre de sessions suivies, et donc le montant de votre facture. Consultez [Suivre les événements en arrière-plan][4].

`trackFrustrations`
: Activer/désactiver le suivi des signaux de frustration.

### Méthodes de configuration Android {% #android-configuration-methods %}

Ces méthodes ne sont accessibles qu'à partir de l'ensemble de sources Android.

`trackNonFatalAnrs(Boolean)`
: Active le suivi des ANR non fatales. Cette fonctionnalité est activée par défaut sur Android API 29 et les versions antérieures, et désactivée par défaut sur Android API 30 et les versions ultérieures.

`trackUserInteractions(Array<ViewAttributesProvider>)`
: Permet de suivre les interactions des utilisateurs (telles que les appuis, le défilement ou le balayage). Ce paramètre vous permet également d'ajouter des attributs personnalisés aux événements d'action RUM en fonction du widget avec lequel l'utilisateur a interagi. Consultez [Suivre les interactions des utilisateurs][7].

`useViewTrackingStrategy(strategy)`
: Définit la stratégie utilisée pour suivre les vues. Consultez [Suivre automatiquement les vues][5] pour plus d'informations.

### Méthodes de configuration iOS {% #ios-configuration-methods %}

`trackUiKitViews(UIKitRUMViewsPredicate)`
: Active le suivi automatique des `UIViewController` en tant que vues RUM. Consultez [Suivre automatiquement les vues][5] pour plus d'informations.

`trackUiKitActions(UIKitRUMActionsPredicate)`
: Active le suivi automatique des événements `UITouch` en tant qu'actions RUM. L'implémentation du prédicat doit renvoyer les paramètres d'action RUM si l'interaction donnée doit être acceptée, ou `null` pour l'ignorer. Par défaut, tous les appuis sont acceptés. Consultez [Suivre les interactions des utilisateurs][7].

`setAppHangThreshold(Long)`
: Active la surveillance des blocages de l'application avec le seuil donné (en millisecondes). Consultez [Ajouter le signalement des blocages de l'application][6] pour plus d'informations.

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter des attributs personnalisés, des informations utilisateur, des informations de compte, des indicateurs de fonctionnalité et plus encore à vos événements RUM, consultez [Enrichir les données RUM][8].

[1]: /fr/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform#automatically-track-long-tasks
[3]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[4]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[5]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#automatically-track-views
[6]: /fr/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[7]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform#automatically-track-user-interactions
[8]: /fr/real_user_monitoring/enrich_rum_data/
