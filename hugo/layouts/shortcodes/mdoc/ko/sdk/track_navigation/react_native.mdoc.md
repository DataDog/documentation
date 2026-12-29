React Native는 화면 탐색을 생성하기 위한 다양한 라이브러리를 제공하므로, 뷰 추적은 기본적으로 자동 수행되지 않습니다. Datadog에서 RUM 또는 Error Tracking 세션이 표시되도록 하려면 다음 방법 중 하나를 사용하여 뷰 추적을 설정합니다.

## 뷰 자동 추적 {% #automatically-track-views %}

다음 라이브러리의 뷰를 자동으로 추적하려면 Datadog의 통합 중 하나를 사용합니다.

-   [`react-native-navigation`][1] 라이브러리를 사용하는 경우 `@datadog/mobile-react-native-navigation` 패키지를 추가하고 [설정 지침][2]을 따릅니다.
-   [`react-navigation`][3] 라이브러리를 사용하는 경우 `@datadog/mobile-react-navigation` 패키지를 추가하고 [설정 지침][2]을 따릅니다.

`@datadog/mobile-react-navigation`를 사용하여 뷰 추적을 설정하는 데 문제가 발생하면 Datadog의 [예제 애플리케이션][4]을 참고하세요.

## 수동 뷰 추적 {% #manually-track-views %}

다음 `startView()` 및 `stopView()` 메서드를 사용하여 뷰를 수동으로 시작하고 중지할 수 있습니다. 고유한 뷰 키, 뷰 이름 및 선택적 속성을 제공합니다.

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

## 하이브리드 앱 모니터링 {% #hybrid-app-monitoring %}

[하이브리드 React Native 애플리케이션 모니터링][5]을 참조하세요.

뷰에 대해 수집된 속성은 [수집된 데이터][6]를 참조하세요.

[1]: https://github.com/wix/react-native-navigation
[2]: /ko/real_user_monitoring/setup/additional_plugins/?platform=react_native
[3]: https://github.com/react-navigation/react-navigation
[4]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation
[5]: /ko/real_user_monitoring/guide/monitor-hybrid-react-native-applications
[6]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
