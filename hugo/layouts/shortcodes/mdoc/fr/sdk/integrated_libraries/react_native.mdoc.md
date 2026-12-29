<!--
This partial contains integrated libraries content for the React Native SDK.
It can be included in the React Native SDK integrated libraries page or in the unified client_sdks view.
-->

Cette page répertorie les bibliothèques intégrées que vous pouvez utiliser pour les applications React Native.

## React Navigation {% #react-navigation %}

### Configuration de React Navigation {% #react-navigation-setup %}

**Remarque** : ce package est une intégration pour la bibliothèque [`react-navigation`][1]. Assurez-vous d'abord d'installer et de configurer le `mobile-react-native` SDK principal.

Pour installer avec npm, exécutez :

```sh
npm install @datadog/mobile-react-navigation
```

Pour installer avec Yarn, exécutez :

```sh
yarn add @datadog/mobile-react-navigation
```

### Suivre la navigation des vues avec React Navigation {% #track-view-navigation-with-react-navigation %}
Pour suivre les changements de navigation en tant que vues RUM, définissez le rappel `onReady` de votre composant `NavigationContainer` comme suit. Vous pouvez utiliser le paramètre optionnel `ViewNamePredicate` pour remplacer le nom de la vue détecté automatiquement par quelque chose de plus pertinent pour votre cas d'utilisation.

Le renvoi de `null` dans le `ViewNamePredicate` empêche la création de la nouvelle vue RUM. La vue RUM précédente reste active.

```js
import * as React from 'react';
import { DdRumReactNavigationTracking, ViewNamePredicate } from '@datadog/mobile-react-navigation';
import { Route } from "@react-navigation/native";

const viewNamePredicate: ViewNamePredicate = function customViewNamePredicate(route: Route<string, any | undefined>, trackedName: string) {
  return "My custom View Name"
}

function App() {
  const navigationRef = React.useRef(null);
  return (
    <View>
      <NavigationContainer ref={navigationRef} onReady={() => {
        DdRumReactNavigationTracking.startTrackingViews(navigationRef.current, viewNamePredicate)
      }}>
        // …
      </NavigationContainer>
    </View>
  );
}
```

**Remarque** : un seul `NavigationContainer` peut être suivi à la fois. Si vous devez suivre un autre conteneur, arrêtez d'abord le suivi du précédent en utilisant `DdRumReactNavigationTracking.stopTrackingViews()`.

## React Native Navigation {% #react-native-navigation %}

**Remarque** : ce package est une intégration pour la bibliothèque `react-native-navigation`. Assurez-vous d'abord d'installer et de configurer le `mobile-react-native` SDK principal.

### Configuration de React Native Navigation {% #react-native-navigation-setup %}

Pour installer avec npm, exécutez :

```sh
npm install @datadog/mobile-react-native-navigation
```

Pour installer avec Yarn, exécutez :

```sh
yarn add @datadog/mobile-react-native-navigation
```

### Suivre la navigation des vues avec React Native Navigation {% #track-view-navigation-with-react-native-navigation %}

Pour commencer à suivre vos événements de navigation, ajoutez les lignes suivantes avant de configurer votre navigation. Vous pouvez utiliser le rappel optionnel `ViewNamePredicate` pour remplacer le nom de la vue détecté automatiquement par un nom plus pertinent pour votre cas d'utilisation, basé sur le [`ComponentDidAppearEvent`][2].

Le renvoi de null dans le `ViewNamePredicate` empêche la création de la nouvelle vue RUM. La vue RUM précédente reste active.

```sh
import { DdRumReactNativeNavigationTracking, ViewNamePredicate }  from '@datadog/mobile-react-native-navigation';
import { ComponentDidAppearEvent } from 'react-native-navigation';

const viewNamePredicate: ViewNamePredicate = function customViewNamePredicate(event: ComponentDidAppearEvent, trackedName: string) {
  return "My custom View Name"
}

DdRumReactNativeNavigationTracking.startTracking(viewNamePredicate);
```

## Apollo Client {% #apollo-client %}

**Remarque** : ce package est une intégration pour la bibliothèque `@apollo/client`. Assurez-vous d'abord d'installer et de configurer le `mobile-react-native` SDK principal.

### Configuration d'Apollo Client {% #apollo-client-setup %}

Pour installer avec npm, exécutez :

```sh
npm install @datadog/mobile-react-native-apollo-client
```

Pour installer avec Yarn, exécutez :

```sh
yarn add @datadog/mobile-react-native-apollo-client
```

### Migrer vers HttpLink {% #migrate-to-httplink %}

Si vous initialisez votre `ApolloClient` avec le paramètre `uri`, initialisez-le avec un `HttpLink` :

```javascript
import { ApolloClient, HttpLink } from '@apollo/client';

// before
const apolloClient = new ApolloClient({
    uri: 'https://my.api.com/graphql'
});

// after
const apolloClient = new ApolloClient({
    link: new HttpLink({ uri: 'https://my.api.com/graphql' })
});
```

### Utiliser Datadog Apollo Client Link pour collecter des informations {% #use-the-datadog-apollo-client-link-to-collect-information %}

Importez `DatadogLink` depuis `@datadog/mobile-react-native-apollo-client` et utilisez-le dans votre initialisation de `ApolloClient` :

```javascript
import { ApolloClient, from, HttpLink } from '@apollo/client';
import { DatadogLink } from '@datadog/mobile-react-native-apollo-client';

const apolloClient = new ApolloClient({
    link: from([
        new DatadogLink(),
        new HttpLink({ uri: 'https://my.api.com/graphql' }) // always in last position
    ])
});
```

Pour plus d'informations sur les liens Apollo Client, consultez la [documentation officielle][3].

### Suppression des informations GraphQL {% #removing-graphql-information %}

Utilisez un `resourceEventMapper` dans votre configuration Datadog RUM pour supprimer les données sensibles des variables GraphQL :

```javascript
const datadogConfiguration = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>', // RUM Application ID
            resourceEventMapper: (event) => {
              // Variables are stored in event.context['_dd.graphql.variables'] as a JSON string when present
              if (event.context['_dd.graphql.variables']) {
                  const variables = JSON.parse(event.context['_dd.graphql.variables']);
                  if (variables.password) {
                      variables.password = '***';
                  }
                  event.context['_dd.graphql.variables'] = JSON.stringify(variables);
              }

              return event;
          }
        },
        logsConfiguration: {}, // Enable Logs
        traceConfiguration: {} // Enable Traces
    }
);
```

[1]: https://reactnavigation.org/
[2]: https://wix.github.io/react-native-navigation/api/events/#componentdidappear
[3]: https://www.apollographql.com/docs/react/api/link/introduction/
