## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

RUM 구성의 `sessionSampleRate` 매개변수를 사용하여 SDK가 Datadog으로 전송하는 세션의 비율을 설정하되, 모든 세션을 전송하려면 `100`, 전송하지 않으려면 `0`로 설정하세요. 추적된 세션만 RUM 이벤트를 전송합니다. 기본값은 `100`입니다.

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            sessionSampleRate: 100,
        }
    }
);
```

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][1]를 사용하여 보존되는 데이터의 양을 제어할 것을 권장합니다. 전체 매개변수 참조는 [초기화 매개변수][2]를 참조하세요.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

런타임에 다음을 사용하여 RUM 세션 ID에 액세스할 수 있습니다.

```javascript
import { DdRum } from '@datadog/mobile-react-native';

const rumSessionId = await DdRum.getCurrentSessionId();
```

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native#initialization-parameters
