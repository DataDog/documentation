---
description: PHP 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /tracing/trace_collection/dd_libraries/php/
  tag: 설명서
  text: PHP 트레이싱
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: 가이드
  text: 서버 측 플래그 평가 메트릭 설정
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: 가이드
  text: Feature Flags에 대한 APM 트레이스 보강 설정
- link: /feature_flags/concepts/flag_graphs/
  tag: 개념
  text: Feature Flags 그래프
title: PHP Feature Flags
---
## 시작하기 {#getting-started}

Agentless 전달을 사용하여 Datadog에서 직접 플래그 구성을 수신합니다. SDK는 캐시된 구성에서 로컬로 플래그를 평가합니다.

### SDK 설치 {#install-the-sdk}

Datadog PHP 확장 버전 **1.28.0 이상**을 설치합니다. [PHP 라이브러리 설치 지침][4]을 따르세요. 이 확장은 Feature Flags API를 제공하며, Agent 및 APM 추적은 선택 사항입니다.

PHP 7 이상에서 Datadog PHP API를 사용합니다. PHP 8 애플리케이션의 경우 [OpenFeature][1] 어댑터를 사용할 수도 있습니다.

### 플래그 전달 구성 {#configure-flag-delivery}

PHP가 시작되기 전에 다음 환경 변수를 설정합니다.

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

`DD_ENV`을 [Feature Flags 환경][5]으로 설정합니다. Datadog [API 키][3]를 사용합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 이 페이지에서 선택한 사이트의 경우 다음을 사용합니다. {{< region-param key="dd_site" code="true" >}}.

PHP는 명시적인 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` 설정이 필요합니다. 공급자를 등록하거나 `DD_FEATURE_FLAGS_ENABLED=true`만 설정한다고 해서 구성 전달이 시작되지는 않습니다. `DD_FEATURE_FLAGS_ENABLED=false`이 설정된 경우 이를 제거하거나 `true`로 설정합니다.

### 플래그 평가 {#evaluate-a-flag}

`my-flag`라는 이름의 부울 플래그를 만듭니다. 해당 **Server** 배포 채널을 활성화하고 대상 환경에서 사용하도록 설정합니다.

PHP 7 또는 PHP 8의 경우 Datadog 클라이언트를 만들고 플래그를 평가합니다.

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();
$enabled = $flags->getBooleanValue('my-flag', false);
{{< /code-block >}}

`my-flag`을 환경의 플래그 키로 바꿉니다. 이 예제는 타겟팅 속성 없이 전역 플래그를 평가합니다.

PHP 8의 OpenFeature API를 사용하려면 `open-feature/sdk` 버전 2.1 이상을 설치합니다.

{{< code-block lang="bash" >}}
composer require open-feature/sdk:^2.1
{{< /code-block >}}

Datadog 제공자를 등록하고 플래그를 평가합니다.

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());
$client = $api->getClient('my-service');
$enabled = $client->getBooleanValue('my-flag', false);
{{< /code-block >}}

두 API 모두 동일한 확장 및 환경 설정을 사용합니다. 첫 번째 평가는 초기 구성을 위해 최대 10초까지 대기합니다. 구성을 사용할 수 없는 경우 SDK는 제공된 기본값을 반환합니다. 이후 평가는 다른 초기화 대기를 시작하지 않고 사용 가능한 업데이트를 사용합니다.

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

플래그 타겟팅을 위해 사용자 또는 엔터티를 식별하는 평가 컨텍스트를 정의하세요. 타겟팅 키는 백분율 롤아웃과 같은 일관된 트래픽 분산에 사용됩니다. 추가 속성을 사용하면 '미국 사용자에 대해 활성화(enable for users in the US)' 또는 '프리미엄 등급 사용자에 대해 활성화(enable for premium tier users)'와 같은 타겟팅 규칙을 설정할 수 있습니다.

### Datadog API {#datadog-api}

Datadog PHP API의 경우, `targetingKey` 및 `attributes` 키가 포함된 배열로 컨텍스트를 전달하세요.

{{< code-block lang="php" >}}
$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ],
];
{{< /code-block >}}

### OpenFeature 어댑터 {#openfeature-adapter}

OpenFeature 어댑터의 경우, OpenFeature PHP SDK의 `EvaluationContext`를 사용하세요.

{{< code-block lang="php" >}}
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;

$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'email' => 'user@example.com',
        'country' => 'US',
        'tier' => 'premium',
        'age' => 25,
    ])
);
{{< /code-block >}}

<div class="alert alert-warning">평가 컨텍스트 속성은 중첩되지 않은 원시 값(문자열, 숫자, 불리언)이어야 합니다. 중첩된 배열, 객체 및 null 값은 타겟팅 및 노출 보고에서 무시됩니다.</div>

## 플래그 평가 {#evaluate-flags}

클라이언트를 설정한 후에는 애플리케이션 전체에서 Feature Flags를 평가할 수 있습니다. 각 플래그는 고유한 문자열 키로 식별되며 예상 유형의 값을 반환하는 타입별 메서드로 평가됩니다. 각 Feature Flag가 존재하지 않거나 평가할 수 없는 경우, SDK는 제공된 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `getBooleanValue`를 사용합니다.

{{< code-block lang="php" >}}
$enabled = $flags->getBooleanValue('new-checkout-flow', false, $context);

if ($enabled) {
    showNewCheckout();
} else {
    showLegacyCheckout();
}
{{< /code-block >}}

OpenFeature의 경우:

{{< code-block lang="php" >}}
$enabled = $client->getBooleanValue('new-checkout-flow', false, $context);
{{< /code-block >}}

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `getStringValue`를 사용합니다.

{{< code-block lang="php" >}}
$theme = $flags->getStringValue('ui-theme', 'light', $context);

switch ($theme) {
    case 'dark':
        setDarkTheme();
        break;
    case 'light':
    default:
        setLightTheme();
        break;
}
{{< /code-block >}}

### 숫자 플래그 {#numeric-flags}

숫자 플래그에는 `getIntegerValue` 또는 `getFloatValue`를 사용합니다. 이 메서드는 기능이 제한, 백분율 또는 승수와 같은 숫자 파라미터에 의존할 때 적합합니다.

{{< code-block lang="php" >}}
$maxItems = $flags->getIntegerValue('cart-max-items', 20, $context);

$discountRate = $flags->getFloatValue('discount-rate', 0.0, $context);
{{< /code-block >}}

### 객체 플래그 {#object-flags}

구조화된 데이터에는 `getObjectValue`를 사용합니다. 이는 PHP 배열을 반환합니다.

{{< code-block lang="php" >}}
$config = $flags->getObjectValue('feature-config', [
    'maxRetries' => 3,
    'timeout' => 30,
], $context);

$maxRetries = $config['maxRetries'] ?? 3;
$timeout = $config['timeout'] ?? 30;
{{< /code-block >}}

### 플래그 평가 세부 정보 {#flag-evaluation-details}

플래그 값 외에 추가 정보가 필요한 경우 `get<Type>Details` 메서드를 사용하세요. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

{{< code-block lang="php" >}}
$details = $flags->getBooleanDetails('new-feature', false, $context);

printf("Value: %s\n", $details->getValue() ? 'true' : 'false');
printf("Variant: %s\n", $details->getVariant() ?? 'none');
printf("Reason: %s\n", $details->getReason());

if ($details->isError()) {
    printf("Error Code: %s\n", $details->getErrorCode());
    printf("Error Message: %s\n", $details->getErrorMessage());
}
{{< /code-block >}}

Feature Flags 세부 정보는 평가 동작을 디버깅하고 사용자가 특정 값을 받은 이유를 이해하는 데 도움이 됩니다.

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`DDTrace\OpenFeature`의 `ExposureHook`을 사용하여 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 노출을 기록합니다. 이 훅은 OpenFeature 어댑터를 통해 각 플래그 평가 후 사용자의 코드를 호출합니다. 반복을 포함하여 모든 노출을 보고하므로 레코드를 직접 중복 제거합니다. Datadog으로 노출 전송을 중지하려면 `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`를 설정하세요. 최소 SDK 요구 사항 및 기타 자세한 내용은 [자체 데이터 저장소에 Feature Flags 노출 기록][12]을 참조하세요.

## 전체 예제 {#complete-examples}

다음 예제는 초기화, 평가 컨텍스트, 타입별 평가, 평가 세부 정보를 결합합니다.

### PHP 7 및 PHP 8: Datadog API {#php-7-and-php-8-datadog-api}

{{< code-block lang="php" >}}
<?php

use DDTrace\FeatureFlags\Client;

$flags = new Client();

$context = [
    'targetingKey' => 'user-123',
    'attributes' => [
        'country' => 'US',
        'tier' => 'premium',
    ],
];

$details = $flags->getStringDetails('checkout-copy', 'control', $context);

if ($details->isError()) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $details->getErrorCode(),
        $details->getErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

### PHP 8: OpenFeature 어댑터 {#php-8-openfeature-adapter}

{{< code-block lang="php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;
use OpenFeature\OpenFeatureAPI;

$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('checkout-service', '1.0.0');
$context = new EvaluationContext(
    'user-123',
    new Attributes([
        'country' => 'US',
        'tier' => 'premium',
    ])
);

$details = $client->getStringDetails('checkout-copy', 'control', $context);
$error = $details->getError();

if ($error !== null) {
    error_log(sprintf(
        'Flag evaluation failed: %s %s',
        $error->getResolutionErrorCode()->getValue(),
        $error->getResolutionErrorMessage()
    ));
}

if ($details->getValue() === 'treatment') {
    showTreatmentCopy();
} else {
    showControlCopy();
}
{{< /code-block >}}

## 컨텍스트 없는 평가 {#evaluation-without-context}

평가 컨텍스트를 제공하지 않고도 플래그를 평가할 수 있습니다. 이는 사용자별 타겟팅이 필요하지 않은 전역 플래그에 유용합니다.

{{< code-block lang="php" >}}
$maintenanceMode = $flags->getBooleanValue('maintenance-mode', false);

if ($maintenanceMode) {
    http_response_code(503);
    echo 'Service temporarily unavailable';
    return;
}
{{< /code-block >}}

## 추가 구성 {#additional-configuration}

### 서비스 식별 및 추적 {#service-identification-and-tracing}

텔레메트리에서 애플리케이션을 식별하려면 `DD_SERVICE` 및 `DD_VERSION`을 설정합니다. 이 설정은 플래그를 수신하는 데 선택 사항입니다.

{{< code-block lang="bash" >}}
export DD_SERVICE=<YOUR_SERVICE_NAME>
export DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

APM 추적을 추가하려면 [Tracing PHP Applications][4]를 따르세요. 추적 주석에 대해서는 [APM trace enrichment][9]를 참조하세요.

### Agent 전달 {#agent-delivery}

Datadog Agent를 통해 플래그를 수신하려면 [API 키][3]로 Agent를 구성하고 [Remote Configuration][2]을 활성화합니다. 다음 애플리케이션 환경 변수를 설정합니다.

{{< code-block lang="bash" >}}
export DD_FEATURE_FLAGS_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_REMOTE_CONFIG_ENABLED=true
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

애플리케이션 API는 동일하게 유지됩니다. 애플리케이션에 필요한 대로 서비스 식별을 구성합니다.

### Agent 전달에서 마이그레이션 {#migrate-from-agent-delivery}

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`을 설정하고 PHP 프로세스 환경에서 `DD_API_KEY`를 제공합니다. `DD_ENV`를 플래그 환경과 일치하게 유지합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 그런 다음 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`을 제거하고 PHP 워커를 다시 시작합니다.

`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true`만 `DD_FEATURE_FLAGS_ENABLED=true`으로 교체하면 구성 전달이 중지됩니다. PHP는 명시적인 소스도 필요합니다. Agent 전달을 유지하려면 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`을 설정합니다.

다른 Datadog 제품이 Remote Configuration을 사용하는 경우 활성화된 상태로 유지합니다. 공유 마이그레이션 절차는 [기존 Remote Configuration 설정 마이그레이션][8]을 참조하세요.

### 전달 설정 {#delivery-settings}

SDK는 30초마다 플래그 업데이트를 폴링합니다. 요청 시간 초과는 5초입니다. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` 및 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS`를 사용하여 이러한 값을 구성합니다.

첫 번째 평가 시간 초과를 변경하려면 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS`을 설정합니다. 기본값은 `10000`밀리초입니다. 자격 증명, 엔드포인트 및 환경 설정은 프로세스 시작 시 확인됩니다. 변경 후 PHP 워커를 다시 시작합니다.

Agentless 전달에는 PHP 라이브러리의 하위 프로세스 사이드카가 필요합니다. 기본 `auto` 사이드카 모드는 사용 가능한 경우 하위 프로세스를 사용합니다. 스레드 모드(스레드 모드로의 자동 폴백 포함)는 Agentless 전달을 지원하지 않습니다.

추가 소스 설정은 [구성 소스][10]를 참조하세요.

## 테스트 {#testing}

실제 Datadog 공급자를 사용하여 전용 Datadog 테스트 환경에서 테스트하거나, 단위 테스트에서 기능 플래그 평가를 테스트 더블로 대체할 수 있습니다.

OpenFeature PHP SDK 2.1에는 내장된 인메모리 공급자가 포함되어 있지 않습니다. 단위 테스트의 경우 기능 플래그 평가를 애플리케이션 인터페이스 뒤로 추상화하고 가짜 구현을 주입하세요.

{{< code-block lang="php" filename="FeatureFlags.php" >}}
<?php

use DDTrace\FeatureFlags\Client;

interface FeatureFlagReader
{
    public function getBooleanValue($flagKey, $defaultValue, array $context = []);
}

final class DatadogFeatureFlagReader implements FeatureFlagReader
{
    private $client;

    public function __construct(Client $client = null)
    {
        $this->client = $client ?: new Client();
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return $this->client->getBooleanValue($flagKey, $defaultValue, $context);
    }
}

final class InMemoryFeatureFlagReader implements FeatureFlagReader
{
    private $flags;

    public function __construct(array $flags)
    {
        $this->flags = $flags;
    }

    public function getBooleanValue($flagKey, $defaultValue, array $context = [])
    {
        return array_key_exists($flagKey, $this->flags)
            ? (bool) $this->flags[$flagKey]
            : $defaultValue;
    }
}
{{< /code-block >}}

테스트 설정에서 가짜 구현을 사용하세요.

{{< code-block lang="php" filename="CheckoutTest.php" >}}
$flags = new InMemoryFeatureFlagReader([
    'new-checkout-flow' => true,
]);

$checkout = new CheckoutService($flags);

self::assertTrue($checkout->usesNewCheckoutFlow('user-123'));
{{< /code-block >}}

## 문제 해결 {#troubleshooting}

### Feature Flags가 항상 기본값을 반환합니다. {#feature-flags-always-return-default-values}

기능 플래그가 예상치 못하게 항상 기본값을 반환하는 경우 다음 사항을 확인하세요.

- PHP 확장 버전이 1.28.0 이상인지 확인합니다.
- PHP가 시작되기 전에 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`이 설정되어 있는지 확인합니다.
- `DD_FEATURE_FLAGS_ENABLED`이 `false`로 설정되어 있지 않은지 확인합니다.
- PHP 프로세스가 `DD_API_KEY`, `DD_ENV` 및 올바른 `DD_SITE`을 수신하는지 확인합니다.
- `DD_ENV`이 플래그에 대해 구성된 환경과 일치하는지 확인합니다.
- PHP 사이드카가 Datadog에 연결할 수 있고 하위 프로세스 모드를 사용하는지 확인합니다.
- 평가 세부 정보를 검사하여 반환된 기본값과 성공적인 플래그 평가를 구분합니다.
- `remote_config`을 선택하는 경우 Agent 연결 및 Remote Configuration 설정을 확인합니다. [Agent 가용성][11]을 참조하세요.

### OpenFeature 공급자를 찾을 수 없음 {#openfeature-provider-not-found}

OpenFeature 어댑터는 PHP 8 애플리케이션에서만 사용할 수 있습니다. `DDTrace\OpenFeature\DataDogProvider`를 찾을 수 없는 경우:

- 애플리케이션이 PHP 8 이상에서 실행 중인지 확인하세요.
- `open-feature/sdk`가 Composer를 통해 설치되었는지 확인하세요.
- Datadog PHP 트레이서 버전에 기능 플래그 지원이 포함되어 있는지 확인하세요.

### 타겟팅 규칙이 {#targeting-rules-do-not-match}와 일치하지 않습니다.

타겟팅 규칙이 예상대로 일치하지 않는 경우:

- 평가 중인 사용자, 조직, 세션 또는 엔티티에 대해 일관된 `targetingKey`를 설정하세요.
- Datadog API를 사용할 때 `attributes` 키 아래에 사용자 지정 타겟팅 데이터를 전달하세요.
- 중첩되지 않은 원시 속성만 사용하세요. 중첩된 배열, 객체 및 null 값은 무시됩니다.
- `DD_ENV` 값이 [{{< ui >}}Feature Flag Environments{{< /ui >}}][5]에 표시되는지 확인하세요.

### Datadog에서 플래그 메트릭과 노출 확인 {#verify-flag-metrics-and-exposures-in-datadog}

#### 플래그 평가 메트릭 {#flag-evaluation-metrics}

선택 사항인 `feature_flag.evaluations` 메트릭은 별도의 OpenTelemetry (OTLP) 내보내기 경로를 사용합니다. `DD_METRICS_OTEL_ENABLED=true`을 설정하고 이 메트릭을 사용하도록 OTLP 수신기를 구성합니다. 이러한 설정은 플래그를 수신하거나 실험 노출 및 평가 횟수 이벤트를 보내는 데 필요하지 않습니다.

각 평가는 플래그 키, 결과 변형, 평가 이유로 태그가 지정된 카운터 메트릭을 내보냅니다. 수신기 설정 및 문제 해결에 대해서는 [서버 측 플래그 평가 메트릭 설정][6]을 참조하세요. 시각화 옵션에 대해서는 [Feature Flag 그래프][7]를 참조하세요.

#### 실험 노출 {#experiment-exposures}

Agentless 전달은 사용 가능한 경우 로컬 이벤트 프록시를 통해 실험 노출 및 평가 횟수 이벤트를 보냅니다. 그렇지 않은 경우, SDK는 `DD_API_KEY` 및 `DD_SITE`을(를) 사용하여 이러한 이벤트를 Datadog으로 직접 보냅니다.

노출은 실험과 관련된 플래그에 대해서만 나타납니다. 실험과 연결되지 않은 표준 기능 플래그는 노출 이벤트를 생성하지 않습니다. 노출이 누락된 경우:

1. Datadog UI에서 플래그가 실험과 연결되어 있는지 확인합니다.
2. Agentless 전달의 경우 PHP 프로세스에 유효한 `DD_API_KEY` 및 올바른 `DD_SITE`이 있는지 확인합니다.
3. 사이드카가 로컬 이벤트 프록시 또는 Datadog 이벤트 수신 엔드포인트에 연결할 수 있는지 확인합니다. Agent 전달을 사용하는 경우 Agent의 API 키를 확인합니다.
4. 평가 컨텍스트에서 중첩되지 않은 원시 속성을 사용합니다. 중첩된 배열, 객체 및 null 값은 노출 보고에서 무시됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ko/agent/remote_config/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/tracing/trace_collection/dd_libraries/php/
[5]: /ko/feature_flags/concepts/environments/
[6]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[7]: /ko/feature_flags/concepts/flag_graphs/
[8]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ko/feature_flags/guide/apm_trace_enrichment/
[10]: /ko/feature_flags/concepts/configuration_sources/
[11]: /ko/feature_flags/concepts/configuration_sources/#agent-availability
[12]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/