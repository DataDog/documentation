<!--
Expo setup instructions.
-->

{% stepper %}

{% step title="Ajouter les dépendances" %}
Le SDK RUM React Native prend en charge Expo et Expo Go. Pour l'utiliser, installez `expo-datadog` et `@datadog/mobile-react-native`.

`expo-datadog` prend en charge Expo à partir du SDK 45 et les versions du plugin suivent les versions d'Expo. Par exemple, si vous utilisez le SDK Expo 45, utilisez la version `45.x.x` de `expo-datadog`. Datadog recommande d'utiliser **Expo SDK 45** comme version minimale ; les versions précédentes peuvent nécessiter des étapes manuelles.

Pour installer avec npm, exécutez :

```shell
npm install expo-datadog @datadog/mobile-react-native
```

Pour installer avec Yarn, exécutez :

```shell
yarn add expo-datadog @datadog/mobile-react-native
```

{% /step %}

{% step title="Initialiser le SDK" %}

Ajoutez l'extrait de code suivant à votre fichier d'initialisation :

```javascript
import {
    SdkVerbosity,
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType,
    TrackingConsent
} from 'expo-datadog';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        // Optional: Configure the Datadog Site to target. Default is 'US1'.
        site: 'US1',
        // Optional: Set the reported service name (by default, it uses the package name or bundleIdentifier of your Android or iOS app respectively)
        service: 'com.example.reactnative',
        // Optional: Let the SDK print internal logs above or equal to the provided level. Default is undefined (meaning no logs)
        verbosity: SdkVerbosity.WARN,
        // Enable RUM
        rumConfiguration: {
            // Required: RUM Application ID
            applicationId: '<APPLICATION_ID>',
            // Track user interactions (set to false if using Error Tracking only)
            trackInteractions: true,
            // Track XHR resources (set to false if using Error Tracking only)
            trackResources: true,
            // Track errors
            trackErrors: true,
            // Optional: Session sample rate. Default is 100 (all sessions).
            sessionSampleRate: 100,
            // Optional: Enable or disable native crash reports.
            nativeCrashReportEnabled: true,
            // Optional: Sample tracing integrations for network calls between your app and your backend
            // (in this example, 80% of calls to your instrumented backend are linked from the RUM view to
            // the APM view. Default is 100%).
            // You need to specify the hosts of your backends to enable tracing with these backends
            resourceTraceSampleRate: 80,
            firstPartyHosts: [
                {
                    match: 'example.com',
                    propagatorTypes: [
                        PropagatorType.DATADOG,
                        PropagatorType.TRACECONTEXT
                    ]
                }
            ]
        },
        // Enable Logs with default configuration
        logsConfiguration: {},
        // Enable Trace with default configuration
        traceConfiguration: {}
    }
);

// Wrap the content of your App component in a DatadogProvider component, passing it your configuration:
export default function App() {
    return (
        <DatadogProvider configuration={config}>
            <Navigation />
        </DatadogProvider>
    );
}

// Once the Datadog React Native SDK for RUM is initialized, you need to setup view tracking to be able to see data in a dashboard
```

Vous pouvez ajuster le taux d'échantillonnage des sessions avec le paramètre `sessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention](/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/) pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions](/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native).

{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour respecter le RGPD, le SDK React Native requiert une valeur de consentement au suivi lors de l'initialisation.

Le paramètre `trackingConsent` peut prendre l'une des valeurs suivantes :

1. `.PENDING` : le SDK React Native commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Le SDK React Native attend la nouvelle valeur de consentement au suivi pour décider quoi faire des données regroupées.
2. `.GRANTED` : le SDK React Native commence à collecter les données et les envoie à Datadog.
3. `.NOTGRANTED` : le SDK React Native ne collecte aucune donnée. Aucun log, trace ou événement RUM n'est envoyé à Datadog.

Pour modifier la valeur de consentement au suivi après l'initialisation du SDK React Native, appelez `DdSdkReactNative.setTrackingConsent`. Le SDK React Native modifie son comportement en fonction de la nouvelle valeur.

```javascript
import { DdSdkReactNative, TrackingConsent } from 'expo-datadog';

DdSdkReactNative.setTrackingConsent(TrackingConsent.GRANTED);
```

Par exemple, si le consentement au suivi actuel est `.PENDING` :

- Si vous remplacez cette valeur par `.GRANTED`, le SDK React Native envoie toutes les données actuelles et futures à Datadog ;
- Si vous remplacez cette valeur par `.NOTGRANTED`, le SDK React Native efface toutes les données actuelles et ne collecte pas les données futures.

{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

RUM est activé lorsque vous fournissez un `rumConfiguration` dans la configuration du SDK. Pour configurer ce que RUM collecte, comme les vues, les interactions utilisateur et les requêtes réseau, continuez vers [Activer le module Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=react_native).

{% /step %}
{% /stepper %}

## Intégration CodePush (facultative) {% #codepush-integration-optional %}

Si vous déployez des mises à jour avec [CodePush][1], consultez la [documentation de configuration de CodePush][2] pour des étapes de configuration supplémentaires.

## Envoi de données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

Le SDK React Native permet de rendre les données disponibles lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible ou lorsque la batterie de l'appareil est trop faible, tous les événements sont d'abord stockés par lots sur l'appareil. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour que le SDK React Native n'affecte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un envoi de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

**Remarque** : les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes afin que le SDK React Native n'utilise pas trop d'espace disque.

[1]: https://docs.microsoft.com/en-us/appcenter/distribution/codepush/
[2]: /fr/real_user_monitoring/application_monitoring/react_native/setup/codepush
