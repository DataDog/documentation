---
aliases:
- /es/real_user_monitoring/reactnative/codepush
- /es/real_user_monitoring/reactnative-codepush/
- /es/real_user_monitoring/mobile_and_tv_monitoring/setup/codepush
- /es/real_user_monitoring/mobile_and_tv_monitoring/codepush/setup
description: Aprenda a usar un módulo de React Native del lado del cliente para interactuar
  con Appcenter Codepush y Datadog.
further_reading:
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: Código fuente
  text: Código fuente de dd-sdk-reactnative
- link: real_user_monitoring/reactnative/
  tag: Documentación
  text: Aprenda sobre el monitoreo de React Native
title: Configuración de CodePush
---
## Descripción general {#overview}

Habilite React Native Crash Reporting y Error Tracking para obtener informes completos de fallos y tendencias de errores con Real User Monitoring.

Cada vez que lance una nueva versión de [CodePush][1] para su aplicación de React Native, debe cargar los mapas de origen a Datadog para desminificar los errores.

Datadog recomienda usar `@datadog/mobile-react-native-code-push` en su aplicación y el comando `react-native codepush` de [datadog-ci][3] para cargar sus mapas de origen. Esto asegura que `version` sea consistente tanto en los fallos reportados como en los mapas de origen cargados.

Si experimenta algún problema al configurar el SDK de Datadog con codepush, puede ver nuestra [aplicación de ejemplo][6] como referencia.

## Configuración {#setup}

Consulte los [pasos de instalación de Monitoreo de React Native][2] para instalar `@datadog/mobile-react-native`.

Luego, instale `@datadog/mobile-react-native-code-push`.

Para instalar con NPM, ejecute:

```sh
npm install @datadog/mobile-react-native-code-push
```

Para instalar con Yarn, ejecute:

```sh
yarn add @datadog/mobile-react-native-code-push
```

### Inicialización con DdSdkReactNative.initialize {#initializing-with-ddsdkreactnativeinitialize}

Reemplace `DdSdkReactNative.initialize` por `DatadogCodepush.initialize` en su código:

```js
import { CoreConfiguration } from 'expo-datadog';

const config = new CoreConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    trackingConsent,
    {
        site: 'US1', // Optional: Select your Datadog website ("US1", "US3", "US5", "EU1", "AP1", "AP2", "US1_FED", or "US2_FED"). Default is "US1".
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            trackInteractions: true, // Track user interactions (set to false if using Error Tracking only)
            trackResources: true, // Track XHR resources (set to false if using Error Tracking only)
            trackErrors: true, // Track errors
            sessionSampleRate: 80, // Optional: Sample sessions, for example: 80% of sessions are sent to Datadog. Default is 100%.
            nativeCrashReportEnabled: true // Optional: Enable or disable native crash reports.
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
)

await DatadogCodepush.initialize(config);
```

### Inicialización con DatadogProvider {#initializing-with-datadogprovider}

Reemplace `DatadogProvider` por `DatadogCodepushProvider` en su componente App:

```js
import { DatadogCodepushProvider } from '@datadog/mobile-react-native-code-push';

export default function App() {
    return (
        <DatadogCodepushProvider configuration={datadogConfiguration}>
            <Navigation />
        </DatadogCodepushProvider>
    );
}
```

Como obtener la versión de CodePush es un paso asincrónico que debe realizarse antes de inicializar el SDK de Datadog React Native para RUM, no hay diferencia entre `InitializationMode.SYNC` y `InitializationMode.ASYNC` al usar `DatadogCodepushProvider`.

## Cargar mapas de origen de CodePush {#upload-codepush-source-maps}

Instale [`@datadog/datadog-ci`][3] como una dependencia de desarrollo en su proyecto.

Para instalarlo con NPM:

```sh
npm install @datadog/datadog-ci --save-dev
```

Para instalarlo con Yarn:

```sh
yarn add -D @datadog/datadog-ci
```

Cree un archivo `datadog-ci.json` ignorado por git en la raíz de su proyecto que contenga su clave de API y el sitio de Datadog (si no es `datadoghq.com`):

```json
{
    "apiKey": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "site": "datadoghq.eu"
}
```

También puede exportarlos como variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE`.

Al lanzar un nuevo paquete de CodePush, especifique un directorio para generar los mapas de origen y el paquete:

```sh
appcenter codepush release-react -a MyOrganization/MyApplication -d MyDeployment --sourcemap-output --output-dir ./build
```

Ejecute el comando `datadog-ci react-native codepush` pasando los argumentos `app` y `deployment` adecuados de CodePush.

Para ejecutarlo con NPM:

```sh
npm run datadog-ci react-native codepush --platform ios --service com.company.app --bundle ./build/CodePush/main.jsbundle --sourcemap ./build/CodePush/main.jsbundle.map --app MyOrganization/MyApplication --deployment MyDeployment
```

Para ejecutarlo con Yarn:

```sh
yarn datadog-ci react-native codepush --platform ios --service com.company.app --bundle ./build/CodePush/main.jsbundle --sourcemap ./build/CodePush/main.jsbundle.map --app MyOrganization/MyApplication --deployment MyDeployment
```

## Alternativas {#alternatives}

Estos pasos aseguran que el `version` coincida con el formato `{commercialVersion}-codepush.{codePushLabel}`, como `1.2.4-codepush.v3`.

También puede hacerlo especificando un `versionSuffix` en la configuración del SDK:

```js
import { CoreConfiguration } from '@datadog/mobile-react-native';

const config = new CoreConfiguration('<CLIENT_TOKEN>', '<ENVIRONMENT_NAME>');

config.versionSuffix = `codepush.${codepushVersion}`; // will result in "1.0.0-codepush.v2"
```

Para evitar posibles conflictos de versiones, el `versionSuffix` añade un guion (`-`) antes del sufijo.

Para obtener el `codepushVersion`, puede definirlo directamente en el código o utilizar [`CodePush.getUpdateMetadata`][4].

Luego, cargue sus mapas de origen utilizando el comando [`datadog-ci react-native upload`][5] y asegúrese de que el argumento `--release-version` coincida con el establecido en la configuración del SDK.

## Enviar datos cuando el dispositivo está desconectado {#sending-data-when-device-is-offline}

RUM garantiza la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos de RUM se almacenan primero en lotes en el dispositivo local.

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para evitar que el SDK use demasiado espacio en disco, los datos almacenados se descartan automáticamente cuando son demasiado antiguos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/microsoft/react-native-code-push
[2]: /es/real_user_monitoring/setup/install/?platform=react_native
[3]: https://github.com/DataDog/datadog-ci
[4]: https://github.com/microsoft/react-native-code-push/blob/master/docs/api-js.md#codepushgetupdatemetadata
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/react-native#upload
[6]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation-codepush