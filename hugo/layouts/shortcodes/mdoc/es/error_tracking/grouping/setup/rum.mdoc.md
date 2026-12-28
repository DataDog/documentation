<!--
This customizable partial requires the `platform` trait, with the following options:
- show_all
- browser
- android
- flutter
- ios
- react_native
-->
Si aún no está recopilando eventos de RUM de navegador con Datadog, consulte la [documentación de configuración de RUM Browser Monitoring][3] o la [documentación de configuración de RUM Mobile and TV Monitoring][4].

{% if includes($platform, ["show_all", "android"]) %}
### Android {% #android %}

{% alert level="info" %}
Para usar la agrupación personalizada, necesita el SDK de Android de Datadog `2.7.0` o superior.
{% /alert %}

Para agregar una huella digital personalizada al informar errores manualmente, puede agregar un atributo predefinido al llamar a `addError`:

```kotlin
GlobalRumMonitor.get().addError(
  "My error message",
  RumErrorSource.SOURCE,
  exception,
  mapOf(
    RumAttributes.ERROR_CUSTOM_FINGERPRINT to "my-custom-grouping-fingerprint"
  )
)
```

O bien, puede usar `errorEventMapper`:

```kotlin
val rumConfiguration = RumConfiguration.Builder("rum-application-id")
  .setErrorEventMapper(object : EventMapper<ErrorEvent> {
    override fun map(event: ErrorEvent): ErrorEvent {
        event.error.fingerprint = "my-custom-grouping-fingerprint"
        return event
    }
  }).build()
RUM.enable(rumConfiguration)
```
{% /if %}

{% if includes($platform, ["show_all", "browser"]) %}
### Browser {% #browser %}

Para usar la agrupación personalizada, necesita el SDK de navegador de Datadog [v4.42.0 o posterior][6], un [error de RUM de navegador][5] y un atributo de cadena adicional.

Si ya está [recopilando errores de navegador][5], es posible agregar el atributo de cualquiera de las siguientes maneras:

* Agregar un atributo `dd_fingerprint` al objeto de error:

```javascript
import { datadogRum } from '@datadog/browser-rum';
// Send a custom error with context
const error = new Error('Something went wrong');
error.dd_fingerprint = 'my-custom-grouping-fingerprint'
datadogRum.addError(error);
```

* O bien, usar el callback `beforeSend` con un atributo `error.fingerprint`:

```javascript
DD_RUM.init({
  ...
  beforeSend: () => {
    if (event.type === 'error') {
      event.error.fingerprint = 'my-custom-grouping-fingerprint'
    }
  },
})
```

En ambos casos, `my-custom-grouping-material` se utiliza para agrupar los errores de RUM de navegador en un solo problema en Error Tracking.
{% /if %}

{% if includes($platform, ["show_all", "flutter"]) %}
### Flutter {% #flutter %}

{% alert level="info" %}
Para usar la agrupación personalizada, necesita el SDK de Flutter de Datadog `2.4.0` o superior.
{% /alert %}

Para agregar una huella digital personalizada al informar errores manualmente, puede agregar un atributo predefinido al llamar a `addError`:

```dart
final rum = DatadogSdk.instance.rum;
rum?.addErrorInfo("My error message",
  RumErrorSource.source,
  attributes: {
    DatadogAttributes.errorFingerprint: 'my-custom-grouping-fingerprint',
  },
);
```

O bien, puede usar `errorEventMapper`:

```dart
RumErrorEvent? mapRumErrorEvent(RumErrorEvent event) {
  event.error.fingerprint = "my-custom-grouping-fingerprint";
  return event;
}

final rumConfiguration = DatadogRumConfiguration(
  // ...
  errorEventMapper: mapRumErrorEvent,
);

final configuration = DatadogConfiguration(
    // ...
    rumConfiguration: rumConfiguration,
);
```
{% /if %}

{% if includes($platform, ["show_all", "ios"]) %}
### iOS {% #ios %}

{% alert level="info" %}
Para usar la agrupación personalizada, necesita el SDK de Datadog para iOS `2.8.1` o superior.
{% /alert %}

Para agregar una huella digital personalizada al informar errores manualmente, puede agregar un atributo predefinido al llamar a `addError`:

```swift
RUMMonitor.shared().addError(
  message: "My error message",
  source: .source,
  attributes: [
    RUM.Attributes.errorFingerprint: "my-custom-grouping-fingerprint"
  ]
)
```

O bien, puede usar `errorEventMapper`:

```swift
var config = RUM.Configuration(applicationID: "rum-application-id")
config.errorEventMapper = { errorEvent in
  var errorEvent = errorEvent
  errorEvent.error.fingerprint = "my-custom-grouping-fingerprint"
  return errorEvent
}
RUM.enable(with: config)
```
{% /if %}

{% if includes($platform, ["show_all", "react_native"]) %}
### React Native {% #react-native %}

{% alert level="info" %}
Para usar la agrupación personalizada, necesita el SDK de Datadog RUM `2.4.2` o superior.
{% /alert %}

```dart
DdRum.addError(
  'message',       
  'my-source',       
  'my-stack-trace',  
  { my: 'context' },
  Date.now(), 
  'my-custom-fingerprint'        
);
```
O bien, puede usar `errorEventMapper`:

```dart
configuration.errorEventMapper = event => {
  event.fingerprint = 'my-custom-fingerprint'
  return event;
};
```
{% /if %}

[3]: /es/real_user_monitoring/application_monitoring/browser/
[4]: /es/real_user_monitoring/application_monitoring/#get-started
[5]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[6]: https://github.com/DataDog/browser-sdk/releases/tag/v4.42.0