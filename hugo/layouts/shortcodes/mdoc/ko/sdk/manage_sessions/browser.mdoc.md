## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

기본적으로 Browser SDK는 세션의 100%를 수집합니다. SDK가 Datadog으로 전송하는 세션 수를 제어하려면 RUM을 초기화할 때 `sessionSampleRate` 매개변수(백분율)를 설정하세요.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: '<DATADOG_SITE>',
    sessionSampleRate: 100,
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    });
```

{% /tab %}
{% /tabs %}

세션이 샘플링에서 제외되면 SDK는 해당 세션에 대한 페이지뷰나 관련 텔레메트리를 수집하지 않습니다.

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][1]를 사용하여 보존 볼륨을 제어할 것을 권장합니다.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

현재 세션의 ID를 가져오려면 SDK의 내부 컨텍스트에서 `session_id`를 읽으세요.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const sessionId = datadogRum.getInternalContext()?.session_id;
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    const sessionId = window.DD_RUM.getInternalContext()?.session_id;
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
const sessionId = window.DD_RUM && window.DD_RUM.getInternalContext()?.session_id;
```

{% /tab %}
{% /tabs %}

내부 컨텍스트에서 사용할 수 있는 다른 속성에 대해서는 [내부 컨텍스트 액세스][2]를 참조하세요.

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ko/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=browser#access-the-internal-context
