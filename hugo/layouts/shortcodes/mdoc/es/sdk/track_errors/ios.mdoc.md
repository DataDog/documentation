[iOS Crash Reporting and Error Tracking][1] muestra cualquier problema en su aplicación y los errores más recientes disponibles. Puede ver los detalles y atributos de los errores, incluido JSON, en el [RUM Explorer][3].

## Informar errores automáticamente {% #automatically-report-errors %}

Para informar bloqueos fatales, agregue el módulo Crash Reporting y habilítelo después de inicializar el SDK:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore
import DatadogCrashReporting

Datadog.initialize(...)

CrashReporting.enable()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;
@import DatadogCrashReporting;

[DDDatadog initializeWithConfiguration:configuration trackingConsent:trackingConsent];

[DDCrashReporter enable];
```

{% /tab %}
{% /tabs %}

Para informar también sobre **App Hangs** (la aplicación deja de responder durante demasiado tiempo), habilite Crash Reporting y establezca un `appHangThreshold`, en segundos:

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        appHangThreshold: 0.25
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.appHangThreshold = 0.25;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Para informar también sobre **Watchdog Terminations** (el sistema operativo cierra la aplicación por no responder o por usar recursos excesivos), habilite Crash Reporting y establezca `trackWatchdogTerminations`:

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        trackWatchdogTerminations: true
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.trackWatchdogTerminations = YES;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**Nota**: Los bloqueos de la aplicación (app hangs) y las terminaciones por Watchdog solo se monitorean en la aplicación principal, no en extensiones de aplicación ni widgets.

### Informes de fallos y de aplicaciones que dejan de responder en macOS {% #crash-and-app-hang-reporting-on-macos %}

En macOS, Crash Reporting y App Hangs funcionan igual que en iOS, con las siguientes diferencias:

- Las terminaciones por Watchdog no están disponibles y la opción `trackWatchdogTerminations` no existe.
- Las excepciones de Objective-C (`NSException`) que AppKit captura en el hilo principal no se informan, porque AppKit las registra y mantiene la aplicación en ejecución. Si establece el valor predeterminado de usuario `NSApplicationCrashOnExceptions` en `YES`, la aplicación se bloquea en su lugar y el bloqueo se informa como una señal `SIGTRAP` sin el nombre o motivo de la excepción.

### Informar errores desde registros {% #report-errors-from-logs %}

Los registros "Error" y "critical" enviados con `Logger` se reportan automáticamente como errores de RUM y se vinculan a la vista de RUM actual. Esto requiere que la función de Logs esté habilitada y solo se aplica a los registros que realmente se envían, por lo que los registros descartados por `remoteSampleRate` o `remoteLogThreshold` no se reportan:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogLogs

let logger = Logger.create()

logger.error("message")
logger.critical("message")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogLogs;

DDLogger *logger = [DDLogger createWith:[DDLoggerConfiguration new]];
[logger error:@"message"];
[logger critical:@"message"];
```

{% /tab %}
{% /tabs %}

## Informar errores manualmente {% #manually-report-errors %}

Para rastrear errores específicos, notifique a `RUMMonitor.shared()` cuando ocurra un error utilizando uno de los siguientes métodos:

- `.addError(message:)`
- `.addError(error:)`

{% tabs %}
{% tab label="Swift" %}

```swift
let rum = RUMMonitor.shared()
rum.addError(message: "error message.")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[[DDRUMMonitor shared] addErrorWithMessage:@"error message." stack:nil source:DDRUMErrorSourceCustom attributes:@{}];
```

{% /tab %}
{% /tabs %}

Para obtener más detalles y opciones disponibles, consulte [`RUMMonitorProtocol` en GitHub][2].

Para conocer los atributos recopilados, consulte [Datos recopilados](/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes).

## Cargue símbolos de depuración para obtener seguimientos de pila desofuscados {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Los informes de bloqueo se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Para convertir estas direcciones en información legible sobre los símbolos (un proceso llamado simbolización), cargue los archivos `.dSYM` generados durante el proceso de compilación o distribución de su aplicación. Datadog hace coincidir los seguimientos de pila con los archivos de símbolos utilizando su campo `uuid`.

Xcode exporta archivos `.dSYM` a `$DWARF_DSYM_FOLDER_PATH` al final de la compilación de su aplicación. Asegúrese de que la configuración de compilación `DEBUG_INFORMATION_FORMAT` esté establecida en {% ui %}DWARF with dSYM File{% /ui %}. Si Bitcode está habilitado, descargue los archivos `.dSYM` de [App Store Connect][4] una vez que se haya procesado su compilación.

Cargue sus archivos `.dSYM` con una de las siguientes herramientas. Si vuelve a cargar un archivo `.dSYM` con la misma versión de la aplicación, no sobrescribirá el archivo existente.

{% tabs %}
{% tab label="Datadog CI" %}

Utilice la herramienta de línea de comandos [`@datadog/datadog-ci`][5]:

```sh
export DATADOG_API_KEY="<API KEY>"

# if you have a zip file containing dSYM files
npx @datadog/datadog-ci dsyms upload appDsyms.zip

# if you have a folder containing dSYM files
npx @datadog/datadog-ci dsyms upload /path/to/appDsyms/
```

Para cargar en un sitio de Datadog distinto a US1, configure la variable de entorno `DATADOG_SITE` (por ejemplo, `datadoghq.eu`).

{% /tab %}
{% tab label="Fastlane" %}

1. Agregue [`fastlane-plugin-datadog`][6] a su proyecto:

   ```sh
   fastlane add_plugin datadog
   ```

2. Configure Fastlane para cargar sus símbolos:

   ```ruby
   # download_dsyms action feeds dsym_paths automatically
   lane :upload_dsym_with_download_dsyms do
     download_dsyms
     upload_symbols_to_datadog(api_key: "datadog-api-key")
   end
   ```

{% /tab %}
{% tab label="GitHub Actions" %}

Utilice [Datadog Upload dSYMs GitHub Action][7] en sus trabajos de GitHub Action:

```yaml
- name: Upload dSYMs to Datadog
  uses: DataDog/upload-dsyms-github-action@v1
  with:
    api_key: ${{ secrets.DATADOG_API_KEY }}
    site: datadoghq.com
    dsym_paths: |
      path/to/dsyms/folder
      path/to/zip/dsyms.zip
```

{% /tab %}
{% /tabs %}

Los archivos `.dSYM` están limitados a 2 GB cada uno sin comprimir, en cargas de archivos zip de hasta 800 MB, y los símbolos no están disponibles para fallas en simuladores. Para conocer estas limitaciones y otras opciones, consulte [iOS Crash Reporting and Error Tracking][1].

[1]: /es/error_tracking/frontend/mobile/ios/
[2]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://appstoreconnect.apple.com/
[5]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-fastlane-plugin
[7]: https://github.com/marketplace/actions/datadog-upload-dsyms
