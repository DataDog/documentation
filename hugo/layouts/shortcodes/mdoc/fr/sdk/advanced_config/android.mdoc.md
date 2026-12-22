<!--
This partial contains advanced configuration instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK, consultez les [instructions de configuration Android][1].

## Paramètres d'initialisation {% #initialization-parameters %}

Vous pouvez utiliser les méthodes suivantes dans `Configuration.Builder` lors de la création de la configuration Datadog pour initialiser la bibliothèque :

`setFirstPartyHosts()`
: Définit les hôtes pour lesquels le tracing est activé et dont les ressources RUM sont classées comme `first-party`. Chaque entrée accepte un nom de host simple (par exemple, `"example.com"`) ou un modèle à caractère générique avec un seul `*` (par exemple, `"*.example.com"`) ; le caractère générique doit cibler un sous-domaine d'un domaine enregistrable, les modèles tels que `"*.com"` sont donc écartés. **Remarque**: Si vous définissez des types d'en-têtes de tracing personnalisés dans la configuration Datadog et que vous utilisez un tracer enregistré avec `GlobalTracer`, assurez-vous que les mêmes types d'en-têtes de tracing sont définis pour le SDK utilisé.

`useSite(DatadogSite)`
: Bascule les données cibles vers les sites EU1, US1, US3, US5, US1_FED, US2_FED, AP1 et AP2.

`setRemoteConfigurationId(String)`
: Définit l'ID Remote Configuration de votre application RUM, afin que vous puissiez mettre à jour les paramètres SDK pris en charge depuis Datadog sans déployer une nouvelle version de votre application. Consultez [RUM Remote Configuration][10].

`setFirstPartyHostsWithHeaderType`
: Définit la liste des hôtes internes et spécifie le type d'en-têtes HTTP utilisés pour le tracing distribué. Chaque entrée accepte un nom de host simple (par exemple, `"example.com"`) ou un modèle à caractère générique avec un seul `*` (par exemple, `"*.example.com"`) ; le caractère générique doit cibler un sous-domaine d'un domaine enregistrable, les modèles tels que `"*.com"` sont donc écartés.

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Définit la taille de chaque lot pour les requêtes envoyées à Datadog.

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Définit la fréquence des requêtes effectuées vers les endpoints Datadog (si des requêtes sont disponibles).

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: Définit le nombre de lots envoyés à chaque cycle d'envoi.

`setAdditionalConfiguration`
: Vous permet de fournir des valeurs de configuration supplémentaires qui peuvent être utilisées par le SDK.

`setProxy`
: Active un proxy personnalisé pour l'envoi des données suivies au point de collecte de Datadog.

`setEncryption(Encryption)`
: Définissez une fonction de chiffrement appliquée aux données stockées localement sur l'appareil.

`setPersistenceStrategyFactory`
: Vous permet d'utiliser une stratégie de persistance personnalisée.

`setCrashReportsEnabled(Boolean)`
: Permet de contrôler si les plantages de la JVM sont suivis ou non. La valeur par défaut est `true`.

`setBackpressureStrategy(BackPressureStrategy)`
: Définissez la stratégie que le SDK utilise lors du traitement de gros volumes de données et lorsque les files d'attente internes sont pleines.

Vous pouvez utiliser les méthodes suivantes dans `RumConfiguration.Builder` lors de la création de la configuration RUM pour activer les fonctionnalités RUM :

`trackUserInteractions(Array<ViewAttributesProvider>)`
: Active le suivi des interactions des utilisateurs (telles que les appuis, le défilement ou le balayage). Le paramètre vous permet également d'ajouter des attributs personnalisés aux événements d'action RUM en fonction du widget avec lequel l'utilisateur a interagi. Voir [Suivre les interactions des utilisateurs][8].

`disableUserInteractionTracking`
: Désactive le suivi automatique des interactions utilisateur.

`useViewTrackingStrategy(strategy)`
: Définit la stratégie utilisée pour suivre les vues. Consultez [Suivi automatique des vues][2] pour plus d'informations.

`trackLongTasks(durationThreshold)`
: Active le suivi des tâches prenant plus de `durationThreshold` sur le thread principal en tant que tâches longues dans Datadog. Consultez [Suivi automatique des tâches longues][3] pour plus d'informations.

`trackNonFatalAnrs(Boolean)`
: Active le suivi des ANR non fatals. Ceci est activé par défaut sur Android API 29 et inférieur, et désactivé par défaut sur Android API 30 et supérieur.

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: Définit la fréquence privilégiée de collecte des indicateurs de performance mobile.

`setSessionSampleRate(<sampleRate>)`
: Définit le taux d'échantillonnage des sessions RUM. (Une valeur de 0 signifie qu'aucun événement RUM n'est envoyé. Une valeur de 100 signifie que toutes les sessions sont conservées.) Pour plus d'informations, consultez [Gérer les sessions][4].

`setSessionListener(RumSessionListener)`
: Définit un écouteur pour être averti lorsqu'une nouvelle session RUM démarre.

`setTelemetrySampleRate`
: Le taux d'échantillonnage de la télémétrie interne du SDK utilisée par Datadog. Il doit s'agir d'une valeur comprise entre `0` et `100`. Par défaut, il est défini sur `20`.

`setViewEventMapper`
: Définit le ViewEventMapper pour le RUM ViewEvent. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du ViewEvent avant la sérialisation.

`setResourceEventMapper`
: Définit l'EventMapper pour le RUM ResourceEvent. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du ResourceEvent avant la sérialisation.

`setActionEventMapper`
: Définit l'EventMapper pour le RUM ActionEvent. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs de l'ActionEvent avant la sérialisation.

`setErrorEventMapper`
: Définit l'EventMapper pour le RUM ErrorEvent. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs de l'ErrorEvent avant la sérialisation.

`setInitialResourceIdentifier`
: Définit un identifiant personnalisé pour les ressources réseau initiales utilisées dans le calcul de la durée [Time-to-Network-Settled][5] (TNS) de la vue.

`setLastInteractionIdentifier`
: Définit un identifiant personnalisé pour la dernière interaction de la vue précédente, utilisée dans le calcul de la durée [Interaction-to-Next-View][6] (INV).

`setLongTaskEventMapper`
: Définit l'EventMapper pour le LongTaskEvent RUM. Vous pouvez utiliser cette implémentation d'interface pour modifier les attributs du LongTaskEvent avant la sérialisation.

`trackBackgroundEvents`
: Activez ou désactivez le suivi des événements RUM lorsqu'aucune activité n'a lieu au premier plan. Par défaut, les événements en arrière-plan ne sont pas suivis. L'activation de cette fonctionnalité peut augmenter le nombre de sessions suivies, et donc votre facturation. Voir [Suivre les événements en arrière-plan][7].

`trackFrustrations`
: Activez ou désactivez le suivi des signaux de frustration.

`useCustomEndpoint`
: Utilisez RUM pour cibler un serveur personnalisé.

`trackAnonymousUser`
: Lorsque cette option est activée, le SDK génère un identifiant utilisateur anonyme unique et non personnel qui est conservé entre les lancements de l'application. Cet identifiant est attaché à chaque session RUM, vous permettant de lier les sessions provenant du même utilisateur/appareil sans collecter de données personnelles. Par défaut, ceci est défini sur `true`.

`collectAccessibility`
: Détermine si les paramètres d'accessibilité sont collectés et inclus dans les événements de vue RUM. Par défaut, ceci est défini sur `false`.

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter des attributs personnalisés, des informations utilisateur, des informations de compte, des indicateurs de fonctionnalité et plus encore à vos événements RUM, consultez [Enrichir les données RUM][9].

[1]: /fr/real_user_monitoring/setup/install/?platform=android
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#automatically-track-long-tasks
[4]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[5]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#time-to-network-settled
[6]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#interaction-to-next-view
[7]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[8]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#automatically-track-user-interactions
[9]: /fr/real_user_monitoring/enrich_rum_data/
[10]: /fr/real_user_monitoring/remote_configuration/
