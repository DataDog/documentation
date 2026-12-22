## Modificar eventos de RUM {% #modify-rum-events %}

Para modificar atributos de un evento de RUM antes de que se envíe a Datadog, o para descartar un evento por completo, utilice la API de Event Mappers al configurar el SDK de RUM para React Native:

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

Cada mapper es una función con una firma de `(T) -> T?`, donde `T` es un tipo de evento de RUM concreto. Esto permite cambiar partes del evento antes de que se envíe, o descartar el evento por completo.

Por ejemplo, para ocultar información confidencial de un error de RUM `message`, implemente una función `redacted` personalizada y utilícela en `errorEventMapper`:

```javascript
config.rumConfiguration.errorEventMapper = (event) => {
    event.message = redacted(event.message);
    return event;
};
```

## Descartar eventos de RUM {% #drop-rum-events %}

Devolver `null` desde el mapper de error, recurso o acción descarta el evento por completo; el evento no se envía a Datadog. Los mappers de eventos no están disponibles para eventos de vista, por lo que los eventos de vista no se pueden descartar.

## Atributos modificables {% #modifiable-attributes %}

Dependiendo del tipo de evento, solo se pueden modificar algunas propiedades específicas:

| Tipo de evento    | Clave de atributo            | Descripción                        |
| ------------- | ------------------------- | ----------------------------------- |
| LogEvent      | `logEvent.message`       | Mensaje del registro.                |
|               | `logEvent.context`       | Atributos personalizados del registro.      |
| ActionEvent   | `actionEvent.context`    | Atributos personalizados de la acción.   |
| ErrorEvent    | `errorEvent.message`     | Mensaje de error.                     |
|               | `errorEvent.source`      | Fuente del error.               |
|               | `errorEvent.stacktrace`  | Stacktrace del error.           |
|               | `errorEvent.context`     | Atributos personalizados del error.    |
|               | `errorEvent.timestampMs` | Timestamp del error.            |
| ResourceEvent | `resourceEvent.context`  | Atributos personalizados del recurso. |

Los eventos incluyen contexto adicional:

| Tipo de evento    | Clave de atributo de contexto                            | Descripción                                                             |
| ------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| LogEvent      | `logEvent.additionalInformation.userInfo`        | Contiene la información global del usuario establecida por `DdSdkReactNative.setUserInfo`.        |
|               | `logEvent.additionalInformation.attributes`      | Contiene los atributos globales establecidos por `DdSdkReactNative.addAttributes`. |
| ActionEvent   | `actionEvent.actionContext`                      | [GestureResponderEvent][1] correspondiente a la acción o `undefined`. |
|               | `actionEvent.additionalInformation.userInfo`     | Contiene la información global del usuario establecida por `DdSdkReactNative.setUserInfo`.        |
|               | `actionEvent.additionalInformation.attributes`   | Contiene los atributos globales establecidos por `DdSdkReactNative.addAttributes`. |
| ErrorEvent    | `errorEvent.additionalInformation.userInfo`      | Contiene la información global del usuario establecida por `DdSdkReactNative.setUserInfo`.        |
|               | `errorEvent.additionalInformation.attributes`    | Contiene los atributos globales establecidos por `DdSdkReactNative.addAttributes`. |
| ResourceEvent | `resourceEvent.resourceContext`                  | [XMLHttpRequest][2] correspondiente al recurso o `undefined`.      |
|               | `resourceEvent.additionalInformation.userInfo`   | Contiene la información global del usuario establecida por `DdSdkReactNative.setUserInfo`.        |
|               | `resourceEvent.additionalInformation.attributes` | Contiene los atributos globales establecidos por `DdSdkReactNative.addAttributes`. |

[1]: https://github.com/DefinitelyTyped/DefinitelyTyped/blob/683ec4a2b420ff6bd3873a7338416ad3ec0b6595/types/react-native-side-menu/index.d.ts#L2
[2]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
