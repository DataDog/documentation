<!--
Expo setup instructions.
-->

{% stepper %}

{% step title="종속성 추가" %}
RUM React Native SDK는 Expo 및 Expo Go를 지원합니다. 사용하려면 `expo-datadog`와 `@datadog/mobile-react-native`를 설치하세요.

`expo-datadog` SDK 45부터 Expo를 지원하며 플러그인 버전은 Expo 버전을 따릅니다. 예를 들어 Expo SDK 45를 사용하는 경우 `expo-datadog` `45.x.x` 버전을 사용하세요. Datadog은 최소 버전으로 **Expo SDK 45**를 사용할 것을 권장하며, 이전 버전에서는 수동 단계가 필요할 수 있습니다.

npm으로 설치하려면 다음을 실행하세요.

```shell
npm install expo-datadog @datadog/mobile-react-native
```

Yarn으로 설치하려면 다음을 실행하세요.

```shell
yarn add expo-datadog @datadog/mobile-react-native
```

{% /step %}

{% step title="SDK 초기화" %}

초기화 파일에 다음 코드 스니펫을 추가합니다.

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

`sessionSampleRate` 매개변수로 세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터](/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/)를 사용하여 보존 볼륨을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리](/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native)를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR 규정을 준수하려면 React Native SDK는 초기화 시 추적 동의 값이 필요합니다.

`trackingConsent` 설정에는 다음 값 중 하나를 지정할 수 있습니다.

1. `.PENDING`: React Native SDK는 데이터를 수집하고 배치로 묶지만 Datadog으로 전송하지는 않습니다. React Native SDK는 새로운 추적 동의 값을 기다린 후 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
2. `.GRANTED`: React Native SDK가 데이터 수집을 시작하고 Datadog으로 해당 데이터를 전송합니다.
3. `.NOTGRANTED`: React Native SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는 RUM 이벤트가 Datadog으로 전송되지 않습니다.

React Native SDK를 초기화한 후 추적 동의 값을 변경하려면 `DdSdkReactNative.setTrackingConsent`를 호출합니다. React Native SDK는 새 값에 따라 동작을 변경합니다.

```javascript
import { DdSdkReactNative, TrackingConsent } from 'expo-datadog';

DdSdkReactNative.setTrackingConsent(TrackingConsent.GRANTED);
```

예를 들어 현재 추적 동의 값이 `.PENDING`인 경우:

- 값을 `.GRANTED`로 변경하면 React Native SDK가 현재 데이터와 향후 수집되는 모든 데이터를 Datadog으로 전송합니다.
- 값을 `.NOTGRANTED`로 변경하면 React Native SDK가 현재 데이터를 모두 삭제하고 이후에는 데이터를 수집하지 않습니다.

{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}

SDK 구성에 `rumConfiguration` 값이 전달되면 RUM이 활성화됩니다. 뷰, 사용자 상호 작용, 네트워크 요청 등 RUM이 수집하는 항목을 구성하려면 [Datadog RUM 모듈 활성화](/real_user_monitoring/setup/enable_rum/?platform=react_native)로 계속 진행하세요.

{% /step %}
{% /stepper %}

## CodePush 통합(선택 사항) {% #codepush-integration-optional %}

[CodePush][1]을 사용하여 업데이트를 배포하는 경우, 추가 구성 단계는 [CodePush 설정 문서][2]를 참조하세요.

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

React Native SDK는 사용자 장치가 오프라인일 때 데이터를 사용할 수 있게 해주는 데 유용합니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 이러한 배치는 네트워크를 사용할 수 있게 되고, 배터리 잔량이 충분하여 React Native SDK가 최종 사용자의 경험에 영향을 미치지 않게 되면 즉시 전송됩니다. 애플리케이션이 포그라운드에 있는 상태에서 네트워크를 사용할 수 없거나, 데이터 업로드가 실패하면 배치를 전송할 수 있을 때까지 보관됩니다.

즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다.

**참고**: React Native SDK가 디스크 공간을 너무 많이 사용하지 않도록 디스크의 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: https://docs.microsoft.com/en-us/appcenter/distribution/codepush/
[2]: /ko/real_user_monitoring/application_monitoring/react_native/setup/codepush
