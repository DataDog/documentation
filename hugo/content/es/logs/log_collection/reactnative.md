---
description: Recopile registros de sus aplicaciones móviles React Native.
further_reading:
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: Código fuente
  text: Código fuente de dd-sdk-reactnative
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
title: Log Collection de React Native
---
Envíe registros a Datadog desde sus aplicaciones móviles React Native con la [biblioteca de registro del lado del cliente `dd-sdk-reactnative` de Datadog][1] y aproveche las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Agregue `context` y atributos personalizados adicionales a cada registro enviado.
* Reenvíe las excepciones detectadas de JavaScript.
* Registre las direcciones IP reales de los clientes y los User-Agents.
* Uso de red optimizado con publicaciones automáticas por lotes.

## Configuración {#setup}

1. Instale el paquete `@datadog/mobile-react-native`

Para instalar con NPM, ejecute:

```sh
npm install @datadog/mobile-react-native
```

Para instalar con Yarn, ejecute:

```sh
yarn add @datadog/mobile-react-native
```

Luego instale el pod añadido:

```sh
(cd ios && pod install)
```

   Las versiones `1.0.0-rc5` y superiores requieren que tenga `compileSdkVersion = 31` en la configuración de la aplicación de Android, lo que implica que debe usar la versión 31 de Build Tools, la versión 7 de Android Gradle Plugin y la versión 7 o superior de Gradle. Para modificar las versiones, cambie los valores en el bloque `buildscript.ext` del archivo `build.gradle` de nivel superior de su aplicación. Datadog recomienda usar la versión 0.67 o superior de React Native.

2. Inicialice la biblioteca con el contexto de su aplicación, el consentimiento de seguimiento y el [token de cliente de Datadog][2] y el ID de aplicación generados cuando crea una aplicación RUM en la interfaz de usuario de Datadog (consulte [Introducción a la recopilación de RUM de React Native][6] para obtener más información). Por razones de seguridad, debe usar un token de cliente; no puede usar [claves de API de Datadog][3] para configurar la biblioteca `dd-sdk-reactnative`, ya que quedarían expuestas en el lado del cliente en la aplicación móvil. Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][2]. 

{{< site-region region="us" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US1',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="us3" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US3',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="us5" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US5',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="eu" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'EU1',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="gov" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US1_FED',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}

{{< site-region region="gov2" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US2_FED',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="ap1" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'AP1',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="ap2" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'AP2',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}
{{< site-region region="uk1" >}}

```js
import { DatadogProviderConfiguration } from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'UK1',
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```
{{< /site-region >}}

   
3. Importe el registrador de React Native:

   ```javascript
   import { DdLogs } from '@datadog/mobile-react-native';
   ```

4. Envíe una entrada de registro personalizada directamente a Datadog con una de las siguientes funciones:

    ```javascript
        DdLogs.debug('A debug message.', { customAttribute: 'something' })
        DdLogs.info('Some relevant information ?', { customCount: 42 })
        DdLogs.warn('An important warning…', {})
        DdLogs.error('An error was met!', {})
    ```

    **Note**: All logging methods can have a context object with custom attributes.
   
## Recopilación por lotes {#batch-collection}

Todos los registros se almacenan primero en el dispositivo local en lotes. Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

Los datos en el disco se descartarán automáticamente si se vuelven demasiado antiguos para garantizar que el SDK no utilice demasiado espacio en disco.

## Huella digital de error personalizada {#custom-error-fingerprint}

A partir de la v2.4.2, puede agregar una huella digital personalizada a los registros de error utilizando el argumento `fingerprint`:

```ts
export type LogWithErrorArguments = [
    message: string,
    errorKind?: string,
    errorMessage?: string,
    stacktrace?: string,
    context?: object,
    fingerprint?: string
];
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-reactnative
[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/logs/processing/attributes_naming_convention/
[5]: /es/tagging/
[6]: /es/real_user_monitoring/setup/install/?platform=react_native