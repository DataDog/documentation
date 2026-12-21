---
description: Guide de surveillance des applications React Native hybrides.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentation
  text: En savoir plus sur les moniteurs RUM
title: Surveiller les applications React Native hybrides
---
## Présentation {#overview}

React Native est un framework JavaScript permettant de développer des applications mobiles hybrides pouvant s'exécuter nativement sur Android et iOS.

Si vous disposez d'une application hybride basée sur React Native, vous pouvez utiliser Datadog pour surveiller la même application à la fois du côté natif Android ou iOS et du côté React Native.

Les événements RUM provenant de ces deux sources sont signalés comme provenant de la même application et de la même source dans Datadog RUM.

## Limitations {#limitations}

- Pour **le suivi des erreurs, des ressources et des interactions**, les SDK peuvent fonctionner de la manière suivante :
  - Par *auto-instrumentation* – Certaines classes et méthodes React sont modifiées pour automatiser cela. L'auto-instrumentation pour les erreurs JavaScript, les ressources et les interactions ne peut être démarrée qu'à partir du code JavaScript.
  - Par *instrumentation manuelle* – Par exemple, si vous souhaitez signaler quelque chose que vous considérez comme une erreur, mais qui ne fera pas planter l'application. 
- Vous pouvez partager la même instance du SDK principal entre le natif et React Native sans avoir à initialiser le SDK des deux côtés séparément. Cela vous permet d'initialiser le SDK natif soit du côté natif, soit du côté React Native (en appelant `DdSdkReactNative.initialize`) et de l'avoir initialisé pour les deux côtés, avec des événements apparaissant dans la même session RUM. React Native utilise l'instance principale par défaut. Cela signifie que vous pouvez utiliser *l'instrumentation manuelle* des deux côtés, mais que *l'auto-instrumentation* n'est activée que pour le côté où le SDK a été initialisé.
- Vous ne pouvez signaler des événements ou des logs Datadog RUM qu'après l'initialisation. Si vous n'avez pas encore initialisé le SDK, les événements et les logs ne sont pas envoyés.
- Vous ne pouvez pas modifier l'attribut source d'une session RUM – tous vos événements RUM apparaissent sous la même source.

## Surveiller les applications React Native avec du contenu natif {#monitor-react-native-apps-with-native-content}

Avant de pouvoir commencer à surveiller les applications React Native avec du contenu natif, vous devez initialiser le SDK React Native.

### Initialiser le SDK React Native {#initialize-the-react-native-sdk}

Pour initialiser le SDK à la fois côté React Native et côté natif, vous pouvez suivre la [documentation de monitoring React Native][1]. 

Avec cette configuration, vous pouvez appeler les SDK natifs et React Native pour les logs, les traces et le RUM.

Nous recommandons cette solution si vous n'avez pas utilisé notre SDK côté natif avant de l'initialiser côté React Native.

{{< tabs >}}
{{% tab "Android" %}}
Sur Android, ajoutez les SDK Android Datadog à vos dépendances dans votre fichier `android/app/build.gradle` :

```java
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

{{% /tab %}}
{{% tab "iOS" %}}

Sur iOS, ajoutez les SDK iOS Datadog à vos dépendances dans votre ios/Podfile pour les utiliser dans des fichiers Objective-C :

```ruby
# Make sure the version matches the one from node_modules/@datadog/mobile-react-native/DatadogSDKReactNative.podspec
pod 'DatadogSDKObjc', '~> 2.5.0'
```

{{% /tab %}}
{{< /tabs >}}

### Suivi des vues RUM natives {#tracking-native-rum-views}

Si vous utilisez une bibliothèque de navigation pour votre application React Native comme `react-navigation`, l'utilisation de l'option de configuration `nativeViewTracking` crée de nombreuses vues en double.

Si tel est le cas, effectuez le suivi de vos vues RUM natives manuellement. Consultez la documentation pour [iOS][2] et pour [Android][3].

### Suivi des ressources RUM natives {#tracking-native-rum-resources}

Si vous avez activé le tracing avec votre backend, les hôtes de première partie pour vos ressources RUM natives sont les mêmes que pour vos ressources RUM React Native.

{{< tabs >}}
{{% tab "Android" %}}

Si vous utilisez OkHttp, vous pouvez utiliser l'intercepteur de Datadog pour [suivre automatiquement les requêtes réseau][1]. Sinon, vous pouvez [suivre manuellement les ressources][2].

[1]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[2]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests

{{% /tab %}}
{{% tab "iOS" %}}

Vous pouvez suivre les requêtes réseau en surveillant votre `URLSession`. En savoir plus sur la façon de [suivre automatiquement les requêtes réseau][3].

[3]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#manually-track-network-requests
{{% /tab %}}
{{< /tabs >}}

### Limitations {#limitations-1}

Si vous écrivez du code natif qui repose sur le SDK Datadog, assurez-vous d'exécuter ce code **après** avoir initialisé le SDK côté React Native. Lorsque vous initialisez le SDK côté React Native, il est également initialisé côté natif.

## Surveiller les applications natives avec des écrans React Native {#monitor-native-apps-with-react-native-screens}

Avant de pouvoir commencer à surveiller les applications React Native avec du contenu natif, vous devez initialiser le SDK React Native.

### Initialiser le SDK React Native {#initialize-the-react-native-sdk-1}

Installez le SDK Datadog pour React Native avec les options de commande suivantes :

```shell
yarn add @datadog/mobile-react-native
```

ou

```shell
npm install @datadog/mobile-react-native
```

{{< tabs >}}
{{% tab "Android" %}}

Ajoutez le SDK Datadog pour Android à vos dépendances dans votre fichier `android/app/build.gradle` :

```gradle
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

Initialisez le SDK côté natif. Consultez la documentation officielle [Android][1] pour obtenir des instructions.

[1]: /fr/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "iOS" %}}

Initialisez le SDK côté natif. Consultez la documentation officielle [iOS][1] pour obtenir des instructions.

[1]: /fr/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{< /tabs >}}

### Instrumentation des vues RUM React Native {#instrumenting-react-native-rum-views}

{{< tabs >}}
{{% tab "Android" %}}

Utilisez un `ComponentPredicate` pour filtrer les vues natives créées par vos bibliothèques de navigation :

```kotlin
// Adapt the Fragment type to your View tracking strategy
class RNComponentPredicate : ComponentPredicate<Fragment> {
    override fun accept(component: Fragment): Boolean {
        // Identify and drop react native screen views
        if (component.javaClass.name.startsWith("com.swmansion.rnscreens")) {
            return false
        }
        if (component.javaClass.name.startsWith("com.facebook.react")) {
            return false
        }
        return true
    }

    override fun getViewName(component: Fragment): String? {
        return null
    }
}

// Use it in your RUM configuration
rumConfiguration.useViewTrackingStrategy(FragmentViewTrackingStrategy(true, RNComponentPredicate()))
```
Ensuite, utilisez `@datadog/mobile-react-navigation` pour suivre vos vues.

Si vous avez activé l'obfuscation ProGuard, ajoutez des règles pour empêcher l'obfuscation des paquets cibles dans les builds de production.

{{% /tab %}}
{{% tab "iOS" %}}

Utilisez un `UIKitRUMViewsPredicate` pour filtrer les vues natives créées par vos bibliothèques de navigation :

```swift
class RNHybridPredicate: UIKitRUMViewsPredicate {
    var defaultPredicate = DefaultUIKitRUMViewsPredicate()

    func rumView(for viewController: UIViewController) -> RUMView? {
        let canonicalClassName = NSStringFromClass(type(of: viewController))
        // Dropping RN Views
        if (canonicalClassName.starts(with: "RN")) {
            return nil
        }

        return defaultPredicate.rumView(for: viewController)
    }
}

// Use it in your RUM configuration
let rumConfiguration = RUM.Configuration(
    applicationID: applicationId,
    uiKitViewsPredicate: RNHybridPredicate(),
)
```

{{% /tab %}}
{{< /tabs >}}

### Instrumentation des erreurs, interactions et ressources React Native {#instrumenting-react-native-errors-interactions-and-resources}

Enveloppez votre application React Native avec le composant `DatadogProvider` pour enregistrer automatiquement les erreurs, interactions et ressources RUM React Native :

```jsx
const configuration = {
    trackResources: true,
    trackErrors: true,
    trackInteractions: true
};

const RNApp = props => {
    useEffect(() => {
        /**
         * In here we can put fake values. The only goal of this call
         * is to empty the buffer of RUM events.
         */
        DatadogProvider.initialize({
            clientToken: 'fake_value',
            env: 'fake_value',
            applicationId: 'fake_value'
        });
    }, []);
    const navigationRef = useRef(null);

    return (
        <DatadogProvider configuration={configuration}>
            {/* Content of your app goes here */}
        </DatadogProvider>
    );
};

AppRegistry.registerComponent('RNApp', () => RNApp);
```

Pour supprimer les interactions en double sur **Android**, filtrez les interactions React Native côté natif avec un EventMapper :

```kotlin
class RNActionEventMapper : EventMapper<ActionEvent> {
    override fun map(event: ActionEvent): ActionEvent? {
        var targetClassName = (event.context?.additionalProperties?.get("action.target.classname") as? String)
        if(targetClassName?.startsWith("com.facebook.react") == true) {
            return null
        }
        return event
    }
}

// Use it in your RUM configuration
rumConfiguration.setActionEventMapper(RNActionEventMapper())
```

Si vous avez activé l'obfuscation ProGuard, ajoutez des règles pour empêcher l'obfuscation des paquets cibles dans les builds de production.

### Limitations {#limitations-2}

Si vous avez spécifié un `resourceEventMapper` ou `actionEventMapper` dans votre configuration React Native, les ressources et actions ne seront pas supprimées si vous renvoyez `null` dans le mapper.

Pour conserver cette fonctionnalité, ajoutez les extraits suivants dans votre configuration native pour votre plateforme :

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val config = RumConfiguration.Builder(applicationId = appId)
 .setResourceEventMapper(object : EventMapper<ResourceEvent> {
        override fun map(event: ResourceEvent): ResourceEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.resource.drop_resource") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
 .setActionEventMapper(object : EventMapper<ActionEvent> {
        override fun map(event: ActionEvent): ActionEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.action.drop_action") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
```

{{% /tab %}}
{{% tab "iOS" %}}

```swift
RUM.Configuration(
    applicationID: applicationId,
    resourceEventMapper: { resourceEvent in
        if resourceEvent.context?.contextInfo["_dd.resource.drop_resource"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return resourceEvent
    },
    actionEventMapper: { actionEvent in
        if actionEvent.context?.contextInfo["_dd.action.drop_action"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return actionEvent
    }
)
```

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=react_native
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#manually-track-views
[3]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views