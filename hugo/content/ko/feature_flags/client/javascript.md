---
description: 브라우저 JavaScript 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 Feature Flags
- link: https://openfeature.dev/docs/reference/sdks/client/web/
  tag: OpenFeature
  text: OpenFeature Web SDK
- link: /real_user_monitoring/application_monitoring/browser/
  tag: 설명서
  text: 브라우저 모니터링
- link: /feature_flags/browser_developer_extension/
  tag: 설명서
  text: 브라우저 개발자 확장 프로그램
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: 가이드
  text: Feature Flag SDK 트래픽 프록시
- link: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
  tag: 설명서
  text: 브라우저 규칙 기반 평가
title: JavaScript Feature Flags
---
## 개요 {#overview}

이 페이지에서는 Datadog Feature Flags SDK를 사용하여 브라우저 JavaScript 애플리케이션을 계측하는 방법을 설명합니다. Datadog 기능 플래그는 앱의 기능 가용성을 원격으로 제어하고, 안전하게 실험하며, 새로운 경험을 안심하고 제공할 수 있는 통합된 방법을 제공합니다.

JavaScript용 Datadog Feature Flags SDK는 Feature Flags 관리를 위한 개방형 표준인 [OpenFeature][1]를 기반으로 구축되었습니다. 이 가이드에서는 SDK를 설치하고, Datadog 공급자를 구성하며, 애플리케이션에서 Feature Flags를 평가하는 방법을 설명합니다.

## 설치 {#installation}

선호하는 패키지 관리자를 사용하여 Datadog OpenFeature 공급자와 OpenFeature Web SDK를 설치합니다.

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## 공급자 선택 {#choose-a-provider}

**대부분의 애플리케이션에는 `DatadogProvider`를 사용하세요.** 사전 계산된 할당을 가져오고, 평가 컨텍스트가 변경될 때 업데이트된 할당을 검색하며, 내장 텔레메트리를 관리합니다. 이 페이지의 설정 및 예제는 이 공급자를 사용합니다.

`DatadogCoreProvider` 애플리케이션에서 구성의 전송 및 갱신을 직접 제어할 수 있는 OpenFeature 호환 고급 대안입니다. 또한 새로운 할당을 가져오지 않고도 컨텍스트 변경 전반에 걸쳐 로컬 규칙 평가를 지원합니다. 구성을 가져오거나 추적 후크를 설치하지 않습니다. [고급: 애플리케이션 관리 구성](#advanced-application-managed-configuration)을 참조하세요.

세션 중 반복적인 컨텍스트 변경의 경우, `DatadogCoreProvider`와 함께 [규칙을 한 번 로드하고 변경되는 컨텍스트 전반에서 평가][6]를 따르세요. 초기 규칙 가져오기 및 이후 새로 고침은 [월간 플래그 구성 요청(MFCR)][5]에 포함되지만, 로컬 컨텍스트 변경은 포함되지 않습니다.

`DatadogProvider` 사용자 지정 Fetch 동작과 초기 사전 계산 대체 데이터를 지원하며, 이러한 사용 사례만으로는 고급 공급자가 필요하지 않습니다.

## 공급자 초기화 {#initialize-the-provider}

Datadog 자격 증명이 포함된 `DatadogProvider` 인스턴스를 생성합니다. 실시간 브라우저 Feature Flags 구성을 위해서는 `applicationId`, `clientToken`, `site` 및 `env`가 필요합니다. 클라이언트 토큰을 생성하려면 [클라이언트 토큰][2]을 참조하세요.

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">브라우저 Feature Flags는 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}})에서 지원되지 않습니다.</div>{{< /site-region >}}

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});
```

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

평가 컨텍스트를 사용하여 플래그 평가가 누구 또는 무엇에 적용되는지 정의합니다. 평가 컨텍스트에는 반환할 플래그 변형을 결정하는 데 사용되는 사용자 또는 세션 정보가 포함됩니다. 타겟팅 규칙에서 이러한 속성을 참조하여 각 변형을 표시할 대상을 제어하세요.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 누락될 수 있습니다.</div>

공급자를 등록할 때 전달하는 평가 컨텍스트에 시작 시 사용 가능한 모든 타겟팅 속성을 포함하세요. 공급자는 첫 번째 플래그 구성 요청에 이 컨텍스트를 사용합니다. 초기화 후 평가 컨텍스트가 변경되면 `OpenFeature.setContext()`을 사용하여 [평가 컨텍스트를 업데이트](#update-the-evaluation-context)하세요.

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info"> <code>targetingKey</code> 는 백분율 기반 타겟팅의 무작위화 대상으로 사용됩니다. 플래그가 대상의 백분율(예: 50%)을 타겟팅할 때, <code>targetingKey</code> 는 사용자가 어떤 '버킷'에 속하는지 결정합니다. 동일한 <code>targetingKey</code> 를 가진 사용자는 특정 플래그에 대해 항상 동일한 변형을 할당받습니다.</div>

대부분의 애플리케이션은 시작 시 다른 서비스에서 데이터를 가져오거나 구성을 로드하는 것과 같은 여러 비동기 작업을 실행합니다. 이 예시는 기능 플래그 초기화만 보여줍니다. 시작 시 필요한 비동기 작업은 모두 동시에 시작하고, 결과가 필요한 시점에 `Promise.all` 등을 사용해 모든 프로미스가 완료될 때까지 한꺼번에 기다리는 것이 좋습니다. 이렇게 하면 전체 시작 시간이 모든 작업의 합계가 아닌 가장 느린 작업과 비슷하게 유지됩니다.

## 플래그 평가 {#evaluate-flags}

공급자가 초기화된 후에는 애플리케이션 어디에서나 플래그를 평가할 수 있습니다. 플래그 평가는 _로컬에서 즉시_ 수행됩니다. SDK는 로컬에 캐시된 데이터를 사용하므로 플래그를 평가할 때 네트워크 요청이 발생하지 않습니다.

### 클라이언트 가져오기 {#get-a-client}

플래그를 평가하려면 OpenFeature 클라이언트를 검색하세요.

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `getBooleanValue(key, defaultValue)`를 사용합니다.

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `getStringValue(key, defaultValue)`를 사용하세요.

{{< code-block lang="javascript" >}}
const theme = client.getStringValue('ui_theme', 'light');

switch (theme) {
  case 'dark':
    setDarkTheme();
    break;
  case 'light':
  default:
    setLightTheme();
}
{{< /code-block >}}

### 숫자 플래그 {#number-flags}

제한, 백분율, 승수와 같은 숫자 플래그에는 `getNumberValue(key, defaultValue)`를 사용하세요.

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### 객체 플래그 {#object-flags}

구조화된 구성 데이터에는 `getObjectValue(key, defaultValue)`를 사용하세요.

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### 플래그 평가 세부 정보 {#flag-evaluation-details}

Feature Flag 값 이외의 정보가 필요할 때는 세부 정보 메서드를 사용하세요. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## 전체 예시 {#complete-example}

JavaScript 애플리케이션에서 Datadog Feature Flags를 설정하고 사용하는 방법을 보여주는 완전한 예는 다음과 같습니다.

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);

// Get the client and evaluate flags
const client = OpenFeature.getClient();
const showNewFeature = client.getBooleanValue('new_feature', false);

if (showNewFeature) {
  console.log('New feature is enabled!');
}
```

## 평가 컨텍스트 업데이트 {#update-the-evaluation-context}

초기화 후 평가 컨텍스트를 업데이트(예: 사용자가 로그인할 때)하려면`OpenFeature.setContext()`를 사용하세요.

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## 브라우저 공급자 옵션 구성 {#configure-browser-provider-options}

웹 공급자는 다음 선택적 설정도 지원합니다.

| 옵션 | 기본값 | 사용 |
| --- | --- | --- |
| `trackExposures` | `true` | 노출 이벤트를 노출 수집기로 전송합니다. 버전 2.3.0 이상에서 사용할 수 있습니다. 지원이 중단된 `enableExposureLogging` 옵션을 대체합니다. 자체 데이터 저장소에 노출을 기록하려면 [자체 데이터 저장소에 Feature Flag 노출 기록][7]을 참조하세요. |
| `enableFlagEvaluationTracking` | `true` | 집계된 플래그 평가 텔레메트리를 전송합니다. |
| `recordExposures` | `true` | 이 공급자를 통한 평가를 노출로 기록하세요. 노출을 기록하지 않고 평가하려면 `false`로 설정하세요. [나중에 평가할 때 노출 기록](#record-the-exposure-at-a-later-evaluation)을 참조하세요. |
| `trackEvaluations` | `true` | 이 공급자에 대한 플래그 평가 이벤트 및 RUM 기능 플래그 평가를 보내세요. 이 공급자에 대해 둘 다 끄려면 `false`로 설정하세요. [나중에 평가할 때 노출 기록](#record-the-exposure-at-a-later-evaluation)을 참조하세요. |
| `enableRumFeatureFlagTracking` | `true` | 브라우저 RUM을 사용할 수 있는 경우 RUM 이벤트에 플래그 평가를 추가합니다. 이 옵션을 활성화하면 RUM 청구 이벤트 수가 증가할 수 있습니다. |
| `enableEvaluationTelemetryOptOutParameter` | `false` | 버전 `2.2.0` 이상에서는 불리언 컨텍스트 속성 `dd_evaluation_telemetry_opt_out`의 설정값을 준수합니다. [플래그 평가 수집 거부](#flag-evaluation-opt-out)를 참조하세요. |
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | 버전 `2.2.0` 이상에서는 `dd_experimentation_opt_out_at` 컨텍스트 타임스탬프를 준수하는 방법을 선택합니다. [실험 참여 거부](#experimentation-opt-out)를 참조하세요. |
| `flagEvaluationTrackingInterval` | `10000`ms | 플래그 평가 텔레메트리를 위한 플러시 간격입니다. |
| `initialFlagsConfiguration` | 설정되지 않음 | 가져오기에 실패할 경우 대체 수단으로 컨텍스트와 일치하는 사전 계산 데이터를 제공합니다. [초기 사전 계산 대체 데이터 제공](#supply-initial-precomputed-fallback-data)을 참조하세요. |
| `flaggingProxy` | 설정되지 않음 | `site` 대신 프록시를 통해 플래그를 가져옵니다. |
| `customHeaders` | 설정되지 않음 | 플래그 가져오기 요청에 헤더를 추가합니다. |
| `overwriteRequestHeaders` | `false` | 기본 요청 헤더를 `customHeaders`로 바꿉니다. |
| `flagConfigurationFetch` | `globalThis.fetch` | 플래그 구성 요청을 위한 Fetch 호환 구현을 제공합니다. |
| `flagSelection` | unset | 태그 또는 키 패턴 집합과 일치하는 플래그만 로드합니다. [플래그의 하위 집합 로드](#load-a-subset-of-flags)를 참조하세요. |

### 초기 사전 계산 대체 데이터 제공 {#supply-initial-precomputed-fallback-data}

`initialFlagsConfiguration`을 사용하여 애플리케이션이 시작 시 전달하는 구성과 같은 사전 계산된 할당을 제공하세요. 브라우저 SDK 2.0.0에서도 `DatadogProvider`는 초기화 중에 구성 가져오기를 계속 시도합니다. 가져오기에 실패하고 제공된 구성이 유효한 평가 컨텍스트와 일치하면 공급자는 이를 사용하고 `STALE` 상태를 보고합니다. 컨텍스트가 일치하지 않으면 공급자는 대신 영구 캐시를 확인합니다. 캐시에도 해당 컨텍스트와 일치하는 대체 구성이 없으면 초기화에 실패합니다.

다른 환경에서도 사용할 수 있는 사전 계산된 구성 문자열이 있다면, 해당 문자열을 파싱하고 연결된 컨텍스트를 복원하세요.

```javascript
import {
  configurationFromString,
  DatadogProvider,
  getPrecomputedContext,
} from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const configuration = configurationFromString('<PRECOMPUTED_CONFIGURATION_WIRE>');
const context = getPrecomputedContext(configuration);
if (context === undefined) {
  throw new Error('Expected a precomputed configuration with an evaluation context');
}

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  initialFlagsConfiguration: configuration,
});

await OpenFeature.setProviderAndWait(provider, context);
```

공급자가 사용하는 것과 동일한 평가 컨텍스트에 대해 생성된 사전 계산된 할당을 제공하세요. 공급자가 추가하는 모든 RUM 사용자 속성을 포함하세요. 이후에도 컨텍스트가 변경되면 공급자는 할당 결과 가져오기를 시도합니다. 초기 데이터가 규칙 기반 구성으로 전환되는 것은 아닙니다.

이 옵션을 사용해도 초기화 요청은 **생략되지 않습니다**. 제공한 구성만으로 초기화하려면 [애플리케이션 관리형 구성](#advanced-application-managed-configuration)을 사용하세요.

### 플래그 구성 요청에 대한 시간 제한 및 재시도 설정 {#set-a-timeout-and-retries-for-flag-configuration-requests}

브라우저 공급자는 기본적으로 시간 제한이나 재시도를 추가하지 않습니다. `@datadog/openfeature-browser` 1.4.0 이상 버전의 npm 설치에서는 `withTimeout` 및 `withRetry`를 사용하여 각 요청 시도를 제한하고 일시적인 오류가 발생하면 재시도하세요. 이 도우미는 CDN 번들에서 사용할 수 없습니다.

<div class="alert alert-info"> <code>flagConfigurationFetch</code> 옵션은 플래그 구성 요청에만 적용됩니다. 노출, 집계된 플래그 평가 또는 RUM 텔레메트리 요청에는 영향을 주지 않습니다.</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: 전체 응답 본문 다운로드를 포함하여 각 요청 시도에 대한 시간 제한을 밀리초 단위로 설정합니다. 타이머를 비활성화하려면 시간 제한을 `0`으로 설정하세요. 허용되는 값은 `2_147_483_647`까지의 음수가 아닌 정수입니다.

`withRetry(fetch, retryCount)`
: 초기 요청 후 재시도 횟수를 설정합니다. 재시도를 비활성화하려면 재시도 횟수를 `0`으로 설정하세요. 허용되는 값은 `0`에서 `10` 사이의 정수입니다. 재시도는 Fetch `TypeError` 실패, 시간 제한 오류, HTTP 408 및 HTTP 5xx 응답을 포함합니다. 호출자 취소 및 HTTP 429 응답은 재시도되지 않습니다. 재시도는 30초로 제한된 무작위 지수 백오프를 사용합니다. HTTP 503의 경우, 최대 30초의 유효한 `Retry-After` 값은 백오프 전 최소 지연 시간입니다. 더 긴 지연 시간을 요청하는 응답은 재시도되지 않습니다. 브라우저는 네트워크, CORS 및 CSP 오류를 `TypeError`로 보고하므로 래퍼는 이러한 원인을 구분할 수 없습니다.

예시에서 `withTimeout`은 `withRetry` 안에 있습니다. 따라서 각 시도에는 5초의 자체 시간 제한이 있으며, `1`은 초기 요청 후 한 번의 재시도를 허용합니다.

### 플래그의 하위 집합 로드 {#load-a-subset-of-flags}

`@datadog/openfeature-browser` 2.2.0 이상 버전에서는 `flagSelection`을 사용하여 환경의 모든 플래그 대신 애플리케이션에 필요한 플래그만 로드하세요. 하위 집합을 로드하면 SDK가 다운로드하고 캐시하는 플래그 구성의 크기가 줄어듭니다. 한 환경에 여러 애플리케이션의 플래그가 포함되어 있을 때 유용합니다.

공급자를 생성할 때 `flagSelection`을 전달하세요. 선택 항목은 공급자의 수명 동안 유지됩니다. 다른 플래그 집합을 로드하려면 새 공급자를 생성하세요.

`flagSelection` 두 개의 선택적 목록을 허용합니다.

`tags`
: 일치시킬 플래그 태그(예: `app:checkout-web`)입니다. 플래그에 나열된 태그 중 하나라도 있으면 플래그가 일치합니다. 태그는 정확히 일치해야 하며 대소문자를 구분합니다.

`keyPatterns`
: 전체 플래그 키와 일치시킬 Patterns입니다. `*`는 패턴의 어느 위치에서든 빈 문자열을 포함한 모든 문자 시퀀스와 일치합니다. `?`, `[`, `]`, `{`, `}`를 포함한 다른 모든 문자는 자기 자신과만 일치합니다. 예를 들어, `checkout-*`는 `checkout-banner`와 일치하지만 `new-checkout-banner`와는 일치하지 않으며, `*-checkout-*`은 `new-checkout-banner`와 일치합니다.

플래그가 나열된 태그 **또는** 키 패턴 중에서 하나와 일치하면 플래그가 로드됩니다. 다음 예에서 SDK는 `app:checkout-web` 태그가 지정된 모든 플래그와 키가 `checkout-`으로 시작하는 모든 플래그를 로드합니다.

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagSelection: {
    tags: ['app:checkout-web'],
    keyPatterns: ['checkout-*'],
  },
});
```

<div class="alert alert-warning">플래그의 담당 팀이 바뀌면 팀 태그도 바뀔 수 있으며, 그에 따라 애플리케이션이 로드하는 플래그가 달라질 수 있습니다. 팀 태그를 기준으로 플래그를 선택하는 대신, 다음과 같이 플래그 선택 전용 태그를 추가하세요. <code>app:checkout-web</code></div>

#### 제한 및 유효성 검사 {#limits-and-validation}

SDK는 선택 조건을 전송하기 전에 각 값의 앞뒤 공백을 제거하고, 빈 값과 중복 값을 제거한 뒤 각 목록을 정렬합니다. 이 처리가 끝나면 선택 조건은 다음 제한을 충족해야 합니다.

- `tags`는 최대 31개의 값을 포함합니다.
- `keyPatterns` 는 최대 31개의 값을 포함합니다.
- 각 태그는 최대 200바이트(UTF-8)입니다.
- 각 키 패턴은 최대 200바이트(UTF-8)입니다.

선택 조건에는 200바이트보다 긴 태그를 포함할 수 없으므로, 선택을 위해 플래그에 추가하는 태그를 200바이트 이하로 유지하세요.

처리 후 두 목록이 모두 비어 있으면 SDK는 선택 조건을 전송하지 않고 전체 플래그 구성을 로드합니다. 이 경우 오류를 기록하지 않습니다.

플래그 선택 조건의 형식이 잘못되었거나 제한을 초과하면 SDK는 플래그 구성 요청에 해당 조건을 포함하지 않습니다. 대신 브라우저 콘솔에 오류를 기록하고 전체 플래그 구성을 로드합니다.

SDK가 이러한 제한을 먼저 검사하므로, 제한을 충족하지 않는 선택 조건은 Datadog으로 전송되지 않습니다. 다만 검사를 통과한 선택 조건도 한 번의 요청으로 전송하기에 너무 긴 경우 등에는 Datadog이 무시할 수 있습니다. 이 경우 Datadog은 전체 플래그 구성과 함께 아래 사유 중 하나가 담긴 `DD-Flag-Selection-Ignored` 헤더를 반환하며, SDK는 브라우저 콘솔에 오류를 기록합니다.

| 이유 | 의미 |
| --- | --- |
| `too_many_values` | 목록에 값이 31개를 초과하거나, 선택 조건이 너무 길어 한 번의 요청으로 전송할 수 없습니다. |
| `invalid_tag` | 태그가 200바이트를 초과합니다. |
| `invalid_key_pattern` | 키 패턴이 200바이트를 초과합니다. |
| `malformed_selection` | 선택 조건을 파싱할 수 없습니다. |
| `tag_load_failed` | 가 요청에 대한 플래그 태그를 로드할 수 없습니다. 플래그 평가를 계속할 수 있도록 전체 플래그 구성을 반환합니다. |

SDK는 이러한 오류를 브라우저 콘솔에 기록합니다.

| 메시지 | 원인 |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | 선택 조건이 잘못되었거나 제한을 초과했습니다. |
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadog이 선택 조건을 무시했습니다. 이전 표의 이유를 참조하세요. |

플래그 구성 요청을 프록시를 통해 라우팅하는 경우, 프록시가 전달해야 하는 헤더에 대해서는 [프록시를 통한 Feature Flag SDK 트래픽 전달][8]을 참조하세요.

#### 선택 항목 외부의 플래그 평가 {#evaluate-flags-outside-the-selection}

선택 항목 외부의 플래그는 로드되지 않습니다. 이러한 플래그 중 하나를 평가하면 제공한 기본값이 오류 코드 `FLAG_NOT_FOUND`와 함께 반환됩니다.

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### 초기 구성에는 필터링이 적용되지 않음 {#initial-configuration-is-not-filtered}

`flagSelection`은 `initialFlagsConfiguration`으로 제공하는 구성을 필터링하지 않습니다. SDK는 제공된 구성을 그대로 사용합니다. 자세한 내용은 [사전 계산된 초기 대체 데이터 제공](#supply-initial-precomputed-fallback-data) 섹션을 참조하세요.

#### 규칙 기반 구성 {#rules-based-configuration}

`@datadog/openfeature-browser/rules-based`의 `fetchRulesConfiguration()`은 동일한 매칭 규칙과 제한을 적용하는 `flagSelection` 옵션을 허용합니다. 인코딩된 선택 항목을 포함한 요청 URL은 최대 8,192바이트여야 합니다. 길이가 더 길어질 경우, SDK는 선택 항목을 전송하지 않고 브라우저 콘솔에 `too_many_values` 오류 로그를 남기며 전체 구성을 로드합니다. [브라우저 규칙 기반 평가][4]를 참조하세요.

SDK는 선택 항목을 `selected_flag_tags` 및 `selected_flag_key_patterns` 쿼리 파라미터로 전송하며, 각 값에 대해 하나의 파라미터를 사용합니다. 이 요청을 프록시나 사용자 지정 `fetch` 구현을 통해 라우팅하는 경우, 이러한 모든 파라미터를 변경하지 않고 전달하세요. 응답을 캐시하는 경우, 서로 다른 선택 항목이 있는 요청이 캐시된 응답을 공유하지 않도록 캐시 키에 이러한 파라미터를 포함하세요.

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`ExposureHook`을 사용하면 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 노출을 기록할 수 있습니다. 이 후크는 플래그를 평가할 때마다 사용자 코드를 호출하고, 공급자가 Datadog에 노출을 기록할 때 사용하는 것과 동일한 노출 여부를 전달합니다. Datadog으로 노출 데이터를 보내지 않으려면 `trackExposures: false`를 설정하세요. 이 기능을 사용하려면 `@datadog/openfeature-browser` 2.3.0 이상이 필요합니다. [자체 데이터 저장소에 Feature Flag 노출 기록][7]을 참조하세요.

## 나중에 평가할 때 노출 기록{#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 표시할 알림 버전을 선택하고 대상이 알림을 열 때 해당 버전을 확인합니다. 나중에 평가할 때만 노출을 기록하려면 노출 및 평가 텔레메트리를 끈 상태로 자체 OpenFeature 도메인에 두 번째 공급자를 등록하세요. 다른 모든 평가에는 기본 공급자를 사용하세요.

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const options = {
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
};
const context = { targetingKey: 'user-123' };

await OpenFeature.setProviderAndWait(new DatadogProvider(options), context);
await OpenFeature.setProviderAndWait(
  'no-exposures',
  new DatadogProvider({ ...options, recordExposures: false, trackEvaluations: false }),
  context
);

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
const planned = OpenFeature.getClient('no-exposures').getStringValue('notification-copy', 'control');

// When the subject opens the notification: the same variant, and the exposure.
const seen = OpenFeature.getClient().getStringValue('notification-copy', 'control');
```

| 공급자 옵션 | `false` |로 설정된 경우
| --- | --- |
| `recordExposures` | 공급자를 통한 평가는 노출이 아닙니다. 공급자는 노출 수집기로 아무것도 보내지 않으며, 노출 캐시를 읽거나 쓰지 않고 `ExposureHook` `isExposure()`을 `false`로 보고합니다. 다른 공급자를 통해 동일한 플래그를 나중에 평가하면 여전히 노출이 기록됩니다. |
| `trackEvaluations` | 공급자는 플래그 평가 이벤트를 보내지 않으며 RUM에 기능 플래그 평가를 추가하지 않습니다. |

두 옵션 모두 기본값은 `true`이며 `createDatadogExposureLoggingHook`, `createDatadogEvaluationLoggingHook`, `createDatadogRumTrackingHook`의 공유 후크를 포함하여 해당 옵션으로 생성한 공급자에만 적용됩니다. 이들은 다른 추적 옵션을 좁힐 수만 있을 뿐, 추적을 다시 켤 수는 없습니다. 어떤 옵션도 플래그 값이나 할당을 변경하지 않습니다.

- `recordExposures: false` `trackExposures: false`와 다릅니다. `trackExposures: false`을 사용하면 공급자는 노출을 계속 기록하지만 Datadog으로 전송하는 것만 중단합니다.
- 각 공급자는 자체 할당을 가져옵니다. 두 공급자가 동일한 변형을 반환하도록 두 공급자 모두에 동일한 평가 컨텍스트를 전달하세요. 두 가져오기 사이에 할당이 변경되면 공급자가 서로 다른 변형을 반환할 수 있습니다.
- 실험 결과는 기록된 노출만 계산합니다. 기본 공급자를 통한 평가 없이 대상이 변형을 경험하면 해당 대상은 결과에서 누락됩니다. 노출을 기록하는 평가보다 먼저 수행하는 평가에만 두 번째 공급자를 사용하세요.

## 플래그 평가 텔레메트리 및 실험 참여 제어 {#control-flag-evaluation-telemetry-and-experiment-participation}

`@datadog/openfeature-browser` 버전 `2.2.0` 이상에서는 대상별로 플래그 평가 텔레메트리와 실험 참여를 각각 제어할 수 있습니다. 두 설정은 모두 기본적으로 비활성화되어 있습니다. 클라이언트 SDK에 공통으로 적용되는 동작과 정책 선택 방법은 [플래그 평가 및 실험 참여 거부][9]을 참조하세요.

### 플래그 평가 수집 거부 {#flag-evaluation-opt-out}

공급자를 생성할 때 `enableEvaluationTelemetryOptOutParameter`를 `true`로 설정하세요. 그런 다음 대상의 평가 컨텍스트에서 `dd_evaluation_telemetry_opt_out`을 불리언 `true`로 설정하세요.

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  enableEvaluationTelemetryOptOutParameter: true,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
});
```

속성을 `true`로 설정하면 대상에 대한 새로운 플래그 평가 이벤트, 집계된 평가 수, 자동 RUM 플래그 주석이 억제됩니다. 불리언 `true`만 억제를 활성화합니다. 속성이 누락되었거나, `false`이거나, 문자열 `'true'`와 같은 다른 유형인 경우 억제가 활성화되지 않습니다.

이 제어는 플래그 결과나 실험 참여를 변경하지 않습니다. 실험 노출, 고객 후크 또는 관련 없는 애플리케이션 텔레메트리는 억제하지 않습니다. 대기 중인 이벤트나 기존 RUM 주석은 제거하지 않습니다.

속성은 할당 요청 및 노출 속성에 그대로 유지됩니다. 타겟팅 규칙에서 이를 사용할 수 있으며, 이는 할당을 변경할 수 있습니다. 이를 변경하면 일반적인 컨텍스트 새로 고침 프로세스를 따르며 기존 중복 제거 규칙에 따라 또 다른 노출을 생성할 수 있습니다.

플래그 평가 텔레메트리를 재개하려면 다른 컨텍스트 속성을 유지하고 값을 `false`로 설정하세요.

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

플래그 평가 수집 거부 설정은 범용 동의 관리 기능이 아닙니다. 할당 요청 및 노출에는 여전히 대상 데이터가 포함될 수 있습니다.

### 실험 참여 거부 {#experimentation-opt-out}

공급자를 생성할 때 `experimentationOptOutMode`를 설정하세요. 애플리케이션은 주체의 기본 설정 타임스탬프를 `dd_experimentation_opt_out_at`에 기록하고 저장합니다.

| 모드 | 유효한 타임스탬프가 있을 때의 동작 |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | 속성을 무시합니다. 기본값입니다. |
| `ExperimentationOptOutMode.Immediate` | 홀드아웃을 포함하여 실험 노출 로그를 남기는 모든 할당에서 대상을 제외합니다. |
| `ExperimentationOptOutMode.FutureExperimentsOnly` | 타임스탬프보다 이전에 활성화된 노출 로그를 남기는 할당을 허용합니다. 타임스탬프 시점 또는 그 이후에 활성화되었거나 활성화 메타데이터가 없는 할당을 건너뜁니다. 홀드아웃도 동일한 정책을 사용합니다. |

할당은 타겟팅 규칙이 플래그 변형을 할당하는 방법을 정의합니다. 제외는 대조군 변형 및 100% 실험 할당뿐만 아니라 다른 실험 변형에도 적용됩니다. 평가는 기존 순서대로 일반적인 기능 할당을 통해 계속됩니다. 일치하는 항목이 없으면 SDK는 애플리케이션 기본값을 반환합니다. 건너뛴 할당은 노출을 로그에 기록하지 않습니다.

```javascript
import { DatadogProvider, ExperimentationOptOutMode } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  experimentationOptOutMode: ExperimentationOptOutMode.Immediate,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  // Use the subject's stored preference timestamp.
  dd_experimentation_opt_out_at: '2026-10-19T12:00:00Z',
});
```

`ExperimentationOptOutMode.FutureExperimentsOnly`를 사용하여 활성화 시간을 기준으로 실험을 제외합니다. 이 모드는 대상의 등록 기록이 아닌 할당 활성화 시간을 확인합니다. 이전 할당에서도 대상이 처음으로 배정될 수 있습니다.

`YYYY-MM-DDTHH:mm:ss[.fraction]` 형식 뒤에 `Z` 또는 `-04:00`와 같은 숫자 오프셋을 붙여 유효한 타임스탬프를 지정하세요. 예를 들어, `2026-10-19T12:00:00Z`와 `2026-10-19T08:00:00-04:00`는 동일한 시점을 나타냅니다. 타임스탬프는 나노초 정밀도로 비교하며, 초의 소수부에서 나노초보다 작은 단위에 해당하는 자릿수는 버립니다. 빈 문자열, 불리언 값, `null`, 유효하지 않은 날짜, 시간대 정보가 없는 타임스탬프는 허용되지 않습니다.

모드가 활성화된 상태에서 타임스탬프가 유효하지 않으면 할당 요청이 전송되지 않습니다. 플래그 평가는 `INVALID_CONTEXT`와 함께 애플리케이션 기본값을 반환합니다.

두 활성화 모드 모두 즉시 적용됩니다. 미래의 타임스탬프는 기본 설정 변경을 예약하지 않습니다. `Immediate` 모드에서는 유효한 타임스탬프가 있으면 즉시 대상이 제외됩니다. `FutureExperimentsOnly` 모드에서는 기준 시점을 미래로 설정하더라도, 그 시점 전에 활성화된 실험에는 여전히 참여할 수 있습니다.

기본 설정을 업데이트하려면 저장된 타임스탬프와 대상의 다른 속성을 사용하여 `OpenFeature.setContext()`를 호출하세요. `targetingKey`를 변경하지 마세요. 실험을 다시 허용하려면 해당 속성을 제거하세요.

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

두 모드 중 하나가 활성화된 경우, 컨텍스트가 변경되면 일치하는 할당이 도착할 때까지 이전 할당이 보류됩니다. 이는 실험 참여 거부 타임스탬프가 없는 대상에게도 적용됩니다. 할당 결과를 기다리는 동안에는 새로 고침에 실패한 경우에도 플래그 평가에서 애플리케이션의 기본값을 `PROVIDER_NOT_READY`와 함께 반환합니다. 공급자는 요청한 실험 참여 거부 정책이 적용되었음을 확인할 수 없는 응답을 거부합니다.

실험 참여 거부는 플래그 평가 텔레메트리를 억제하지 않습니다. 두 제어 기능이 모두 필요한 경우 플래그 평가 수집 거부를 별도로 활성화하세요. 실험 참여를 즉시 철회하면 실험 도중 대상의 경험이 달라질 수 있으므로, 실험 결과를 해석할 때 이 점을 고려하세요.

### 애플리케이션 관리형 구성에서의 거부 설정{#opt-out-with-application-managed-configuration}

`DatadogCoreProvider`는 두 제어 기능을 모두 허용하며 규칙 기반 구성에 실험 제외를 로컬로 적용합니다. Datadog 평가 후크와 RUM 추적 후크는 이 공급자의 플래그 평가 텔레메트리 정책을 따릅니다. 노출 후크는 계속 활성화되어 있습니다.

사전 계산된 구성의 경우 동일한 `experimentationOptOutMode`를 `fetchPrecomputedConfiguration` 및 공급자에 전달하세요. 실험 참여 거부 속성이 포함된 동일한 컨텍스트를 fetch 함수와 OpenFeature에 전달하세요. 애플리케이션은 컨텍스트가 변경될 때 대체 할당을 가져와야 합니다. 사전 계산 방식에서 실험 참여를 거부하려면 백엔드가 선택한 모드를 지원해야 합니다.

구성 및 추적 후크 설정은 [브라우저 규칙 기반 평가][4]를 참조하세요.

## 할당 다운로드 승인 {#authorize-assignment-downloads}

주체 승인을 사용하여 할당 다운로드를 인증된 사용자나 계정으로 제한하세요. [주체 승인][11]에 따라 OIDC 공급자를 등록하고 환경을 구성하세요.

`@datadog/openfeature-browser` 버전 `2.4.0` 이상에서는 예약된 `dd_assignment_token` 평가 컨텍스트 필드에 백엔드에서 발급한 JWT를 전달하세요.

토큰은 공백이 없는 인쇄 가능한 ASCII 문자로 구성된 비어 있지 않은 문자열이어야 합니다. 다른 값은 할당 요청에서 생략됩니다.

다른 공급자가 토큰을 포함한 컨텍스트를 공유하지 않도록 공급자를 전용 OpenFeature 도메인에 등록하세요. 컨텍스트 업데이트 및 플래그 평가에 해당 도메인을 사용하세요.

{{< code-block lang="javascript" >}}
const domain = 'authorized-feature-flags';
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

// Obtain this token from your authenticated backend session.
const assignmentToken = '<SUBJECT_JWT>';

await OpenFeature.setProviderAndWait(domain, provider, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: assignmentToken,
});

const client = OpenFeature.getClient(domain);
const enabled = client.getBooleanValue('checkout_new', false);
{{< /code-block >}}

토큰의 `sub` 값은 `targetingKey`와 일치해야 하며, `environment_id` 값은 `env`에서 선택한 환경을 식별해야 합니다. SDK는 예약된 `DD-Assignment-Token` 헤더로 토큰을 전달합니다. JWT 클레임을 파싱하거나 토큰을 자동으로 갱신하지 않습니다.

### 토큰 갱신 및 주체 변경 {#refresh-tokens-and-change-subjects}

만료 전에 백엔드에서 교체 토큰을 받으세요. 타겟팅 키와 타겟팅 속성을 포함한 전체 컨텍스트와 함께 교체 토큰을 제공하세요.

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(domain, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: '<REPLACEMENT_SUBJECT_JWT>',
});
{{< /code-block >}}

다른 주체의 경우 `targetingKey` 값을 업데이트하고 동일한 컨텍스트 업데이트에서 해당 주체에 대해 발급된 토큰을 제공하세요. `dd_assignment_token` 값을 생략하거나 `null` 또는 빈 문자열로 설정하면 자격 증명이 제거됩니다. 토큰을 제거해도 환경에 대한 권한 부여가 비활성화되지는 않습니다.

각 토큰 업데이트는 할당 다운로드를 트리거합니다. 불필요한 토큰 전용 업데이트를 피하세요. 새로 고침된 응답은 노출 중복 제거를 재설정하여 다음 플래그 평가 시 또 다른 노출을 유발할 수 있습니다.

토큰 만료나 제거는 SDK가 이미 다운로드한 할당을 지우지 않습니다.

### 토큰 처리 및 프록시 {#token-handling-and-proxies}

SDK는 `dd_assignment_token` 값을 Datadog 타겟팅 속성, 텔레메트리 및 할당 캐시 데이터에서 제외합니다. 애플리케이션 로그에 토큰을 남기지 마세요.

**참고**: 다른 공급자와 토큰을 공유하지 않으려면 전용 OpenFeature 도메인을 사용하세요. 전역 훅을 포함한 애플리케이션 훅은 여전히 이를 읽을 수 있습니다. 훅에서 `dd_assignment_token` 값을 로그에 남기거나 전달하지 마세요.

[프록시][8]를 사용하는 경우 `DD-Assignment-Token` 헤더를 전달하고, CORS 사전 요청에 대한 응답에서 이를 허용하며, 오류 응답에 CORS 헤더를 포함하세요. 그렇지 않으면 브라우저가 요청을 차단하거나 SDK가 권한 부여 거부를 인식하지 못하게 할 수 있습니다. 평가 컨텍스트를 통해 자격 증명을 설정하세요. 사용자 지정 헤더와 RUM 속성으로는 이를 제공할 수 없습니다.

## 고급: 애플리케이션 관리형 구성 {#advanced-application-managed-configuration}

SDK 2.0.0 이상에서는 애플리케이션이 구성 전송을 직접 관리하거나 컨텍스트 변경 시 규칙을 로컬에서 평가해야 하는 경우에만 `@datadog/openfeature-browser/rules-based`의 `DatadogCoreProvider`를 사용하세요. 애플리케이션은 `setConfiguration()`을 사용하여 구성을 제공하고 새로 고침하며, 모든 추적 후크를 명시적으로 등록하고 관리합니다.

설정, 구성 형식 및 선택적 추적에 대해서는 [브라우저 규칙 기반 평가][4]를 참조하세요. 이 페이지에 설명된 관리형 설정에는 `DatadogProvider`를 유지하세요.

## 브라우저에서 플래그 재정의 {#override-flags-in-your-browser}

조직의 플래그를 탐색하고 개발 중에 로컬에서 재정의하려면 `DatadogDevtools` 래퍼를 공급자 스택에 구성하고 [Datadog Browser SDK 개발자 확장][3]의 **Feature Flags** 탭을 사용하세요.

## 플래그 수명 제한{#limit-the-age-of-flags}

두 가지 선택적 공급자 설정은 공급자가 Datadog의 새 응답 없이 플래그를 사용하는 기간을 제한합니다. 두 설정 모두 밀리초 단위이며 기본적으로 꺼져 있습니다. 이 설정은 `'off'`을 포함한 모든 응답 서명 모드와 영구 캐시 및 `initialFlagsConfiguration`에서 가져온 플래그에 적용됩니다.

| 설정 | 제한 후 | 공급자 상태 | 평가 이유 |
| --- | --- | --- | --- |
| `staleAfter` | 공급자가 여전히 플래그를 제공합니다. | `STALE` | `STALE` |
| `expireAfter` | 공급자가 기본값을 반환합니다. | `ERROR` | `ERROR`, 오류 코드 `GENERAL` |

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  staleAfter: 60 * 60 * 1000, // 1 hour: serve with reason STALE
  expireAfter: 24 * 60 * 60 * 1000, // 24 hours: return default values
})
{{< /code-block >}}

- 프록시와 같은 네트워크 구성 요소가 플래그 새로 고침을 차단할 수 있으면 `expireAfter` 값을 설정하세요. 제한이 없으면 이 구성 요소는 새로 고침을 차단하는 동안 이전 플래그 값을 계속 사용할 수 있습니다. `staleAfter`은 애플리케이션에 플래그가 오래되었음을 알릴 뿐입니다.
- 경과 시간은 공급자가 플래그 요청을 보낸 시점부터 계산됩니다. 페이지를 새로 고침한 후, 공급자는 각 제한의 나머지 시간 동안만 대기합니다.
- 음수 값은 `0`과 동일합니다. `staleAfter: 0`은 제공된 모든 값을 `STALE` 상태로 표시하며, `expireAfter: 0`은 플래그를 제공하지 않습니다. `Infinity`은 제한을 설정하지 않습니다.
- `staleAfter` 값이 `expireAfter`보다 작지 않으면 공급자가 경고를 로그에 남기고 플래그는 오래된 상태를 거치지 않고 만료됩니다.
- 플래그가 `staleAfter`에 도달하면 공급자의 상태가 `STALE` 상태로 변경되고 `PROVIDER_STALE` 이벤트가 한 번 발생합니다. `staleAfter`보다 경과 시간이 짧은 새 응답은 상태를 `READY` 상태로 변경합니다.
- 플래그가 `expireAfter`에 도달하면 공급자의 상태가 `ERROR` 상태로 변경되고 `PROVIDER_ERROR`이 발생합니다. 평가는 `The flags are older than expireAfter` 메시지와 함께 기본값을 반환합니다. 공급자는 이미 `expireAfter`보다 오래된 캐시된 플래그를 사용하지 않습니다.
- 공급자는 초기화 시점과 평가 컨텍스트가 변경될 때만 플래그를 가져옵니다. 플래그를 계속 사용하려면 `OpenFeature.setContext()`을 `expireAfter`보다 더 자주 호출하세요.

## 응답 서명을 통한 플래그 응답 확인 {#verify-flag-responses-with-response-signing}

응답 서명을 사용하면 SDK가 각 플래그 할당 응답이 Datadog에서 제공되었으며 변경되거나 재전송되지 않았음을 확인할 수 있습니다. 이 기능은 Preview 단계에 있습니다. 이를 활성화하고 확인 실패를 처리하려면 [응답 서명으로 플래그 응답 확인][10]을 참조하세요.

## 테스트 {#testing}

실제 `DatadogProvider`를 사용하여 전용 Datadog 테스트 환경에서 테스트하거나, OpenFeature의 `InMemoryProvider`로 교체하여 테스트 코드에서 직접 플래그 값을 제어할 수 있습니다. 이 섹션에서는 테스트를 독립적이고 오프라인 상태로 유지하는 인메모리 방식을 보여줍니다. `InMemoryProvider`는 `@openfeature/web-sdk`에서 직접 내보내므로 추가 종속성이 필요하지 않습니다.

서버 측 SDK와 달리 Web SDK는 초기화 후 플래그를 동기식으로 평가합니다. 공급자가 준비되었는지 확인하려면 `beforeEach`에서 `await` `setProviderAndWait`를 한 번 실행하세요.

{{< code-block lang="javascript" >}}
import { beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
  ui_theme: {
    variants: { dark: 'dark', light: 'light' },
    defaultVariant: 'light',
    disabled: false,
  },
};

beforeEach(async () => {
  await OpenFeature.setProviderAndWait(new TypedInMemoryProvider(flags));
});

afterAll(async () => {
  await OpenFeature.close();
});

test('new checkout button is enabled by default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('new_checkout_button', false)).toBe(true);
});

test('missing flag returns default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('does-not-exist', false)).toBe(false);
});
{{< /code-block >}}

Web SDK 플래그 형태에는 `variants`, `defaultVariant` 및 `disabled`가 필요합니다. 이 필드 중 하나라도 생략하면 TypeScript 컴파일에 실패합니다. 런타임에서 알 수 없는 플래그 키를 평가할 경우 제공된 기본값이 반환됩니다. 유형 검사된 플래그 구성을 위해 더 이상 사용되지 않는 `InMemoryProvider` 대신 `TypedInMemoryProvider`를 사용하세요. Jest + jsdom에서도 동일한 테스트 패턴이 작동합니다. `vitest` 가져오기를 `@jest/globals`로 바꾸고, 프로젝트에 `jest-environment-jsdom`을 추가하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ko/account_management/api-app-keys/#client-tokens
[3]: /ko/feature_flags/browser_developer_extension/
[4]: /ko/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /ko/feature_flags/concepts/monthly_flag_configuration_requests/
[6]: /ko/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[7]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: /ko/feature_flags/guide/proxy_sdk_traffic/

[9]: /ko/feature_flags/concepts/opt_out/
[10]: /ko/feature_flags/guide/prevent_response_tampering/
[11]: /ko/feature_flags/concepts/subject_authorization/