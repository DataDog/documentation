<!--
This partial contains integrated libraries content for the React Native SDK.
It can be included in the React Native SDK integrated libraries page or in the unified client_sdks view.
-->

이 페이지는 React Native 애플리케이션에 사용할 수 있는 통합 라이브러리를 나열합니다.

## React Navigation {% #react-navigation %}

### React Navigation 설정 {% #react-navigation-setup %}

**참고**: 이 패키지는 [`react-navigation`][1] 라이브러리용 통합입니다. 먼저 핵심 `mobile-react-native` SDK를 설치하고 설정했는지 확인하세요.

npm으로 설치하려면 다음을 실행하세요.

```sh
npm install @datadog/mobile-react-navigation
```

Yarn으로 설치하려면 다음을 실행하세요.

```sh
yarn add @datadog/mobile-react-navigation
```

### React Navigation으로 뷰 탐색 추적 {% #track-view-navigation-with-react-navigation %}
RUM 뷰로서의 탐색 변경 사항을 추적하려면 `NavigationContainer` 구성 요소의 `onReady` 콜백을 다음과 같이 설정하십시오. 선택적 `ViewNamePredicate` 매개변수를 사용하여 자동으로 감지된 뷰 이름을 사용 사례에 더 적합한 이름으로 바꿀 수 있습니다.

`ViewNamePredicate`에서 `null`을 반환하면 새로운 RUM 뷰가 생성되지 않습니다. 이전 RUM 뷰가 활성 상태로 유지됩니다.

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

**참고**: 한 번에 하나의 `NavigationContainer`만 추적할 수 있습니다. 다른 컨테이너를 추적해야 하는 경우 `DdRumReactNavigationTracking.stopTrackingViews()`을 사용하여 먼저 이전 컨테이너 추적을 중지하세요.

## React Native Navigation {% #react-native-navigation %}

**참고**: 이 패키지는 `react-native-navigation` 라이브러리용 통합입니다. 먼저 핵심 `mobile-react-native` SDK를 설치하고 설정했는지 확인하세요.

### React Native Navigation 설정 {% #react-native-navigation-setup %}

npm으로 설치하려면 다음을 실행하세요.

```sh
npm install @datadog/mobile-react-native-navigation
```

Yarn으로 설치하려면 다음을 실행하세요.

```sh
yarn add @datadog/mobile-react-native-navigation
```

### React Native Navigation으로 뷰 탐색 추적 {% #track-view-navigation-with-react-native-navigation %}

탐색 이벤트 추적을 시작하려면 탐색을 설정하기 전에 다음 줄을 추가하세요. [`ComponentDidAppearEvent`][2]을 기반으로 자동 감지된 뷰 이름을 사용 사례에 더 적합한 이름으로 바꾸려면 선택 사항인 `ViewNamePredicate` 콜백을 사용할 수 있습니다.

`ViewNamePredicate`에서 null을 반환하면 새 RUM 뷰가 생성되지 않습니다. 이전 RUM 뷰가 활성 상태로 유지됩니다.

```sh
import { DdRumReactNativeNavigationTracking, ViewNamePredicate }  from '@datadog/mobile-react-native-navigation';
import { ComponentDidAppearEvent } from 'react-native-navigation';

const viewNamePredicate: ViewNamePredicate = function customViewNamePredicate(event: ComponentDidAppearEvent, trackedName: string) {
  return "My custom View Name"
}

DdRumReactNativeNavigationTracking.startTracking(viewNamePredicate);
```

## Apollo Client {% #apollo-client %}

**참고**: 이 패키지는 `@apollo/client` 라이브러리를 위한 통합입니다. 먼저 핵심 `mobile-react-native` SDK를 설치하고 설정했는지 확인하세요.

### Apollo Client 설정 {% #apollo-client-setup %}

npm으로 설치하려면 다음을 실행하세요.

```sh
npm install @datadog/mobile-react-native-apollo-client
```

Yarn으로 설치하려면 다음을 실행하세요.

```sh
yarn add @datadog/mobile-react-native-apollo-client
```

### HttpLink로 마이그레이션 {% #migrate-to-httplink %}

`ApolloClient` 초기화에 `uri` 매개변수를 사용하는 경우 `HttpLink`로 초기화하세요.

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

### Datadog Apollo Client Link를 사용하여 정보 수집 {% #use-the-datadog-apollo-client-link-to-collect-information %}

`@datadog/mobile-react-native-apollo-client`에서 `DatadogLink` 가져오기를 수행한 다음 `ApolloClient` 초기화에 사용하세요.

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

Apollo Client Link에 대한 자세한 내용은 [공식 문서][3]를 참조하세요.

### GraphQL 정보 제거 {% #removing-graphql-information %}

Datadog RUM 구성에서 `resourceEventMapper` 사용을 통해 GraphQL 변수의 민감한 데이터를 제거하세요.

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
