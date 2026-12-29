<!--
This partial contains advanced configuration instructions for the React Native SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

SDK를 아직 설정하지 않은 경우 [앱 내 설정 지침][1]을 따르거나 [React Native RUM 설정 설명서][2]를 참조하세요.

## Jest 테스트 {% #jest-testing %}

`'@datadog/mobile-react-native'`을 사용하여 앱을 테스트하려면 테스트 환경에 네이티브 모듈이 존재하지 않으므로 추가 단계를 완료해야 할 수 있습니다.

Datadog은 `'@datadog/mobile-react-native'` 패키지에 대한 모의 객체를 제공합니다. [Jest][3]와 함께 사용하려면 Jest 설정 파일에 다음을 추가하세요.

```javascript
jest.mock('@datadog/mobile-react-native', () => {
  return require('@datadog/mobile-react-native/jest')
});
```

`DatadogProvider` 컴포넌트로 SDK를 초기화하면 테스트에서 상호 작용, 오류 및 리소스 자동 추적이 비활성화됩니다.

모든 SDK 메서드는 `jest.fn()`에 의해 모의 처리되므로 Datadog SDK 메서드가 호출되었는지 확인할 수 있습니다.

```javascript
import { DdLogs } from '@datadog/mobile-react-native';

describe('App', () => {
    it('calls DdLogs.debug on mount', () => {
        renderer.create(<App />);
        expect(DdLogs.debug).toHaveBeenCalledWith('app started');
    });
});
```

Jest 이외의 테스트 러너를 사용하는 경우 해당 테스트 러너에 대한 모의 객체를 직접 만들어야 합니다.

## 초기화 파라미터 {% #initialization-parameters %}

SDK를 초기화할 때 구성에서 다음 파라미터를 지정할 수 있습니다.

### 핵심 구성 {% #core-configuration %}

`clientToken`
: 필수  
**유형**: 문자열  
[Datadog 클라이언트 토큰][4].

`env`
: 필수  
**유형**: 문자열  
애플리케이션의 환경(예: : prod, pre-prod, staging). [태그 구문 요구 사항][5]을 따릅니다.

`rumConfiguration`
: 선택 사항  
**유형**: `RumConfiguration`  
Datadog RUM 구성입니다. RUM은 **기본적으로 비활성화되어 있습니다**. [RUM 구성][21]을 참조하세요.

`logsConfiguration`
: 선택 사항  
**기본값**: `undefined`  
**유형**: `LogsConfiguration`  
Datadog Logs 구성입니다. Logs는 **기본적으로 비활성화되어 있습니다**: 활성화하려면 빈 구성 `{}`을 사용하세요. [Logs 구성][22]을 참조하세요.

`traceConfiguration`
: 선택 사항  
**Type**: `TraceConfiguration`  
Datadog Trace 구성입니다. Trace는 **기본적으로 비활성화되어 있습니다**: 활성화하려면 빈 구성 `{}`을 사용하세요. [Trace 구성][23]을 참조하세요.

`site`
: 선택 사항  
**유형**: 문자열  
**기본값**: `US1`  
[조직의 Datadog 사이트 매개변수][6].

`service`
: 선택 사항  
**유형**: 문자열  
애플리케이션의 서비스 이름입니다. [태그 구문 요구 사항][5]을 따릅니다.

`verbosity`
: 선택 사항  
**유형**: SdkVerbosity  
**기본값**: `undefined`  
내부 SDK 로깅의 상세도입니다. SDK 구현을 디버그하려면 `SdkVerbosity.DEBUG`로 설정하세요.

`version`
: 선택 사항  
**유형**: 문자열  
애플리케이션의 버전입니다. 예:: 1.2.3, 6c44da20 및 2020.02.13. [태그 구문 요구 사항][5]을 따릅니다.

`versionSuffix`
: 선택 사항  
**유형**: 문자열  
보고된 앱 버전에 접미사를 추가합니다. 허용되는 문자는 영숫자와 `_`, `-`, `:`, `.`, `/`입니다. 기타 특수 문자는 밑줄로 변환됩니다. 대시(`-`)가 버전과 접미사 사이에 자동으로 추가됩니다. [태그 구문 요구 사항][5]을 따릅니다.

`proxyConfig`
: 선택 사항  
**유형**: ProxyConfiguration  
선택 사항인 [프록시 구성][9]입니다.

`uploadFrequency`
: 선택 사항  
**유형**: UploadFrequency  
**기본값**: `UploadFrequency.AVERAGE`  
데이터 배치의 선호 업로드 빈도를 설정합니다.

`batchSize`
: 선택 사항  
**유형**: BatchSize  
**기본값**: `BatchSize.MEDIUM`  
데이터를 Datadog 서버로 업로드하기 전에 일괄 처리할 때의 Datadog SDK 정책을 정의합니다. 배치 크기가 작으면 네트워크 요청은 더 자주 발생하지만 요청 크기는 작아지며, 배치 크기가 크면 네트워크 요청은 덜 발생하지만 요청 크기는 커집니다.

### RUM 구성 {% #rum-configuration-react-native %}

`applicationId`
: **필수**  
**유형**: 문자열  
RUM 애플리케이션 ID입니다.

`trackInteractions`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`   
사용자 작업의 자동 수집을 활성화합니다.

`trackResources`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`   
리소스 이벤트 수집을 활성화합니다.

`trackErrors`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`   
React Native 크래시 수집을 활성화합니다.

`trackFrustrations`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`   
[사용자 불만 사항의 자동 수집][7]을 활성화합니다. 오류 탭만 지원됩니다. `trackInteractions: true`도 활성화됩니다.

`sessionSampleRate`
: 선택 사항  
**유형**: 숫자  
**기본값**: `100`  
추적할 세션의 비율: 전체 세션을 추적하려면 `100`, 추적하지 않으려면 `0`. 추적된 세션만 RUM 이벤트를 전송합니다. 자세한 내용은 [세션 관리][28]를 참조하세요.

`resourceTraceSampleRate`
: 선택 사항  
**유형**: 숫자  
**기본값**: `100`  
추적할 요청의 비율: 모든 요청을 추적하려면 `100`, 추적하지 않으려면 `0`. 자세한 내용은 [RUM과 트레이스 연결][8]을 참조하세요.

`nativeCrashReportEnabled`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`   
네이티브 플랫폼(iOS, Android)에 대한 크래시 보고를 활성화합니다.

`nativeLongTaskThresholdMs`
: 선택 사항  
**유형**: 숫자 | false  
**기본값**: `200`  
네이티브 긴 작업 보고를 위한 임계값(밀리초 단위)입니다. `0` 또는 `false`로 설정하면 네이티브 긴 작업 보고가 비활성화됩니다. `100` 미만의 값은 `100`로 상향 조정됩니다. `5000`를 초과하는 값은 `5000`으로 하향 조정됩니다.

`nativeViewTracking`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
네이티브 뷰 추적을 활성화합니다. 네이티브 뷰에 의존하는 사용자 지정 탐색 시스템을 사용하는 경우 `true`으로 설정하세요.

`nativeInteractionTracking`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
네이티브 상호 작용 추적을 활성화합니다. 네이티브 화면에서 상호 작용을 추적하려면 `true`으로 설정하세요.

`firstPartyHosts`
: 선택 사항  
**유형**: 목록  
**기본값**: `[]`  
추적을 활성화할 백엔드 호스트 목록입니다. 자세한 내용은 [RUM과 트레이스 연결][8]을 참조하세요.

`telemetrySampleRate`
: 선택 사항  
**유형**: 숫자  
**기본값**: `20`  
SDK 실행에 대한 텔레메트리 데이터(오류 및 디버그 로그 등)는 잠재적인 문제를 감지하고 해결하기 위해 Datadog으로 전송됩니다. 텔레메트리 수집을 거부하려면 이 옵션을 `0`으로 설정하세요.

`longTaskThresholdMs`
: 선택 사항  
**유형**: 숫자 | false  
**기본값**: `0`  
JavaScript 긴 작업 보고를 위한 임계값(밀리초 단위)입니다. `0` 또는 `false`로 설정하면 JavaScript 긴 작업 보고가 비활성화됩니다. `100` 미만의 값은 `100`으로 상향 조정됩니다. `5000`를 초과하는 값은 `5000`로 하향 조정됩니다.

`vitalsUpdateFrequency`
: 선택 사항  
**유형**: VitalsUpdateFrequency  
**기본값**: `VitalsUpdateFrequency.AVERAGE`  
모바일 바이탈 데이터를 수집하는 선호 빈도를 설정합니다.

`trackBackgroundEvents`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
활성 RUM 뷰가 없을 때 RUM 이벤트 추적을 활성화합니다. 기본적으로 백그라운드 이벤트는 추적되지 않습니다. 이 기능을 활성화하면 추적되는 세션 수가 증가하여 청구 금액에 영향을 줄 수 있습니다.

`useAccessibilityLabel`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
접근성 레이블을 사용하여 RUM 작업을 명명할지 여부를 결정합니다(기본값은 true).

`trackNonFatalAnrs`
: 선택 사항  
**유형**: 불리언  
**기본값**: Android 29 이하에서는 `true`, Android 30 이상에서는 `false`  
Android에서 비치명적 ANR 추적을 활성화합니다. 기본적으로 Android 30 이상에서는 치명적 ANR에 비해 너무 많은 잡음을 생성할 수 있으므로 비치명적 ANR 보고가 비활성화되어 있습니다. 그러나 Android 29 이하에서는 치명적 ANR을 보고할 수 없기 때문에 비치명적 ANR 보고가 기본적으로 활성화되어 있습니다.

`trackWatchdogTerminations`
: 선택 사항  
**유형**: 불리언  
**기본값**: `false`  
iOS에서 Watchdog에 의한 애플리케이션 종료를 SDK가 추적할지 여부를 결정합니다.

`trackMemoryWarnings`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
iOS에서 RUM 이벤트로 메모리 경고 추적을 활성화합니다. 활성화되면 SDK는 앱이 운영 체제로부터 메모리 경고를 받을 때마다 자동으로 RUM 이벤트를 기록합니다.

`appHangThreshold`
: 선택 사항  
**유형**: 숫자  
**기본값**: `undefined`  
iOS에서 치명적이지 않은 앱 중단에 대한 앱 중단 임계값(초)입니다. 앱 중단은 애플리케이션이 장시간 응답하지 않을 때 발생하는 iOS 고유의 오류 유형입니다. 기본적으로 앱 중단 보고는 비활성화되어 있지만, 이 기능을 활성화하고 이 파라미터를 사용하여 지정한 시간보다 오래 지속되는 앱 중단을 모니터링하도록 임계값을 직접 설정할 수 있습니다. 앱 중단을 보고할 최소 지속 시간을 `appHangThreshold` 파라미터에 설정하세요. 예를 들어, 250 ms 이상 지속되는 중단을 보고하려면 0.25를 입력합니다. 이 값을 설정하는 방법에 대한 자세한 내용은 [앱 중단 임계값 구성][20]을 참조하세요.

`initialResourceThreshold`
: 선택 사항  
**유형**: 숫자  
**기본값**: `0.1` (초)  
뷰가 시작된 후 리소스를 네트워크 안정화 시간(TNS) 계산에 포함할지 판단하는 시간 범위입니다. TNS는 지정된 임계값(초) 내에 시작되는 모든 리소스를 사용하여 계산됩니다.

`errorEventMapper`
: 선택 사항  
**유형**: `ErrorEventMapper`   
**기본값**: `null`  
RUM 오류 이벤트가 Datadog으로 전송되기 전에 해당 이벤트의 속성을 수정하는 사용자 지정 함수입니다.

`actionEventMapper`
: 선택 사항  
**Type**: `ActionEventMapper`   
**기본값**: `null`  
Datadog으로 전송되기 전에 RUM 작업 이벤트의 속성을 수정하는 사용자 지정 함수입니다.

`resourceEventMapper`
: 선택 사항  
**유형**: `ResourceEventMapper`   
**기본값**: `null`  
Datadog으로 전송되기 전에 RUM 리소스 이벤트의 속성을 수정하는 사용자 지정 함수입니다.

`customEndpoint`
: 선택 사항  
**유형**: 문자열  
**기본값**: `undefined`  
RUM에 대한 대상 사용자 지정 서버를 설정합니다.

### 로그 구성 {% #logs-configuration %}

`bundleLogsWithRum`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
RUM과 로그의 상관관계를 활성화합니다(기본값은 true).

`bundleLogsWithTraces`
: 선택 사항  
**유형**: 불리언  
**기본값**: `true`  
추적과 로그의 상관관계를 활성화합니다.

`logEventMapper`
: 선택 사항  
**유형**: `LogEventMapper`   
**기본값**: `null`  
Datadog으로 전송되기 전에 로그 이벤트의 속성을 수정하는 사용자 지정 함수입니다.

`customEndpoint`
: 선택 사항  
**유형**: 문자열  
**기본값**: `undefined`  
로그에 대한 대상 사용자 지정 서버를 설정합니다.

### 추적 구성 {% #trace-configuration %}

`customEndpoint`
: 선택 사항  
**유형**: 문자열  
**기본값**: `undefined`  
추적을 위한 대상 사용자 지정 서버를 설정합니다.

## 수동 계측 {% #manual-instrumentation %}

자동 계측이 요구 사항에 맞지 않는 경우, 로그와 스팬을 수동으로 전송할 수 있습니다. 뷰, 작업, 오류 및 리소스를 수동으로 추적하려면 [탐색 추적][26], [사용자 상호작용 추적][27], [오류 추적][29] 및 [네트워크 요청 추적][24] 페이지를 참조하세요.

### 로그 전송 {% #send-logs %}

코드를 계측하여 로그를 전송할 때 디버그, 정보, 경고 또는 오류 세부 정보를 포함할 수 있습니다.

```javascript
DdLogs.debug('Lorem ipsum dolor sit amet…', {});
DdLogs.info('Lorem ipsum dolor sit amet…', {});
DdLogs.warn('Lorem ipsum dolor sit amet…', {});
DdLogs.error('Lorem ipsum dolor sit amet…', {});
```

### 스팬 수동 전송 {% #manually-send-spans %}

스팬을 수동으로 전송할 수 있습니다.

```javascript
const spanId = await DdTrace.startSpan('foo', { custom: 42 }, Date.now());
//...
DdTrace.finishSpan(spanId, { custom: 21 }, Date.now());
```

## 비동기식 초기화 {% #initializing-asynchronously %}

앱 시작 시 애니메이션이 많은 경우, 이러한 애니메이션 중에 코드를 실행하면 일부 장치에서 애니메이션이 지연될 수 있습니다. Datadog React Native SDK for RUM이 모든 현재 애니메이션이 시작된 후 실행되도록 지연하려면 구성에서 `initializationMode`을 `InitializationMode.ASYNC`로 설정하세요.

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    InitializationMode,
    RumConfiguration
} from '@datadog/mobile-react-native';

const datadogConfiguration = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    initializationMode: InitializationMode.ASYNC,
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>'
    }
);

export default function App() {
    return (
        <DatadogProvider configuration={datadogConfiguration}>
            <Navigation />
        </DatadogProvider>
    );
}
```

SDK를 비동기식으로 초기화할 때, SDK는 React Native의 [requestIdleCallback][16]을 사용하여 모든 애니메이션과 UI 렌더링이 안정된 후 초기화 코드를 실행합니다.

`requestIdleCallback`을 사용할 수 없는 경우, SDK는 React Native의 [InteractionManager.runAfterInteractions][17]를 사용하여 초기화를 지연합니다.

RUM SDK와의 모든 상호작용(뷰 추적, 작업, 리소스 추적 등)은 계속 기록되며 최대 100개의 이벤트를 보관하는 대기열에 저장됩니다.

로그는 기록되지 않으며 실제 초기화 전에 `DdLogs` 메서드를 호출하면 로깅이 중단될 수 있습니다.

Datadog의 비동기 초기화 설정 중 문제가 발생하면 [예제 애플리케이션][18]을 참조하세요.

## 초기화 지연 {% #delaying-the-initialization %}

SDK를 초기화하기 전에 기다리고 싶은 상황이 있을 수 있습니다. 예를 들어, 사용자 역할에 따라 다른 구성을 사용하거나 서버 중 하나에서 구성을 가져오려는 경우가 있습니다.

이 경우, 처음부터 앱을 자동 계측(사용자 상호 작용, XHR 리소스 및 오류 자동 수집)하고 SDK를 초기화하기 전에 최대 100개의 RUM 및 스팬 이벤트를 기록할 수 있습니다.

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType
} from '@datadog/mobile-react-native';

const datadogAutoInstrumentation = {
    rumConfiguration: {
        resourceTraceSampleRate: 100,
        trackErrors: true,
        trackInteractions: true,
        trackResources: true,
        firstPartyHosts: [
            {
                match: 'example.com',
                propagatorTypes: [
                    PropagatorType.DATADOG,
                    PropagatorType.TRACECONTEXT
                ]
            }
        ],
    }
};

const initializeApp = async () => {
    const configuration = await fetchDatadogConfiguration(); // Fetches the configuration from one of your servers
    await DatadogProvider.initialize(configuration);
};

export default function App() {
    useEffect(() => initializeApp(), []);

    return (
        <DatadogProvider configuration={datadogAutoInstrumentation}>
            <Navigation />
        </DatadogProvider>
    );
}
```

이때 구성에는 다음 키가 있습니다.

```js
import { ProxyConfiguration, SdkVerbosity, TrackingConsent } from '@datadog/mobile-react-native';

const configuration = {
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENVIRONMENT_NAME>',
    service: 'com.myapp', // Optional: set the reported service name. Default = package name / bundleIdentifier of your Android / iOS app respectively
    version: '1.0.0', // Optional: see overriding the reported version in the documentation. Default = VersionName / Version of your Android / iOS app respectively
    versionSuffix: 'codepush.v3', // Optional: see overriding the reported version in the documentation. Default = undefined
    trackingConsent: TrackingConsent.GRANTED, // Optional: disable collection if user has not granted consent for tracking. Default = TrackingConsent.GRANTED
    verbosity: SdkVerbosity.WARN, // Optional: let the SDK print internal logs (above or equal to the provided level). Default = undefined (no logs)
    proxyConfiguration: new ProxyConfiguration() // Optional: send requests through a proxy. Default = undefined,
    site: 'US1', // Optional: specify Datadog site. Default = 'US1'
    rumConfiguration: {
        applicationId: '<RUM_APPLICATION_ID>',
        sessionSampleRate: 80, // Optional: sample RUM sessions (here, 80% of session will be sent to Datadog). Default = 100%
        nativeViewTracking: true, // Optional: enables tracking of native views. Default = false
        nativeCrashReportEnabled: true, // Optional: enable native crash reports. Default = false
    }
};
```

## RUM 데이터 보강 {% #enrich-rum-data %}

전역 속성을 추가하거나, 사용자 및 계정을 추적하거나, 이벤트를 수정 및 삭제하려면 [RUM 데이터 보강][30]을 참조하세요.

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ko/real_user_monitoring/setup/install/?platform=react_native
[3]: https://jestjs.io/
[4]: /ko/account_management/api-app-keys/#client-tokens
[5]: /ko/getting_started/tagging/#define-tags
[6]: /ko/getting_started/site/
[7]: /ko/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[8]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=react_native
[9]: /ko/real_user_monitoring/guide/proxy-mobile-rum-data/
[16]: https://reactnative.dev/docs/global-requestIdleCallback
[17]: https://reactnative.dev/docs/interactionmanager#runafterinteractions
[18]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation-async
[20]: /ko/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting
[21]: #rum-configuration-react-native
[22]: #logs-configuration
[23]: #trace-configuration
[24]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
[26]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[27]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[28]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[29]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[30]: /ko/real_user_monitoring/enrich_rum_data/
