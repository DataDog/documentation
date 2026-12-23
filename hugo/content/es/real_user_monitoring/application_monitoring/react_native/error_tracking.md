---
aliases:
- /es/real_user_monitoring/mobile_and_tv_monitoring/reactnative/error_tracking
- /es/real_user_monitoring/mobile_and_tv_monitoring/react_native/error_tracking
description: Configure Error Tracking para sus proyectos de React Native.
further_reading:
- link: real_user_monitoring/error_tracking/
  tag: Documentación
  text: Obtenga información sobre Error Tracking
- link: https://www.datadoghq.com/blog/rum-now-offers-react-native-crash-reporting-and-error-tracking/
  tag: Blog
  text: Datadog ahora ofrece Crash Reporting y Error Tracking para React Native
- link: https://www.datadoghq.com/blog/a-practical-guide-to-react-error-monitoring/
  tag: Blog
  text: Una guía práctica para el monitoreo de errores en React
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: Código fuente
  text: Código fuente de dd-sdk-reactnative
title: Crash Reporting y Error Tracking de React Native
---
## Descripción general {#overview}

Habilite Crash Reporting y Error Tracking de React Native para obtener informes completos de fallos y tendencias de errores con Real User Monitoring. Con esta función, puede acceder a:

-   Paneles y atributos agregados de fallos de React Native
-   Informes de fallos simbolizados de React Native (JavaScript y código nativo de iOS o Android)
-   Análisis de tendencias con Error Tracking de React Native

Para simbolizar sus trazas de pila, cargue manualmente sus mapas del código fuente y símbolos de depuración nativos en Datadog.

**Nota:** Esta página es para proyectos de React Native sin frameworks adicionales. Si utiliza Expo, consulte la [documentación de informes de fallos y Error Tracking de Expo][18] en su lugar.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de React Native, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de React Native][3].

Para habilitar los informes de errores de JavaScript y fallos nativos, consulte [Seguimiento de errores y fallos][19].

## Obtener trazas de pila desofuscadas {#get-deobfuscated-stack-traces}

Los símbolos de depuración se utilizan para desofuscar las trazas de pila, lo que ayuda a depurar errores. Utilizando un ID de compilación único que se genera, Datadog hace coincidir automáticamente las trazas de pila correctas con los símbolos de depuración correspondientes. Esto asegura que, independientemente de cuándo se cargaron los símbolos de depuración (ya sea durante las compilaciones de preproducción o producción), la información correcta esté disponible para procesos de control de calidad eficientes al revisar los fallos y errores reportados en Datadog.

Para las aplicaciones de React Native, la coincidencia entre las trazas de pila y los mapas del código fuente depende de `debug_id`. Si no está disponible, depende de una combinación de los campos `service`, `version`, `bundle_name` y `platform`. De todos los mapas del código fuente que coinciden con estos campos, Datadog utiliza el que tiene el valor `build_number` más alto.

Para reducir el tamaño de su aplicación, su código se minifica cuando se compila para su distribución. Para vincular errores a su código real, necesita cargar los siguientes archivos de simbolización:

-   Mapas del código fuente de JavaScript para su paquete de JavaScript de iOS
-   Mapas del código fuente de JavaScript para su paquete de JavaScript de Android
-   dSYMs para su código nativo de iOS
-   Archivos de mapeo de Proguard si ha habilitado la ofuscación de código para su código nativo de Android

Para configurar su proyecto para enviar los archivos de simbolización automáticamente, ejecute `npx datadog-react-native-wizard`.

Consulte la [documentación oficial][13] del asistente para ver las opciones.

### Utilice la configuración de Datadog Metro {#use-datadog-metro-configuration}

A partir de `@datadog/mobile-react-native@2.10.0` y `@datadog/datadog-ci@v3.13.0`, el SDK exporta un complemento de Datadog Metro, el cual adjunta un ID de depuración único a su paquete de aplicación y mapa del código fuente.

Agréguelo a su `metro.config.js` para permitir una simbolización precisa de las trazas de pila en Datadog:

```js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

// Your configuration
const config = mergeConfig(getDefaultConfig(__dirname), {});

module.exports = withDatadogMetroConfig(config);
```

### Utilice el comando `datadog-ci react-native inject-debug-id` {#use-the-datadog-ci-react-native-inject-debug-id-command}

Como alternativa a la configuración de Metro, a partir de `@datadog/mobile-react-native@2.10.0` y `@datadog/datadog-ci@v3.13.0`, puede utilizar el comando `datadog-ci react-native inject-debug-id` para adjuntar manualmente un ID de depuración único a su paquete de aplicación y mapa del código fuente.

Las instrucciones de uso están disponibles en la [página de documentación del comando][17].

### Cómo pasar opciones para sus cargas {#passing-options-for-your-uploads}

#### Uso del script `datadog-sourcemaps.gradle` {#using-the-datadog-sourcemapsgradle-script}

Para especificar un nombre de servicio diferente, agregue el siguiente código a su archivo `android/app/build.gradle`, antes de la línea `apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"`:

```groovy
project.ext.datadog = [
    serviceName: "com.my.custom.service"
]
```

#### Uso del comando `datadog-ci react-native xcode` {#using-the-datadog-ci-react-native-xcode-command}

Las opciones para el comando `datadog-ci react-native xcode` están disponibles en la [página de documentación del comando][12].

#### Especificación de una versión de lanzamiento personalizada {#specifying-a-custom-release-version}

Utilice la variable de entorno `DATADOG_RELEASE_VERSION` para especificar una versión de lanzamiento diferente para sus mapas del código fuente, a partir de `@datadog/mobile-react-native@2.3.5` y `@datadog/datadog-ci@v2.37.0`.

Cuando el SDK se inicializa con un sufijo de versión, debe anular manualmente la versión de lanzamiento para que las versiones del mapa del código fuente y de la compilación coincidan.

### Listar mapas del código fuente cargados {#list-uploaded-source-maps}

Consulte la página [{{< ui >}}RUM Debug Symbols{{< /ui >}}][16] para ver todos los símbolos cargados.

## Limitaciones {#limitations}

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

Si un directorio `build` aún no existe, créelo primero ejecutando `mkdir build`, luego ejecute el comando anterior.

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Crash Reporting y Error Tracking para React Native, debe provocar un error en su aplicación y confirmar que el error aparece en Datadog.

Para probar su implementación:

1. Ejecute su aplicación en un simulador, emulador o un dispositivo real. Si está ejecutando la aplicación en iOS, asegúrese de que el depurador no esté conectado. De lo contrario, Xcode captura el fallo antes que el SDK de Datadog.
2. Ejecute algo de código que contenga un error o un fallo. Por ejemplo:

   ```javascript
   const throwError = () => {
    throw new Error("My Error")
   }
   ```

3. Para informes de errores ofuscados que no resultan en un fallo, puede verificar la simbolización y desofuscación en [{{< ui >}}Error Tracking{{< /ui >}}][1].
4. Para fallos, después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Datadog para React Native cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][1].

Para asegurarse de que sus mapas del código fuente se envíen y vinculen correctamente a su aplicación, también puede generar fallos con el paquete [`react-native-performance-limiter`][14].

Instálelo con yarn o npm y luego reinstale sus pods:

```shell
yarn add react-native-performance-limiter # or npm install react-native-performance-limiter
(cd ios && pod install)
```

Haga que el hilo de JavaScript de su aplicación falle:

```javascript
import { crashJavascriptThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashJavascriptThread('custom error message');
};
```

Vuelva a compilar su aplicación para la versión de lanzamiento a fin de enviar los nuevos mapas del código fuente, provoque el fallo y espere en la página [{{< ui >}}Error Tracking{{< /ui >}}][1] a que aparezca el error.

Para probar la carga de sus archivos dSYM y de mapeo de Proguard, provoque un fallo en el hilo principal nativo en vez del hilo de JavaScript:

```javascript
import { crashNativeMainThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashNativeMainThread('custom error message');
};
```

## Opciones de configuración adicionales {#additional-configuration-options}

### Alternativas a `datadog-react-native-wizard` para la simbolización {#alternatives-to-datadog-react-native-wizard-for-symbolication}

Si el uso de `datadog-react-native-wizard` no tuvo éxito o si no desea cargar sus archivos de simbolización automáticamente en cada lanzamiento, siga los siguientes pasos para simbolizar los informes de fallos.

#### Carga de mapas del código fuente de JavaScript en compilaciones de iOS {#upload-javascript-source-maps-on-ios-builds}

Primero, debe instalar `@datadog/datadog-ci` como una dependencia de desarrollo en su proyecto:

```bash
yarn add -D @datadog/datadog-ci
# or
npm install --save-dev @datadog/datadog-ci
```

{{% collapse-content title="Automáticamente en cada compilación de lanzamiento (React Native >= 0.69)" level="h5" %}}

Cargar manualmente sus mapas del código fuente en cada compilación de lanzamiento lleva tiempo y es un proceso propenso a errores. Datadog recomienda enviar automáticamente sus mapas del código fuente cada vez que ejecute una compilación de lanzamiento.

Cree un archivo de script llamado `datadog-sourcemaps.sh` en la raíz de su proyecto que contenga lo siguiente:

```shell
#!/bin/sh
set -e

DATADOG_XCODE="../node_modules/.bin/datadog-ci react-native xcode"

/bin/sh -c "$DATADOG_XCODE"
```

Este script ejecuta un comando que se encarga de cargar los mapas del código fuente con todos los parámetros correctos. Para obtener más información, consulte la [documentación de datadog-ci][12].

Abra su `.xcworkspace` con Xcode, luego seleccione su proyecto > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}. Edite el script para que se vea como el siguiente:

```shell
set -e
WITH_ENVIRONMENT="../node_modules/react-native/scripts/xcode/with-environment.sh"
# Add these two lines
REACT_NATIVE_XCODE="./datadog-sourcemaps.sh"
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map

# Edit the next line
/bin/sh -c "$WITH_ENVIRONMENT $REACT_NATIVE_XCODE"
```

Para que la carga funcione, debe proporcionar su clave de API de Datadog. Si utiliza una herramienta de línea de comandos o un servicio externo, puede especificarla como una variable de entorno `DATADOG_API_KEY`. Si ejecuta la compilación desde Xcode, cree un archivo `datadog-ci.json` en la raíz de su proyecto que contenga la clave de API:

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

También puede especificar el sitio de Datadog (como `datadoghq.eu`) como una variable de entorno `DATADOG_SITE` o como una clave `datadogSite` en su archivo `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Automáticamente en cada compilación de lanzamiento (React Native < 0.69)" level="h5" %}}

Abra su `.xcworkspace` con Xcode, luego seleccione su proyecto > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}}. Edite el script para que se vea como el siguiente:

```shell
set -e

export NODE_BINARY=node
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map
../node_modules/.bin/datadog-ci react-native xcode
```

Este script ejecuta un comando que se encarga de cargar los mapas del código fuente con todos los parámetros correctos. Para obtener más información, consulte la [documentación de datadog-ci][12].

Para que la carga funcione, debe proporcionar su clave de API de Datadog. Si utiliza una herramienta de línea de comandos o un servicio externo, puede especificarla como una variable de entorno `DATADOG_API_KEY`. Si ejecuta la compilación desde Xcode, cree un archivo `datadog-ci.json` en la raíz de su proyecto que contenga la clave de API:

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

También puede especificar el sitio de Datadog (como `datadoghq.eu`) como una variable de entorno `DATADOG_SITE` o como una clave `datadogSite` en su archivo `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Manualmente en cada compilación" level="h5" %}}

Para generar un mapa del código fuente, necesita editar la fase de compilación de Xcode {{< ui >}}Bundle React Native Code and Images{{< /ui >}}.

1. Abra el archivo `ios/YourAppName.xcworkspace` en Xcode.
2. En el panel izquierdo, seleccione el icono {{< ui >}}File{{< /ui >}} y haga clic en su proyecto.
3. En el panel central, seleccione {{< ui >}}Build Phases{{< /ui >}} de la barra superior.

Cambie el script agregando esto después de la línea `set -e`:

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# leave the rest of the script unchanged
```

De ahora en adelante, puede encontrar los mapas del código fuente de su bundle en cada compilación de iOS.

Para encontrar la ruta a su archivo bundle desde Xcode, muestre el Report Navigator en Xcode y filtre por `BUNDLE_FILE` para obtener su ubicación.

La ubicación habitual es `~/Library/Developer/Xcode/DerivedData/YourAppName-verylonghash/Build/Intermediates.noindex/ArchiveIntermediates/YourAppName/BuildProductsPath/Release-iphoneos/main.jsbundle`, donde `YourAppName` es el nombre de su aplicación y `verylonghash` es un hash de 28 letras.

Para subir los mapas del código fuente, ejecute esto desde su proyecto de React Native:

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

{{% collapse-content title="Manualmente en cada compilación (con Hermes para React Native < 0.71)" level="h5" %}}

Existe un error en las versiones de React Native hasta la 0.71 que genera un mapa del código fuente incorrecto al usar Hermes.

Para resolver esto, debe agregar más líneas **justo al final** de la fase de compilación para generar un archivo de mapa del código fuente correcto.

Edite su fase de compilación de la siguiente manera:

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# For React Native 0.70, you need to set USE_HERMES to true for source maps to be generated
export USE_HERMES=true

# keep the rest of the script unchanged

# add these lines to compose the packager and compiler source maps into one file
REACT_NATIVE_DIR=../node_modules/react-native

if [ -f "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh" ]; then
    source "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh"
else
    # Before RN 0.70, the script was named find-node.sh
    source "$REACT_NATIVE_DIR/scripts/find-node.sh"
fi
source "$REACT_NATIVE_DIR/scripts/node-binary.sh"
"$NODE_BINARY" "$REACT_NATIVE_DIR/scripts/compose-source-maps.js" "$CONFIGURATION_BUILD_DIR/main.jsbundle.map" "$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle.map" -o "../$SOURCEMAP_FILE"
```

Para subir el mapa del código fuente, ejecute esto desde la raíz de su proyecto de React Native:

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Subir mapas del código fuente de JavaScript en compilaciones de Android {#upload-javascript-source-maps-on-android-builds}

{{% collapse-content title="Automáticamente en cada compilación de lanzamiento (React Native >= 0.71)" level="h5" %}}

En su archivo `android/app/build.gradle`, agregue lo siguiente después de la línea `apply plugin: "com.facebook.react"`:

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

Para que la carga funcione, debe proporcionar su clave de API de Datadog. Puede especificarla como una variable de entorno `DATADOG_API_KEY`, o crear un archivo `datadog-ci.json` en la raíz de su proyecto que contenga la clave de API:

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

También puede especificar el sitio de Datadog (como `datadoghq.eu`) como una variable de entorno `DATADOG_SITE`, o como una clave `datadogSite` en su archivo `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Automáticamente en cada compilación de lanzamiento (React Native < 0.71)" level="h5" %}}

En su archivo `android/app/build.gradle`, agregue lo siguiente después de la línea `apply from: "../../node_modules/react-native/react.gradle"`:

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

Para que la carga funcione, debe proporcionar su clave de API de Datadog. Puede especificarla como una variable de entorno `DATADOG_API_KEY`, o crear un archivo `datadog-ci.json` en la raíz de su proyecto que contenga la clave de API:

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

También puede especificar el sitio de Datadog (como `datadoghq.eu`) como una variable de entorno `DATADOG_SITE`, o como una clave `datadogSite` en su archivo `datadog-ci.json`.

{{% /collapse-content %}}

{{% collapse-content title="Manualmente en cada compilación" level="h5" %}}

En Android, el archivo de mapa del código fuente se encuentra en `android/app/build/generated/sourcemaps/react/release/index.android.bundle.map`.
La ubicación del archivo bundle depende de sus versiones de React Native (RN) y del complemento de Gradle para Android (AGP):

-   RN >= 0.71 y AGP >= 7.4.0: `android/app/build/generated/assets/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN >= 0.71 y AGP < 7.4.0: `android/app/build/ASSETS/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN < 0.71: `android/app/build/generated/assets/react/release/index.android.bundle`

La versión del complemento de Gradle para Android se especifica en el archivo `android/build.gradle` bajo `com.android.tools.build:gradle`, por ejemplo: `classpath("com.android.tools.build:gradle:7.3.1")`.

Si su aplicación tiene variantes más completas, reemplace `release` por el nombre de su variante en las rutas.
Si especificó un `bundleAssetName` en su configuración de React en `android/app/build.gradle`, reemplace `index.android.bundle` por su valor.

Después de ejecutar su compilación, suba su mapa del código fuente ejecutando esto desde la raíz de su proyecto de React Native:

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the versionName from android/app/build.gradle
export BUILD=100 # replace by the versionCode from android/app/build.gradle
export BUNDLE_PATH=android/app/build/generated/assets/react/release/index.android.bundle
export SOURCEMAP_PATH=android/app/build/generated/sourcemaps/react/release/index.android.bundle.map

yarn datadog-ci react-native upload --platform android --service $SERVICE --bundle $BUNDLE_PATH --sourcemap $SOURCEMAP_PATH --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Subir archivos dSYM de iOS {#upload-ios-dsym-files}

{{% collapse-content title="Manualmente en cada compilación" level="h5" %}}

Para obtener más información, consulte la [documentación sobre informes de fallos de iOS y Error Tracking][4].

{{% /collapse-content %}}

#### Subir archivos de mapeo de Proguard de Android {#upload-android-proguard-mapping-files}

Primero, asegúrese de que la minificación de Proguard esté habilitada en su proyecto. De forma predeterminada, esto no está habilitado en los proyectos de React Native.

Para obtener más información, consulte [la documentación de Proguard de React Native][5].

Si aún no está seguro, puede ver si al ejecutar `(cd android && ./gradlew tasks --all) | grep minifyReleaseWithR8` se devuelve algo. Si es así, la minificación está habilitada.

{{% collapse-content title="Manualmente en cada compilación" level="h5" %}}

En su archivo `android/app/build.gradle`, agregue la [versión más reciente del complemento][15] y configúrelo **en la parte superior del archivo**:

```groovy
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
}

datadog {
    checkProjectDependencies = "none" // this is needed in any case for React Native projects
}
```

Para que la carga funcione, debe proporcionar su clave de API de Datadog. Puede especificarla como una variable de entorno `DATADOG_API_KEY`, o crear un archivo `datadog-ci.json` en la raíz de su proyecto que contenga la clave de API:

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

También puede especificar el sitio de Datadog (como `datadoghq.eu`) como una variable de entorno `DATADOG_SITE`, o como una clave `datadogSite` en su archivo `datadog-ci.json`.
Para obtener más información, consulte [Datadog Android SDK Gradle Plugin][6].

Para ejecutar el complemento después de una compilación, ejecute `(cd android && ./gradlew app:uploadMappingRelease)`.

{{% /collapse-content %}}

{{% collapse-content title="Automatice la carga en cada compilación" level="h5" %}}

Instale el complemento como en el paso anterior.

Busque el bucle en `applicationVariants` en el archivo `android/app/build.gradle`. Debería verse como `applicationVariants.all { variant ->`.

Dentro del bucle, agregue el siguiente fragmento:

```groovy
if (project.tasks.findByName("minify${variant.name.capitalize()}WithR8")) {
    tasks["minify${variant.name.capitalize()}WithR8"].finalizedBy { tasks["uploadMapping${variant.name.capitalize()}"] }
}
```

**Nota**: Volver a cargar un mapa del código fuente no sobrescribe el existente si la versión no ha cambiado.

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/application_monitoring/react_native/
[4]: /es/real_user_monitoring/application_monitoring/ios/error_tracking/?tabs=cocoapods#symbolicate-crash-reports
[5]: https://reactnative.dev/docs/signed-apk-android#enabling-proguard-to-reduce-the-size-of-the-apk-optional
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://github.com/cwhenderson20/react-native-crash-tester
[9]: https://fastlane.tools/
[10]: https://appcenter.ms/
[11]: https://www.bitrise.io/
[12]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/react-native#xcode
[13]: https://github.com/DataDog/datadog-react-native-wizard
[14]: https://github.com/DataDog/react-native-performance-limiter
[15]: https://plugins.gradle.org/plugin/com.datadoghq.dd-sdk-android-gradle-plugin
[16]: https://app.datadoghq.com/source-code/setup/rum
[17]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/react-native#inject-debug-id
[18]: /es/error_tracking/frontend/mobile/expo/
[19]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native