## RUM 이벤트 수정 {% #modify-rum-events %}

RUM 이벤트가 Datadog으로 전송되기 전에 해당 속성을 수정하거나 이벤트를 완전히 삭제하려면 RUM React Native SDK를 설정할 때 Event Mappers API를 사용하세요.

```javascript
import {
    SdkVerbosity,
    DatadogProvider,
    DatadogProviderConfiguration,
    RumConfiguration,
    LogsConfiguration,
    TraceConfiguration
} from '@datadog/mobile-react-native';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true, // Track user interactions (such as a tap on buttons).
            trackResources: true, // Track XHR resources
            trackErrors: true, // Track errors
            // RUM Event Mappers
            errorEventMapper: (event) => event,
            resourceEventMapper: (event) => event,
            actionEventMapper: (event) => event
        },

        // Log Event Mappers
        logsConfiguration: {
            logEventMapper: (event) => event
        },

        traceConfiguration: {}
    }
)
```

각 매퍼는 `(T) -> T?` 시그니처를 가진 함수이며, 여기서 `T`는 구체적인 RUM 이벤트 유형입니다. 이를 통해 이벤트가 전송되기 전에 이벤트의 일부를 변경하거나 이벤트를 완전히 삭제할 수 있습니다.

예를 들어, RUM 오류 `message`에서 민감한 정보를 가리려면 사용자 지정 `redacted` 함수를 구현하고 이를 `errorEventMapper`에서 사용하세요.

```javascript
config.rumConfiguration.errorEventMapper = (event) => {
    event.message = redacted(event.message);
    return event;
};
```

## RUM 이벤트 삭제 {% #drop-rum-events %}

오류, 리소스 또는 액션 매퍼에서 `null`를 반환하면 이벤트가 완전히 삭제되어 Datadog으로 전송되지 않습니다. 이벤트 매퍼는 뷰 이벤트에 사용할 수 없으므로 뷰 이벤트는 삭제할 수 없습니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

이벤트 유형에 따라 특정 속성만 수정할 수 있습니다.

| 이벤트 유형    | 속성 키            | 설명                        |
| ------------- | ------------------------- | ----------------------------------- |
| LogEvent      | `logEvent.message`       | 로그 메시지.                |
|               | `logEvent.context`       | 로그의 사용자 지정 속성.      |
| ActionEvent   | `actionEvent.context`    | 액션의 사용자 지정 속성.   |
| ErrorEvent    | `errorEvent.message`     | 오류 메시지.                     |
|               | `errorEvent.source`      | 오류의 소스.               |
|               | `errorEvent.stacktrace`  | 오류의 스택 추적.           |
|               | `errorEvent.context`     | 오류의 사용자 지정 속성.    |
|               | `errorEvent.timestampMs` | 오류의 타임스탬프.            |
| ResourceEvent | `resourceEvent.context`  | 리소스의 사용자 지정 속성. |

이벤트에는 추가 컨텍스트가 포함됩니다.

| 이벤트 유형    | 컨텍스트 속성 키                            | 설명                                                             |
| ------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| LogEvent      | `logEvent.additionalInformation.userInfo`        | `DdSdkReactNative.setUserInfo`에 의해 설정된 전역 사용자 정보가 포함됩니다.        |
|               | `logEvent.additionalInformation.attributes`      | `DdSdkReactNative.addAttributes`에 의해 설정된 전역 속성이 포함됩니다. |
| ActionEvent   | `actionEvent.actionContext`                      | 액션에 해당하는 [GestureResponderEvent][1] 또는 `undefined`입니다. |
|               | `actionEvent.additionalInformation.userInfo`     | `DdSdkReactNative.setUserInfo`에 의해 설정된 전역 사용자 정보가 포함됩니다.        |
|               | `actionEvent.additionalInformation.attributes`   | `DdSdkReactNative.addAttributes`에 의해 설정된 전역 속성이 포함됩니다. |
| ErrorEvent    | `errorEvent.additionalInformation.userInfo`      | `DdSdkReactNative.setUserInfo`에 의해 설정된 전역 사용자 정보가 포함됩니다.        |
|               | `errorEvent.additionalInformation.attributes`    | `DdSdkReactNative.addAttributes`에 의해 설정된 전역 속성이 포함됩니다. |
| ResourceEvent | `resourceEvent.resourceContext`                  | 리소스에 해당하는 [XMLHttpRequest][2] 또는 `undefined`입니다.      |
|               | `resourceEvent.additionalInformation.userInfo`   | `DdSdkReactNative.setUserInfo`에 의해 설정된 전역 사용자 정보가 포함됩니다.        |
|               | `resourceEvent.additionalInformation.attributes` | `DdSdkReactNative.addAttributes`에 의해 설정된 전역 속성이 포함됩니다. |

[1]: https://github.com/DefinitelyTyped/DefinitelyTyped/blob/683ec4a2b420ff6bd3873a7338416ad3ec0b6595/types/react-native-side-menu/index.d.ts#L2
[2]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
