<!--
This partial contains advanced configuration instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK Datadog Flutter pour RUM, suivez les [instructions de configuration dans l'application][1] ou consultez la [documentation de configuration de RUM Flutter][2]. Apprenez à configurer [OpenTelemetry avec RUM Flutter](/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#opentelemetry-support). Pour les intégrations avec d'autres bibliothèques Flutter, consultez [Plugins et intégrations supplémentaires][3].

## Paramètres d'initialisation {% #initialization-parameters %}

Vous pouvez spécifier les paramètres suivants dans votre configuration lors de l'initialisation du SDK.

`clientToken`
: Requis  
**Type**: Chaîne  
Un jeton client pour RUM ou la journalisation/APM. Vous pouvez obtenir ce jeton dans Datadog.

`env`
: Requis  
**Type**: Chaîne  
Le nom de l'environnement envoyé à Datadog. Vous pouvez utiliser `env` pour filtrer les événements par environnement (par exemple, `staging` ou `production`).

`site`
: Requis  
**Type**: Enum  
Le site Datadog vers lequel les données sont envoyées. Valeurs d'énumération: `us1`, `us3`, `us5`, `eu1`, `us1Fed`, `ap1` et `ap2`.

`nativeCrashReportEnabled`
: Optionnel  
**Type**: Booléen  
**Par défaut**: `false`  
Active les rapports de plantage natifs.

`service`
: Optionnel  
**Type**: Chaîne  
Le nom du service pour l'application.

`uploadFrequency`
: Optionnel  
**Type** : Enum  
**Par défaut** : `average`  
La fréquence à laquelle le SDK Datadog tente d'envoyer des lots de données. Valeurs d'énumération : `frequent`, `average` et `rare`.

`batchSize`
: Optionnel  
**Type** : Enum  
**Par défaut** : `medium`  
Définit la politique du SDK Datadog pour le traitement par lots des données avant leur envoi aux serveurs Datadog. Des lots plus importants entraînent des requêtes réseau plus volumineuses (mais moins nombreuses). Des lots plus petits entraînent des requêtes réseau plus petites (mais plus nombreuses). Valeurs d'énumération : `small`, `medium` et `large`.

`batchProcessingLevel`
: Optionnel  
**Type** : Enum  
**Par défaut** : `medium`  
Définit le nombre maximal de lots traités séquentiellement sans délai, au sein d'un cycle de lecture et d'envoi. Avec des niveaux plus élevés, davantage de données sont envoyées en un seul cycle d'envoi, et davantage de ressources processeur et de mémoire sont utilisées pour traiter les données. Avec des niveaux plus bas, moins de données sont envoyées en un seul cycle d'envoi, et moins de ressources processeur et de mémoire sont utilisées pour traiter les données. Valeurs d'énumération : `low`, `medium` et `high`.

`version`
: Optionnel  
**Type** : Chaîne  
Le numéro de version de l'application. Comme `version` est un tag Datadog, il doit respecter les règles décrites dans [Defining Tags][4].

`flavor`
: Optionnel  
**Type** : Chaîne  
La variante (flavor) de l'application. Pour la désobfuscation de la trace de pile, cela doit correspondre à la variante définie lors de l'envoi des symboles.

`firstPartyHosts`
: Optionnel  
**Type** : List&lt;String&gt;  
Une liste de hosts propriétaires, utilisée conjointement avec les packages de suivi réseau Datadog. Remplace toute valeur définie dans `firstPartyHostsWithTracingHeaders`. Pour spécifier des en-têtes différents par host, utilisez `firstPartyHostsWithTracingHeaders` à la place.

`firstPartyHostsWithTracingHeaders`
: Optionnel  
**Type** : Map&lt;String, Set&lt;TracingHeaderType&gt;&gt;  
Une carte des hosts propriétaires et des types d'en-têtes de trace que Datadog injecte automatiquement lors des appels de ressources, utilisée conjointement avec les packages de suivi réseau de Datadog. Par exemple :
  ```dart
  final configuration = DatadogConfiguration(
   clientToken: <CLIENT_TOKEN>,
   env: `prod`,
   site: DatadogSite.us1,
   firstPartyHostsWithTracingHeaders: {
    'example.com': {TracingHeaderType.b3},
   },
  );
  ```
  L'énumération `TracingHeaderType` possède les valeurs suivantes :
  - `datadog`: [`x-datadog-*`en-tête][5] de Datadog
  - `b3`: OpenTelemetry B3 [en-tête unique][6]
  - `b3multi`: OpenTelemetry B3 [en-têtes multiples][7]
  - `tracecontext`: W3C [en-tête de contexte de trace][8]

`rumConfiguration`
: Optionnel  
**Type**: Objet  
Voir [la configuration RUM](#rum-configuration-flutter).

### Configuration RUM {% #rum-configuration-flutter %}

Utilisez les paramètres suivants pour la classe `DatadogRumConfiguration`.

`applicationId`
: Requis  
**Type**: Chaîne  
L'ID de l'application RUM.

`sessionSamplingRate`
: Optionnel  
**Type**: Double  
**Par défaut**: `100.0`  
Le taux d'échantillonnage pour les sessions RUM. Doit être compris entre `0.0` (aucun événement RUM n'est envoyé) et `100.0` (tous les événements RUM sont envoyés). Pour plus d'informations, consultez [Gestion des sessions][25].

`traceSampleRate`
: Optionnel  
**Type** : Double  
**Par défaut** : `20.0`  
Le taux d'échantillonnage pour le traçage des ressources. Doit être compris entre `0.0` (aucune ressource n'inclut le traçage APM) et `100.0` (toutes les ressources incluent le traçage APM).

`traceContextInjection`
: Optionnel  
**Type** : Enum  
**Par défaut** : `all`  
La stratégie d'injection du contexte de trace dans les requêtes. Les valeurs Enum peuvent être `all` (injecter le contexte de trace dans toutes les requêtes) ou `sampled` (injecter le contexte de trace uniquement dans les requêtes échantillonnées).

`detectLongTasks`
: Optionnel  
**Type** : Booléen  
**Par défaut** : `true`  
Activer ou désactiver la détection des tâches longues. Cette fonctionnalité tente de détecter lorsqu'une application effectue trop de travail sur l'isolat principal ou le thread natif, ce qui pourrait empêcher votre application de s'afficher avec une fréquence d'images fluide.

`longTaskThreshold`
: Optionnel  
**Type** : Double  
**Par défaut** : `0.1`  
La durée écoulée qui distingue une _tâche longue_, en secondes. Si l'isolat principal prend plus de temps que cette durée pour traiter une microtâche, elle apparaît comme une tâche longue dans Datadog RUM Explorer. Valeur minimale : `0.02`. Sur Flutter Web, qui utilise toujours une valeur de `0.05` secondes, cet argument est ignoré.

`trackFrustrations`
: Optionnel  
**Type** : Booléen  
**Par défaut** : `true`  
Active la [collecte automatique des frustrations des utilisateurs][9].

`vitalUpdateFrequency`
: Optionnel  
**Type** : Enum  
**Par défaut** : `average`  
La fréquence préférée pour la collecte des indicateurs vitaux mobiles. Valeurs d'énumération : `frequent` (100 ms), `average` (500 ms) et `rare` (1000 ms). Pour désactiver la collecte des indicateurs vitaux mobiles, définissez ce paramètre sur `null`.

`reportFlutterPerformance`
: Optionnel  
**Type** : Boolean  
**Par défaut** : `false`  
Active la transmission des métriques de performance propres à Flutter, notamment les temps de build et de rastérisation.

`customEndpoint`
: Optionnel  
**Type** : String  
Un endpoint personnalisé pour l'envoi de données RUM.

`telemetrySampleRate`
: Optionnel  
**Type** : Double  
**Par défaut** : `20.0`  
Le taux d'échantillonnage pour les données de télémétrie, telles que les erreurs et les logs de débogage.

## Suivi depuis les isolats d'arrière-plan {% #tracking-from-background-isolates %}

À partir de la v3, Datadog Flutter SDK permet de surveiller plusieurs isolats, mais la surveillance doit être initialisée depuis l'isolat d'arrière-plan :

Lors de l'initialisation de votre isolat d'arrière-plan, appelez `DatadogSdk.instance.attachToBackgroundIsolate`. Par exemple :

```dart
Future<void> _spawnIsolate() async {
    final receivePort = ReceivePort();
    receivePort.listen((message) {
      //
    });
    await Isolate.spawn(_backgroundWork, receivePort.sendPort);
  }

void _backgroundWork(SendPort port) async {
  await DatadogSdk.instance.attachToBackgroundIsolate();

  // Your background work
}
```

`attachToBackgroundIsolate` doit être appelé **après** l'initialisation de Datadog dans votre isolat principal, sinon l'appel échoue silencieusement et le suivi n'est pas disponible.

Si vous utilisez [Datadog Tracking HTTP Client][10] pour [suivre automatiquement les ressources][23], `attachToBackgroundIsolate` démarre automatiquement le suivi des ressources depuis l'isolat appelant. Cependant, l'utilisation de `Client` du package `http` ou `Dio` nécessite de réinitialiser le suivi HTTP pour ces packages depuis l'isolat d'arrière-plan.

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter des attributs globaux, suivre les utilisateurs et les comptes, ou modifier et supprimer des événements, consultez [Enrichir les données RUM][27].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /fr/real_user_monitoring/setup/install/?platform=flutter
[3]: /fr/real_user_monitoring/setup/additional_plugins/?platform=flutter
[4]: /fr/getting_started/tagging/#defining-tags
[5]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter#how-rum-resources-are-linked-to-traces
[6]: https://github.com/openzipkin/b3-propagation#single-headers
[7]: https://github.com/openzipkin/b3-propagation#multiple-headers
[8]: https://www.w3.org/TR/trace-context/#tracestate-header
[9]: /fr/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter
[10]: https://pub.dev/packages/datadog_tracking_http_client
[23]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[25]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[27]: /fr/real_user_monitoring/enrich_rum_data/
