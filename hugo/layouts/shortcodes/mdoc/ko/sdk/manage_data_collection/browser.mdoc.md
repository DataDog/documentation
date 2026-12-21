추적 동의를 구성하려면 [Datadog SDK 설치](/real_user_monitoring/setup/install/?platform=browser)의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

### 내부 컨텍스트 액세스 {% #access-the-internal-context %}

RUM 브라우저 SDK가 초기화된 후 SDK에 대한 내부 컨텍스트에 액세스할 수 있습니다. 이렇게 하면 세션 ID 및 애플리케이션 세부 정보와 같이 SDK가 내부적으로 사용하는 코어 식별자와 메타데이터가 제공됩니다.

다음 속성을 탐색할 수 있습니다.

| 속성      | 설명                                                       |
| -------------- | ----------------------------------------------------------------- |
| application_id | 애플리케이션의 ID입니다.                                            |
| session_id     | 세션의 ID입니다.                                                |
| user_action    | 액션 ID를 포함하는 개체입니다(또는, 액션을 찾을 수 없는 경우 undefined). |
| view           | 현재 조회 이벤트에 관한 세부 정보를 포함하는 개체입니다.           |

자세한 정보는 [수집된 RUM 브라우저 데이터][1]를 참조하세요.

예를 들면 다음과 같습니다.

```json
{
  application_id : "xxx",
  session_id : "xxx",
  user_action: { id: "xxx" },
  view : {
    id : "xxx",
    referrer : "",
    url: "http://localhost:8080/",
    name: "homepage"
  }
}
```

선택 사항으로 `startTime` 파라미터를 사용해 특정 시간의 컨텍스트를 가져올 수 있습니다. 파라미터가 생략된 경우, 현재 컨텍스트가 반환됩니다.

```typescript
getInternalContext (startTime?: 'number' | undefined)
```

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% tab label="CDN 비동기" %}

```javascript
window.DD_RUM.onReady(function () {
  window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
})
```

{% /tab %}
{% tab label="CDN 동기" %}

```javascript
window.DD_RUM && window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% /tabs %}

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
