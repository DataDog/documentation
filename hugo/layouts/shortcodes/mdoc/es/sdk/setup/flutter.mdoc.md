<!--
This partial contains setup instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus aplicaciones de Flutter con el SDK de Datadog para Flutter.

El SDK de Flutter admite [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][6] y [Session Replay][7].

## Configuración {% #setup %}

{% stepper level="h4" %}

{% step title="Agregar las dependencias" %}

Primero, asegúrese de que su entorno esté configurado para cada plataforma.

{% alert level="info" %}
Datadog admite Flutter Monitoring para iOS, Android y Web para Flutter 3.27+.
{% /alert %}

Datadog admite Flutter Web a partir de la v3 del SDK, con algunas limitaciones conocidas.

* Las acciones de larga duración (`startAction` y `stopAction`) no son compatibles
* Los mapeadores de eventos no son compatibles.

#### iOS {% #ios %}

El SDK de Datadog para Flutter admite la integración tanto con Cocoapods como con Swift Package Manager (SPM).

Si utiliza Cocoapods, su Podfile de iOS, ubicado en `ios/Podfile`, debe tener `use_frameworks!` establecido en true (que es el valor predeterminado en Flutter) y debe establecer su versión de destino de iOS >= 12.0.

Esta restricción suele estar comentada en la línea superior del Podfile y debería decir:

```ruby
platform :ios, '12.0'
```

Puede reemplazar `12.0` por cualquier versión mínima de iOS que desee admitir que sea 12.0 o superior.

#### Android {% #android %}

Para Android, su versión de `minSdkVersion` debe ser >= 23, y su `compileSdkVersion` debe ser >= 35. Los clientes que utilizan Flutter después de 3.27 generalmente tienen estas variables establecidas en constantes de Flutter (`flutter.minSdkVersion` y `flutter.compileSdkVersion`), y no tienen que cambiarse manualmente.

Si utiliza Kotlin, debe ser una versión >= 2.1.0. Las versiones de Flutter superiores a 3.27 emiten una advertencia indicando que las versiones anteriores de Kotlin no son compatibles y proporcionan instrucciones para la actualización.

Estas restricciones generalmente se mantienen en su archivo `android/app/build.gradle` o en su archivo `android/gradle.properties`.

#### Web {% #web %}

Para Web, agregue lo siguiente a su `index.html` bajo la etiqueta `head`:

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_logs_cdn_path" /%}"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_rum_cdn_path" /%}"></script>
```

Esto carga los Datadog Browser SDKs para Logs y RUM distribuidos por CDN. La versión síncrona del Browser SDK distribuida por CDN es la única versión compatible con el Datadog Flutter Plugin.

#### Agregar el plugin {% #add-the-plugin %}

Agregue lo siguiente a su archivo `pubspec.yaml`:

```yaml
dependencies:
  datadog_flutter_plugin: ^3.0.0
```

{% /step %}

{% step title="Inicializar el SDK" %}

Cree un objeto de configuración para cada función de Datadog (como Logs o RUM) con el siguiente fragmento. Si no pasa una configuración para una función determinada, esa función se deshabilita.

```dart
// Determine the user's consent to be tracked
final trackingConsent = ...
final configuration = DatadogConfiguration(
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true,
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<RUM_APPLICATION_ID>',
  )
);
```

Para obtener más información sobre las opciones de configuración disponibles, consulte la [documentación del objeto DatadogConfiguration][3].

Para proteger los datos, debe usar un token de cliente. No puede usar claves de API de Datadog para configurar el Datadog [Flutter Plugin][4].

* Si está usando RUM, configure un {% ui %}Client Token{% /ui %} y un {% ui %}Application ID{% /ui %}.
* Si solo está usando Logs, inicialice la biblioteca con un token de cliente.

Puede inicializar la biblioteca usando uno de los dos métodos en su archivo `main.dart`.

* Use `DatadogSdk.runApp` para configurar automáticamente [Error Tracking][5].

```dart
await DatadogSdk.runApp(configuration, TrackingConsent.granted, () async {
  runApp(const MyApp());
})
```

* También puede configurar manualmente [Error Tracking][5]. `DatadogSdk.runApp` llama a `WidgetsFlutterBinding.ensureInitialized`, por lo que si no está usando `DatadogSdk.runApp`, debe llamar a este método antes de llamar a `DatadogSdk.instance.initialize`.

```dart
WidgetsFlutterBinding.ensureInitialized();
final originalOnError = FlutterError.onError;
FlutterError.onError = (details) {
  DatadogSdk.instance.rum?.handleFlutterError(details);
  originalOnError?.call(details);
};
final platformOriginalOnError = PlatformDispatcher.instance.onError;
PlatformDispatcher.instance.onError = (e, st) {
  DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
  );
  return platformOriginalOnError?.call(e, st) ?? false;
};
await DatadogSdk.instance.initialize(configuration, TrackingConsent.granted);
runApp(const MyApp());
```

Puede ajustar la tasa de muestreo de la sesión con el parámetro `sessionSamplingRate`, pero Datadog recomienda utilizar [filtros de retención][8] para controlar el volumen retenido. Para obtener más detalles, consulte [Administrar sesiones][9].

{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del RGPD)" %}

Para cumplir con el RGPD, el SDK de Flutter de Datadog requiere el valor `trackingConsent` durante la inicialización.

Establezca `trackingConsent` en uno de los siguientes valores:

* `TrackingConsent.pending`: El SDK de Flutter de Datadog comienza a recopilar y procesar los datos por lotes, pero no los envía a Datadog. Espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos procesados por lotes.
* `TrackingConsent.granted`: El SDK de Flutter de Datadog comienza a recopilar los datos y los envía a Datadog.
* `TrackingConsent.notGranted`: El SDK de Flutter de Datadog no recopila ningún dato, lo que significa que no se envían registros, trazas ni eventos a Datadog.

Para cambiar el valor de consentimiento de seguimiento después de que el SDK se haya inicializado, utilice la llamada API `DatadogSdk.setTrackingConsent`.

El SDK cambia su comportamiento según el nuevo valor. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.pending`:

* Si lo cambia a `TrackingConsent.granted`, el SDK envía todos los datos actuales y futuros a Datadog;
* Si lo cambia a `TrackingConsent.notGranted`, el SDK elimina todos los datos actuales y no recopila ningún dato futuro.

{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

RUM se habilita cuando pasa un `rumConfiguration` a la configuración del SDK. Para configurar lo que recopila RUM, como vistas, interacciones de usuario y solicitudes de red, continúe con [Habilitar el módulo Datadog RUM][10].

{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

El SDK de Flutter ayuda a que los datos estén disponibles cuando el dispositivo de su usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos se almacenan primero en lotes en el dispositivo local. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para garantizar que el SDK de Flutter no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación se ejecuta en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos.

**Nota**: Los datos almacenados en el disco se eliminan automáticamente cuando tienen demasiada antigüedad para que el SDK de Flutter no utilice demasiado espacio en disco.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/flutter/
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[4]: https://pub.dev/packages/datadog_flutter_plugin
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[6]: /es/product_analytics/
[7]: /es/session_replay/?platform=flutter
[8]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[10]: /es/real_user_monitoring/setup/enable_rum/?platform=flutter
