---
code_lang: ios
code_lang_weight: 20
description: Habilite informes de fallos y Error Tracking integrales para aplicaciones
  iOS para hacer un seguimiento y resolver problemas con informes detallados.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-watchos-visionos-datadog-rum/
  tag: Blog
  text: Haga un seguimiento de las aplicaciones de watchOS y visionOS con Datadog
    RUM
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Código fuente
  text: Código fuente de dd-sdk-ios
title: Informes de fallos y Error Tracking de iOS
type: multi-code-lang
---
## Descripción general {#overview}

Habilite los informes de fallos y el Error Tracking de iOS para obtener informes de fallos y tendencias de errores integrales. Con esta función, puede acceder a:

 - Dashboards y atributos de fallos de iOS agregados
 - Informes de fallos de iOS simbolizados
 - Análisis de tendencias con Error Tracking de iOS

Para simbolizar sus trazas de pila, busque y cargue sus archivos `.dSYM` a Datadog. Luego, verifique su configuración ejecutando un fallo de prueba y reiniciando su aplicación.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Compatibilidad {#compatibility}

Consulte [Versiones compatibles][15] para obtener una lista de las versiones del sistema operativo y las plataformas que son compatibles con el SDK de iOS.

## Configuración {#setup}

Para comenzar a enviar datos de Error Tracking desde su aplicación iOS o tvOS a Datadog:

### Paso 1 - Declare el SDK de iOS como una dependencia {#step-1-declare-the-ios-sdk-as-a-dependency}

Declare la biblioteca de iOS como una dependencia según su administrador de paquetes. Datadog recomienda usar Swift Package Manager (SPM).

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCore
DatadogRUM
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Puede usar [CocoaPods][1] para instalar `dd-sdk-ios`:

```
pod 'DatadogCore'
pod 'DatadogRUM'
```

[1]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

Puede usar [Carthage][1] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

**Nota**: Datadog no proporciona binarios de Carthage precompilados. Esto significa que Carthage compila el SDK desde el código fuente.
Para compilar e integrar el SDK, ejecute:

```
carthage bootstrap --use-xcframeworks --no-use-binaries
```

Después de compilar, agregue los siguientes XCFrameworks a su proyecto de Xcode (en la sección "Frameworks, Libraries, and Embedded Content"):

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogRUM.xcframework
```

[1]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

### Paso 2 - Especifique los detalles de la aplicación en la interfaz de usuario {#step-2-specify-application-details-in-the-ui}

1. Navegue a {{< ui >}}Error Tracking{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][2] > {{< ui >}}Browser and Mobile{{< /ui >}}.
2. Haga clic en {{< ui >}}New Application{{< /ui >}}.
3. Ingrese un nombre de aplicación y seleccione {{< ui >}}iOS{{< /ui >}} como tipo de aplicación.
4. Haga clic en {{< ui >}}Create Application{{< /ui >}} para generar un ID de aplicación de Datadog y un token de cliente únicos.

### Paso 3 - Inicialice la biblioteca {#step-3-initialize-the-library}

#### Actualice el fragmento de inicialización {#update-the-initialization-snippet}

En el fragmento de inicialización, establezca un nombre de entorno y un nombre de servicio.

Para garantizar la seguridad de sus datos, debe usar un token de cliente. Si usó solo [claves de Datadog API][5] para configurar la biblioteca `dd-sdk-ios`, quedarían expuestas del lado del cliente en el código de bytes de la aplicación iOS.

Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][6].

El SDK debe inicializarse lo antes posible en el ciclo de vida de la aplicación, específicamente en la devolución de llamada `AppDelegate` de `application(_:didFinishLaunchingWithOptions:)`. Esto garantiza que todas las mediciones, incluida la duración del inicio de la aplicación, se capturen correctamente. Para aplicaciones creadas con SwiftUI, puede usar `@UIApplicationDelegateAdaptor` para conectarse a `AppDelegate`.

<div class="alert alert-warning">Inicializar el SDK en otro lugar (por ejemplo, más tarde durante la carga de la vista) puede resultar en telemetría inexacta o faltante, especialmente en torno al rendimiento del inicio de la aplicación.</div>

Para obtener más información, consulte [Using Tags][7].

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .eu1,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us3,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us5,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us1_fed,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us2_fed,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap1,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap2,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .uk1,
    service: "<service name>"
  ),
  trackingConsent: trackingConsent
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

#### Instrumente sus webviews (opcional) {#instrument-your-webviews-optional}

Agregue el módulo DatadogWebViewTracking usando su administrador de dependencias preferido.

Para rastrear errores y problemas de rendimiento dentro del contenido web, habilite el rastreo de webview para sus instancias de WKWebView. Esto le permite hacer un seguimiento de errores de JavaScript, solicitudes de red e interacciones de usuario que ocurren dentro de páginas web integradas, brindándole visibilidad completa de los componentes web de su aplicación híbrida.

Especifique qué hosts rastrear proporcionando una lista de dominios. Solo se monitorea y reporta a Datadog el contenido web de los hosts especificados.

```swift
import DatadogWebViewTracking

let webview = WKWebView(...)

// start tracking webviews
WebViewTracking.enable(webView: webview, hosts: ["foo.bar"])

//stop tracking webviews (after the user stops navigating the web page)
WebViewTracking.disable(webView: webview)
```

Para obtener más información, consulte [Web View Tracking][3].

### Paso 4 - Agregar informe de fallos {#step-4-add-crash-reporting}

El informe de fallos captura las fallas fatales cuando su aplicación termina inesperadamente, además de los errores que Error Tracking muestra en una interfaz unificada.

Para habilitar el informe de fallos, agregue el paquete de acuerdo con su administrador de dependencias y actualice su fragmento de inicialización.

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Para integrar usando Swift Package Manager de Apple, agregue lo siguiente como una dependencia a su `Package.swift`:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
```

En su proyecto, vincule las siguientes bibliotecas:

```
DatadogCrashReporting
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Puede usar [CocoaPods][1] para instalar `dd-sdk-ios`:

```
pod 'DatadogCrashReporting'
```

[1]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

Puede usar [Carthage][1] para instalar `dd-sdk-ios`:

```
github "DataDog/dd-sdk-ios"
```

En Xcode, vincule los siguientes frameworks:

```
DatadogCrashReporting.xcframework
```

[1]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

Actualice su fragmento de inicialización para incluir el informe de fallos:

```swift
import DatadogCore
import DatadogCrashReporting

Datadog.initialize(...)

CrashReporting.enable()
```

### Paso 5 - Agregar informe de bloqueos de la aplicación {#step-5-add-app-hang-reporting}

Los bloqueos de la aplicación son un tipo de error específico de iOS que ocurre cuando la aplicación no responde durante demasiado tiempo. Los bloqueos de la aplicación se reportan a través del SDK de iOS (no a través de [Logs][10]). De forma predeterminada, el informe de bloqueos de la aplicación está **deshabilitado**, pero puede habilitarlo y establecer su propio umbral para monitorear los bloqueos de la aplicación que duren más que una duración que puede especificar en el parámetro de inicialización `appHangThreshold`. Cuando está habilitado, cualquier pausa en el hilo principal que sea más larga que el `appHangThreshold` especificado se considera un "bloqueo" en [{{< ui >}}Error Tracking{{< /ui >}}][1]. Un umbral personalizable le permite encontrar el equilibrio adecuado entre una observabilidad detallada y una ruidosa. Consulte [Configurar el umbral de bloqueo de la aplicación](#configure-app-hang-threshold) para obtener más orientación sobre cómo establecer este valor.

Existen dos tipos de bloqueos:

- **Bloqueo fatal de la aplicación**: Cómo se reporta un bloqueo si nunca se recupera y la aplicación termina. Los bloqueos fatales de la aplicación se marcan como un "Crash" en Error Tracking y en el explorador de RUM.

  {{< img src="real_user_monitoring/error_tracking/ios-fatal-app-hang-1.png" alt="Un bloqueo fatal de la aplicación en el panel lateral de Error." style="width:100%;" >}}

- **Bloqueo no fatal de la aplicación**: Cómo se reporta un bloqueo si la aplicación se recupera de un bloqueo relativamente corto y continúa ejecutándose. Los bloqueos de aplicaciones no fatales no tienen una marca de "Crash" en Error Tracking ni en el explorador de RUM.

  {{< img src="real_user_monitoring/error_tracking/ios-non-fatal-app-hang-1.png" alt="Un bloqueo de aplicación no fatal en el panel lateral de Error." style="width:100%;" >}}

{{% collapse-content title="Habilitar el seguimiento de bloqueos de aplicaciones" level="h4" expanded=false id="enable-app-hang-monitoring" %}}

Para habilitar el seguimiento de bloqueos de aplicaciones:

1. [Habilitar el informe de fallos](#step-4---add-crash-reporting).

2. Actualice el fragmento de inicialización con el parámetro `appHangThreshold` establecido en la duración mínima que desea que se reporten los bloqueos de la aplicación, en segundos. Por ejemplo, use `0.25` para reportar bloqueos que duren al menos 250 ms:

   ```swift
   RUM.enable(
       with: RUM.Configuration(
           applicationID: "<application id>",
           appHangThreshold: 0.25
       )
   )
   ```

   Consulte [Configurar el umbral de bloqueo de la aplicación](#configure-app-hang-threshold) para obtener más orientación sobre cómo establecer este valor.

   Asegúrese de seguir los pasos a continuación para obtener [trazas de pila desofuscadas](#step-6---get-deobfuscated-stack-traces), los cuales transforman direcciones de memoria crípticas en nombres de funciones y números de línea legibles para una depuración efectiva.

{{% /collapse-content %}}

{{% collapse-content title="Configurar el umbral de bloqueo de la aplicación" level="h4" expanded=false id="configure-app-hang-threshold" %}}

Elija el valor de umbral correcto según sus necesidades de seguimiento:

- **Para desarrollo y depuración:**
  - Comience con `appHangThreshold: 0.25` segundos (250 ms) para detectar la mayoría de los problemas de rendimiento
  - Ajuste incrementalmente (más bajo o más alto) para encontrar la configuración adecuada para sus necesidades específicas
- **Para monitoreo de producción:**
  - Establezca `appHangThreshold` entre `2.0` y `3.0` segundos para filtrar bloqueos ruidosos y centrarse en problemas de rendimiento significativos
  - Esto se alinea con las expectativas de experiencia del usuario, donde los bloqueos de menos de 2 segundos son menos notorios

#### Límites de umbral {#threshold-limits}
- Mínimo: `0.1` segundos (100 ms); sin embargo, establecer el umbral en valores tan pequeños puede generar un informe excesivo de bloqueos
- Rango recomendado: `0.25` a `3.0` segundos
- El SDK utiliza una tolerancia del 2.5% para reducir el uso de CPU, lo que significa que algunos bloqueos que duran cerca de `appHangThreshold` podrían no reportarse

##### Ejemplo de configuración {#configuration-example}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        appHangThreshold: 2.0  // Report hangs lasting 2+ seconds
    )
)
```

{{% /collapse-content %}}

{{% collapse-content title="Deshabilitar el seguimiento de bloqueos de la aplicación" level="h4" expanded=false id="set-tracking-consent" %}}

Para deshabilitar el seguimiento de bloqueos de la aplicación, actualice el fragmento de inicialización y establezca el parámetro `appHangThreshold` en `nil`.

{{% /collapse-content %}}

### Paso 6 - Obtener trazas de pila desofuscadas {#step-6-get-deobfuscated-stack-traces}

Los informes de bloqueo se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Para mapear estas direcciones en información de símbolos legible (un proceso llamado simbolización), Datadog requiere archivos `.dSYM`, los cuales se generan en el proceso de compilación o distribución de su aplicación.

**Nota:** Error Tracking admite la simbolización de archivos de símbolos del sistema para iOS v14+ arquitectura arm64 y arm64e. Los archivos `.dSYM` tienen un límite de tamaño de **2 GB** cada uno.

Para ayudarle a depurar errores, Datadog utiliza un ID de compilación generado único para desofuscar las trazas de pila, haciéndolas coincidir con sus archivos de mapeo correspondientes. Este proceso ocurre independientemente de si los archivos de mapeo se cargaron durante las compilaciones de preproducción o producción, asegurando que la información correcta esté disponible para procesos de control de calidad eficientes al revisar bloqueos y errores en Datadog.

Para aplicaciones iOS, la coincidencia de trazas de pila y archivos de símbolos depende de su campo `uuid`.

{{% collapse-content title="Encuentre sus archivos .dSYM" level="h4" expanded=false id="find-your-dsym-files" %}}

Cada aplicación iOS produce archivos `.dSYM` para cada módulo de la aplicación. Estos archivos minimizan el tamaño binario de una aplicación y permiten una mayor velocidad de descarga. Cada versión de la aplicación contiene un conjunto de archivos `.dSYM`.

Dependiendo de su configuración, es posible que necesite descargar archivos `.dSYM` desde App Store Connect o encontrarlos en su máquina local.

| Bitcode habilitado | Descripción |
|---|---|
| Sí, los archivos | `.dSYM` están disponibles después de que [App Store Connect][12] complete el procesamiento de la compilación de su aplicación. |
| No | Xcode exporta `.dSYM` archivos a `$DWARF_DSYM_FOLDER_PATH` al final de la compilación de su aplicación. Asegúrese de que el ajuste de compilación `DEBUG_INFORMATION_FORMAT` esté establecido en {{< ui >}}DWARF with dSYM File{{< /ui >}}. De forma predeterminada, los proyectos de Xcode solo establecen `DEBUG_INFORMATION_FORMAT` en {{< ui >}}DWARF with dSYM File{{< /ui >}} para la configuración del proyecto Release. |

{{% /collapse-content %}}

{{% collapse-content title="Cargue sus archivos .dSYM" level="h4" expanded=false id="upload-your-dsym-files" %}}

Al cargar sus archivos `.dSYM` a Datadog, obtiene acceso a la ruta del archivo y al número de línea de cada marco en la traza de pila relacionada con un error.

Después de que su aplicación se bloquea y usted reinicia la aplicación, el SDK de iOS carga un informe de bloqueo a Datadog.

**Nota**: Volver a cargar un archivo `.dSYM` con la misma versión de la aplicación no sobrescribe el existente.

{{< tabs >}}
{{% tab "Datadog CI" %}}

Puede usar la herramienta de línea de comandos [@datadog/datadog-ci][1] para cargar sus archivos `.dSYM`:

```sh
export DATADOG_API_KEY="<API KEY>"

// if you have a zip file containing dSYM files
npx @datadog/datadog-ci dsyms upload appDsyms.zip

// if you have a folder containing dSYM files
npx @datadog/datadog-ci dsyms upload /path/to/appDsyms/
```

**Nota**: Para configurar la herramienta usando el punto de conexión de la UE, establezca la variable de entorno `DATADOG_SITE` en `datadoghq.eu`. Para anular la URL completa del punto de conexión de ingesta, defina la variable de entorno `DATADOG_DSYM_INTAKE_URL`.

  Por ejemplo, para configurar para diferentes sitios de Datadog:

  ```sh
  # For EU endpoint
  export DATADOG_SITE="datadoghq.eu"
  export DATADOG_API_KEY="<API KEY>"
  npx @datadog/datadog-ci dsyms upload appDsyms.zip

  # For custom intake URL
  export DATADOG_DSYM_INTAKE_URL="https://your-custom-endpoint.com"
  export DATADOG_API_KEY="<API KEY>"
  npx @datadog/datadog-ci dsyms upload appDsyms.zip
  ```

[1]: https://www.npmjs.com/package/@datadog/datadog-ci

{{% /tab %}}
{{% tab "Fastlane" %}}

El plugin de Fastlane le ayuda a cargar archivos `.dSYM` a Datadog desde su configuración de Fastlane.

1. Agregue [`fastlane-plugin-datadog`][1] a su proyecto.

   ```sh
   fastlane add_plugin datadog
   ```

2. Configure Fastlane para cargar sus símbolos.

   ```ruby
   # download_dsyms action feeds dsym_paths automatically
   lane :upload_dsym_with_download_dsyms do
     download_dsyms
     upload_symbols_to_datadog(api_key: "datadog-api-key")
   end
   ```

Para obtener más información, consulte [`fastlane-plugin-datadog`][1].

[1]: https://github.com/DataDog/datadog-fastlane-plugin

{{% /tab %}}
{{% tab "GitHub Actions" %}}

La [Acción de GitHub de Datadog para cargar dSYMs][1] le permite cargar sus símbolos en sus trabajos de Acciones de GitHub:

```yml
name: Upload dSYM Files

jobs:
  build:
    runs-on: macos-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v2

      - name: Generate/Download dSYM Files
        uses: ./release.sh

      - name: Upload dSYMs to Datadog
        uses: DataDog/upload-dsyms-github-action@v1
        with:
          api_key: ${{ secrets.DATADOG_API_KEY }}
          site: datadoghq.com
          dsym_paths: |
            path/to/dsyms/folder
            path/to/zip/dsyms.zip
```

Para obtener más información, consulte [comandos de dSYMs][2].

[1]: https://github.com/marketplace/actions/datadog-upload-dsyms
[2]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/dsyms/README.md

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Crash Reporting y Error Tracking para iOS, provoque un fallo en su aplicación y confirme que el error aparece en Datadog.

1. Ejecute su aplicación en un simulador de iOS o en un dispositivo real. Asegúrese de que el depurador no esté conectado. De lo contrario, Xcode captura el fallo antes que el SDK de iOS.
2. Ejecute el código que contiene el fallo:

   ```swift
   func didTapButton() {
   fatalError("Crash the app")
   }
   ```

3. Después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de iOS cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Funciones avanzadas de Error Tracking {#advanced-error-tracking-features}

{{% collapse-content title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" level="h3" expanded=false id="set-tracking-consent" %}}

Para cumplir con el reglamento GDPR, el SDK de iOS requiere el valor de consentimiento de seguimiento en la inicialización.

El ajuste `trackingConsent` puede ser uno de los siguientes valores:

1. `.pending`: El SDK de iOS comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. El SDK de iOS espera el nuevo valor de consentimiento de seguimiento para determinar qué hacer con los datos procesados por lotes.
2. `.granted`: El SDK de iOS comienza a recopilar los datos y los envía a Datadog.
3. `.notGranted`: El SDK de iOS no recopila ningún dato y no envía logs, trazas ni eventos a Datadog.

Para **cambiar el valor de consentimiento de seguimiento** después de que el SDK de iOS se haya inicializado, utilice la llamada API `Datadog.set(trackingConsent:)`. El SDK de iOS cambia su comportamiento según el nuevo valor.

Por ejemplo, si el consentimiento de seguimiento actual es `.pending`:

- Si cambia el valor a `.granted`, el SDK de iOS envía todos los datos actuales y futuros a Datadog.
- Si cambia el valor a `.notGranted`, el SDK de iOS borra todos los datos actuales y no recopila datos futuros.

{{% /collapse-content %}}

{{% collapse-content title="Tasas de muestreo de sesiones" level="h3" expanded=false id="sample-session-rates" %}}

Para controlar los datos que su aplicación envía a Datadog, puede especificar una tasa de muestreo para las sesiones mientras [inicializa el SDK de iOS][14]. La tasa es un porcentaje entre 0 y 100. De forma predeterminada, `sessionSamplingRate` está configurado en 100 (mantener todas las sesiones).

Por ejemplo, para mantener solo el 50% de las sesiones, utilice:

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let configuration = RUM.Configuration(
    applicationID: "<application id>",
    sessionSampleRate: 50
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.sessionSampleRate = 50;
```
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="Enviar datos cuando el dispositivo está desconectado" level="h3" expanded=false id="sending-data-device-offline" %}}

El SDK de iOS garantiza que los datos permanezcan disponibles cuando el dispositivo de un usuario final está desconectado. En casos de áreas con poca red, o cuando la batería del dispositivo es demasiado baja, el dispositivo primero almacena todos los eventos en lotes. Los envía tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de iOS no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si una carga de datos falla, el dispositivo mantiene el lote hasta que pueda completar una carga exitosa.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

**Nota**: Para garantizar que el SDK de iOS no utilice demasiado espacio en disco, el dispositivo descarta automáticamente los datos en el disco si estos se vuelven demasiado antiguos.

{{% /collapse-content %}}

{{% collapse-content title="Agregar informes de terminaciones por watchdog" level="h3" expanded=false id="add-watchdog-terminations-reporting" %}}

En el ecosistema de Apple, el sistema operativo emplea un mecanismo de watchdog para monitorear el estado de las aplicaciones y las termina si dejan de responder o consumen recursos excesivos como CPU y memoria. Estas terminaciones por watchdog son fatales y no recuperables (más detalles en la [documentación oficial de Apple][13]).

De forma predeterminada, el informe de terminaciones por watchdog está **deshabilitado**, pero puede habilitarlo utilizando el parámetro de inicialización `trackWatchdogTerminations`.

Cuando está habilitado, la aplicación informa una terminación por watchdog y se adjunta a la sesión de usuario anterior en el siguiente inicio de la aplicación, si se cumplen todas las siguientes condiciones:

- La aplicación no se actualizó mientras tanto,

- Y no llamó ni a `exit` ni a `abort`,

- Y tampoco se bloqueó, ya sea debido a una excepción o debido a un [bloqueo de la aplicación](#step-5---add-app-hang-reporting) fatal,

- Y no fue cerrada forzosamente por el usuario,

- Y el dispositivo no se reinició (lo cual incluye actualizaciones del sistema operativo).

{{< img src="real_user_monitoring/error_tracking/ios-watchdog-termination-1.png" alt="Una terminación por watchdog en el panel lateral de Error Tracking." style="width:100%;" >}}

#### Habilite el informe de terminaciones por watchdog {#enable-watchdog-terminations-reporting}

Para habilitar el informe de terminaciones por watchdog:

1. [Habilitar el informe de fallos](#step-4---add-crash-reporting).

2. Actualice el fragmento de inicialización con la marca `trackWatchdogTerminations`:

    ```swift
    RUM.enable(
        with: RUM.Configuration(
            applicationID: "<application id>",
            trackWatchdogTerminations: true
        )
    )
    ```

#### Deshabilite el informe de terminaciones por watchdog {#disable-watchdog-terminations-reporting}

Para deshabilitar el informe de terminaciones por watchdog, actualice el fragmento de inicialización y establezca el parámetro `trackWatchdogTerminations` en `false`.

{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/error-tracking/settings/setup/client
[3]: /es/real_user_monitoring/ios/web_view_tracking/
[4]: /es/real_user_monitoring/ios/data_collected/
[5]: /es/account_management/api-app-keys/#api-keys
[6]: /es/account_management/api-app-keys/#client-tokens
[7]: /es/getting_started/tagging/using_tags/#rum--session-replay
[8]: /es/real_user_monitoring/ios/advanced_configuration/#initialization-parameters
[9]: /es/real_user_monitoring/explorer/
[10]: /es/logs/log_collection/ios
[12]: https://appstoreconnect.apple.com/
[13]: https://developer.apple.com/documentation/xcode/addressing-watchdog-terminations
[14]: https://github.com/DataDog/dd-sdk-ios
[15]: /es/real_user_monitoring/mobile_and_tv_monitoring/supported_versions/ios/