<!--
This customizable partial requires the `platform` trait, with the following options:
- show_all
- browser
- android
- flutter
- ios
- react_native
-->
Si vous ne collectez pas encore d'événements RUM Browser avec Datadog, consultez la [documentation de configuration du monitoring RUM Browser][3] ou la [documentation de configuration du monitoring RUM Mobile et TV][4].

{% if includes($platform, ["show_all", "android"]) %}
### Android {% #android %}

{% alert level="info" %}
Pour utiliser le regroupement personnalisé, vous avez besoin du SDK Datadog Android `2.7.0` ou d'une version ultérieure.
{% /alert %}

Pour ajouter une empreinte personnalisée lors du signalement manuel d'erreurs, vous pouvez ajouter un attribut prédéfini lors de l'appel de `addError` :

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

Ou vous pouvez utiliser le `errorEventMapper` :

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

Pour utiliser le regroupement personnalisé, vous avez besoin du SDK Datadog Browser [v4.42.0 ou version ultérieure][6], d'une [erreur RUM du navigateur][5] et d'un attribut de chaîne supplémentaire.

Si vous [collectez déjà des erreurs du navigateur][5], vous pouvez ajouter l'attribut de l'une des deux façons suivantes :

* En ajoutant un attribut `dd_fingerprint` à l'objet d'erreur :

```javascript
import { datadogRum } from '@datadog/browser-rum';
// Send a custom error with context
const error = new Error('Something went wrong');
error.dd_fingerprint = 'my-custom-grouping-fingerprint'
datadogRum.addError(error);
```

* Ou en utilisant le rappel `beforeSend` avec un attribut `error.fingerprint` :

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

Dans les deux cas, `my-custom-grouping-material` est utilisé pour regrouper les erreurs RUM Browser dans un seul problème dans Error Tracking.
{% /if %}

{% if includes($platform, ["show_all", "flutter"]) %}
### Flutter {% #flutter %}

{% alert level="info" %}
Pour utiliser le regroupement personnalisé, vous avez besoin du SDK Datadog Flutter `2.4.0` ou d'une version ultérieure.
{% /alert %}

Pour ajouter une empreinte personnalisée lors du signalement manuel d'erreurs, vous pouvez ajouter un attribut prédéfini lors de l'appel de `addError` :

```dart
final rum = DatadogSdk.instance.rum;
rum?.addErrorInfo("My error message",
  RumErrorSource.source,
  attributes: {
    DatadogAttributes.errorFingerprint: 'my-custom-grouping-fingerprint',
  },
);
```

Ou vous pouvez utiliser le `errorEventMapper` :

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
Pour utiliser le regroupement personnalisé, vous devez disposer du SDK Datadog iOS `2.8.1` ou d'une version ultérieure.
{% /alert %}

Pour ajouter une empreinte personnalisée lors du signalement manuel d'erreurs, vous pouvez ajouter un attribut prédéfini lors de l'appel à `addError` :

```swift
RUMMonitor.shared().addError(
  message: "My error message",
  source: .source,
  attributes: [
    RUM.Attributes.errorFingerprint: "my-custom-grouping-fingerprint"
  ]
)
```

Ou vous pouvez utiliser le `errorEventMapper` :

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
Pour utiliser le regroupement personnalisé, vous devez disposer du SDK Datadog RUM `2.4.2` ou d'une version ultérieure.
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
Ou vous pouvez utiliser le `errorEventMapper` :

```dart
configuration.errorEventMapper = event => {
  event.fingerprint = 'my-custom-fingerprint'
  return event;
};
```
{% /if %}

[3]: /fr/real_user_monitoring/application_monitoring/browser/
[4]: /fr/real_user_monitoring/application_monitoring/#get-started
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[6]: https://github.com/DataDog/browser-sdk/releases/tag/v4.42.0