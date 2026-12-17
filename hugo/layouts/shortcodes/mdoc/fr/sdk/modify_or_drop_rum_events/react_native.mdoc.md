## Modifier les événements RUM {% #modify-rum-events %}

Pour modifier les attributs d'un événement RUM avant qu'il ne soit envoyé à Datadog, ou pour supprimer entièrement un événement, utilisez l'API Event Mappers lors de la configuration du SDK RUM React Native :

```javascript
import {
    SdkVerbosity,
    DatadogProvider,
    DatadogProviderConfiguration,
    RumConfiguration,
    LogsConfiguration,
    TraceConfiguration
} from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true, // Track user interactions (such as a tap on buttons).
            trackResources: true, // Track XHR resources
            trackErrors: true, // Track errors
            // RUM Event Mappers
            errorEventMapper: (event) => event,
            resourceEventMapper: (event) => event,
            actionEventMapper: (event) => event
        },

        // Log Event Mappers
        logsConfiguration: {
            logEventMapper: (event) => event
        },

        traceConfiguration: {}
    }
)
```

Chaque mapper est une fonction avec une signature de `(T) -> T?`, où `T` est un type d'événement RUM concret. Cela permet de modifier des parties de l'événement avant qu'il ne soit envoyé, ou de supprimer entièrement l'événement.

Par exemple, pour masquer des informations sensibles d'une erreur RUM `message`, implémentez une fonction `redacted` personnalisée et utilisez-la dans `errorEventMapper` :

```javascript
config.rumConfiguration.errorEventMapper = (event) => {
    event.message = redacted(event.message);
    return event;
};
```

## Supprimer les événements RUM {% #drop-rum-events %}

Si le mapper d'erreur, de ressource ou d'action renvoie `null`, l'événement est entièrement supprimé et n'est pas envoyé à Datadog. Les mappers d'événements ne sont pas disponibles pour les événements de vue ; ceux-ci ne peuvent donc pas être supprimés.

## Attributs modifiables {% #modifiable-attributes %}

Selon le type d'événement, seules certaines propriétés spécifiques peuvent être modifiées :

| Type d'événement    | Clé d'attribut            | Description                        |
| ------------- | ------------------------- | ----------------------------------- |
| LogEvent      | `logEvent.message`       | Message du log.                |
|               | `logEvent.context`       | Attributs personnalisés du log.      |
| ActionEvent   | `actionEvent.context`    | Attributs personnalisés de l'action.   |
| ErrorEvent    | `errorEvent.message`     | Message d'erreur.                     |
|               | `errorEvent.source`      | Source de l'erreur.               |
|               | `errorEvent.stacktrace`  | Trace de la pile d'appels de l'erreur.           |
|               | `errorEvent.context`     | Attributs personnalisés de l'erreur.    |
|               | `errorEvent.timestampMs` | Horodatage de l'erreur.            |
| ResourceEvent | `resourceEvent.context`  | Attributs personnalisés de la ressource. |

Les événements incluent un contexte supplémentaire :

| Type d'événement    | Clé d'attribut de contexte                            | Description                                                             |
| ------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| LogEvent      | `logEvent.additionalInformation.userInfo`        | Contient les informations utilisateur globales définies par `DdSdkReactNative.setUserInfo`.        |
|               | `logEvent.additionalInformation.attributes`      | Contient les attributs globaux définis par `DdSdkReactNative.addAttributes`. |
| ActionEvent   | `actionEvent.actionContext`                      | [GestureResponderEvent][1] correspondant à l'action ou `undefined`. |
|               | `actionEvent.additionalInformation.userInfo`     | Contient les informations utilisateur globales définies par `DdSdkReactNative.setUserInfo`.        |
|               | `actionEvent.additionalInformation.attributes`   | Contient les attributs globaux définis par `DdSdkReactNative.addAttributes`. |
| ErrorEvent    | `errorEvent.additionalInformation.userInfo`      | Contient les informations utilisateur globales définies par `DdSdkReactNative.setUserInfo`.        |
|               | `errorEvent.additionalInformation.attributes`    | Contient les attributs globaux définis par `DdSdkReactNative.addAttributes`. |
| ResourceEvent | `resourceEvent.resourceContext`                  | [XMLHttpRequest][2] correspondant à la ressource ou `undefined`.      |
|               | `resourceEvent.additionalInformation.userInfo`   | Contient les informations utilisateur globales définies par `DdSdkReactNative.setUserInfo`.        |
|               | `resourceEvent.additionalInformation.attributes` | Contient les attributs globaux définis par `DdSdkReactNative.addAttributes`. |

[1]: https://github.com/DefinitelyTyped/DefinitelyTyped/blob/683ec4a2b420ff6bd3873a7338416ad3ec0b6595/types/react-native-side-menu/index.d.ts#L2
[2]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
