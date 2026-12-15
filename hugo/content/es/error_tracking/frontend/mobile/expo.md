---
code_lang: expo
code_lang_weight: 30
description: Configure el Error Tracking y los reportes de fallos para aplicaciones
  móviles Expo en Datadog"
further_reading:
- link: https://www.datadoghq.com/blog/debug-android-crashes/
  tag: Blog
  text: Depure los fallos de Android más rápido con Datadog
- link: https://www.datadoghq.com/blog/ios-crash-reporting-datadog/
  tag: Blog
  text: Depure los fallos de iOS de manera eficiente con Datadog
- link: /error_tracking/
  tag: Documentación
  text: Obtenga información sobre Error Tracking
- link: /error_tracking/explorer
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
title: Reportes de fallos y Error Tracking de Expo
type: multi-code-lang
---
## Descripción general {#overview}

Habilite los reportes de fallos y el Error Tracking de Expo para obtener reportes de fallos completos y tendencias de errores para sus aplicaciones móviles Expo.

Con esta función, puede acceder a:

-   Paneles y atributos agregados de fallos de Expo
-   Reportes de fallos de iOS simbolizados y de Android desofuscados
-   Análisis de tendencias con Error Tracking de Expo

Para simbolizar sus seguimientos de pila y desofuscar los fallos de Android, cargue sus archivos `.dSYM`, archivos de mapeo de Proguard y mapas de código fuente en Datadog utilizando el plugin de configuración `expo-datadog`.

Los símbolos de depuración se utilizan para desofuscar los seguimientos de pila, lo que ayuda a depurar errores. Al utilizar un ID de compilación único que se genera, Datadog hace coincidir automáticamente los seguimientos de pila correctos con los símbolos de depuración correspondientes. Esto asegura que, independientemente de cuándo se cargaron los símbolos de depuración (ya sea durante las compilaciones de preproducción o producción), la información correcta esté disponible para procesos de control de calidad eficientes al revisar los fallos y errores reportados en Datadog.

**Nota:** Error Tracking puede utilizarse como un producto independiente o junto con [Real User Monitoring (RUM)][12]. Si está utilizando RUM, Error Tracking ya está incluido. Consulte la [documentación de configuración de RUM para Expo][3] para obtener información sobre la configuración específica de RUM.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

### Paso 1 - Instalar paquetes {#step-1-install-packages}

Instale los paquetes necesarios para el Error Tracking de Expo:

{{< tabs >}}
{{% tab "NPM" %}}

```sh
npm install expo-datadog @datadog/mobile-react-native
npm install @datadog/datadog-ci --save-dev
```
{{% /tab %}}

{{% tab "Yarn" %}}

```sh
yarn add expo-datadog @datadog/mobile-react-native
yarn add -D @datadog/datadog-ci
```
{{% /tab %}}
{{< /tabs >}}

### Paso 2 - Rastrear la navegación de vistas {#step-2-track-view-navigation}

Para ver las sesiones de Error Tracking en Datadog, debe implementar el seguimiento de vistas, el cual puede inicializarse de forma manual o automática.

#### Seguimiento manual {#manual-tracking}

Puede iniciar y detener manualmente una vista utilizando los siguientes métodos `startView()` y `stopView()`:

```js
import { DdRum } from 'expo-datadog';

// Start a view with a unique view identifier, a custom view name, and an object to attach additional attributes to the view
DdRum.startView(
    '<view-key>', // <view-key> has to be unique, for example it can be ViewName-unique-id
    'View Name',
    { 'custom.foo': 'something' },
    Date.now()
);
// Stops a previously started view with the same unique view identifier, and an object to attach additional attributes to the view
DdRum.stopView('<view-key>', { 'custom.bar': 42 }, Date.now());
```

#### Seguimiento automático {#automatic-tracking}

El seguimiento automático de vistas es compatible con los siguientes módulos:

- React Navigation: [@Datadog/mobile-react-navigation][7]
- React Native Navigation: [@Datadog/mobile-react-native-navigation][8]

Ejemplo con React Navigation:

```tsx
<NavigationContainer
  ref={navigationRef}
  onReady={() => {
    DdRumReactNavigationTracking.startTrackingViews(
      navigationRef.current,
    );
  }}>
```

### Paso 3 - Inicializar el SDK {#step-3-initialize-the-sdk}

Agregue el siguiente código a su archivo de inicialización para configurar Error Tracking:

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

await DdSdkReactNative.initialize(config);
```

**Nota:** Si utiliza Error Tracking como un producto independiente sin RUM, puede establecer los parámetros de seguimiento de interacción del usuario y de recursos XHR en `false`. Sin embargo, el seguimiento de vistas (Paso 2) sigue siendo necesario para que se creen las sesiones de Error Tracking.

### Paso 4 - Configurar el plugin de Expo {#step-4-configure-the-expo-plugin}

Agregue `expo-datadog` a sus plugins en el archivo `app.json`:

```json
{
    "expo": {
        "plugins": ["expo-datadog"]
    }
}
```

Este plugin carga automáticamente archivos dSYM, mapas de código fuente y archivos de mapeo de Proguard en cada compilación de EAS.

#### Opciones de configuración del plugin {#plugin-configuration-options}

Puede personalizar el comportamiento del plugin con estas opciones:

| Parámetro                     | Predeterminado | Descripción                                                                                                                        |
| ----------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `iosDsyms`                    | `true`  | Habilita la carga de archivos dSYM para la simbolización de bloqueos nativos de iOS.                                                  |
| `iosSourcemaps`               | `true`  | Habilita la carga de mapas de código fuente de JavaScript en compilaciones de iOS.                                                                     |
| `androidSourcemaps`           | `true`  | Habilita la carga de mapas de código fuente de JavaScript en compilaciones de Android.                                                                 |
| `androidProguardMappingFiles` | `true`  | Habilita la carga de archivos de mapeo de Proguard para desofuscar bloqueos nativos de Android (solo se aplica si la ofuscación está habilitada). |
| `datadogGradlePluginVersion`  | `"1.+"` | Versión de `dd-sdk-android-gradle-plugin` utilizada para cargar archivos de mapeo de Proguard.     |

Ejemplo con configuración personalizada:

```json
{
    "expo": {
        "plugins": [
            [
                "expo-datadog",
                {
                    "errorTracking": {
                        "iosDsyms": true,
                        "iosSourcemaps": true,
                        "androidSourcemaps": true,
                        "androidProguardMappingFiles": true
                    }
                }
            ]
        ]
    }
}
```

### Paso 5 - Configurar secretos de EAS {#step-5-configure-eas-secrets}

Los secretos de Expo Application Services (EAS) son variables de entorno seguras que almacenan información confidencial como claves de API para sus compilaciones de Expo. Ejecute `eas secret:create` para configurar sus credenciales de Datadog:

```sh
# Set your Datadog API key
eas secret:create --scope project --name DATADOG_API_KEY --value <YOUR_API_KEY>

# Set your Datadog site (optional, defaults to datadoghq.com)
eas secret:create --scope project --name DATADOG_SITE --value datadoghq.eu
```

### Paso 6 - Configurar mapas de código fuente para una simbolización precisa {#step-6-configure-source-maps-for-accurate-symbolication}

#### Opción A: Usar el plugin de Datadog Metro (recomendado) {#option-a-use-datadog-metro-plugin-recommended}

A partir de `@datadog/mobile-react-native@2.10.0` y `@datadog/datadog-ci@v3.13.0`, agregue Datadog Metro Plugin a su `metro.config.js`:

```js
const { getDatadogExpoConfig } = require("@datadog/mobile-react-native/metro");
const config = getDatadogExpoConfig(__dirname);
module.exports = config;
```

#### Opción B: Inyección manual de ID de depuración {#option-b-manual-debug-id-injection}

Como alternativa, use el comando `datadog-ci react-native inject-debug-id` para adjuntar manualmente un ID de depuración único al bundle y al mapa de código fuente de su aplicación. Consulte la [documentación del comando][5] para obtener instrucciones de uso.

#### Cargar mapas de código fuente para actualizaciones de EAS {#upload-source-maps-for-eas-updates}

Al crear una [actualización de EAS](https://docs.expo.dev/eas-update/introduction/), debe cargar los mapas de código fuente correspondientes a Datadog. Esto ayuda a garantizar la precisión de Error Tracking y de la simbolización.

##### 1. Cree la actualización de EAS {#1-create-the-eas-update}

Ejecute el comando de actualización como de costumbre:

```
eas update --channel [channel-name] --message "[message]"
```

Esto genera una carpeta `dist` en la raíz de su proyecto.

##### 2. Localice los mapas de código fuente {#2-locate-the-sourcemaps}

Dentro de la carpeta `dist`, busque los bundles y mapas de código fuente generados:

* Rutas de ejemplo:

  * `./dist/_expo/static/js/ios`
  * `./dist/_expo/static/js/android`

* Pares de archivos que puede ver:

  * Hermes: `.hbc` (bundle) y `.hbc.map` (mapa de código fuente)
  * JSC: `.js` o `.jsbundle` (bundle) y `*.map` (mapa de código fuente)

##### 3. Cargue los mapas de código fuente {#3-upload-the-sourcemaps}

Instale la versión más reciente de `datadog-ci`.
Para cada plataforma (Android e iOS), cargue los símbolos de depuración usando:

```
npx datadog-ci react-native upload \
  --platform [ios OR android] \
  --service com.example.service \
  --bundle [BUNDLE_FILE] \
  --sourcemap [SOURCEMAP_FILE] \
  --release-version [YOUR_RELEASE_VERSION] \
  --build-version [YOUR_BUILD_VERSION]
```

Los mapas de código fuente incluyen un ID de depuración único generado a partir del contenido del bundle.
Este ID cambia con cada actualización de EAS. Como resultado, **incluso si el servicio, la versión de lanzamiento y la versión de compilación siguen siendo los mismos, Datadog recibe una nueva carga del mapa de código fuente**.

### Paso 7 - Agregar datos del repositorio de Git (solo EAS) {#step-7-add-git-repository-data-eas-only}

Si está utilizando EAS para compilar su aplicación de Expo, establezca `cli.requireCommit` en `true` en su archivo `eas.json` para agregar datos del repositorio Git a sus archivos de mapeo:

```json
{
    "cli": {
        "requireCommit": true
    }
}
```

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Error Tracking para Expo, necesita provocar un error en su aplicación y confirmar que el error aparece en Datadog.

Para probar su implementación:

1. Ejecute su aplicación en un simulador, emulador o en un dispositivo real. Si ejecuta la aplicación en iOS, asegúrese de que el depurador no esté conectado. De lo contrario, Xcode captura el fallo antes que el SDK de Datadog.
2. Ejecute código que contenga un error o provoque un fallo. Por ejemplo:

   ```javascript
   const throwError = () => {
    throw new Error("My Error")
   }
   ```

3. Para informes de error ofuscados que no resultan en un fallo, puede verificar la simbolización y desofuscación en [{{< ui >}}Error Tracking{{< /ui >}}][1].
4. Para los fallos, después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de React Native cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][1].

Para asegurarse de que sus mapas de código fuente se envíen y vinculen correctamente a su aplicación, también puede generar fallos con el paquete [`react-native-performance-limiter`][6].

Instálelo con yarn o npm y luego vuelva a instalar sus pods:

```shell
yarn add react-native-performance-limiter # or npm install react-native-performance-limiter
(cd ios && pod install)
```

Provoque un fallo en el hilo de JavaScript desde su aplicación:

```javascript
import { crashJavascriptThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashJavascriptThread('custom error message');
};
```

Recompile su aplicación para la versión de lanzamiento a fin de enviar los nuevos mapas de código fuente, provoque el fallo y espere a que aparezca el error en la página de [Error Tracking][1].

Para probar la carga de sus archivos dSYMs y de mapeo de Proguard, provoque un fallo en el hilo principal nativo en su lugar:

```javascript
import { crashNativeMainThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashNativeMainThread('custom error message');
};
```

## Expo Go {#expo-go}

Si está utilizando Expo Go, cambie a compilaciones de desarrollo (recomendado) o continúe usando Expo Go sin Datadog mientras Datadog se ejecuta en su aplicación independiente (no recomendado).

### Cambie de Expo Go a compilaciones de desarrollo {#switch-from-expo-go-to-development-builds}

Las [compilaciones de desarrollo][9] de su aplicación son compilaciones de depuración que contienen el paquete `expo-dev-client`.

1. Habilite la [ejecución de código nativo personalizado][10] con `expo run:android` y `expo run:ios`.
2. Para comenzar a usar su aplicación de desarrollo, ejecute `expo install expo-dev-client` y `expo start --dev-client`. Esto instala e inicia el [paquete `expo-dev-client`][11] para ejecutar el código nativo agregado en modo de desarrollo.

### Desarrolle con Expo Go {#develop-with-expo-go}

Cuando su aplicación se ejecuta dentro de Expo Go, no puede agregar ningún código nativo personalizado que no sea parte de la aplicación Expo Go. Debido a que el SDK de React Native depende de algo de código nativo personalizado para ejecutarse, puede desarrollar su aplicación dentro de Expo Go sin Datadog y usar Datadog en sus compilaciones independientes.

Su aplicación falla en Expo Go cuando se llama a algún código nativo (que no está incluido). Para usar Datadog con su aplicación independiente y seguir usando Expo Go en el desarrollo, agregue el siguiente archivo TypeScript a su proyecto:

```typescript
// mockDatadog.ts
// Datadog does not recommend this approach, consider moving to Expo development builds instead.
// This file is not officially maintained and might not be up-to-date with new releases.

import { DdLogs, DdTrace, DdRum, DdSdkReactNative } from 'expo-datadog';

if (__DEV__) {
    const emptyAsyncFunction = () => new Promise<void>(resolve => resolve());

    DdLogs.debug = emptyAsyncFunction;
    DdLogs.info = emptyAsyncFunction;
    DdLogs.warn = emptyAsyncFunction;
    DdLogs.error = emptyAsyncFunction;

    DdTrace.startSpan = () =>
        new Promise<string>(resolve => resolve('fakeSpanId'));
    DdTrace.finishSpan = emptyAsyncFunction;
    DdRum.startView = emptyAsyncFunction;
    DdRum.stopView = emptyAsyncFunction;
    DdRum.startAction = emptyAsyncFunction;
    DdRum.stopAction = emptyAsyncFunction;
    DdRum.addAction = emptyAsyncFunction;
    DdRum.startResource = emptyAsyncFunction;
    DdRum.stopResource = emptyAsyncFunction;
    DdRum.addError = emptyAsyncFunction;
    DdRum.addTiming = emptyAsyncFunction;

    DdSdkReactNative.initialize = emptyAsyncFunction;
    DdSdkReactNative.setUserInfo = emptyAsyncFunction;
    DdSdkReactNative.clearUserInfo = emptyAsyncFunction;
    DdSdkReactNative.addUserExtraInfo = emptyAsyncFunction;
    DdSdkReactNative.clearAllData = emptyAsyncFunction;
    DdSdkReactNative.addAttributes = emptyAsyncFunction;
    DdSdkReactNative.removeAttributes = emptyAsyncFunction;
    DdSdkReactNative.setTrackingConsent = emptyAsyncFunction;
    DdSdkReactNative.setAccountInfo = emptyAsyncFunction;
    DdSdkReactNative.addAccountExtraInfo = emptyAsyncFunction;
    DdSdkReactNative.clearAccountInfo = emptyAsyncFunction;
}
```

Luego, impórtelo antes de inicializar el SDK de React Native de Datadog:

```typescript
import './mockDatadog';
import { CoreConfiguration, DdSdkReactNative } from 'expo-datadog';

const config = new CoreConfiguration(/* your config */);
DdSdkReactNative.initialize(config);
```

## Opciones de configuración adicionales {#additional-configuration-options}

{{% collapse-content title="Deshabilitar cargas de archivos" level="h3" expanded=false id="disable-file-uploads" %}}

Puede deshabilitar la carga de algunos archivos configurando los parámetros `iosDsyms`, `iosSourcemaps`, `androidProguardMappingFiles` o `androidSourcemaps` en `false`.

```json
{
    "expo": {
        "plugins": [
            [
                "expo-datadog",
                {
                    "errorTracking": {
                        "iosDsyms": false
                    }
                }
            ]
        ]
    }
}
```

Si desea deshabilitar **todas las cargas de archivos**, elimine `expo-datadog` de la lista de complementos.

{{% /collapse-content %}}

{{% collapse-content title="Listar mapas del código fuente cargados" level="h3" expanded=false id="list-uploaded-source-maps" %}}

Para verificar que sus mapas del código fuente, dSYMs y archivos de mapeo de Proguard se hayan cargado correctamente y estén disponibles para la simbolización, puede listar todos los símbolos de depuración cargados.

Consulte la página [RUM Debug Symbols][13] para ver todos los símbolos cargados.

{{% /collapse-content %}}

{{% collapse-content title="Especificar una versión de lanzamiento personalizada" level="h3" expanded=false id="specify-custom-release-version" %}}

Use la variable de entorno `DATADOG_RELEASE_VERSION` para especificar una versión de lanzamiento diferente para sus mapas del código fuente, a partir de `@datadog/mobile-react-native@2.3.5` y `@datadog/datadog-ci@v2.37.0`.

Cuando el SDK se inicializa con un sufijo de versión, debe anular manualmente la versión de lanzamiento para que las versiones del mapa del código fuente y de la compilación coincidan.

{{% /collapse-content %}}

{{% collapse-content title="Usar Expo con Datadog y Sentry" level="h3" expanded=false id="use-expo-with-datadog-sentry" %}}

Ambos complementos de configuración de Datadog y Sentry usan expresiones regulares para modificar la fase de compilación de iOS "Bundle React Native code and images" para enviar el mapa del código fuente. Esto puede hacer que sus compilaciones de EAS fallen con un error `error: Found argument 'datadog-ci' which wasn't expected, or isn't valid in this context`.

Para usar ambos complementos, asegúrese de agregar primero el complemento `expo-datadog` en su archivo `app.json`:

```
"plugins": [
    "expo-datadog",
    "sentry-expo"
]
```

Si está usando `expo-dev-client` y ya tiene el complemento `expo-datadog`, revierta sus cambios en el archivo `project.pbxproj` antes de agregar `sentry-expo` y ejecutar `npx expo prebuild` con ambos complementos.

{{% /collapse-content %}}

{{% collapse-content title="Verificar los límites de tamaño de los archivos de mapas del código fuente" level="h3" expanded=false id="check-source-map-size" %}}

Los mapas del código fuente y los archivos de mapeo tienen un límite de tamaño de **800 MB** cada uno. Cada archivo dSYM tiene un límite de **2 GB** sin comprimir, y cada archivo zip de archivos dSYM que cargue tiene un límite de **800 MB**.

Para calcular el tamaño de sus mapas del código fuente y del paquete, ejecute el siguiente comando:

```shell
npx react-native bundle \
  --dev false \
  --platform ios \
  --entry-file index.js \
  --bundle-output build/main.jsbundle \
  --sourcemap-output build/main.jsbundle.map

sourcemapsize=$(wc -c build/main.jsbundle.map | awk '{print $1}')
bundlesize=$(wc -c build/main.jsbundle | awk '{print $1}')
payloadsize=$(($sourcemapsize + $bundlesize))

echo "Size of source maps and bundle is $(($payloadsize / 1000000))MB"
```

Si el directorio `build` aún no existe, créelo primero ejecutando `mkdir build`, luego ejecute el comando anterior.

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://github.com/DataDog/expo-datadog
[3]: /es/real_user_monitoring/setup/install/?platform=react_native
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
[6]: https://www.npmjs.com/package/react-native-performance-limiter
[7]: https://www.npmjs.com/package/@datadog/mobile-react-navigation
[8]: https://www.npmjs.com/package/@datadog/mobile-react-native-navigation
[9]: https://docs.expo.dev/development/introduction/
[10]: https://docs.expo.dev/workflow/customizing/#releasing-apps-with-custom-native-code-to
[11]: https://docs.expo.dev/development/getting-started/
[12]: /es/real_user_monitoring/
[13]: https://app.datadoghq.com/source-code/setup/rum