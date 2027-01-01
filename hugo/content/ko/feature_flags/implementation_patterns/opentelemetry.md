---
description: 트레이싱에 OpenTelemetry를 사용하는 애플리케이션에 Datadog Feature Flags를 추가합니다.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: 설명서
  text: OpenTelemetry API Support
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
title: OpenTelemetry와 Feature Flags 함께 사용하기
---
## 개요 {#overview}

트레이싱에 [OpenTelemetry(OTel)][2]을 사용하는 애플리케이션에 [Datadog Feature Flags][1]를 추가할 수 있습니다. Datadog은 두 가지 통합 옵션을 지원합니다. 두 경우 모두 기능 플래그가 올바르게 평가되며 기존 OpenTelemetry API 계측 코드는 변경되지 않습니다.

목표에 따라 통합 옵션을 선택합니다.

- **기존 OpenTelemetry 추적에 Feature Flags 추가:** 기존 추적 공급자 및 익스포터를 유지하려면 [Option B](#option-b-run-the-datadog-sdk-alongside-opentelemetry)를 사용합니다.
- **Datadog으로 추적 수집:** OpenTelemetry 추적 공급자를 Datadog 추적 통합으로 대체하려면 [Option A](#option-a-register-the-datadog-sdk-as-the-tracerprovider)를 사용합니다.

플래그 평가를 Datadog 추적에 연결하려면 Datadog 추적 통합을 구성하고 지원되는 SDK에 대해 [APM 추적 보강][4]을 활성화합니다. 플래그 구성은 두 옵션 모두에서 에이전트 없는 전달을 계속 사용할 수 있습니다.

## 전제 조건 {#prerequisites}

[서버 시작 가이드][1]에 있는 SDK 버전 및 자격 증명을 사용합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요.

사용하는 언어에 해당하는 Datadog [Server-Side Feature Flags][1] 설치 가이드에 따라 진행합니다.

## 옵션 A: Datadog SDK를 TracerProvider로 등록 {#option-a-register-the-datadog-sdk-as-the-tracerprovider}

이 옵션에서는 Datadog SDK가 OTel SDK를 대신하여 `TracerProvider` 역할을 합니다. 기존 OpenTelemetry API 계측 코드(스팬, 속성, 이벤트 및 컨텍스트 전파)는 그대로 유지됩니다.

Option A에는 Feature Flags 공급자 외에도 해당 언어의 Datadog 추적 통합이 필요합니다. 해당 통합의 설정 지침을 사용하여 추적 전달을 구성합니다.

<div class="alert alert-warning">중복 트레이스를 방지하려면 기존 OpenTelemetry TracerProvider 및 익스포터 초기화를 제거합니다.</div>

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="csharp" filename="Program.cs" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Register the Datadog OpenFeature provider
var ffProvider = new DatadogProvider();
await Api.Instance.SetProviderAsync(ffProvider);

var client = Api.Instance.GetClient("my-service");

// Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

자세한 내용은 [.NET용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=dot_net)을 참조하세요.

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="go" filename="main.go" >}}
import (
    "log"

    ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
    "go.opentelemetry.io/otel"
)

func main() {
    tracer.Start()
    defer tracer.Stop()

    // Register the Datadog SDK as the OpenTelemetry TracerProvider
    otelProvider := ddotel.NewTracerProvider()
    defer otelProvider.Shutdown()
    otel.SetTracerProvider(otelProvider)

    // Register the Datadog OpenFeature provider
    flagProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := flagProvider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(flagProvider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")

    // Your existing OpenTelemetry API calls continue to work unchanged
}
{{< /code-block >}}

자세한 내용은 [Go용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=go)을 참조하세요.

{{% /tab %}}
{{% tab "Java" %}}

Java 추적의 경우 [Java APM](/tracing/trace_collection/dd_libraries/java/)을 구성하고 `dd-java-agent` 1.69.0 이상을 `-javaagent`와 함께 로드합니다. Java 에이전트의 OpenTelemetry API 지원을 사용하도록 `DD_TRACE_OTEL_ENABLED=true` 값을 설정합니다. 플래그 평가를 해당 추적에 연결하려면 [APM 추적 보강](/feature_flags/guide/apm_trace_enrichment/)을 활성화합니다.

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

Java 에이전트로 애플리케이션을 시작합니다.

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

// Register the Datadog OpenFeature provider
OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");

/* Your existing OpenTelemetry API calls continue to work unchanged */
{{< /code-block >}}

**참고**: 트레이싱에는 OpenTelemetry SDK가 아닌 OpenTelemetry API에만 의존해야 합니다. 자세한 내용은 [Java용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=java)을 참조하세요. 플래그 평가 메트릭을 내보내려면 OpenTelemetry SDK 메트릭 및 OTLP 익스포터 종속성도 필요하므로 자세한 내용은 [서버 측 플래그 평가 메트릭 설정](/feature_flags/guide/server_flag_evaluation_metrics/)을 참조하세요.

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';
import * as otel from '@opentelemetry/api';

tracer.init({
});

// Register the Datadog SDK as the OpenTelemetry TracerProvider
const provider = new tracer.TracerProvider();
provider.register();

// Register the Datadog OpenFeature provider
OpenFeature.setProvider(tracer.openfeature);

// Your existing @opentelemetry/api calls continue to work unchanged:
const otelTracer = otel.trace.getTracer('my-service');
otelTracer.startActiveSpan('my-operation', (span) => { ... });
{{< /code-block >}}

자세한 내용은 [Node.js용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js)을 참조하세요.

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="python" filename="app.py" >}}
from ddtrace import tracer
from openfeature import api
from ddtrace.openfeature import DataDogProvider

tracer.configure()

# Register the Datadog OpenFeature provider
provider = DataDogProvider()
api.set_provider(provider)
client = api.get_client()

# Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

자세한 내용은 [Python용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=python)을 참조하세요.

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="ruby" filename="app.rb" >}}
require 'datadog'
require 'opentelemetry/sdk'
require 'datadog/opentelemetry'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

# Register the Datadog OpenFeature provider
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)

client = OpenFeature::SDK.build_client

# Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

자세한 내용은 [Ruby용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=ruby)을 참조하세요.

{{% /tab %}}
{{% tab "PHP" %}}

**참고**: OpenFeature 어댑터에는 PHP 8 이상이 필요합니다.

{{< code-block lang="bash" filename=".env" >}}
DD_TRACE_OTEL_ENABLED=true
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="php" filename="app.php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

// Register the Datadog OpenFeature provider
$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('my-service');

// Your existing OpenTelemetry API calls continue to work unchanged
{{< /code-block >}}

자세한 내용은 [PHP용 OpenTelemetry API 지원](/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=php)을 참조하세요.

{{% /tab %}}
{{< /tabs >}}

## 옵션 B: OpenTelemetry와 함께 Datadog SDK 실행{#option-b-run-the-datadog-sdk-alongside-opentelemetry}

이 옵션에서 기존 OTel SDK는 트레이싱용 `TracerProvider`로 계속 사용됩니다. 에이전트 없는 기능 플래그 전달을 위해 Datadog SDK를 추가합니다. 기존 OTel SDK 초기화, 익스포터 및 계측은 변경되지 않습니다.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="csharp" filename="Program.cs" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Register the Datadog OpenFeature provider
var provider = new DatadogProvider();
await Api.Instance.SetProviderAsync(provider);

var client = Api.Instance.GetClient("my-service");

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="go" filename="main.go" >}}
import (
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    // Register the Datadog OpenFeature provider
    flagProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := flagProvider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(flagProvider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")

    // Your existing OpenTelemetry SDK initialization stays unchanged
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
DD_VERSION=<YOUR_APP_VERSION>
{{< /code-block >}}

**참고**: 플래그 평가 메트릭을 내보내려면 OpenTelemetry SDK 메트릭 및 OTLP 익스포터 종속성을 추가하고 자세한 내용은 [서버 측 플래그 평가 메트릭 설정](/feature_flags/guide/server_flag_evaluation_metrics/)을 참조하세요.

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

// Register the Datadog OpenFeature provider
OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");

/* Your existing OpenTelemetry SDK initialization stays unchanged */
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';

tracer.init({
  plugins: false,
});

// Register the Datadog OpenFeature provider
OpenFeature.setProvider(tracer.openfeature);

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="python" filename="app.py" >}}
from openfeature import api
from ddtrace.openfeature import DataDogProvider

# Register the Datadog OpenFeature provider
provider = DataDogProvider()
api.set_provider(provider)
client = api.get_client()

# Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="ruby" filename="app.rb" >}}
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

# Register the Datadog OpenFeature provider
OpenFeature::SDK.set_provider_and_wait(Datadog::OpenFeature::Provider.new)

client = OpenFeature::SDK.build_client

# Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{% tab "PHP" %}}

**참고**: OpenFeature 어댑터에는 PHP 8 이상이 필요합니다.

{{< code-block lang="bash" filename=".env" >}}
DD_APM_TRACING_ENABLED=false
DD_API_KEY=<DATADOG_API_KEY>
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
DD_METRICS_OTEL_ENABLED=true
DD_SERVICE=<YOUR_SERVICE_NAME>
DD_ENV=<YOUR_ENVIRONMENT>
{{< /code-block >}}

{{< code-block lang="php" filename="app.php" >}}
<?php

require_once __DIR__ . '/vendor/autoload.php';

use DDTrace\OpenFeature\DataDogProvider;
use OpenFeature\OpenFeatureAPI;

// Register the Datadog OpenFeature provider
$api = OpenFeatureAPI::getInstance();
$api->setProvider(new DataDogProvider());

$client = $api->getClient('my-service');

// Your existing OpenTelemetry SDK initialization stays unchanged
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 기능 플래그 평가 {#evaluate-feature-flags}

프로바이더를 초기화한 후 OpenFeature 클라이언트를 사용하여 플래그를 평가합니다. 플래그 평가는 로컬에 캐시된 구성을 사용하므로 평가 시 네트워크 요청이 발생하지 않습니다.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var evalCtx = EvaluationContext.Builder()
    .SetTargetingKey("user-123")
    .Set("companyID", "acme-corp")
    .Build();

var isEnabled = await client.GetBooleanValueAsync("my-flag", false, evalCtx);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "companyID": "acme-corp",
    },
)

enabled, err := client.BooleanValue(context.Background(), "my-flag", false, evalCtx)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

EvaluationContext context = new MutableContext("user-123")
    .add("companyID", "acme-corp");

boolean isEnabled = client.getBooleanValue("my-flag", false, context);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="javascript" >}}
import { OpenFeature } from '@openfeature/server-sdk';

const client = OpenFeature.getClient();

const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const isEnabled = await client.getBooleanValue(
  'my-flag',
  false,
  evaluationContext,
);
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={"companyID": "acme-corp"},
)

is_enabled = client.get_boolean_value("my-flag", False, eval_ctx)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="ruby" >}}
context = OpenFeature::SDK::EvaluationContext.new(
  targeting_key: 'user-123',
  companyID: 'acme-corp',
)

is_enabled = client.fetch_boolean_value(
  flag_key: 'my-flag',
  default_value: false,
  evaluation_context: context,
)
{{< /code-block >}}

{{% /tab %}}
{{% tab "PHP" %}}

{{< code-block lang="php" >}}
use OpenFeature\implementation\flags\Attributes;
use OpenFeature\implementation\flags\EvaluationContext;

$context = new EvaluationContext(
    'user-123',
    new Attributes(['companyID' => 'acme-corp'])
);

$isEnabled = $client->getBooleanValue('my-flag', false, $context);
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

두 통합 옵션 모두에서 기능 플래그는 동일한 방식으로 평가됩니다. 플래그 구성은 기본적으로 에이전트 없는 전달을 사용합니다. Agent 전달은 선택적 소스로 유지됩니다.

전체 설정 지침, 타입이 지정된 getter, 평가 컨텍스트 요구 사항 및 테스트 패턴은 사용 중인 언어의 [서버 측 SDK 설명서][1]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/server/
[2]: https://opentelemetry.io/
[4]: /ko/feature_flags/guide/apm_trace_enrichment/