---
description: Ruby 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: 설명서
  text: Ruby 트레이싱
- link: /tracing/
  tag: 설명서
  text: Application Performance Monitoring(APM)에 대해 알아보기
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: 가이드
  text: 서버 측 플래그 평가 메트릭 설정
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: 가이드
  text: Feature Flags에 대한 APM 트레이스 보강 설정
- link: /feature_flags/concepts/flag_graphs/
  tag: 개념
  text: Feature Flags 그래프
- link: /feature_flags/concepts/configuration_sources/
  tag: 개념
  text: 서버 SDK 구성 소스
title: Ruby Feature Flags
---
## 개요 {#overview}

Datadog Ruby SDK는 기본적으로 Datadog에서 직접 플래그 구성을 수신하고 로컬에서 플래그를 평가합니다. Feature Flag 관리를 위한 오픈 표준인 [OpenFeature][3]와 통합됩니다.

## 시작하기 {#getting-started}

`datadog` 2.49.0 이상 및 `openfeature-sdk` 0.5.1 이상과 함께 Ruby 3.1 이상을 사용하세요. `datadog` gem에는 플래그 평가에 필요한 네이티브 확장 프로그램이 포함되어 있습니다. 프로덕션 지원은 [지원되는 Linux 운영 체제][2]로 제한됩니다. JRuby의 경우 [Java SDK](#use-the-java-sdk-on-jruby)를 사용하세요.

1. `Gemfile`에 다음 종속성을 추가한 다음 `bundle install`을 실행합니다.

   ```ruby
   gem 'datadog', '~> 2.49'
   gem 'openfeature-sdk', '>= 0.5.1'
   ```

2. 애플리케이션 프로세스에서 Datadog [API 키][4] 및 플래그 환경을 설정합니다.

   ```bash
   export DD_API_KEY='<DATADOG_API_KEY>'
   export DD_ENV='<YOUR_ENVIRONMENT>'
   ```

   조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요.

   ```bash
   export DD_SITE={{< region-param key="dd_site" code="true" >}}
   ```

3. Enable a Boolean flag named `my-flag` for your environment with the **Server** distribution channel. Register the provider and evaluate the flag:

   ```ruby
   require 'datadog'
   require 'open_feature/sdk'
   require 'datadog/open_feature/provider'

   OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
   client = OpenFeature::SDK.build_client
   enabled = client.fetch_boolean_value(flag_key: 'my-flag', default_value: false)
   ```

Datadog Agent, APM 계측, 활성화 설정 또는 소스 설정이 필요하지 않습니다. 공급자 등록이 구성 전달을 시작합니다. gem을 설치하거나 공급자를 생성하는 것만으로는 폴링이 시작되지 않습니다.

Agent 전달을 사용하는 기존 설치의 경우, 이 지침을 사용하기 전에 [기존 설정 마이그레이션](#migrate-an-existing-setup)을 따르세요.

## 공급자 초기화 {#initialize-the-provider}

`set_provider_and_wait` 호출은 첫 번째 유효한 구성을 기다립니다. 기본 초기화 제한 시간은 30초입니다. 초기화에 실패하면 `OpenFeature::SDK::ProviderInitializationError` 예외가 발생합니다.

애플리케이션이 호출자 제공 기본값으로 시작해야 하는 경우 해당 예외를 처리하세요. 일시적인 전달 실패 후에도 폴링은 계속되며, 유효한 구성이 도착하면 공급자가 복구될 수 있습니다. 비차단 초기화에는 `OpenFeature::SDK.set_provider`를 사용하세요. 구성을 사용할 수 있을 때까지 평가는 기본값을 반환합니다.

초기화 시간 제한을 변경하려면 `config.feature_flags.initialization_timeout_ms` 또는 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS`를 사용하세요. OpenFeature 메서드는 `timeout:` 인수를 허용하지 않습니다.

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

플래그 타겟팅을 위해 사용자 또는 엔터티를 식별하는 평가 컨텍스트를 정의하세요. 평가 컨텍스트에는 반환할 플래그 변형을 결정하는 데 사용되는 속성이 포함됩니다.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본형 값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 삭제될 수 있습니다.</div>

```ruby
context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',  # Targeting key (typically user ID)
  email: 'user@example.com',
  country: 'US',
  tier: 'premium',
  age: 25
)
```

타겟팅 키는 일관된 트래픽 분산(백분율 롤아웃)에 사용됩니다. 추가 속성을 사용하면 위 예시의 '미국 사용자에 대해 활성화(enable for users in the US)' 또는 '프리미엄 등급 사용자에 대해 활성화(enable for premium tier users)'와 같은 타겟팅 규칙을 설정할 수 있습니다.

## 플래그 평가 텔레메트리 및 실험 참여 제어 {#control-flag-evaluation-telemetry-and-experiment-participation}

텔레메트리 옵트아웃에는 `datadog` 버전 `2.47.0` 이상이 필요합니다. Experimentation 옵트아웃에는 `datadog` 버전 `2.49.0` 이상이 필요합니다. 결합된 예시에는 `2.49.0` 이상이 필요합니다. 두 제어 항목은 독립적이며 기본적으로 비활성화되어 있습니다. 공유 동작은 [플래그 평가 및 Experimentation 옵트아웃][15]을 참조하세요.

공급자를 구성하기 전에 이러한 변수를 설정하세요.

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

시작 중에 공급자를 초기화하세요. 각 평가 시 주체의 기본 설정을 전달하세요.

```ruby
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
client = OpenFeature::SDK.build_client

context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
  dd_experimentation_opt_out_at: '2026-10-30T12:00:00Z'
)
enabled = client.fetch_boolean_value(
  flag_key: 'new-checkout',
  default_value: false,
  evaluation_context: context
)
```

예시 타임스탬프를 주체의 저장된 기본 설정으로 바꾸세요.

해당 공급자 옵션은 `enable_evaluation_telemetry_opt_out_parameter: true` 및 `experimentation_opt_out_mode: :immediate`입니다. 명시적 공급자 옵션은 배포 설정을 재정의합니다. `:disabled`를 사용하여 활성화된 배포 정책을 재정의하거나, 옵션을 생략하여 배포 설정을 사용하세요.

`future_experiments_only` 또는 `experimentation_opt_out_mode: :future_experiments_only`를 사용하여 타임스탬프 이전에 활성화된 할당만 유지하세요. 두 활성화 모드 모두 형식이 잘못된 주체 타임스탬프를 `INVALID_CONTEXT`으로 거부하고 애플리케이션 기본값을 반환합니다. Future-experiments-only 모드는 이전 등록이 아닌 할당 활성화를 확인합니다.

텔레메트리 옵트아웃은 애플리케이션이 활성화한 새 평가 이벤트, 평가 메트릭 및 자동 플래그 스팬 주석을 억제합니다. 노출은 적격 할당에 대해 계속 활성화됩니다. 각 요청에 대해 별도의 컨텍스트를 제공하세요. 텔레메트리를 재개하려면 불리언 `false`를 제공하거나 속성을 제거하세요. 실험을 다시 허용하려면 타임스탬프를 제거하세요. 상속된 컨텍스트 값이 적용되는 방법은 [서버 SDK 구성][16]을 참조하세요.

## 플래그 평가 {#evaluate-flags}

`OpenFeature` 클라이언트를 생성한 후 앱 전체에서 플래그 값을 읽기 시작할 수 있습니다. 플래그 평가는 로컬에 캐시된 데이터를 사용하므로 플래그를 평가할 때 네트워크 요청이 발생하지 않습니다.

각 플래그는 고유한 문자열 _키_로 식별됩니다. 플래그는 예상되는 유형과 일치하는 값을 반환하는 유형화된 메서드를 사용하여 평가됩니다. 각 플래그가 존재하지 않거나 평가할 수 없는 경우, SDK는 제공된 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `fetch_boolean_value()`를 사용합니다.

```ruby
enabled = client.fetch_boolean_value(
  flag_key: 'new-checkout-flow',
  default_value: false,
  evaluation_context: context
)

if enabled
  show_new_checkout
else
  show_legacy_checkout
end
```

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `fetch_string_value()`를 사용합니다.

```ruby
theme = client.fetch_string_value(
  flag_key: 'ui-theme',
  default_value: 'light',
  evaluation_context: context
)

case theme
when 'dark'
  set_dark_theme
when 'light'
  set_light_theme
else
  set_light_theme
end
```

### 숫자 플래그 {#number-flags}

숫자 플래그에는 `fetch_integer_value()` 또는 `fetch_float_value()`를 사용합니다. Ruby는 기본값에 따라 적절한 유형을 반환하는 `fetch_number_value()`도 제공합니다. 이 메서드는 기능이 제한, 백분율 또는 승수와 같은 숫자 파라미터에 의존할 때 적합합니다.

```ruby
max_items = client.fetch_integer_value(
  flag_key: 'cart-max-items',
  default_value: 20,
  evaluation_context: context
)

discount_rate = client.fetch_float_value(
  flag_key: 'discount-rate',
  default_value: 0.0,
  evaluation_context: context
)

# Generic number method (type based on default)
batch_size = client.fetch_number_value(
  flag_key: 'batch-size',
  default_value: 100,  # Returns integer
  evaluation_context: context
)
```

### 객체 플래그 {#object-flags}

구조화된 데이터에는 `fetch_object_value()`를 사용합니다. 이 메서드는 해시를 반환합니다. 여러 구성 속성이 함께 속할 때 객체 플래그를 사용하세요.

```ruby
config = client.fetch_object_value(
  flag_key: 'feature-config',
  default_value: {
    'maxRetries' => 3,
    'timeout' => 30
  },
  evaluation_context: context
)

max_retries = config['maxRetries'] || 3
timeout = config['timeout'] || 30
```

### 플래그 평가 세부 정보 {#flag-evaluation-details}

플래그 값 외에 추가 정보가 필요한 경우 `fetch_<type>_details` 메서드를 사용합니다. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

```ruby
details = client.fetch_boolean_details(
  flag_key: 'new-feature',
  default_value: false,
  evaluation_context: context
)

puts "Value: #{details.value}"
puts "Variant: #{details.variant}"
puts "Reason: #{details.reason}"
puts "Error Code: #{details.error_code}"
puts "Error Message: #{details.error_message}"
```

Feature Flags 세부 정보는 평가 동작을 디버깅하고 사용자가 특정 값을 받은 이유를 이해하는 데 도움이 됩니다.

## 컨텍스트 없는 평가 {#evaluation-without-context}

평가 컨텍스트를 제공하지 않고도 플래그를 평가할 수 있습니다. 이는 사용자별 타겟팅이 필요하지 않은 전역 플래그에 유용합니다.

```ruby
# Global feature flag - no context needed
maintenance_mode = client.fetch_boolean_value(
  flag_key: 'maintenance-mode',
  default_value: false
)

if maintenance_mode
  halt 503, { error: 'Service temporarily unavailable' }.to_json
end
```

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`Datadog::OpenFeature::ExposureHook`을 사용하여 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 노출을 기록하세요. 이 기능은 각 플래그 평가 후 공급자가 Datadog에 사용하는 것과 동일한 노출 결정으로 코드를 호출합니다. Datadog으로 노출 전송을 중지하려면 `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`를 설정하세요. 최소 SDK 요구 사항 및 기타 자세한 내용은 [자체 데이터 저장소에 Feature Flag 노출 기록][13]을 참조하세요.

## 고급 구성 {#advanced-configuration}

`DD_SERVICE`와 `DD_VERSION`은 서비스 및 애플리케이션 버전 정보를 추가합니다. 플래그 구성을 수신하는 데는 선택 사항입니다. 환경이 플래그 구성을 선택합니다.

SDK는 기본적으로 30초마다 폴링하며 5초의 요청 시간 제한을 사용합니다. 유효한 구성을 수신한 후에는 일시적인 전달 오류가 발생해도 해당 구성을 유지합니다. 폴링 및 사용자 지정 엔드포인트 설정은 [구성 소스][6]를 참조하세요.

### 노출 및 평가 이벤트 전송 {#send-exposures-and-evaluation-events}

Agentless 전달을 사용하는 경우 Ruby는 실험 노출 및 집계된 플래그 평가 이벤트에 호환되는 로컬 EVP(이벤트 플랫폼 프록시) 릴레이를 우선 사용합니다. 호환되는 릴레이를 사용할 수 없는 경우, 두 이벤트 유형을 Datadog으로 직접 전송합니다. 직접 전달은 애플리케이션의 `DD_API_KEY` 및 `DD_SITE` 설정을 사용합니다.

서버리스 텔레메트리 옵션은 [Feature Flag 텔레메트리 전송][12]을 참조하세요. 플래그 평가 메트릭은 별도의 OpenTelemetry 내보내기 경로를 사용합니다.

### Agent 전달 {#agent-delivery}

Agent를 통해 플래그 구성을 수신하려면 Remote Configuration을 명시적으로 선택하세요.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_REMOTE_CONFIGURATION_ENABLED=true
export DD_ENV='<YOUR_ENVIRONMENT>'
```

[Remote Configuration][1]이 활성화된 Datadog Agent 7.55 이상을 사용하세요. Agent에서 API 키를 구성하세요. [시작](#getting-started)의 동일한 애플리케이션 코드로 공급자를 등록하세요.

`remote_config` 선택 시 공급자 등록 전이라도 Datadog SDK가 시작될 때 Feature Flags 구독이 활성화됩니다. 이 소스는 구성 및 이벤트 전달에 Agent를 사용합니다.

### 기존 설정 마이그레이션 {#migrate-an-existing-setup}

레거시 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` 또는 `config.open_feature.enabled = true`를 사용하면 소스를 명시적으로 선택하지 않은 경우 Remote Configuration이 유지됩니다. `false`의 레거시 값은 Feature Flags를 비활성화합니다.

Agentless 전달로 마이그레이션하려면 다음 단계를 따르세요.

1. `datadog` 2.49.0 이상 버전으로 업그레이드합니다.
2. 애플리케이션 프로세스에서 `DD_API_KEY`를 설정하고 `DD_ENV`에서 플래그 환경을 유지합니다.
3. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정합니다.
4. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`를 설정합니다.
5. `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 및 모든 `config.open_feature.enabled` 할당을 제거합니다.
6. 애플리케이션을 다시 시작하고 공급자 초기화 후 알려진 플래그를 검증합니다.

Agent 전달을 유지하려면 레거시 설정을 제거하기 전에 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`를 설정합니다. Feature Flags를 비활성화하려면 `DD_FEATURE_FLAGS_ENABLED=false`를 사용합니다.

확인 및 롤백 단계는 [기존 Remote Configuration 설정 마이그레이션][7]을 참조하세요.

### 플래그 평가 메트릭 {#flag-evaluation-metrics}

플래그 평가 메트릭은 별도의 OpenTelemetry 파이프라인을 사용합니다. 애플리케이션 번들에 메트릭 젬을 추가하세요.

```ruby
gem 'opentelemetry-metrics-sdk', '>= 0.8.0'
gem 'opentelemetry-exporter-otlp-metrics', '>= 0.4.0'
```

`DD_METRICS_OTEL_ENABLED=true`를 설정하고 [서버 측 플래그 평가 메트릭 설정][5]에 설명된 대로 익스포터를 구성하세요. Agentless 전달을 활성화해도 메트릭 내보내기는 구성되지 않습니다.

## 평가 텔레메트리 및 노출 설정 {#configure-evaluation-telemetry-and-exposures}

두 옵션 모두 기본적으로 활성화되어 있으며 구성하는 공급자에만 적용됩니다.

| 공급자 옵션 | `false` | 값으로 설정한 경우
| --- | --- |
| `evaluation_telemetry_enabled` | 공급자는 플래그 평가 이벤트를 전송하지 않고, `feature_flag.evaluations` 메트릭을 기록하지 않으며, APM 스팬에 플래그 평가 데이터를 추가하지 않습니다. |
| `exposures_enabled` | 공급자를 통한 평가는 노출로 기록되지 않습니다. 공급자는 Datadog으로 노출을 전송하지 않으며 `Datadog::OpenFeature::ExposureHook`에도 노출을 보고하지 않습니다. 이러한 평가는 다른 공급자에 대한 노출 중복 제거에 포함되지 않습니다. |

두 옵션은 독립적입니다. 어느 옵션도 플래그 값이나 할당을 변경하지 않습니다. 공급자는 생성될 때 해당 옵션을 읽습니다.

`Datadog::OpenFeature::Provider.new`에 옵션을 전달하세요.

```ruby
OpenFeature::SDK.set_provider_and_wait(
  Datadog::OpenFeature::Provider.new(evaluation_telemetry_enabled: false, exposures_enabled: false)
)
```

프로세스 전체 제어를 위해서는 다음 환경 변수를 사용하세요.

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`는 Datadog으로 노출 전송을 중지합니다. `exposures_enabled`를 `false` 값으로 설정하는 것과 달리, 노출 기록은 계속되며 `Datadog::OpenFeature::ExposureHook`도 여전히 노출 데이터를 수신합니다.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` 플래그 평가 이벤트만 중지합니다.

### 나중에 평가할 때 노출 기록 {#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 보낼 알림 버전을 선택하고, 대상은 알림을 열 때 해당 버전을 확인합니다. 나중에 평가할 때만 노출을 기록하려면, 두 옵션을 모두 `false` 값으로 설정하여 자체 OpenFeature 도메인 아래에 두 번째 공급자를 등록하세요. 다른 모든 평가에는 기본 공급자를 유지하세요.

```ruby
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)
OpenFeature::SDK.set_provider_and_wait(
  Datadog::OpenFeature::Provider.new(evaluation_telemetry_enabled: false, exposures_enabled: false),
  domain: "no-exposures"
)

client = OpenFeature::SDK.build_client
no_exposures_client = OpenFeature::SDK.build_client(domain: "no-exposures")
user = OpenFeature::SDK::EvaluationContext.new(targeting_key: "user-123")

# When sending the notification: the variant, with no exposure or evaluation telemetry.
planned = no_exposures_client.fetch_string_value(flag_key: "digest-subject-line", default_value: "control", evaluation_context: user)

# When the subject opens the notification: the same variant, and the exposure.
seen = client.fetch_string_value(flag_key: "digest-subject-line", default_value: "control", evaluation_context: user)
```

- 두 공급자 모두 동일한 플래그 구성을 사용하므로, 동일한 플래그, 타겟팅 키 및 속성에 대해 동일한 변형을 반환합니다.
-  `no-exposures` 클라이언트를 통한 평가는 대상을 노출된 것으로 표시하지 않으므로, 이후 기본 클라이언트를 통한 평가에서 여전히 노출이 기록됩니다.
- 실험 결과는 기록된 노출만 집계합니다. 대상이 기본 공급자를 통한 평가 없이 변형을 경험하면, 해당 대상은 결과에서 누락됩니다. `no-exposures` 클라이언트는 노출을 기록하는 평가 이전에 수행되는 평가에만 사용하세요.

## 평가 이벤트 및 개인정보 보호 {#evaluation-events-and-privacy}

EVP 플래그 평가 이벤트에서 타겟팅 키 해싱 및 환경 제어 컨텍스트 수집을 위해 `datadog` 2.46.0 이상을 사용하세요. 이 이벤트는 기본적으로 활성화되어 있습니다. 이 이벤트 경로만 비활성화하려면 `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`를 설정하세요. 수집되는 데이터, 옵트아웃 범위 및 전달 요구 사항에 대해서는 [서버 측 평가 이벤트 및 개인정보 보호][14]를 참조하세요.

## 테스트 {#testing}

실제 `Datadog::OpenFeature::Provider`를 사용하여 전용 Datadog 테스트 환경에서 테스트하거나, OpenFeature의 `InMemoryProvider`로 교체하여 테스트 코드에서 직접 플래그 값을 제어할 수 있습니다. 이 섹션에서는 테스트를 독립적이고 오프라인 상태로 유지하는 인메모리 방식을 보여줍니다. `InMemoryProvider`는 `openfeature-sdk`와 함께 제공되므로 추가 gem이 필요하지 않습니다.

Ruby SDK의 `InMemoryProvider`는 플래그 키와 값의 일반 해시를 사용하며, 변형 및 타겟팅 규칙은 지원되지 않습니다. OpenFeature 공급자는 프로세스 전역 싱글톤에 설정되므로, 공급자를 교체하는 테스트는 예시 간에 플래그 상태가 누출되지 않도록 해제 단계에서 이를 복원해야 합니다. `around` 후크는 설정, 복원 및 예외 처리를 단일 블록에서 깔끔하게 처리합니다.

```ruby
# spec/support/feature_flags.rb
require 'open_feature/sdk'
require 'open_feature/sdk/provider/in_memory_provider'

RSpec.configure do |config|
  config.around(:each, :feature_flags) do |example|
    original = OpenFeature::SDK::API.instance.provider
    OpenFeature::SDK.configure do |c|
      c.set_provider(OpenFeature::SDK::Provider::InMemoryProvider.new(
        'new-checkout-flow' => true,
        'ui-theme' => 'dark',
        'discount-rate' => 0.15
      ))
    end
    example.run
  ensure
    OpenFeature::SDK.configure { |c| c.set_provider(original) } if original
  end
end

# spec/checkout_spec.rb
require 'spec_helper'

RSpec.describe Checkout, :feature_flags do
  let(:client) { OpenFeature::SDK.build_client }

  it 'returns the in-memory flag value' do
    expect(client.fetch_boolean_value(flag_key: 'new-checkout-flow', default_value: false)).to be true
  end

  it 'falls back to the default for unknown flags' do
    expect(client.fetch_boolean_value(flag_key: 'does-not-exist', default_value: false)).to be false
  end
end
```

테스트 중에 플래그 상태를 변경하려면 공급자 인스턴스에서 `add_flag(flag_key:, value:)`를 호출하세요. Minitest에도 동일한 패턴이 적용됩니다. `around` 후크를 `setup`/`teardown` 메서드로 교체하세요.

## JRuby에서 Java SDK 사용{#use-the-java-sdk-on-jruby}

Ruby SDK는 JRuby에서 Feature Flags를 지원하지 않습니다. JRuby에서 Ruby SDK는 로그에 경고를 기록하며 Feature Flags를 활성화하지 않습니다. 대신 [Java SDK][8]를 사용하세요. JRuby는 Java 통합을 통해 Java SDK를 호출합니다.

`dd-openfeature` 1.69.0 이상 버전과 [Java SDK 호환성 요구 사항][9]에 나열된 종속성을 사용하세요. 독립형 Agentless 전달은 `dd-java-agent`를 필요로 하지 않습니다.

1. `dd-openfeature` JAR 파일과 해당 종속성을 가져옵니다. 예를 들자면, Maven을 사용하여 파일과 종속성을 디렉터리에 복사할 수 있습니다.
2. JRuby를 시작하기 전에 API 키와 플래그 환경을 설정합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요.
3. `require`를 사용하여 애플리케이션에 JAR 파일을 로드하고 공급자를 등록합니다.

```shell
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'

jruby app.rb
```

```ruby
require 'java'

# Load the Datadog provider, the OpenFeature SDK, and their dependencies
Dir['/path/to/jars/*.jar'].each { |jar| require jar }

java_import 'dev.openfeature.sdk.OpenFeatureAPI'
java_import 'dev.openfeature.sdk.MutableContext'
java_import 'com.datadog.openfeature.Provider'

# Set the provider. Wait for the first flag configuration.
api = OpenFeatureAPI.getInstance
api.setProviderAndWait(Provider.new)
client = api.getClient('my-app')

context = MutableContext.new('user-123')
context.add('tier', 'premium')

enabled = client.getBooleanValue('checkout.new', false, context)
```

Agent 전달의 경우 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`를 설정하고 JVM 옵션 `-javaagent`을 사용하여 호환되는 `dd-java-agent`를 로드하세요. 예를 들어 `jruby -J-javaagent:/path/to/dd-java-agent.jar app.rb`를 실행하세요. Agent 요구 사항은 [Java SDK 구성][8]을 참조하세요.

공급자 이벤트, 오류 처리 및 평가 방법에 대한 자세한 내용은 [Java SDK][8] 페이지를 참조하세요. JRuby는 동일한 클래스와 메서드를 사용합니다.

## 문제 해결 {#troubleshooting}

애플리케이션이 JRuby에서 실행되는 경우 Java SDK를 사용하세요. [JRuby에서 Java SDK 사용][10]을 참조하세요.

### Agentless 전달이 작동하지 않음 {#agentless-delivery-not-working}

- `datadog` 2.49.0 이상이 설치되어 있고 애플리케이션이 Datadog OpenFeature 공급자를 등록했는지 검증하세요.
- 애플리케이션 프로세스에서 `DD_API_KEY`와 `DD_ENV`을 확인하세요. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 확인하세요.
- `DD_FEATURE_FLAGS_ENABLED`가 `false`가 아님을 확인하세요.
- 새 설정의 경우 `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE`를 설정하지 않은 상태로 두거나 `agentless`로 설정하세요. 마이그레이션할 때 레거시 활성화 설정을 제거하세요.
- `ufc-server.ff-cdn.<DD_SITE>`로의 아웃바운드 HTTPS를 허용하세요.
- `DD_TRACE_DEBUG=true`를 활성화하고 트레이서 로그에서 인증, 시간 초과 또는 구성 오류가 있는지 확인하세요.

첫 번째 유효한 구성 전에는 평가 시 호출자가 제공한 기본값이 반환됩니다. 초기화가 성공한 후에는 일시적인 전달 오류가 발생하면 마지막으로 유효했던 구성이 유지됩니다.

### Remote Configuration 연결 문제 {#remote-configuration-connection-issues}

- `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE`가 `remote_config`로 설정되어 있는지 확인하세요.
- Agent와 Ruby 트레이서에서 Remote Configuration이 활성화되어 있는지 검증하세요.
- 애플리케이션이 시작될 때 Datadog Agent를 사용할 수 있었는지 검증하세요. Agent를 사용할 수 있게 된 후에도 문제가 계속되면 애플리케이션을 다시 시작하세요. [Agent 가용성][11]을 참조하세요.
- Agent의 API 키와 애플리케이션의 `DD_ENV`를 확인하세요.
- 애플리케이션이 Agent에 연결할 수 있는지 확인하세요. `DD_TRACE_DEBUG=true`를 활성화하고 트레이서 로그에서 Remote Configuration 오류가 있는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/remote_config/
[2]: /ko/tracing/trace_collection/compatibility/ruby/#supported-operating-systems
[3]: https://openfeature.dev/
[4]: /ko/account_management/api-app-keys/#api-keys
[5]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[6]: /ko/feature_flags/concepts/configuration_sources/
[7]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /ko/feature_flags/server/java/
[9]: /ko/feature_flags/server/java/#getting-started
[10]: #use-the-java-sdk-on-jruby
[11]: /ko/feature_flags/concepts/configuration_sources/#agent-availability
[12]: /ko/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[13]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/
[14]: /ko/feature_flags/guide/server_evaluation_events/
[15]: /ko/feature_flags/concepts/opt_out/
[16]: /ko/feature_flags/concepts/opt_out/#configure-server-sdks