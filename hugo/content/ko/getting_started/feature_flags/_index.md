---
description: 통합 모니터링 기능, 실시간 메트릭 및 OpenFeature와 호환되는 점진적 롤아웃을 통해 기능 출시를 관리하세요.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 SDK
- link: /feature_flags/server/
  tag: 설명서
  text: 서버 측 SDK
- link: https://www.datadoghq.com/blog/feature-flags/
  tag: 블로그
  text: Datadog Feature Flags로 기능을 더 빠르고 안전하게 출시하기
- link: https://www.datadoghq.com/blog/experimental-data-datadog/
  tag: 블로그
  text: 통합 데이터로 실험 과정에서 속도와 품질의 균형을 맞추는 방법
- link: https://www.datadoghq.com/blog/datadog-feature-flags-cloud-resilience/
  tag: 블로그
  text: Datadog Feature Flags가 클라우드 제공업체의 장애에 유연하게 대응하는 방법
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: 블로그
  text: 가드레일 메트릭을 활용하고 릴리스를 수동으로 감시하는 번거로움 해소하기
- link: https://www.datadoghq.com/blog/ab-testing/
  tag: 블로그
  text: 모든 팀이 A/B 테스트를 수행해야 하는 이유
- link: https://www.datadoghq.com/blog/product-signal-latency-gap/
  tag: 블로그
  text: 성장을 둔화시키는 제품 신호 지연 격차
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: 블로그
  text: Datadog과 함께하는 제품 출시 조율
site_support_id: getting_started_feature_flags
title: Feature Flags 시작
---
## 개요 {#overview}

Datadog 기능 플래그는 기능 배포를 효과적으로 관리할 수 있는 통합 기능을 제공하며 내장된 모니터링 기능과 Datadog 플랫폼 전반의 원활한 통합을 지원합니다.

- **실시간 메트릭:** 각 변형을 수신하는 사용자 및 플래그가 애플리케이션의 상태 및 성능에 미치는 영향에 대해 실시간으로 이해할 수 있습니다.

- **일반적인 플래그 유형 지원:** 부울, 문자열, 정수, 숫자(float/double) 또는 JSON 변형을 사용할 수 있습니다. JavaScript SDK는 정수 및 숫자 변형 모두에 `getNumberValue()`를 사용하는 반면, Java, Swift, Kotlin 및 Python은 별도의 정수 및 부동 소수점 평가 메서드를 노출합니다.

- **실험을 위한 설계:** A/B 테스트를 위해 특정 대상을 타겟팅하고 카나리 릴리스를 통해 기능을 점진적으로 롤아웃하며, 회귀가 감지되면 자동으로 롤백합니다.

- **OpenFeature 호환:** OpenFeature 표준을 기반으로 구축되어 기존 OpenFeature 구현과 호환되며 특정 공급업체에 종속되지 않는 기능 플래그 관리 방식을 제공합니다.

## Feature Flags SDK {#feature-flags-sdks}

이 가이드는 JavaScript 브라우저 SDK를 예시로 사용합니다. 다음 SDK 중 하나를 사용해 모든 애플리케이션에 Datadog Feature Flags를 통합할 수 있습니다.

### 클라이언트 측 SDK {#client-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_tv_large.svg" alt="Android TV" >}}
  {{< image-card href="/feature_flags/client/angular/" src="integrations_logos/angular_large.svg" alt="Angular" >}}
  {{< image-card href="/feature_flags/client/flutter/" src="integrations_logos/flutter_large.svg" alt="Dart 및 Flutter" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/feature_flags/client/javascript/" src="integrations_logos/javascript_large.svg" alt="JavaScript" >}}
  {{< image-card href="/feature_flags/client/react/" src="integrations_logos/react_large.svg" alt="React" >}}
  {{< image-card href="/feature_flags/client/reactnative/" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/tv_os_large.svg" alt="tvOS" >}}
  {{< image-card href="/feature_flags/client/unity/" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
{{< /card-grid >}}

### 서버 측 SDK {#server-side-sdks}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

## 환경 구성 {#configure-your-environments}

조직 내에 이미 개발, 스테이징 및 프로덕션용 사전 구성된 환경이 있을 수 있습니다. 환경 쿼리, 프로덕션 마킹 및 환경 관리에 대한 자세한 내용은 [환경][4]을 참조하세요.

## 첫 번째 기능 플래그 만들기 {#create-your-first-feature-flag}

<div class="alert alert-info">
<a href="/feature_flags/feature_flag_mcp_server/">Feature Flags MCP 서버</a>를 사용하여 Feature Flags를 자동으로 설정할 수 있습니다. 연결 후 AI 에이전트에게 "내 앱에서 Datadog Feature Flags를 설정하게 도와줘."라고 요청하세요. MCP 서버가 코드베이스를 검토하고 사용 중인 언어 및 프레임워크에 필요한 SDK와 코드 스니펫을 설치합니다.
</div>

### 1단계: SDK 가져오기 및 초기화 {#step-1-import-and-initialize-the-sdk}

플래그가 평가되는 위치와 일치하는 SDK를 선택하고 Datadog Feature Flags 공급자를 초기화하세요.

{{< tabs >}}
{{% tab "JavaScript 브라우저" %}}

먼저 `@datadog/openfeature-browser`, `@openfeature/web-sdk` 및 `@openfeature/core`를 프로젝트의 종속성으로 설치하세요.

{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}

아래와 같이 대부분의 브라우저 애플리케이션에 `DatadogProvider`를 사용합니다. 평가 컨텍스트가 변경될 때 업데이트된 할당을 가져오므로 [월간 플래그 구성 요청(MFCR)][2] 수가 늘어납니다. 세션 중 컨텍스트가 반복해서 변경되는 경우, `fetchRulesConfiguration()`를 `DatadogCoreProvider`와 함께 사용하여 [규칙을 한 번 로드하고 변경되는 컨텍스트에서 평가][1]합니다. 최초 규칙 가져오기와 이후 새로 고침은 MFCR에 포함되지만 로컬 컨텍스트 변경은 포함되지 않습니다.

프로젝트에 다음을 추가하여 SDK를 초기화합니다. `<YOUR_DD_SITE>`를 사용 중인 Datadog 사이트, {{< region-param key="dd_site" code="true" >}}.

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">브라우저 Feature Flags는 선택한 <a href="/getting_started/site">Datadog 사이트</a>({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

{{< code-block lang="javascript" >}}
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the provider
const provider = new DatadogProvider({
    // Required client-side Datadog credentials
    applicationId: '<APPLICATION_ID>',
    clientToken: '<CLIENT_TOKEN>',
    site: '<YOUR_DD_SITE>',
    env: '<YOUR_ENV>', // Same environment normally passed to the RUM SDK
    service: '<SERVICE_NAME>',
    version: '1.0.0',
    // The provider does not add a request timeout by default.
    // Limit each configuration request to five seconds (requires version 1.4.0+).
    // See /feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests.
    flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000)
});

// Set the provider
await OpenFeature.setProviderAndWait(provider);
{{< /code-block >}}

<div class="alert alert-info">브라우저 SDK는 기본적으로 모두 활성화된 세 가지 독립적인 텔레메트리 스트림을 내보냅니다. <code>trackExposures</code> (<code>enableExposureLogging</code> 버전 2.3.0 이전) 평가별 노출 이벤트를 노출 수집기로 전송합니다. <code>enableFlagEvaluationTracking</code> 집계된 평가 텔레메트리를 플래그 평가 수집기로 전송합니다. <code>enableRumFeatureFlagTracking</code> 플래그 평가를 RUM 이벤트에 첨부하며, RUM 사용량에 영향을 줄 수 있는 설정입니다. 필요하지 않은 스트림만 비활성화하세요.</div>

[1]: /ko/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[2]: /ko/feature_flags/concepts/monthly_flag_configuration_requests/

{{% /tab %}}
{{% tab "Node.js 서버" %}}

Node.js 22 이상을 사용합니다. `dd-trace` 및 OpenFeature 서버 SDK를 설치하세요.

{{< code-block lang="bash" >}}
npm install dd-trace@^6.24.0 @openfeature/server-sdk@~1.23.0
{{< /code-block >}}

환경 변수로 Datadog API 키와 플래그 환경을 설정합니다.

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

# Optional: Enable flag evaluation metrics
export DD_METRICS_OTEL_ENABLED=true
{{< /code-block >}}

플래그 평가 메트릭에는 Datadog Agent와 같은 OTLP 수신기도 필요합니다. [서버 측 플래그 평가 메트릭 설정][1]을 참조하세요.

트레이서를 초기화하고 공급자를 등록합니다.

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/server-sdk'
import tracer from 'dd-trace';

tracer.init();

// Wait for the provider to initialize before evaluating flags.
await OpenFeature.setProviderAndWait(tracer.openfeature);
const client = OpenFeature.getClient();
{{< /code-block >}}

[1]: /ko/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{% tab "Java" %}}

OpenFeature SDK를 포함하는 Datadog OpenFeature 공급자 종속성(Java 11 이상)을 추가합니다.

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    // Datadog OpenFeature Provider
    implementation 'com.datadoghq:dd-openfeature:1.69.0'
}
{{< /code-block >}}

Datadog OpenFeature 공급자는 플래그 구성을 수신하기 위해 `dd-java-agent`가 필요하지 않습니다. 애플리케이션이 APM을 사용하는 경우 `dd-java-agent`를 유지합니다. Datadog API 키와 플래그 환경을 설정합니다.

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

플래그 평가 메트릭을 내보내려면 OpenTelemetry SDK 종속성을 추가하고 OTLP 엔드포인트를 구성하세요. [서버 측 플래그 평가 메트릭 설정][1]을 참조하세요.

Datadog OpenFeature 공급자를 등록하세요.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");
{{< /code-block >}}

[1]: /ko/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{% tab "Python" %}}

환경 변수로 Datadog API 키와 플래그 환경을 설정합니다.

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

# Optional: Enable flag evaluation metrics
export DD_METRICS_OTEL_ENABLED=true
{{< /code-block >}}

플래그 평가 메트릭에는 Datadog Agent와 같은 OTLP 수신기도 필요합니다. [서버 측 플래그 평가 메트릭 설정][1]을 참조하세요.

Datadog Python SDK 및 OpenFeature SDK를 설치하세요.

{{< code-block lang="bash" >}}
pip install 'ddtrace>=4.17.0' 'openfeature-sdk>=0.10.0'
{{< /code-block >}}

Datadog OpenFeature 공급자를 등록하세요.

{{< code-block lang="python" >}}
from openfeature import api
from ddtrace.openfeature import DataDogProvider

# Create and register the Datadog provider
provider = DataDogProvider()
api.set_provider_and_wait(provider)

# Create an OpenFeature client
client = api.get_client()
{{< /code-block >}}

[1]: /ko/feature_flags/guide/server_flag_evaluation_metrics/

{{% /tab %}}
{{< /tabs >}}

조직에서 `datadoghq.com`이 아닌 사이트를 사용하는 경우 서버 SDK에 `DD_SITE`를 설정합니다. 현재 선택된 사이트에는 {{< region-param key="dd_site" code="true" >}}리전의 VPC에 연결합니다.

`DD_ENV`은 [Feature Flags 환경][4]의 환경 쿼리와 일치해야 합니다. 일치하지 않으면 플래그는 기본값을 반환합니다.

이전 설정에서 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 또는 Node.js `experimental.flaggingProvider.enabled` 옵션을 설정한 경우, `DD_API_KEY`를 추가한 후에도 SDK는 Agent를 통한 전송을 계속 사용할 수 있습니다. 에이전트 없는 전송으로 전환하거나 Agent를 통한 전송을 유지하려면 Server SDK Configuration Sources의 [기존 Remote Configuration 설정 마이그레이션][12]을 참조하세요.

#### 자격 증명 요약 {#credentials-at-a-glance}

| 자격 증명 | 사용 대상 | 위치 | 민감성 여부 |
| --- | --- | --- | --- |
| 클라이언트 토큰 | 브라우저, 모바일 및 게임 SDK | 클라이언트 애플리케이션 구성 | 아니요(공개 클라이언트 코드에 포함해도 안전함) |
| 애플리케이션 ID | 브라우저 및 RUM 기반 클라이언트 SDK | 클라이언트 애플리케이션 구성 | 아니요(공개 식별자) |
| API 키 | 서버 SDK(에이전트 없는 전송) 또는 Datadog Agent(Agent를 통한 전송) | 애플리케이션 환경(`DD_API_KEY`) 또는 Agent 구성 | 예 — 서버 측에만 유지 |

브라우저, 모바일 또는 게임 애플리케이션에 API 키를 넣지 마세요.

OpenFeature SDK 구성 옵션에 대한 자세한 내용은 [설명서][1]에서 확인할 수 있습니다. API 키, 클라이언트 토큰 및 애플리케이션 ID 만들기에 대한 자세한 내용은 [API 및 애플리케이션 키][3]를 참고하세요.

### 2단계: 기능 플래그 만들기 {#step-2-create-a-feature-flag}

기존 플래그의 구성을 재사용하려면 [플래그를 복제][11]합니다.

Datadog에서 [{{< ui >}}Create Feature Flag{{< /ui >}}][2]로 이동하여 다음 항목을 구성하세요.

- **이름 및 키**: 플래그의 표시 이름과 코드에서 참조할 키
- **SDK 배포 채널**: 플래그 구성을 수신할 SDK 제어([배포 채널][6] 참고)
- **변형 유형** 및 **변형 값**: [변형 및 플래그 유형][5] 참고

<div class="alert alert-warning">
  {{< ui >}}Flag keys{{< /ui >}}, {{< ui >}}variant keys{{< /ui >}} 및 {{< ui >}}variant values{{< /ui >}}는 클라이언트 SDK에 전송될 때 공개된 정보로 간주해야 합니다.
</div>

{{< img src="getting_started/feature_flags/create-feature-flags-2.png" alt="Feature Flag 만들기" style="width:100%;" >}}

### 3단계: 플래그 평가 및 기능 코드 작성 {#step-3-evaluate-the-flag-and-write-feature-code}

애플리케이션 코드에서 SDK를 사용해 플래그를 평가하고 새 기능을 제어하세요.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본형 값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 누락될 수 있습니다.</div>

{{< tabs >}}
{{% tab "JavaScript 브라우저" %}}

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();

// If applicable, set relevant attributes on the client's global context
// (e.g. org id, user email)
await OpenFeature.setContext({
    org_id: 2,
    user_id: 'user-123',
    email: 'user@example.com',
    targetingKey: 'user-123'
});

// This is what the SDK returns if the flag is disabled in
// the current environment
const fallback = false;

const showFeature = await client.getBooleanValue('show-new-feature', fallback);
if (showFeature) {
    // Feature code here
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js 서버" %}}

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID
};

const isNewCheckoutEnabled = await client.getBooleanValue(
    'new-checkout-flow', // flag key
    false, // default value
    evaluationContext, // context
);

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow();
} else {
    showLegacyCheckout();
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

boolean enabled = client.getBooleanValue("checkout.new", false, context);

if (enabled) {
    // New checkout flow
} else {
    // Old checkout flow
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "email": "user@example.com",
        "tier": "premium"
    }
)

enabled = client.get_boolean_value("new-checkout-flow", False, eval_ctx)

if enabled:
    show_new_checkout()
else:
    show_legacy_checkout()
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

이 단계를 완료한 후 애플리케이션을 다시 배포해 변경 사항을 적용하세요. 추가 사용 예시는 위에 링크된 플랫폼별 SDK 페이지에서 확인할 수 있습니다.

### 4단계: 타겟팅 규칙 정의 및 기능 플래그 활성화{#step-4-define-targeting-rules-and-enable-the-feature-flag}

[타겟팅 규칙][7]을 구성해 각 변형을 적용할 대상을 정의합니다. 규칙을 저장한 후 선택한 환경에서 플래그를 활성화합니다.

<div class="alert alert-info">
일반적으로 운영 환경에 적용하기 전에 스테이징 환경에서 변경 사항을 롤아웃하는 것이 좋습니다.
</div>

비율별 롤아웃은 [트래픽 분할 및 무작위화][8]를 확인하세요.

### 5단계: 롤아웃 모니터링 {#step-5-monitor-your-rollout}

기능 플래그 세부 정보 페이지에서 실시간 노출 추적, {{< ui >}}error rate{{< /ui >}} 및 {{< ui >}}page load time{{< /ui >}} 등의 메트릭을 확인해 기능 롤아웃을 모니터링할 수 있습니다. 플래그를 통해 기능을 점진적으로 출시하면서 Datadog UI의 {{< ui >}}Real-time metric overview{{< /ui >}} 패널을 통해 해당 기능이 애플리케이션 성능에 미치는 영향을 확인합니다.

{{< img src="getting_started/feature_flags/real-time-flag-metrics-2.png" alt="실시간 플래그 메트릭 패널" style="width:100%;" >}}

서버 측 애플리케이션의 경우 플래그 평가 메트릭을 활성화하여 각 변형이 반환되는 빈도를 추적하고 대시보드에서 데이터를 그래프로 표시할 수도 있습니다. [서버 측 플래그 평가 메트릭 설정][9]을 참조하세요. Feature Flags 데이터를 APM 트레이스에 연결하고 Feature Flags 변형별로 트레이스를 필터링하려면 [Feature Flags에 대한 APM 트레이스 보강 설정][10]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/technologies/client/web/
[2]: https://app.datadoghq.com/feature-flags/create
[3]: https://docs.datadoghq.com/ko/account_management/api-app-keys/
[4]: /ko/feature_flags/concepts/environments/
[5]: /ko/feature_flags/concepts/variants_and_flag_types/
[6]: /ko/feature_flags/concepts/distribution_channels/
[7]: /ko/feature_flags/concepts/targeting_rules/
[8]: /ko/feature_flags/concepts/traffic_splitting/
[9]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[10]: /ko/feature_flags/guide/apm_trace_enrichment/
[11]: /ko/feature_flags/concepts/cloning/
[12]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup