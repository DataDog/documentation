## RUM イベントの変更 {% #modify-rum-events %}

RUM イベントを Datadog に送信する前に属性を変更したり、イベントを完全に破棄したりするには、RUM React Native SDK の設定時に Event Mappers API を使用します。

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

各マッパーは `(T) -> T?` というシグネチャを持つ関数であり、`T` は具体的な RUM イベントタイプです。これにより、イベントが送信される前にその一部を変更したり、イベントを完全に破棄したりすることが可能になります。

例えば、RUM エラー `message` から機密情報をマスキングするには、カスタム `redacted` 関数を実装し、それを `errorEventMapper` で使用します。

```javascript
config.rumConfiguration.errorEventMapper = (event) => {
    event.message = redacted(event.message);
    return event;
};
```

## RUM イベントの破棄 {% #drop-rum-events %}

エラー、リソース、またはアクションのマッパーから `null` を返すと、そのイベントは完全に破棄され、Datadog には送信されません。ビューイベントにはイベントマッパーを使用できないため、ビューイベントを破棄することはできません。

## 変更可能な属性 {% #modifiable-attributes %}

イベントタイプに応じて、特定のプロパティのみを変更できます。

| イベントタイプ    | 属性キー            | 説明                        |
| ------------- | ------------------------- | ----------------------------------- |
| LogEvent      | `logEvent.message`       | ログのメッセージ。               |
|               | `logEvent.context`       | ログのカスタム属性。     |
| ActionEvent   | `actionEvent.context`    | アクションのカスタム属性。  |
| ErrorEvent    | `errorEvent.message`     | エラーメッセージ。                    |
|               | `errorEvent.source`      | エラーのソース。              |
|               | `errorEvent.stacktrace`  | エラーのスタックトレース。          |
|               | `errorEvent.context`     | エラーのカスタム属性。   |
|               | `errorEvent.timestampMs` | エラーのタイムスタンプ。           |
| ResourceEvent | `resourceEvent.context`  | リソースのカスタム属性。|

イベントには追加のコンテキストが含まれます。

| イベントタイプ    | コンテキスト属性キー                            | 説明                                                             |
| ------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| LogEvent      | `logEvent.additionalInformation.userInfo`        | `DdSdkReactNative.setUserInfo` によって設定されたグローバルユーザー情報が含まれます。       |
|               | `logEvent.additionalInformation.attributes`      | `DdSdkReactNative.addAttributes` によって設定されたグローバル属性が含まれます。|
| ActionEvent   | `actionEvent.actionContext`                      | アクションに対応する [GestureResponderEvent][1]、または `undefined`。|
|               | `actionEvent.additionalInformation.userInfo`     | `DdSdkReactNative.setUserInfo` によって設定されたグローバルユーザー情報が含まれます。       |
|               | `actionEvent.additionalInformation.attributes`   | `DdSdkReactNative.addAttributes` によって設定されたグローバル属性が含まれます。|
| ErrorEvent    | `errorEvent.additionalInformation.userInfo`      | `DdSdkReactNative.setUserInfo` によって設定されたグローバルユーザー情報が含まれます。       |
|               | `errorEvent.additionalInformation.attributes`    | `DdSdkReactNative.addAttributes` によって設定されたグローバル属性が含まれます。|
| ResourceEvent | `resourceEvent.resourceContext`                  | リソースに対応する [XMLHttpRequest][2] または `undefined`。     |
|               | `resourceEvent.additionalInformation.userInfo`   | `DdSdkReactNative.setUserInfo` によって設定されたグローバルユーザー情報が含まれます。       |
|               | `resourceEvent.additionalInformation.attributes` | `DdSdkReactNative.addAttributes` によって設定されたグローバル属性が含まれます。 |

[1]: https://github.com/DefinitelyTyped/DefinitelyTyped/blob/683ec4a2b420ff6bd3873a7338416ad3ec0b6595/types/react-native-side-menu/index.d.ts#L2
[2]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
