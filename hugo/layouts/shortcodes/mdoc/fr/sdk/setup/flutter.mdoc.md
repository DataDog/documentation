<!--
This partial contains setup instructions for the Flutter SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications Flutter avec le SDK Datadog Flutter.

Le SDK Flutter prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][6] et [Session Replay][7].

## Configuration {% #setup %}

{% stepper level="h4" %}

{% step title="Ajouter les dépendances" %}

Tout d'abord, assurez-vous que votre environnement est configuré pour chaque plateforme.

{% alert level="info" %}
Datadog prend en charge le monitoring Flutter pour iOS, Android et Web pour Flutter 3.27+.
{% /alert %}

Datadog prend en charge Flutter Web à partir de la v3 du SDK, avec quelques limitations connues.

* Les actions de longue durée (`startAction` et `stopAction`) ne sont pas prises en charge
* Les mappeurs d'événements ne sont pas pris en charge.

#### iOS {% #ios %}

Le SDK Datadog pour Flutter prend en charge l'intégration avec Cocoapods et Swift Package Manager (SPM).

Si vous utilisez Cocoapods, votre Podfile iOS, situé dans `ios/Podfile`, doit avoir `use_frameworks!` défini sur true (ce qui est la valeur par défaut dans Flutter) et doit définir sa version cible iOS >= 12.0.

Cette contrainte est généralement commentée sur la première ligne du Podfile, et devrait se lire comme suit :

```ruby
platform :ios, '12.0'
```

Vous pouvez remplacer `12.0` par toute version minimale d'iOS que vous souhaitez prendre en charge, à condition qu'elle soit égale ou supérieure à 12.0.

#### Android {% #android %}

Pour Android, votre version `minSdkVersion` doit être >= 23 et votre `compileSdkVersion` doit être >= 35. Les clients utilisant Flutter après la version 3.27 ont généralement ces variables définies sur les constantes Flutter (`flutter.minSdkVersion` et `flutter.compileSdkVersion`) et n'ont pas besoin de les modifier manuellement.

Si vous utilisez Kotlin, il doit s'agir d'une version >= 2.1.0. Les versions de Flutter supérieures à 3.27 émettent un avertissement indiquant que les anciennes versions de Kotlin ne sont pas prises en charge et fournissent des instructions pour la mise à jour.

Ces contraintes sont généralement conservées dans votre fichier `android/app/build.gradle` ou dans votre fichier `android/gradle.properties`.

#### Web {% #web %}

Pour Web, ajoutez ce qui suit à votre `index.html` sous la balise `head` :

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_logs_cdn_path" /%}"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/{% region-param key="flutter_web_rum_cdn_path" /%}"></script>
```

Cela charge les SDK Datadog Browser pour Logs et RUM fournis par CDN. La version synchrone fournie par CDN du SDK Browser est la seule version prise en charge par le plugin Datadog Flutter.

#### Ajouter le plugin {% #add-the-plugin %}

Ajoutez ce qui suit à votre fichier `pubspec.yaml` :

```yaml
dependencies:
  datadog_flutter_plugin: ^3.0.0
```

{% /step %}

{% step title="Initialiser le SDK" %}

Créez un objet de configuration pour chaque fonctionnalité Datadog (telle que Logs ou RUM) avec l'extrait suivant. Si vous ne transmettez pas de configuration pour une fonctionnalité donnée, celle-ci est désactivée.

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

Pour plus d'informations sur les options de configuration disponibles, consultez la [documentation de l'objet DatadogConfiguration][3].

Pour sécuriser les données, vous devez utiliser un jeton client. Vous ne pouvez pas utiliser de clés d'API Datadog pour configurer le [plugin Flutter][4] Datadog.

* Si vous utilisez RUM, configurez un {% ui %}Client Token{% /ui %} et un {% ui %}Application ID{% /ui %}.
* Si vous utilisez uniquement les Logs, initialisez la bibliothèque avec un jeton client.

Vous pouvez initialiser la bibliothèque en utilisant l'une des deux méthodes dans votre fichier `main.dart`.

* Utilisez `DatadogSdk.runApp` pour configurer automatiquement [Error Tracking][5].

```dart
await DatadogSdk.runApp(configuration, TrackingConsent.granted, () async {
  runApp(const MyApp());
})
```

* Vous pouvez également configurer manuellement [Error Tracking][5]. `DatadogSdk.runApp` appelle `WidgetsFlutterBinding.ensureInitialized`, donc si vous n'utilisez pas `DatadogSdk.runApp`, vous devez appeler cette méthode avant d'appeler `DatadogSdk.instance.initialize`.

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

Vous pouvez ajuster le taux d'échantillonnage des sessions avec le paramètre `sessionSamplingRate`, mais Datadog recommande d'utiliser des [filtres de rétention][8] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][9].

{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour être conforme au règlement RGPD, le SDK Datadog Flutter nécessite la valeur `trackingConsent` lors de l'initialisation.

Définissez `trackingConsent` sur l'une des valeurs suivantes :

* `TrackingConsent.pending` : le SDK Datadog Flutter commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Il attend la nouvelle valeur de consentement de suivi pour décider quoi faire des données regroupées.
* `TrackingConsent.granted` : le SDK Datadog Flutter commence à collecter les données et les envoie à Datadog.
* `TrackingConsent.notGranted` : le SDK Datadog Flutter ne collecte aucune donnée, ce qui signifie qu'aucun log, trace ou événement n'est envoyé à Datadog.

Pour modifier la valeur du consentement au suivi après l'initialisation du SDK, utilisez l'appel API `DatadogSdk.setTrackingConsent`.

Le SDK modifie son comportement en fonction de la nouvelle valeur. Par exemple, si le consentement au suivi actuel est `TrackingConsent.pending` :

* Vous le faites passer à `TrackingConsent.granted`, le SDK envoie toutes les données actuelles et futures à Datadog ;
* Vous le faites passer à `TrackingConsent.notGranted`, le SDK efface toutes les données actuelles et ne collecte aucune donnée future.

{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

RUM est activé lorsque vous transmettez un `rumConfiguration` dans la configuration du SDK. Pour configurer ce que RUM collecte, comme les vues, les interactions utilisateur et les requêtes réseau, passez à [Activer le module Datadog RUM][10].

{% /step %}

{% /stepper %}

## Envoyer des données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

Le SDK Flutter permet de rendre les données disponibles lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible, ou lorsque la batterie de l'appareil est trop faible, tous les événements sont d'abord stockés par lots sur l'appareil. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour que le SDK Flutter n'impacte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible alors que votre application est au premier plan, ou si un envoi de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

**Remarque** : les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes afin que le SDK Flutter n'utilise pas trop d'espace disque.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/flutter/
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[4]: https://pub.dev/packages/datadog_flutter_plugin
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[6]: /fr/product_analytics/
[7]: /fr/session_replay/?platform=flutter
[8]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[10]: /fr/real_user_monitoring/setup/enable_rum/?platform=flutter
