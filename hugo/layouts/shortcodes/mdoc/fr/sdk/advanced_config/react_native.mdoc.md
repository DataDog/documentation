<!--
This partial contains advanced configuration instructions for the React Native SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK, suivez les [instructions de configuration dans l'application][1] ou consultez la [documentation de configuration de React Native RUM][2].

## Tests Jest {% #jest-testing %}

Le test d'applications utilisant `'@datadog/mobile-react-native'` peut nécessiter d'effectuer des étapes supplémentaires, car les modules natifs n'existent pas dans les environnements de test.

Datadog fournit des mocks pour le package `'@datadog/mobile-react-native'`. Pour les utiliser avec [Jest][3], ajoutez ce qui suit dans votre fichier de configuration Jest :

```javascript
jest.mock('@datadog/mobile-react-native', () => {
  return require('@datadog/mobile-react-native/jest')
});
```

Le suivi automatisé des interactions, des erreurs et des ressources est désactivé dans vos tests si vous initialisez le SDK avec le composant `DatadogProvider`.

Toutes les méthodes du SDK sont mockées par `jest.fn()`, vous pouvez donc vérifier qu'une méthode du SDK Datadog a été appelée :

```javascript
import { DdLogs } from '@datadog/mobile-react-native';

describe('App', () => {
    it('calls DdLogs.debug on mount', () => {
        renderer.create(<App />);
        expect(DdLogs.debug).toHaveBeenCalledWith('app started');
    });
});
```

Si vous utilisez un exécuteur de test autre que Jest, vous devez créer les mocks pour votre exécuteur de test.

## Paramètres d'initialisation {% #initialization-parameters %}

Vous pouvez spécifier les paramètres suivants dans votre configuration lors de l'initialisation du SDK :

### Configuration principale {% #core-configuration %}

`clientToken`
: Requis  
**Type**: Chaîne  
Un [jeton client Datadog][4].

`env`
: Requis  
**Type**: Chaîne  
L'environnement de l'application, par exemple: prod, pre-prod et staging. Suit les [exigences de syntaxe des tags][5].

`rumConfiguration`
: Optionnel  
**Type**: `RumConfiguration`  
La configuration Datadog RUM. Le RUM est **désactivé par défaut**. Voir [Configuration RUM][21].

`logsConfiguration`
: Optionnel  
**Par défaut**: `undefined`  
**Type**: `LogsConfiguration`  
La configuration Datadog Logs. Logs est **désactivé par défaut**: utilisez une configuration vide `{}` pour l'activer. Voir [Configuration Logs][22].

`traceConfiguration`
: Optionnel  
**Type**: `TraceConfiguration`  
La configuration Datadog Trace. Trace est **désactivée par défaut**: utilisez une configuration vide `{}` pour l'activer. Voir [Configuration Trace][23].

`site`
: Optionnel  
**Type**: Chaîne  
**Par défaut**: `US1`  
[Le paramètre du site Datadog de votre organisation][6].

`service`
: Optionnel  
**Type**: Chaîne  
Le nom du service pour votre application. Suit les [exigences de syntaxe des tags][5].

`verbosity`
: Optionnel  
**Type**: SdkVerbosity  
**Par défaut**: `undefined`  
Niveau de verbosité pour la journalisation interne du SDK. Définissez cette valeur sur `SdkVerbosity.DEBUG` pour déboguer votre implémentation du SDK.

`version`
: Optionnel  
**Type**: Chaîne  
La version de l'application. Par exemple: 1.2.3, 6c44da20 et 2020.02.13. Suit les [exigences de syntaxe des tags][5].

`versionSuffix`
: Optionnel  
**Type**: Chaîne  
Ajoutez un suffixe à la version signalée de l'application. Les caractères acceptés sont les caractères alphanumériques et `_`, `-`, `:`, `.`, `/`. Les autres caractères spéciaux sont convertis en traits de soulignement. Un tiret (`-`) est automatiquement ajouté entre la version et le suffixe. Suit les [exigences de syntaxe des tags][5].

`proxyConfig`
: Optionnel  
**Type**: ProxyConfiguration  
[Configuration du proxy facultative][9].

`uploadFrequency`
: Optionnel  
**Type**: UploadFrequency  
**Par défaut**: `UploadFrequency.AVERAGE`  
Définit la fréquence privilégiée pour l'envoi de lots de données.

`batchSize`
: Optionnel  
**Type**: BatchSize  
**Par défaut**: `BatchSize.MEDIUM`  
Définit la politique du SDK Datadog lors du traitement par lots des données avant leur envoi aux serveurs Datadog. Des lots plus petits signifient des requêtes réseau plus nombreuses mais plus petites, tandis que des lots plus grands signifient des requêtes réseau moins nombreuses mais plus grandes.

### Configuration RUM {% #rum-configuration-react-native %}

`applicationId`
: **Requis**  
**Type**: Chaîne  
L'ID de l'application RUM.

`trackInteractions`
: Optionnel  
**Type**: Booléen  
**Par défaut**: `false`   
Active la collecte automatique des actions des utilisateurs.

`trackResources`
: Optionnel  
**Type**: Booléen  
**Par défaut**: `false`   
Active la collecte des événements liés aux ressources.

`trackErrors`
: Optionnel  
**Type** : Booléen  
**Par défaut** : `false`   
Active la collecte des plantages de React Native.

`trackFrustrations`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true`   
Active la [collecte automatique des frustrations des utilisateurs][7]. Seuls les appuis provoquant une erreur sont pris en charge. Implique `trackInteractions: true`.

`sessionSampleRate`
: facultatif  
**Type** : Nombre  
**Par défaut** : `100`  
Le pourcentage de sessions à suivre : `100` pour toutes, `0` pour aucune. Seules les sessions suivies envoient des événements RUM. Pour plus d'informations, consultez [Gérer les sessions][28].

`resourceTraceSampleRate`
: facultatif  
**Type** : Nombre  
**Par défaut** : `100`  
Le pourcentage de requêtes à tracer : `100` pour toutes, `0` pour aucune. Pour plus d'informations, consultez [Connecter RUM et les traces][8].

`nativeCrashReportEnabled`
: facultatif  
**Type** : Booléen  
**Par défaut** : `false`   
Active le signalement des plantages sur les plateformes natives (iOS, Android).

`nativeLongTaskThresholdMs`
: facultatif  
**Type** : Nombre | false  
**Par défaut** : `200`  
Le seuil de signalement des tâches longues natives, en millisecondes. Le définir sur `0` ou `false` désactive le signalement des tâches longues natives. Les valeurs inférieures à `100` sont augmentées à `100`. Les valeurs supérieures à `5000` sont abaissées à `5000`.

`nativeViewTracking`
: facultatif  
**Type** : Booléen  
**Par défaut** : `false`  
Active le suivi des vues natives. Définissez ce paramètre sur `true` si vous utilisez un système de navigation personnalisé reposant sur des vues natives.

`nativeInteractionTracking`
: facultatif  
**Type** : Booléen  
**Par défaut** : `false`  
Active le suivi des interactions natives. Définissez sur `true` si vous souhaitez suivre les interactions sur les écrans natifs.

`firstPartyHosts`
: facultatif  
**Type** : Liste  
**Par défaut** : `[]`  
Liste des hôtes de vos backends pour lesquels activer le traçage. Pour plus d'informations, consultez [Connecter RUM et les traces][8].

`telemetrySampleRate`
: facultatif  
**Type** : Nombre  
**Par défaut** : `20`  
Les données de télémétrie (telles que les erreurs et les logs de débogage) concernant l'exécution du SDK sont envoyées à Datadog pour détecter et résoudre les problèmes potentiels. Définissez cette option sur `0` pour refuser la collecte de télémétrie.

`longTaskThresholdMs`
: facultatif  
**Type** : Nombre | false  
**Par défaut** : `0`  
Le seuil, en millisecondes, à partir duquel les tâches longues JavaScript sont signalées. Définir cette valeur sur `0` ou `false` désactive le signalement des tâches longues JavaScript. Les valeurs inférieures à `100` sont augmentées à `100`. Les valeurs supérieures à `5000` sont abaissées à `5000`.

`vitalsUpdateFrequency`
: facultatif  
**Type** : VitalsUpdateFrequency  
**Par défaut** : `VitalsUpdateFrequency.AVERAGE`  
Définit la fréquence préférée pour la collecte des indicateurs de performance mobiles.

`trackBackgroundEvents`
: facultatif  
**Type** : Booléen  
**Par défaut** : `false`  
Active le suivi des événements RUM lorsqu'aucune vue RUM n'est active. Par défaut, les événements en arrière-plan ne sont pas suivis. L'activation de cette fonctionnalité peut augmenter le nombre de sessions suivies et avoir un impact sur votre facturation.

`useAccessibilityLabel`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true`  
Détermine si les libellés d'accessibilité sont utilisés pour nommer les actions RUM (la valeur par défaut est true).

`trackNonFatalAnrs`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true` sur Android 29 et versions antérieures, `false` sur Android 30+.  
Active le suivi des ANR non fatals sur Android. Par défaut, le signalement des ANR non fatals sur Android 30+ est désactivé car il créerait trop de bruit par rapport aux ANR fatals. Sur Android 29 et versions antérieures, cependant, le signalement des ANR non fatals est activé par défaut, car les ANR fatals ne peuvent pas être signalés sur ces versions.

`trackWatchdogTerminations`
: facultatif  
**Type** : Booléen  
**Par défaut** : `false`  
Détermine si le SDK doit suivre l'arrêt de l'application par le watchdog sur iOS.

`trackMemoryWarnings`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true`  
Active le suivi des avertissements de mémoire en tant qu'événements RUM sur iOS. Lorsqu'il est activé, le SDK enregistre automatiquement un événement RUM chaque fois que l'application reçoit un avertissement de mémoire de la part du système d'exploitation.

`appHangThreshold`
: facultatif  
**Type** : Nombre  
**Par défaut** : `undefined`  
Le seuil, en secondes, pour les blocages non fatals de l'application sur iOS. Les blocages d'application sont un type d'erreur spécifique à iOS qui survient lorsque l'application ne répond pas pendant trop longtemps. Par défaut, le signalement des blocages d'application est désactivé, mais vous pouvez l'activer et définir votre propre seuil à l'aide de ce paramètre pour surveiller les blocages d'application qui dépassent la durée spécifiée. Définissez le paramètre `appHangThreshold` sur la durée minimale à partir de laquelle vous souhaitez que les blocages d'application soient signalés. Par exemple, saisissez 0.25 pour signaler les blocages durant au moins 250 ms. Consultez [Configurer le seuil de blocage de l'application][20] pour plus de conseils sur la valeur à définir.

`initialResourceThreshold`
: facultatif  
**Type** : Nombre  
**Par défaut** : `0.1` (secondes)  
La durée après le début d'une vue pendant laquelle un événement Resource doit être pris en compte pour calculer le Time to Network-Settled (TNS). Le TNS est calculé à partir de toutes les ressources qui démarrent dans le délai spécifié, exprimé en secondes.

`errorEventMapper`
: facultatif  
**Type** : `ErrorEventMapper`   
**Par défaut** : `null`  
Fonction personnalisée pour modifier les attributs d'un événement d'erreur RUM avant qu'il ne soit envoyé à Datadog.

`actionEventMapper`
: facultatif  
**Type** : `ActionEventMapper`   
**Par défaut** : `null`  
Fonction personnalisée pour modifier les attributs d'un événement d'action RUM avant qu'il ne soit envoyé à Datadog.

`resourceEventMapper`
: facultatif  
**Type** : `ResourceEventMapper`   
**Par défaut** : `null`  
Fonction personnalisée pour modifier les attributs d'un événement de ressource RUM avant qu'il ne soit envoyé à Datadog.

`customEndpoint`
: facultatif  
**Type** : Chaîne  
**Par défaut** : `undefined`  
Définit un serveur personnalisé cible pour RUM.

### Configuration des logs {% #logs-configuration %}

`bundleLogsWithRum`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true`  
Active la corrélation RUM avec les logs (la valeur par défaut est true).

`bundleLogsWithTraces`
: facultatif  
**Type** : Booléen  
**Par défaut** : `true`  
Active la corrélation des traces avec les logs.

`logEventMapper`
: facultatif  
**Type** : `LogEventMapper`   
**Par défaut** : `null`  
Fonction personnalisée pour modifier les attributs d'un événement de log avant qu'il ne soit envoyé à Datadog.

`customEndpoint`
: facultatif  
**Type** : Chaîne  
**Par défaut** : `undefined`  
Définit un serveur personnalisé cible pour les logs.

### Configuration des traces {% #trace-configuration %}

`customEndpoint`
: facultatif  
**Type** : Chaîne  
**Par défaut** : `undefined`  
Définit un serveur personnalisé cible pour les traces.

## Instrumentation manuelle {% #manual-instrumentation %}

Si l'instrumentation automatique ne répond pas à vos besoins, vous pouvez envoyer manuellement des logs et des spans. Pour suivre manuellement les vues, les actions, les erreurs et les ressources, consultez les pages [Suivre la navigation][26], [Suivre les interactions des utilisateurs][27], [Suivre les erreurs][29] et [Suivre les requêtes réseau][24].

### Envoyer des logs {% #send-logs %}

Lorsque vous instrumentez votre code pour envoyer des logs, il peut inclure des détails de type debug, info, warn ou error :

```javascript
DdLogs.debug('Lorem ipsum dolor sit amet…', {});
DdLogs.info('Lorem ipsum dolor sit amet…', {});
DdLogs.warn('Lorem ipsum dolor sit amet…', {});
DdLogs.error('Lorem ipsum dolor sit amet…', {});
```

### Envoyer manuellement des spans {% #manually-send-spans %}

Vous pouvez envoyer des spans manuellement :

```javascript
const spanId = await DdTrace.startSpan('foo', { custom: 42 }, Date.now());
//...
DdTrace.finishSpan(spanId, { custom: 21 }, Date.now());
```

## Initialisation asynchrone {% #initializing-asynchronously %}

Si votre application inclut beaucoup d'animations au démarrage, l'exécution de code pendant ces animations pourrait les ralentir sur certains appareils. Pour différer l'exécution du SDK Datadog React Native pour RUM après le démarrage de toutes les animations en cours, définissez `initializationMode` sur `InitializationMode.ASYNC` dans votre configuration :

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    InitializationMode,
    RumConfiguration
} from '@datadog/mobile-react-native';

const datadogConfiguration = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    initializationMode: InitializationMode.ASYNC,
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>'
    }
);

export default function App() {
    return (
        <DatadogProvider configuration={datadogConfiguration}>
            <Navigation />
        </DatadogProvider>
    );
}
```

Lors de l'initialisation asynchrone du SDK, celui-ci utilise [requestIdleCallback][16] de React Native pour exécuter le code d'initialisation une fois que toutes les animations et le rendu de l'interface utilisateur sont terminés.

Si `requestIdleCallback` n'est pas disponible, le SDK utilise [InteractionManager.runAfterInteractions][17] de React Native pour différer son initialisation.

Toutes les interactions avec le SDK RUM (suivi des vues, actions, traçage des ressources, etc.) sont toujours enregistrées et conservées dans une file d'attente avec une limite de 100 événements.

Les logs ne sont pas enregistrés et l'appel d'une méthode `DdLogs` avant l'initialisation effective pourrait perturber le fonctionnement de la journalisation.

Si vous rencontrez un problème lors de la configuration de l'initialisation asynchrone de Datadog, consultez l'[application d'exemple][18].

## Différer l'initialisation {% #delaying-the-initialization %}

Il peut y avoir des situations où vous souhaitez attendre avant d'initialiser le SDK. Par exemple, lorsque vous souhaitez utiliser une configuration différente en fonction du rôle de l'utilisateur ou récupérer la configuration depuis l'un de vos serveurs.

Dans ce cas, vous pouvez auto-instrumenter votre application dès le début (collecter automatiquement les interactions utilisateur, les ressources XHR et les erreurs) et enregistrer jusqu'à 100 événements RUM et span avant d'initialiser le SDK.

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType
} from '@datadog/mobile-react-native';

const datadogAutoInstrumentation = {
    rumConfiguration: {
        resourceTraceSampleRate: 100,
        trackErrors: true,
        trackInteractions: true,
        trackResources: true,
        firstPartyHosts: [
            {
                match: 'example.com',
                propagatorTypes: [
                    PropagatorType.DATADOG,
                    PropagatorType.TRACECONTEXT
                ]
            }
        ],
    }
};

const initializeApp = async () => {
    const configuration = await fetchDatadogConfiguration(); // Fetches the configuration from one of your servers
    await DatadogProvider.initialize(configuration);
};

export default function App() {
    useEffect(() => initializeApp(), []);

    return (
        <DatadogProvider configuration={datadogAutoInstrumentation}>
            <Navigation />
        </DatadogProvider>
    );
}
```

Votre configuration contient les clés suivantes :

```js
import { ProxyConfiguration, SdkVerbosity, TrackingConsent } from '@datadog/mobile-react-native';

const configuration = {
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENVIRONMENT_NAME>',
    service: 'com.myapp', // Optional: set the reported service name. Default = package name / bundleIdentifier of your Android / iOS app respectively
    version: '1.0.0', // Optional: see overriding the reported version in the documentation. Default = VersionName / Version of your Android / iOS app respectively
    versionSuffix: 'codepush.v3', // Optional: see overriding the reported version in the documentation. Default = undefined
    trackingConsent: TrackingConsent.GRANTED, // Optional: disable collection if user has not granted consent for tracking. Default = TrackingConsent.GRANTED
    verbosity: SdkVerbosity.WARN, // Optional: let the SDK print internal logs (above or equal to the provided level). Default = undefined (no logs)
    proxyConfiguration: new ProxyConfiguration() // Optional: send requests through a proxy. Default = undefined,
    site: 'US1', // Optional: specify Datadog site. Default = 'US1'
    rumConfiguration: {
        applicationId: '<RUM_APPLICATION_ID>',
        sessionSampleRate: 80, // Optional: sample RUM sessions (here, 80% of session will be sent to Datadog). Default = 100%
        nativeViewTracking: true, // Optional: enables tracking of native views. Default = false
        nativeCrashReportEnabled: true, // Optional: enable native crash reports. Default = false
    }
};
```

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter des attributs globaux, suivre les utilisateurs et les comptes, ou modifier et supprimer des événements, consultez [Enrichir les données RUM][30].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /fr/real_user_monitoring/setup/install/?platform=react_native
[3]: https://jestjs.io/
[4]: /fr/account_management/api-app-keys/#client-tokens
[5]: /fr/getting_started/tagging/#define-tags
[6]: /fr/getting_started/site/
[7]: /fr/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[8]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=react_native
[9]: /fr/real_user_monitoring/guide/proxy-mobile-rum-data/
[16]: https://reactnative.dev/docs/global-requestIdleCallback
[17]: https://reactnative.dev/docs/interactionmanager#runafterinteractions
[18]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation-async
[20]: /fr/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting
[21]: #rum-configuration-react-native
[22]: #logs-configuration
[23]: #trace-configuration
[24]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
[26]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[27]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[28]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[29]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[30]: /fr/real_user_monitoring/enrich_rum_data/
