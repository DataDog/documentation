<!--
This partial contains setup instructions for the Browser SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Browser SDK를 사용하여 웹 애플리케이션을 계측하는 방법을 설명합니다. Browser SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] 및 [Product Analytics][4]를 지원합니다.

Browser SDK는 모든 최신 데스크톱 및 모바일 브라우저를 지원합니다.

애플리케이션에서 React, Next.js, Angular, Vue, Nuxt, Salesforce Lightning Web Components 또는 Shopify를 사용하는 경우, [프레임워크 및 플랫폼 통합](/real_user_monitoring/setup/additional_plugins/?platform=browser#framework-and-platform-integrations)에서 통합별 설정을 참조하세요.

## 설정 {% #setup %}

{% collapse-content title="옵션 1: 수동 클라이언트 측 설정" level="h4" %}

초기화 및 구성에 대한 완전한 제어가 필요한 경우 프런트엔드 코드에 SDK를 직접 추가하세요.

{% stepper level="h4" %}

{% step title="종속성 추가" %}
브라우저 SDK의 설치 방법을 선택하세요.

{% tabs %}
{% tab label="NPM" %}

최신 웹 애플리케이션의 경우 Node Package Manager(npm) 레지스트리를 통해 설치할 것을 권장합니다. 브라우저 SDK는 나머지 프런트엔드 JavaScript 코드로 패키징됩니다. 페이지 로드 성능에는 아무런 영향이 없습니다. 단, SDK 초기화 이전에 트리거된 오류, 리소스, 사용자 작업은 SDK에서 누락될 수 있습니다. Datadog에서는 브라우저 로그 SDK와 일치하는 버전을 사용하도록 권장합니다.

예를 들어 npm cli를 사용하는 경우, `package.json` 파일에 [`@datadog/browser-rum`][5]을 추가합니다.

```shell
npm install --save @datadog/browser-rum
```

{% /tab %}
{% tab label="CDN async" %}

성능 목표가 있는 웹 애플리케이션의 경우 CDN async를 통해 설치할 것을 권장합니다. 브라우저 SDK는 Datadog의 CDN에서 비동기식으로 로드되어, SDK 다운로드는 페이지 로드 성능에 영향을 미치지 않습니다. 단, SDK 초기화 이전에 트리거된 오류, 리소스, 사용자 작업은 SDK에서 누락될 수 있습니다.

애플리케이션에서 모니터링하려는 모든 HTML 페이지의 헤드 태그에 생성된 코드 스니펫을 추가합니다.

{% site-region region="us" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/datadog-rum-v7.js','DD_RUM')
</script>
```

{% /site-region %}

{% /tab %}
{% tab label="CDN sync" %}

모든 이벤트 수집 시 CDN sync를 통해 설치할 것을 권장합니다. 브라우저 SDK가 Datadog의 CDN에서 동기식으로 로드되어 SDK가 먼저 로드되고 모든 오류, 리소스와 사용자 액션을 수집합니다. 이 방법은 페이지 로드 성능에 영향을 미칠 수 있습니다.

애플리케이션에서 모니터링하려는 모든 HTML 페이지의 헤드 태그(다른 모든 스크립트 태그 앞)에 생성된 코드 스니펫을 추가합니다. 스크립트 태그를 더 높이 배치하고 동기식으로 로드하면 Datadog RUM이 모든 성능 데이터와 오류를 수집할 수 있습니다.

{% site-region region="us" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/datadog-rum-v7.js"
    type="text/javascript">
</script>
```

{% /site-region %}

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="SDK 초기화" %}
SDK는 앱 수명 주기에서 최대한 일찍 초기화되어야 합니다. 이렇게 하면 모든 측정값이 올바르게 캡처됩니다.

초기화 스니펫에서 환경 이름, 서비스 이름 및 클라이언트 토큰을 설정합니다. [초기화 파라미터][6]의 전체 목록을 참조하세요.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   applicationId: '<APP_ID>',
   clientToken: '<CLIENT_TOKEN>',
   // `site` refers to the Datadog site parameter of your organization
   // see https://docs.datadoghq.com/getting_started/site/
   site: '<DATADOG_SITE>',
  //  service: 'my-web-application',
  //  env: 'production',
  //  version: '1.0.0',
   remoteConfiguration: {
     id: '<REMOTE_CONFIGURATION_ID>',
   },
});

```

{% alert level="info" %}
타입은 TypeScript >= 3.8.2와 호환됩니다. 이전 버전 TypeScript의 경우, 컴파일 문제를 방지하려면 JavaScript 소스를 불러오고 전역 변수를 사용합니다.
{% /alert %}

```javascript
import '@datadog/browser-rum/bundle/datadog-rum'

window.DD_RUM.init({
  ...
})
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
<script>
  window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
  })
</script>
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
<script>
    window.DD_RUM && window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
</script>
```

{% /tab %}
{% /tabs %}

`remoteConfiguration.id` 파라미터는 선택 사항입니다. 이를 통해 애플리케이션을 재배포하지 않고도 Datadog에서 SDK 구성을 관리할 수 있습니다. 자세한 내용은 [Remote Configuration][12]을 참조하세요.

`sessionSampleRate` 매개변수로 세션 샘플링 속도를 조정할 수 있지만, Datadog은 [보존 필터][13]를 사용하여 보존되는 데이터량을 제어할 것을 권장합니다. 자세한 내용은 [Manage Sessions][14]를 참조하세요.

#### 콘텐츠 보안 정책(CSP) 구성 {% #configure-content-security-policy-csp %}

사이트에서 Datadog 콘텐츠 보안 정책(CSP) 통합을 사용하는 경우, 추가 설정 단계는 [CSP 설명서][8]를 참조하세요.
{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}
RUM Browser SDK는 GDPR, CCPA 및 유사한 규정을 준수하기 위해 초기화 시 추적 동의 값을 제공하게 해줍니다. 자세한 내용은 [데이터 보안][7]을 참조하세요.

`trackingConsent` 초기화 파라미터는 다음 값 중 하나일 수 있습니다.

1. `"granted"`(기본값): RUM Browser SDK가 데이터를 수집하기 시작하고 데이터를 Datadog으로 보냅니다.
2. `"not-granted"`: RUM Browser SDK가 데이터를 수집하지 않습니다.

RUM Browser SDK가 초기화된 이후에 추적 동의 값을 변경하려면 `setTrackingConsent()` API 호출을 사용하세요. RUM Browser SDK는 새 값에 따라 동작을 변경합니다.

- `"granted"`에서 `"not-granted"`로 변경되면 RUM 세션이 중지되고 데이터가 더 이상 Datadog으로 전송되지 않습니다.
- `"not-granted"`에서 `"granted"`로 변경되면 새 RUM 세션이 생성되고(활성인 이전 세션이 없는 경우), 데이터 수집이 재개됩니다.

이 상태는 탭 간에 동기화되지 않고, 탐색 간에 지속되지도 않습니다. 사용자에게는 RUM Browser SDK 초기화 중에 또는 `setTrackingConsent()`를 사용하여 사용자 결정을 제공할 책임이 있습니다.

`setTrackingConsent()`를 `init()` 이전에 사용한 경우, 제공된 값이 초기화 파라미터보다 우선합니다.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', function() {
    datadogRum.setTrackingConsent('granted');
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        trackingConsent: 'not-granted'
    });
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.setTrackingConsent('granted');
    });
});
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.init({
  ...,
  trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM && window.DD_RUM.setTrackingConsent('granted');
});
```

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="RUM을 활성화하여 데이터 전송 시작" %}
SDK를 초기화하면 RUM이 데이터 수집을 시작합니다. 애플리케이션에서 RUM이 추적할 항목을 선택하려면 [Datadog RUM 모듈 활성화][15]로 이동하세요.
{% /step %}

{% /stepper %}

{% /collapse-content %}

{% collapse-content title="옵션 2: 에이전트 기반 온보딩" level="h4" %}

AI 지원 워크플로를 사용하여 최소한의 수동 단계로 SDK를 자동으로 구성하고 배포하세요.

[에이전트 기반 온보딩][9] 페이지를 사용하여 Pup CLI 또는 Datadog MCP Server로 브라우저 애플리케이션을 계측하세요.

{% /collapse-content %}

{% collapse-content title="옵션 3: 서버 측 자동 계측(RUM 및 Session Replay 전용)" level="h4" %}

프런트엔드 코드를 직접 수정할 수 없는 경우 웹 서버나 프록시를 통해 SDK를 주입하세요.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
선택한 사이트({% region-param key="dd_site_name" /%})에서는 RUM 자동 계측을 사용할 수 없습니다. 대신 [클라이언트 측 계측][10]을 사용하세요.
{% /alert %}
{% /site-region %}

{% alert level="info" %}
서버 측 자동 계측은 RUM 및 Session Replay만 지원합니다. Error Tracking 또는 Product Analytics를 위해서는 [수동 클라이언트 측 설정][10]을 사용하세요.
{% /alert %}

RUM 자동 계측을 사용하면 웹 앱 HTML에 RUM JS를 추가할 수 있습니다. 이 기능은 웹 서버나 프록시를 통해 제공되는 HTML 응답에 RUM 브라우저 SDK를 삽입하는 방식으로 작동합니다. 자동 계측이 설정된 후에는 UI에서 구성을 관리할 수 있습니다.

RUM 자동 계측에는 Datadog Agent 버전 7.34+가 필요합니다.

#### 시작하기 {% #getting-started %}

애플리케이션에서 RUM 데이터 수집을 시작할 플랫폼을 선택하세요.

{% alert level="info" %}
여기에 나열되지 않은 웹 서버에 대한 지원을 요청하려면 [이 양식을 작성][11]하세요.
{% /alert %}

{% card-grid card_width=130 %}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="Java Servlet" tooltip="Java Servlet" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="NGINX" tooltip="NGINX" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="Windows IIS" tooltip="Windows IIS" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="Apache HTTP Server" tooltip="Apache HTTP Server" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="IBM HTTP Server" tooltip="IBM HTTP Server" /%}
{% /card-grid %}

{% partial file="rum-browser-auto-instrumentation-limitations.mdoc.md" /%}

{% /collapse-content %}

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/browser
[3]: /ko/session_replay/
[4]: /ko/product_analytics/
[5]: https://www.npmjs.com/package/@datadog/browser-rum
[6]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
[7]: /ko/data_security/real_user_monitoring/#browser-rum-use-of-cookies
[8]: /ko/integrations/content_security_policy_logs/
[9]: /ko/agentic_onboarding/
[10]: /ko/real_user_monitoring/setup/install/?platform=browser
[11]: https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/
[12]: /ko/real_user_monitoring/remote_configuration/
[13]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[15]: /ko/real_user_monitoring/setup/enable_rum/?platform=browser
