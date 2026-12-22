<!--
This partial contains integrated libraries content for the React Native SDK.
It can be included in the React Native SDK integrated libraries page or in the unified client_sdks view.
-->

Esta página enumera las bibliotecas integradas que puede usar para aplicaciones de React Native.

## React Navigation {% #react-navigation %}

### Configuración de React Navigation {% #react-navigation-setup %}

**Nota**: Este paquete es una integración para la biblioteca [`react-navigation`][1]. Asegúrese de instalar y configurar primero el SDK principal `mobile-react-native`.

Para instalar con npm, ejecute:

```sh
npm install @datadog/mobile-react-navigation
```

Para instalar con Yarn, ejecute:

```sh
yarn add @datadog/mobile-react-navigation
```

### Rastrear la navegación de vistas con React Navigation {% #track-view-navigation-with-react-navigation %}
Para rastrear cambios en la navegación como RUM Views, configure el callback `onReady` de su componente `NavigationContainer` de la siguiente manera. Puede usar el parámetro opcional `ViewNamePredicate` para reemplazar el nombre de la View detectado automáticamente con algo más relevante para su caso de uso.

Devolver `null` en `ViewNamePredicate` evita que se cree la nueva RUM View. La RUM View anterior permanece activa.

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

**Nota**: Solo se puede rastrear una `NavigationContainer` a la vez. Si necesita rastrear otro contenedor, detenga primero el rastreo del anterior usando `DdRumReactNavigationTracking.stopTrackingViews()`.

## React Native Navigation {% #react-native-navigation %}

**Nota**: Este paquete es una integración para la biblioteca `react-native-navigation`. Asegúrese de instalar y configurar primero el SDK principal `mobile-react-native`.

### Configuración de React Native Navigation {% #react-native-navigation-setup %}

Para instalar con npm, ejecute:

```sh
npm install @datadog/mobile-react-native-navigation
```

Para instalar con Yarn, ejecute:

```sh
yarn add @datadog/mobile-react-native-navigation
```

### Rastrear la navegación de vistas con React Native Navigation {% #track-view-navigation-with-react-native-navigation %}

Para comenzar a rastrear sus eventos de navegación, agregue las siguientes líneas antes de configurar su navegación. Puede usar el callback opcional `ViewNamePredicate` para reemplazar el nombre de la View detectado automáticamente con algo más relevante para su caso de uso, según [`ComponentDidAppearEvent`][2].

Devolver null en `ViewNamePredicate` evita que se cree la nueva RUM View. La RUM View anterior permanece activa.

```sh
import { DdRumReactNativeNavigationTracking, ViewNamePredicate }  from '@datadog/mobile-react-native-navigation';
import { ComponentDidAppearEvent } from 'react-native-navigation';

const viewNamePredicate: ViewNamePredicate = function customViewNamePredicate(event: ComponentDidAppearEvent, trackedName: string) {
  return "My custom View Name"
}

DdRumReactNativeNavigationTracking.startTracking(viewNamePredicate);
```

## Apollo Client {% #apollo-client %}

**Nota**: Este paquete es una integración para la biblioteca `@apollo/client`. Asegúrese de instalar y configurar primero el SDK principal de `mobile-react-native`.

### Configuración de Apollo Client {% #apollo-client-setup %}

Para instalar con npm, ejecute:

```sh
npm install @datadog/mobile-react-native-apollo-client
```

Para instalar con Yarn, ejecute:

```sh
yarn add @datadog/mobile-react-native-apollo-client
```

### Migrar a HttpLink {% #migrate-to-httplink %}

Si inicializa su `ApolloClient` con el parámetro `uri`, inicialícelo con un `HttpLink`:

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

### Use Datadog Apollo Client Link para recopilar información {% #use-the-datadog-apollo-client-link-to-collect-information %}

Importe `DatadogLink` de `@datadog/mobile-react-native-apollo-client` y úselo en la inicialización de su `ApolloClient`:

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

Para obtener más información sobre Apollo Client Links, consulte la [documentación oficial][3].

### Eliminación de información de GraphQL {% #removing-graphql-information %}

Use un `resourceEventMapper` en su configuración de Datadog RUM para eliminar datos confidenciales de las variables de GraphQL:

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
