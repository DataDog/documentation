Comme React Native propose un large éventail de bibliothèques pour créer la navigation entre les écrans, le suivi des vues n'est pas automatique par défaut. Pour voir apparaître les sessions RUM ou Error Tracking dans Datadog, configurez le suivi des vues à l'aide de l'une des méthodes suivantes.

## Suivi automatique des vues {% #automatically-track-views %}

Utilisez l'une des intégrations de Datadog pour suivre automatiquement les vues avec les bibliothèques suivantes :

-   Si vous utilisez la bibliothèque [`react-native-navigation`][1], ajoutez le package `@datadog/mobile-react-native-navigation` et suivez les [instructions de configuration][2].
-   Si vous utilisez la bibliothèque [`react-navigation`][3], ajoutez le package `@datadog/mobile-react-navigation` et suivez les [instructions de configuration][2].

Si vous rencontrez des problèmes lors de la configuration du suivi des vues avec `@datadog/mobile-react-navigation`, consultez cette [application d'exemple][4] de Datadog à titre de référence.

## Suivi manuel des vues {% #manually-track-views %}

Vous pouvez démarrer et arrêter manuellement une vue à l'aide des méthodes suivantes : `startView()` et `stopView()`. Fournissez une clé de vue unique, un nom de vue et des attributs facultatifs :

```js
import {
    DdRum
} from '@datadog/mobile-react-native';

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

## Surveillance des applications hybrides {% #hybrid-app-monitoring %}

Consultez [Surveiller les applications React Native hybrides][5].

Pour les attributs collectés pour les vues, consultez [Données collectées][6].

[1]: https://github.com/wix/react-native-navigation
[2]: /fr/real_user_monitoring/setup/additional_plugins/?platform=react_native
[3]: https://github.com/react-navigation/react-navigation
[4]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation
[5]: /fr/real_user_monitoring/guide/monitor-hybrid-react-native-applications
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
