---
description: Go 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /tracing/trace_collection/dd_libraries/go/
  tag: 설명서
  text: Go 트레이스
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: 가이드
  text: 서버 측 플래그 평가 메트릭 설정
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: 가이드
  text: Feature Flags에 대한 APM 트레이스 보강 설정
- link: /feature_flags/concepts/flag_graphs/
  tag: 개념
  text: Feature Flags 그래프
title: Go Feature Flags
---
## 개요 {#overview}

Datadog Go SDK는 기본적으로 Datadog에서 직접 플래그 구성을 수신하고 로컬에서 플래그를 평가합니다. Datadog Agent 또는 트레이서 시작이 필요하지 않습니다. 이 공급자는 [OpenFeature][1]를 구현합니다.

## 시작하기 {#getting-started}

`dd-trace-go` 2.12.0 이상 버전과 해당 릴리스에서 지원하는 Go 런타임을 사용합니다. `my-flag`라는 이름의 불리언 플래그를 생성합니다. **Server** 배포 채널을 활성화하고 대상 환경에서도 플래그를 활성화합니다.

공급자와 OpenFeature SDK를 설치합니다.

```bash
go get github.com/DataDog/dd-trace-go/v2/openfeature@v2.12.0
go get github.com/open-feature/go-sdk/openfeature
```

시작하기 전에 애플리케이션 [API 키][3]와 플래그 환경을 설정합니다.

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 현재 선택된 사이트에는 {{< region-param key="dd_site" code="true" >}}확인할 수 있습니다.

공급자를 등록하고 플래그를 평가합니다.

```go
package main

import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatal(err)
    }
    defer openfeature.Shutdown()

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Print(err)
        return
    }
    client := openfeature.NewClient("my-service")
    enabled, err := client.BooleanValue(context.Background(), "my-flag", false,
        openfeature.NewEvaluationContext("user-123", nil))
    if err != nil {
        log.Print(err)
    }
    log.Println(enabled)
}
```

새 설정의 경우 `tracer.Start()`, Feature Flags 활성화 또는 소스 설정이 필요하지 않습니다. 애플리케이션이 실행되는 동안 공급자를 유지하고 애플리케이션이 종료될 때 공급자를 종료합니다. 기존 Agent 설정의 경우 [기존 Remote Configuration 설정 마이그레이션][8]을 따릅니다.

## 초기화 옵션 {#initialization-options}

`SetProviderAndWait`은 첫 번째 구성을 기다립니다. 공급자 시간 초과는 기본적으로 10초입니다. 애플리케이션 마감 시간을 설정하려면 `SetProviderWithContextAndWait`를 사용합니다.

```go
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
err := openfeature.SetProviderWithContextAndWait(ctx, provider)
```

백그라운드 초기화에는 `openfeature.SetProvider(provider)`를 사용합니다. 구성이 도착할 때까지 평가는 호출자가 제공한 기본값을 반환합니다.

## Agent 전송 사용 {#use-agent-delivery}

Agent를 통한 전달을 유지하려면 [Remote Configuration][2]과 API 키를 사용하여 Datadog Agent 7.55 이상을 구성합니다. 시작하기 전에 이 애플리케이션 변수를 설정합니다.

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

위와 같이 공급자를 등록합니다. 애플리케이션이 APM을 사용하는 경우 해당 트레이서의 시작 및 종료를 유지합니다. 애플리케이션보다 먼저 Agent를 시작합니다. [Agent 가용성][6]을 참조하세요.

Agentless 전달에서는 호환되는 로컬 릴레이를 사용할 수 있는 경우 SDK가 이를 통해 실험 노출과 집계된 플래그 평가 이벤트를 전송합니다. 그렇지 않으면 애플리케이션 API 키를 사용해 HTTPS 수집 엔드포인트로 직접 전송합니다. `feature_flag.evaluations` OTLP 메트릭에는 별도의 [메트릭 설정][4]이 필요합니다.

## 클라이언트 생성 {#create-a-client}

플래그를 평가하려면 OpenFeature 클라이언트를 생성하세요. 애플리케이션의 각기 다른 부분에 대해 서로 다른 이름을 가진 여러 클라이언트를 생성할 수 있습니다.

{{< code-block lang="go" >}}
// Create a client for your application
client := openfeature.NewClient("my-service")
{{< /code-block >}}

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

플래그 타겟팅을 위해 사용자 또는 엔터티를 식별하는 평가 컨텍스트를 정의하세요. 평가 컨텍스트에는 반환할 플래그 변형을 결정하는 데 사용되는 속성이 포함됩니다.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본형 값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 누락될 수 있습니다.</div>

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123", // Targeting key (typically user ID)
    map[string]interface{}{
        "email":   "user@example.com",
        "country": "US",
        "tier":    "premium",
        "age":     25,
    },
)
{{< /code-block >}}

타겟팅 키는 일관된 트래픽 분산(백분율 롤아웃)에 사용됩니다. 추가 속성을 사용하면 위 예시의 '미국 사용자에 대해 활성화(enable for users in the US)' 또는 '프리미엄 등급 사용자에 대해 활성화(enable for premium tier users)'와 같은 타겟팅 규칙을 설정할 수 있습니다.

## 플래그 평가 텔레메트리 및 실험 참여 제어 {#control-flag-evaluation-telemetry-and-experiment-participation}

두 제어 항목 모두 `dd-trace-go/v2` 버전 `2.12.0` 이상이 필요합니다. 두 항목은 독립적이며 기본적으로 비활성화되어 있습니다. 공통 동작은 [플래그 평가 및 Experimentation 옵트아웃][10]을 참조하세요.

공급자를 구성하기 전에 이러한 변수를 설정하세요.

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

시작 중에 공급자를 등록합니다. 각 대상의 평가와 함께 두 기본 설정을 모두 전달합니다.

```go
import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Printf("Feature Flags initialization failed: %v", err)
}
client := openfeature.NewClient("my-service")

evalCtx := openfeature.NewEvaluationContext("user-123", map[string]any{
    "dd_evaluation_telemetry_opt_out": true,
    "dd_experimentation_opt_out_at": "2026-10-30T12:00:00Z",
})
enabled, err := client.BooleanValue(context.Background(), "new-checkout", false, evalCtx)
```

애플리케이션의 시작 함수에 초기화를 배치합니다. 예시 타임스탬프를 주체의 저장된 기본 설정으로 바꾸세요.

프로그래밍 방식으로 구성하려면 `ProviderConfig.EnableEvaluationTelemetryOptOutParameter`를 `*bool`로 설정합니다. `ProviderConfig.ExperimentationOptOutMode`를 `ExperimentationOptOutImmediate`, `ExperimentationOptOutFutureExperimentsOnly` 또는 `ExperimentationOptOutDisabled`로 설정합니다. 명시적 값은 환경보다 우선합니다. nil Boolean 포인터와 `ExperimentationOptOutDefault`은 환경을 사용합니다.

`future_experiments_only`을 사용하여 저장된 타임스탬프 이전에 활성화된 할당만 유지합니다. Future-experiments-only 모드는 이전 등록이 아닌 할당 활성화를 확인합니다. 유효하지 않은 대상 타임스탬프는 두 활성화 모드 중 어느 쪽에서든 `INVALID_CONTEXT`와 함께 기본값을 반환합니다. 유효하지 않은 활성화 메타데이터는 옵트아웃된 대상이 future-experiments-only 모드를 사용할 때 영향을 받는 플래그에 대해 `PARSE_ERROR`을 반환합니다.

텔레메트리 옵트아웃은 새로운 평가 이벤트, 평가 메트릭 및 자동 플래그 스팬 주석을 억제합니다. 노출은 적격 할당에 대해 계속 활성화됩니다. 각 요청에 대해 별도의 컨텍스트를 제공하세요. 텔레메트리를 재개하려면 불리언 `false`를 제공하거나 속성을 제거하세요. 실험을 다시 허용하려면 타임스탬프를 제거하세요. 상속된 컨텍스트 값이 적용되는 방법은 [서버 SDK 구성][11]을 참조하세요.

## 플래그 평가 {#evaluate-flags}

공급자를 설정하고 클라이언트를 생성한 후에는 애플리케이션 전체에서 Feature Flags를 평가할 수 있습니다. 플래그 평가는 로컬이며 빠릅니다. SDK는 로컬에 캐시된 구성 데이터를 사용하므로 평가 중에 네트워크 요청이 발생하지 않습니다.

각 Feature Flag는 키(고유 문자열)로 식별되며 예상되는 유형의 값을 반환하는 유형화된 메서드로 평가할 수 있습니다. 각 플래그가 존재하지 않거나 평가할 수 없는 경우, SDK는 제공된 기본값을 반환합니다.

### 불리언 플래그 {#boolean-flags}

on/off 또는 true/false 조건을 나타내는 플래그에는 `BooleanValue`를 사용합니다.

{{< code-block lang="go" >}}
ctx := context.Background()

enabled, err := client.BooleanValue(ctx, "new-checkout-flow", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

if enabled {
    showNewCheckout()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### 문자열 플래그 {#string-flags}

여러 변형 또는 구성 문자열 중에서 선택하는 플래그에는 `StringValue`를 사용하세요.

{{< code-block lang="go" >}}
theme, err := client.StringValue(ctx, "ui-theme", "light", evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

switch theme {
case "dark":
    setDarkTheme()
case "light":
    setLightTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### 숫자 플래그 {#numeric-flags}

숫자 플래그에는 `IntValue` 또는 `FloatValue`를 사용합니다. 이는 기능이 제한, 백분율 또는 승수와 같은 숫자 파라미터에 의존할 때 적합합니다.

{{< code-block lang="go" >}}
maxItems, err := client.IntValue(ctx, "cart-max-items", 20, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

discountRate, err := client.FloatValue(ctx, "discount-rate", 0.0, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}
{{< /code-block >}}

### 객체 플래그 {#object-flags}

구조화된 데이터에는 `ObjectValue`를 사용합니다. 이는 맵이나 기타 복잡한 유형으로 유형을 검증할 수 있는 값을 반환합니다.

{{< code-block lang="go" >}}
config, err := client.ObjectValue(ctx, "feature-config", map[string]interface{}{
    "maxRetries": 3,
    "timeout":    30,
}, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

// Type assert to access the configuration
if configMap, ok := config.(map[string]interface{}); ok {
    maxRetries := configMap["maxRetries"]
    timeout := configMap["timeout"]
    // Use configuration values
}
{{< /code-block >}}

### 플래그 평가 세부 정보 {#flag-evaluation-details}

Feature Flag 값 이외의 정보가 필요할 때는 `*ValueDetails` 메서드를 사용하세요. 이 메서드는 평가된 값과 평가 이유를 설명하는 메타데이터를 모두 반환합니다.

{{< code-block lang="go" >}}
details, err := client.BooleanValueDetails(ctx, "new-feature", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

fmt.Printf("Value: %v\n", details.Value)
fmt.Printf("Variant: %s\n", details.Variant)
fmt.Printf("Reason: %s\n", details.Reason)
fmt.Printf("Error: %v\n", details.Error())
{{< /code-block >}}

Feature Flags 세부 정보는 평가 동작을 디버깅하고 사용자가 특정 값을 받은 이유를 이해하는 데 도움이 됩니다.

## 폴링 및 초기화 시간 초과 구성 {#configure-polling-and-initialization-timeouts}

사용자 지정 엔드포인트, 소스 선택 및 마이그레이션에 대해서는 [서버 SDK 구성 소스][12]를 참조하세요. Agentless 폴링은 기본적으로 30초이며, 5초의 요청 시간 초과가 적용됩니다. Go는 유효하지 않은 값에 대해 해당 기본값을 사용하며, 지원되는 상한값은 폴링의 경우 3600초, 요청의 경우 300초입니다.

기본 10초 초기화 대기 시간을 변경하려면 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS`를 양수의 밀리초 단위 숫자로 설정합니다. `SetProviderWithContextAndWait`에 전달된 마감 기한이 우선합니다.

## 평가 이벤트 및 개인정보 보호 {#evaluation-events-and-privacy}

Go는 기본적으로 집계된 EVP 플래그 평가 이벤트를 전송합니다. 이러한 이벤트만 비활성화하려면 `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`를 설정합니다. Agentless 모드에서 평가 이벤트와 실험 노출은 모두 호환되는 로컬 릴레이를 우선적으로 사용합니다. 애플리케이션의 `DD_API_KEY` 및 `DD_SITE`를 사용하여 직접 수집으로 전환할 수 있습니다.

타겟팅 키 해싱, 컨텍스트 수집 및 직접 전달 제한에 대해서는 [서버 측 평가 이벤트 및 개인정보 보호][9]를 참조하세요. 이벤트 전달은 `feature_flag.evaluations` OTLP 메트릭과 별개입니다.

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`ddopenfeature.NewExposureHook`을 사용하면 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 노출을 기록할 수 있습니다. 이 후크는 플래그를 평가할 때마다 사용자 코드를 호출하고, 공급자가 Datadog에 노출을 기록할 때 사용하는 것과 동일한 노출 여부를 전달합니다. Datadog으로 노출 전송을 중지하려면 `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`를 설정하세요. [자체 데이터 저장소에 Feature Flag 노출 기록][7]을 참조하세요.

## 평가 텔레메트리 및 노출 구성 {#configure-evaluation-telemetry-and-exposures}

두 옵션 모두 기본적으로 활성화되어 있으며 구성한 공급자에만 적용됩니다.

| 공급자 옵션 | `false` |로 설정된 경우
| --- | --- |
| `EvaluationTelemetryEnabled` | 공급자는 플래그 평가 이벤트를 전송하지 않고, `feature_flag.evaluations` 메트릭을 기록하지 않으며, APM 스팬에 플래그 평가 데이터를 추가하지 않습니다. |
| `ExposuresEnabled` | 공급자를 통한 평가는 노출로 기록되지 않습니다. 공급자는 Datadog으로 노출을 전송하지 않으며 `ddopenfeature.NewExposureHook`로 생성된 훅에도 노출을 보고하지 않습니다. 이러한 평가는 다른 공급자의 노출 중복 제거에 포함되지 않습니다. |

두 옵션은 독립적입니다. 둘 다 플래그 값이나 할당을 변경하지 않습니다. 공급자는 생성될 때 이 옵션들을 읽습니다.

`ProviderConfig`에서 옵션을 설정합니다. 각각 `*bool`을 사용합니다. nil 포인터는 기본값을 유지합니다.

```go
evaluationTelemetry := false
exposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &evaluationTelemetry,
    ExposuresEnabled:           &exposures,
})
if err != nil {
    log.Fatal(err)
}
```

프로세스 전체를 제어하려면 다음 환경 변수를 사용합니다.

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`는 Datadog으로 노출 전송을 중지합니다. `ExposuresEnabled`를 `false`로 설정하는 것과 달리, 노출은 계속 기록되며 `ddopenfeature.NewExposureHook`로 생성된 훅도 노출을 수신합니다.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` 플래그 평가 이벤트만 중지합니다.

### 나중에 평가할 때 노출 기록 {#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 보낼 알림 버전을 선택하면 대상은 알림을 열 때 해당 버전을 확인합니다. 나중에 평가할 때만 노출을 기록하려면 두 옵션을 모두 `false`로 설정하여 별도의 OpenFeature 도메인에 두 번째 공급자를 등록합니다. 다른 모든 평가에는 기본 공급자를 유지합니다.

```go
noExposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
noExposuresProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &noExposures,
    ExposuresEnabled:           &noExposures,
})
if err != nil {
    log.Fatal(err)
}

if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Fatal(err)
}
if err := openfeature.SetNamedProviderAndWait("no-exposures", noExposuresProvider); err != nil {
    log.Fatal(err)
}

client := openfeature.NewClient("my-service")
noExposuresClient := openfeature.NewClient("no-exposures")
evalCtx := openfeature.NewEvaluationContext("user-123", nil)

// When sending the notification: the variant, with no exposure or evaluation telemetry.
planned, err := noExposuresClient.StringValue(ctx, "digest-subject-line", "control", evalCtx)

// When the subject opens the notification: the same variant, and the exposure.
seen, err := client.StringValue(ctx, "digest-subject-line", "control", evalCtx)
```

- 두 공급자 모두 동일한 플래그 구성을 사용하므로 동일한 플래그, 타겟팅 키 및 속성에 대해 동일한 변형을 반환합니다.
- `no-exposures` 클라이언트를 통한 평가는 대상을 노출된 것으로 표시하지 않으므로 기본 클라이언트를 통한 나중의 평가에서 여전히 노출이 기록됩니다.
- 실험 결과는 기록된 노출만 집계합니다. 대상이 기본 공급자를 통한 평가 없이 변형을 경험하면 해당 대상은 결과에서 누락됩니다. 노출을 기록하는 평가보다 앞서 수행되는 평가에만 `no-exposures` 클라이언트를 사용합니다.
- Remote Configuration을 사용하면 두 공급자 모두 동일한 구성 업데이트를 받습니다. Agentless 전달에서는 각 공급자가 자체 일정에 따라 폴링하므로 플래그 변경 직후 두 공급자가 잠시 서로 다른 구성을 보유할 수 있습니다.

## 테스트 {#testing}

실제 `DatadogProvider`를 사용하여 전용 Datadog 테스트 환경에서 테스트하거나, OpenFeature의 인메모리 공급자로 교체하여 테스트 코드에서 직접 플래그 값을 제어할 수 있습니다. 이 섹션에서는 테스트를 독립적이고 오프라인 상태로 유지하는 인메모리 방식을 보여줍니다. 인메모리 공급자는 `go-sdk` 모듈의 `github.com/open-feature/go-sdk/openfeature/memprovider` 아래에 제공되므로 추가 종속성이 필요하지 않습니다.

기본 전역 공급자 대신 **명명된 클라이언트** 아래에 인메모리 공급자를 등록하세요. 기본 공급자는 프로세스 전역에서 공유되므로 `t.Parallel()`을 손상시키고 테스트 간에 플래그 상태가 유출됩니다. 명명된 클라이언트는 각 테스트에 공급자의 범위를 지정합니다.

{{< code-block lang="go" >}}
package checkout

import (
    "context"
    "testing"

    "github.com/open-feature/go-sdk/openfeature"
    "github.com/open-feature/go-sdk/openfeature/memprovider"
)

func TestNewCheckoutFlow(t *testing.T) {
    cases := []struct {
        name string
        tier string
        want bool
    }{
        {"premium user sees new flow", "premium", true},
        {"free user sees legacy", "free", false},
    }

    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            evalByTier := func(flag memprovider.InMemoryFlag, flatCtx openfeature.FlattenedContext) (any, openfeature.ProviderResolutionDetail) {
                if flatCtx["tier"] == "premium" {
                    return flag.Variants["on"], openfeature.ProviderResolutionDetail{Reason: openfeature.TargetingMatchReason, Variant: "on"}
                }
                return flag.Variants[flag.DefaultVariant], openfeature.ProviderResolutionDetail{Reason: openfeature.DefaultReason, Variant: flag.DefaultVariant}
            }

            provider := memprovider.NewInMemoryProvider(map[string]memprovider.InMemoryFlag{
                "new-checkout-flow": {
                    State:            memprovider.Enabled,
                    DefaultVariant:   "off",
                    Variants:         map[string]any{"on": true, "off": false},
                    ContextEvaluator: &evalByTier,
                },
            })

            name := "test-" + t.Name()
            if err := openfeature.SetNamedProviderAndWait(name, provider); err != nil {
                t.Fatal(err)
            }
            t.Cleanup(func() {
                _ = openfeature.SetNamedProviderAndWait(name, openfeature.NoopProvider{})
            })

            client := openfeature.NewClient(name)
            got, err := client.BooleanValue(context.Background(), "new-checkout-flow", false, openfeature.NewEvaluationContext("user-1", map[string]any{"tier": tc.tier}))
            if err != nil {
                t.Fatal(err)
            }
            if got != tc.want {
                t.Errorf("got %v, want %v", got, tc.want)
            }
        })
    }
}
{{< /code-block >}}

`ContextEvaluator`는 `*func(...)`(함수를 가리키는 포인터)로 정의됩니다. 평가자를 지역 변수로 정의하고 위와 같이 `&`를 사용하여 해당 주소를 전달하세요. 항상 `DefaultVariant`를 반환하려면 `ContextEvaluator`를 완전히 생략하세요.

[1]: https://openfeature.dev/
[2]: /ko/agent/remote_config/
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /ko/feature_flags/concepts/flag_graphs/
[6]: /ko/feature_flags/concepts/configuration_sources/#agent-availability
[7]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ko/feature_flags/guide/server_evaluation_events/
[10]: /ko/feature_flags/concepts/opt_out/
[11]: /ko/feature_flags/concepts/opt_out/#configure-server-sdks
[12]: /ko/feature_flags/concepts/configuration_sources/