<!--
This partial contains integrated libraries content for the React Native SDK.
It can be included in the React Native SDK integrated libraries page or in the unified client_sdks view.
-->

このページでは、React Native アプリケーションで使用できる統合ライブラリを一覧表示しています。

## React Navigation {% #react-navigation %}

### React Navigation のセットアップ {% #react-navigation-setup %}

**注**: このパッケージは [`react-navigation`][1] ライブラリとの連携用です。まず、コア `mobile-react-native` SDK をインストールしてセットアップします。

npmでインストールするには、以下を実行します。

```sh
npm install @datadog/mobile-react-navigation
```

Yarnでインストールするには、以下を実行します。

```sh
yarn add @datadog/mobile-react-navigation
```

### React Navigation を使用したビューナビゲーションの追跡 {% #track-view-navigation-with-react-navigation %}
RUMビューとしてナビゲーションの変更を追跡するには、`NavigationContainer` コンポーネントの `onReady` コールバックを次のように設定します。オプションの `ViewNamePredicate` パラメータを使用すると、自動的に検出されたビュー名を、ユースケースにより適したものに置き換えることができます。

`ViewNamePredicate` で `null` を返すと、新しい RUM ビューが作成されなくなります。前の RUM ビューがアクティブなままになります。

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

**注**: 一度に追跡できる `NavigationContainer` は 1 つだけです。別のコンテナを追跡する必要がある場合は、まず `DdRumReactNavigationTracking.stopTrackingViews()` を使用して前のコンテナの追跡を停止します。

## React Native Navigation {% #react-native-navigation %}

**注**: このパッケージは `react-native-navigation` ライブラリとの連携用です。まず、コア `mobile-react-native` SDK をインストールしてセットアップします。

### React Native Navigation のセットアップ {% #react-native-navigation-setup %}

npmでインストールするには、以下を実行します。

```sh
npm install @datadog/mobile-react-native-navigation
```

Yarnでインストールするには、以下を実行します。

```sh
yarn add @datadog/mobile-react-native-navigation
```

### React Native Navigation を使用したビューナビゲーションの追跡 {% #track-view-navigation-with-react-native-navigation %}

ナビゲーションイベントの追跡を開始するには、ナビゲーションをセットアップする前に以下の行を追加します。オプションの `ViewNamePredicate` コールバックを使用すると、[`ComponentDidAppearEvent`][2] に基づいて、自動的に検出されたビュー名をユースケースにより適したものに置き換えることができます。

`ViewNamePredicate` で null を返すと、新しい RUM ビューが作成されなくなります。前の RUM ビューがアクティブなままになります。

```sh
import { DdRumReactNativeNavigationTracking, ViewNamePredicate }  from '@datadog/mobile-react-native-navigation';
import { ComponentDidAppearEvent } from 'react-native-navigation';

const viewNamePredicate: ViewNamePredicate = function customViewNamePredicate(event: ComponentDidAppearEvent, trackedName: string) {
  return "My custom View Name"
}

DdRumReactNativeNavigationTracking.startTracking(viewNamePredicate);
```

## Apollo Client {% #apollo-client %}

**注**: このパッケージは `@apollo/client` ライブラリとの連携用です。まず、コア `mobile-react-native` SDK をインストールしてセットアップします。

### Apollo Client のセットアップ {% #apollo-client-setup %}

npm でインストールするには、以下を実行します。

```sh
npm install @datadog/mobile-react-native-apollo-client
```

Yarn でインストールするには、以下を実行します。

```sh
yarn add @datadog/mobile-react-native-apollo-client
```

### HttpLink への移行 {% #migrate-to-httplink %}

`uri` パラメータを使用して `ApolloClient` を初期化する場合は、`HttpLink` を指定して初期化します。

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

### Datadog Apollo Client Link を使用して情報を収集する {% #use-the-datadog-apollo-client-link-to-collect-information %}

`@datadog/mobile-react-native-apollo-client` から `DatadogLink` をインポートし、`ApolloClient` の初期化で使用します。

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

Apollo Client Link の詳細については、[公式ドキュメント][3] を参照してください。

### GraphQL 情報の削除 {% #removing-graphql-information %}

Datadog RUM 設定で `resourceEventMapper` を使用して、GraphQL 変数から機密データを削除します。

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
