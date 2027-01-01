---
description: Java 애플리케이션용 Datadog Feature Flags를 설정하세요.
further_reading:
- link: /feature_flags/server/
  tag: 설명서
  text: Server-Side Feature Flags
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: 설명서
  text: Java APM 및 분산 트레이싱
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
title: Java Feature Flags
---
## 개요 {#overview}

Datadog Java 공급자는 [OpenFeature](https://openfeature.dev/) 표준을 구현하며 플래그를 로컬에서 평가합니다. Agentless 전달이 기본값입니다. 공급자는 Datadog Agent나 `dd-java-agent` 없이 Datadog에서 직접 플래그 구성을 수신합니다.

<a id="installation"></a>

## 시작하기 {#getting-started}

Java 11 이상을 사용합니다. `my-feature`라는 이름의 불리언 플래그를 만듭니다. **Server** 배포 채널을 활성화하고 대상 환경에서 이를 사용하도록 설정합니다.

1. 애플리케이션에 `com.datadoghq:dd-openfeature:1.69.0`을 추가합니다. 여기에는 OpenFeature SDK 종속성이 포함됩니다.

{{< tabs >}}
{{% tab "Gradle(Groovy)" %}}
{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation 'com.datadoghq:dd-openfeature:1.69.0'
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Gradle(Kotlin)" %}}
{{< code-block lang="kotlin" filename="build.gradle.kts" >}}
dependencies {
    implementation("com.datadoghq:dd-openfeature:1.69.0")
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Maven" %}}
{{< code-block lang="xml" filename="pom.xml" >}}
<dependency>
    <groupId>com.datadoghq</groupId>
    <artifactId>dd-openfeature</artifactId>
    <version>1.69.0</version>
</dependency>
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

2. 애플리케이션 프로세스에서 Datadog [API 키][7] 및 플래그 환경을 설정합니다.

{{< code-block lang="bash" >}}
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
{{< /code-block >}}

조직에서 `datadoghq.com` 이외의 [사이트][14]를 사용하는 경우 `DD_SITE`를 설정합니다.

3. 공급자를 등록하고 구성을 기다린 다음 플래그를 평가합니다.

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

public class App {
    public static void main(String[] args) throws Exception {
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new Provider());
        boolean enabled = api.getClient().getBooleanValue(
            "my-feature", false, new MutableContext("user-123"));
    }
}
{{< /code-block >}}

`my-feature`을 플래그 키로, `user-123`를 안정적인 주체 식별자로 바꿉니다.

Feature Flags 활성화 또는 구성 소스 설정이 필요하지 않습니다. 기존 Agent 설정의 경우 [기존 Remote Configuration 설정 마이그레이션][11]을 참조하세요.

## 호환성 요구 사항 {#compatibility-requirements}

- **Java 11 이상**
- **Datadog OpenFeature 공급자** (`com.datadoghq:dd-openfeature`): 버전 **1.69.0** 이상
- **OpenFeature SDK**: 버전 **1.23.0** 이상(`dd-openfeature`에 포함됨)

Agentless 전달에는 애플리케이션 프로세스의 API 키와 Datadog에 대한 아웃바운드 HTTPS 액세스가 필요합니다. `DD_ENV`을 플래그 구성이 포함된 환경으로 설정합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. `DD_SERVICE` 및 `DD_VERSION`은 선택적 메타데이터입니다.

설정은 연결된 Java Agent 구성을 먼저 사용하고, 그다음 `dd.` JVM 시스템 속성, 마지막으로 환경 변수를 사용합니다. OpenFeature 종속성을 별도로 관리하는 경우, 공급자 후크가 `MultiProvider` 내에서 실행되도록 OpenFeature SDK 1.23.0 이상을 사용하세요.

## OpenFeature 공급자 초기화 {#initialize-the-openfeature-provider}

애플리케이션 시작 코드에서 Datadog OpenFeature 공급자를 초기화하세요. 공급자가 선택된 구성 소스를 시작합니다.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.exceptions.ProviderNotReadyError;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class App {
    private static final Logger logger = LoggerFactory.getLogger(App.class);
    private static Client client;

    public static void main(String[] args) throws Exception {
        // Initialize the Datadog provider
        logger.info("Initializing Datadog OpenFeature Provider...");
        OpenFeatureAPI api = OpenFeatureAPI.getInstance();

        try {
            // Set provider and wait for initial configuration (recommended)
            api.setProviderAndWait(new Provider());
            client = api.getClient("my-app");
            logger.info("OpenFeature provider initialized successfully");
        } catch (ProviderNotReadyError e) {
            // Handle gracefully - app will use default flag values
            logger.warn("Provider not ready (configuration unavailable), continuing with defaults", e);
            client = api.getClient("my-app");
            logger.info("App will use default flag values until provider is ready");
        } catch (Exception e) {
            logger.error("Failed to initialize OpenFeature provider", e);
            throw e;
        }

        // Your application code here
    }
}
{{< /code-block >}}

`setProviderAndWait()`을 사용하여 선택된 소스가 초기 플래그 구성을 제공할 때까지 평가를 차단하세요. 이는 애플리케이션이 트래픽 처리를 시작하기 전에 플래그를 로드합니다. 기본 초기화 제한 시간은 30초입니다.

`ProviderNotReadyError` 는 초기화 도중 공급자가 시간 초과될 때 발생하는 OpenFeature SDK 예외입니다. 이를 포착하면 구성 전달을 사용할 수 없는 경우 애플리케이션이 기본 플래그 값으로 시작할 수 있습니다. 포착되지 않으면 예외가 전파되어 애플리케이션 시작을 방해할 수 있습니다. 가용성 요구 사항에 따라 이를 처리하세요.

### 비동기 초기화 {#asynchronous-initialization}

비차단 초기화를 위해서는 `setProvider()`를 사용하고 공급자 이벤트를 수신하세요.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
Client client = api.getClient();

// Listen for provider state changes
client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flags ready!");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Provider configuration is stale");
});

// Set provider asynchronously
api.setProvider(new Provider());
{{< /code-block >}}

## 평가 컨텍스트 설정 {#set-the-evaluation-context}

평가 컨텍스트는 플래그 평가를 위한 대상(사용자, 장치, 세션)을 정의합니다. 이는 타겟팅 규칙에 따라 어떤 플래그 변형이 반환될지 결정합니다.

<div class="alert alert-warning">Datadog Feature Flags는 평가 컨텍스트 속성이 문자열, 숫자, 불리언과 같이 중첩되지 않은 기본형 값이어야 합니다. 중첩된 객체나 배열은 전달하지 마세요. 지원되지 않으며 노출 데이터가 누락될 수 있습니다.</div>

{{< code-block lang="java" >}}
import dev.openfeature.sdk.EvaluationContext;
import dev.openfeature.sdk.MutableContext;

// Create an evaluation context with a targeting key and attributes
EvaluationContext context = new MutableContext("user-123")
    .add("email", "user@example.com")
    .add("tier", "premium");

// Use the context for flag evaluations (see next section)
{{< /code-block >}}

`targetingKey`(예: `user-123`)는 일관된 플래그 평가 및 백분율 기반 롤아웃에 사용되는 기본 식별자입니다. 일반적으로 사용자 ID, 세션 ID 또는 장치 ID입니다.

## 플래그 평가 텔레메트리 및 실험 참여 제어 {#control-flag-evaluation-telemetry-and-experiment-participation}

텔레메트리 옵트아웃에는 `dd-openfeature` 버전 `1.68.0` 이상이 필요합니다. Experimentation 옵트아웃에는 `dd-openfeature` 버전 `1.69.0` 이상이 필요합니다. 결합된 예시에는 `1.69.0` 이상이 필요합니다. 두 제어 항목은 독립적이며 기본적으로 비활성화되어 있습니다. 공유 동작은 [플래그 평가 및 Experimentation 옵트아웃][24]을 참조하세요.

공급자를 구성하기 전에 이러한 변수를 설정하세요.

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

시작 중에 공급자를 초기화하세요. 각 평가의 컨텍스트에 두 기본 설정을 모두 전달합니다.

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());

MutableContext context = new MutableContext("user-123")
    .add("dd_evaluation_telemetry_opt_out", true)
    .add("dd_experimentation_opt_out_at", "2026-10-30T12:00:00Z");
boolean enabled = api.getClient().getBooleanValue("new-checkout", false, context);
```

예시 타임스탬프를 주체의 저장된 기본 설정으로 바꾸세요. 선택한 설정에 대해 기존 구성 전달 및 Java Agent 요구 사항을 유지하세요.

프로그래밍 방식 구성에는 `new Provider.Options().enableEvaluationTelemetryOptOutParameter(true)` 및 `.experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)`를 사용합니다. `com.datadog.openfeature`에서 `ExperimentationOptOutMode` 항목을 가져옵니다. 명시적 옵션은 배포 설정을 재정의합니다. `DEFAULT`의 경우 배포 설정을 사용하고, `DISABLED`의 경우 이를 재정의합니다.

`future_experiments_only` 또는 `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY`를 사용하여 타임스탬프 이전에 활성화된 할당만 유지합니다. 유효하지 않은 주체 타임스탬프는 두 활성화 모드 모두에서 `INVALID_CONTEXT`와 함께 기본값을 반환합니다. 옵트아웃한 주체가 향후 실험 전용 모드를 사용하는 경우, 유효하지 않은 활성화 메타데이터는 영향을 받는 플래그에 대해 `PARSE_ERROR`을(를) 반환합니다.

텔레메트리 옵트아웃은 새로운 평가 이벤트 및 카운트, 평가 메트릭, 자동 플래그 스팬 주석을 억제합니다. 노출은 적격 할당에 대해 계속 활성화됩니다. 개별 요청에 대해 전역 컨텍스트를 업데이트하지 마세요. 텔레메트리를 재개하려면 불리언 `false`를 제공하거나 속성을 제거하세요. 실험을 다시 허용하려면 타임스탬프를 제거하세요. 상속된 컨텍스트 값이 적용되는 방법은 [서버 SDK 구성][25]을 참조하세요.

## 플래그 평가 {#evaluate-flags}

OpenFeature 클라이언트를 사용하여 기능 플래그를 평가하세요. 불리언, 문자열, 정수, 부동 소수점, 객체 등 모든 플래그 유형이 지원됩니다.

{{< tabs >}}
{{% tab "Boolean" %}}
{{< code-block lang="java" >}}
// Simple Boolean evaluation
boolean enabled = client.getBooleanValue("checkout.new", false, context);

if (enabled) {
    // New checkout flow
} else {
    // Old checkout flow
}

// Get detailed evaluation result
import dev.openfeature.sdk.FlagEvaluationDetails;

FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

logger.info("Value: {}", details.getValue());
logger.info("Variant: {}", details.getVariant());
logger.info("Reason: {}", details.getReason());
{{< /code-block >}}
{{% /tab %}}

{{% tab "스트링" %}}
{{< code-block lang="java" >}}
// Evaluate string flags (e.g., UI themes, API endpoints)
String theme = client.getStringValue("ui.theme", "light", context);

String apiEndpoint = client.getStringValue(
    "payment.api.endpoint",
    "https://api.example.com/v1",
    context
);
{{< /code-block >}}
{{% /tab %}}

{{% tab "숫자" %}}
{{< code-block lang="java" >}}
// Integer flags (e.g., limits, quotas)
int maxRetries = client.getIntegerValue("retries.max", 3, context);

// Double flags (e.g., thresholds, rates)
double discountRate = client.getDoubleValue("pricing.discount.rate", 0.0, context);
{{< /code-block >}}
{{% /tab %}}

{{% tab "객체" %}}
{{< code-block lang="java" >}}
import dev.openfeature.sdk.Value;

// Evaluate object/JSON flags for complex configuration
Value config = client.getObjectValue("ui.config", new Value(), context);

// Access structured data
if (config.isStructure()) {
    Value timeout = config.asStructure().getValue("timeout");
    Value endpoint = config.asStructure().getValue("endpoint");
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## 오류 처리 {#error-handling}

OpenFeature SDK는 기본값 패턴을 사용합니다. 어떤 이유로든 평가에 실패하면 제공한 기본값이 반환됩니다.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ErrorCode;

// Check evaluation details for errors
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("checkout.new", false, context);

if (details.getErrorCode() != null) {
    switch (details.getErrorCode()) {
        case FLAG_NOT_FOUND:
            logger.warn("Flag does not exist: {}", "checkout.new");
            break;
        case PROVIDER_NOT_READY:
            logger.warn("Provider not initialized yet");
            break;
        case TARGETING_KEY_MISSING:
            logger.warn("Evaluation context missing targeting key");
            break;
        case TYPE_MISMATCH:
            logger.error("Flag value type doesn't match requested type");
            break;
        default:
            logger.error("Evaluation error for flag: {}", "checkout.new", details.getErrorCode());
    }
}
{{< /code-block >}}

### 일반 오류 코드 {#common-error-codes}

| 오류 코드 | 설명 | 해결 방법 |
|------------|-------------|------------|
| `PROVIDER_NOT_READY` | 초기 구성을 수신하지 못함 | 공급자 초기화를 기다리거나 `setProviderAndWait()` |을 사용하세요.
| `FLAG_NOT_FOUND` | 구성에 플래그가 존재하지 않음 | 플래그 키를 확인하거나 Datadog UI에서 플래그를 생성하세요. |
| `TARGETING_KEY_MISSING` | 평가 컨텍스트에 타겟팅 키가 없음 | 컨텍스트 생성 시 타겟팅 키를 제공하세요. |
| `TYPE_MISMATCH` | 플래그 값을 요청된 유형으로 변환할 수 없음 | 플래그 유형에 맞는 올바른 평가 방법을 사용하세요. |
| `INVALID_CONTEXT` | 평가 컨텍스트가 null임 | 유효한 평가 컨텍스트를 제공하세요. |

## 고급 구성 {#advanced-configuration}

소스 선택 및 운영 설정에 대한 표준 참조로 [서버 SDK 구성 소스][9]를 사용하세요.

- 폴링, 요청 시간 초과 및 엔드포인트 설정을 포함하여 [Agentless 전송을 구성][12]
- 고급 테스트, 로컬 개발 또는 운영자가 관리하는 프록시에 대해 [사용자 지정 Agentless 엔드포인트를 사용][10]
- [Agent 전달 사용][13]에 따라 Remote Configuration을 통해 구성을 수신하세요.
- [기존 Remote Configuration 설정을 마이그레이션][11]하고 더 이상 사용되지 않는 `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` 설정을 제거
Agent 전달을 사용하는 경우 - [애플리케이션보다 먼저 Agent 시작][18]하세요.

독립형 공급자는 실험 노출 및 집계된 플래그 평가 이벤트를 Datadog으로 직접 보냅니다. 이 경로는 애플리케이션 `DD_API_KEY` 및 `DD_SITE` 설정을 사용합니다. `dd-java-agent`이 연결된 경우 Agentless 전달은 Datadog Agent 이벤트 프록시를 우선 사용하며, 직접 전달로 전환될 수 있습니다.

`feature_flag.evaluations` 메트릭은 [서버 측 플래그 평가 메트릭][8] 가이드의 별도 OTLP 설정을 사용합니다.

사용 가능한 그래프 작성에 대한 자세한 내용은 [Feature Flag 그래프](/feature_flags/concepts/flag_graphs/)를 참조하세요.

### 플래그 평가와 함께 추적 수집 {#collect-traces-with-flag-evaluations}

이 선택적 설정을 사용하여 플래그 변형별로 요청 오류 및 지연 시간을 검사하세요. [Java APM 추적][22]을 구성하고 추적이 Datadog에 도달하는지 확인합니다. `dd-java-agent` 1.69.0 이상을 사용합니다.

[APM 추적 보강][21]을 활성화하고 애플리케이션을 시작할 때 Java Agent를 로드합니다.

```bash
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

추적된 요청 중에 플래그를 평가합니다. SDK는 플래그 평가 데이터를 활성 추적의 루트 스팬에 첨부합니다. 애플리케이션의 기존 플래그 구성 소스를 유지합니다. 추적 및 보강을 위해 이를 변경할 필요는 없습니다.

[시작하기](#getting-started)의 최소 설정으로도 플래그를 수신하고 평가하기에 충분합니다. 추적을 수집하거나 평가를 첨부할 때 Java Agent를 추가합니다.

### Agent 전달 사용 {#use-agent-delivery}

Datadog Agent를 통해 플래그 구성을 수신하려면 `dd-openfeature` 및 `dd-java-agent` 버전 1.69.0 이상을 사용합니다. 이 설정에는 애플리케이션 JVM의 Java Agent와 별도의 Datadog Agent 서비스가 모두 필요합니다.

1. Agent 7.55 이상에 API 키와 Datadog 사이트를 설정하고 Remote Configuration을 활성화합니다. [Agent 전달 사용][13]을 참조하세요.
2. `-javaagent` JVM 옵션으로 `dd-java-agent`를 로드하고 `remote_config`을 선택합니다.

{{< code-block lang="bash" >}}
export DD_ENV='<YOUR_ENVIRONMENT>'
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config

java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
{{< /code-block >}}

Java Agent 설치 지침은 [JVM에 Java SDK 추가][20]를 참조하세요. 런타임이 Java 명령을 제어하는 경우 `-javaagent`을 통해 `JAVA_TOOL_OPTIONS`를 설정합니다.

3. [시작하기](#getting-started)에 표시된 대로 `com.datadog.openfeature.Provider`를 등록합니다.

Remote Configuration은 Agentless 전달로 자동 전환되지 않습니다. 기존 설치를 전환하려면 [기존 Remote Configuration 설정 마이그레이션][11]을 따르세요.

### 애플리케이션 종료 {#application-shutdown}

애플리케이션 종료 중에 `OpenFeatureAPI.getInstance().shutdown()`를 호출하여 폴링을 중지하고 보류 중인 이벤트를 플러시합니다. 공급자는 Java Agent 없이 실행될 때 JVM 종료 후크도 등록합니다.

### 사용자 지정 초기화 시간 초과 {#custom-initialization-timeout}

공급자가 초기 구성을 기다리는 시간을 구성합니다.

{{< code-block lang="java" >}}
import com.datadog.openfeature.Provider;
import java.util.concurrent.TimeUnit;

Provider.Options options = new Provider.Options()
    .initTimeout(10, TimeUnit.SECONDS);

api.setProviderAndWait(new Provider(options));
{{< /code-block >}}

### 구성 변경 이벤트 {#configuration-change-events}

선택한 구성 소스에서 업데이트를 수신하세요.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Flag configuration updated: {}", event.getMessage());
    // Optionally re-evaluate flags or trigger cache refresh
});
{{< /code-block >}}

공급자가 준비되면 새 플래그 구성을 수신할 때마다 `PROVIDER_CONFIGURATION_CHANGED`를 내보냅니다.

### 다중 클라이언트 {#multiple-clients}

명명된 클라이언트를 사용하여 도메인 또는 팀별로 컨텍스트와 플래그를 구성하세요.

{{< code-block lang="java" >}}
// Named clients share the same provider instance but can have different contexts
Client checkoutClient = api.getClient("checkout");
Client analyticsClient = api.getClient("analytics");

// Each client can have its own evaluation context
EvaluationContext checkoutContext = new MutableContext("session-abc");
EvaluationContext analyticsContext = new MutableContext("user-123");

boolean newCheckout = checkoutClient.getBooleanValue(
    "checkout.ui.new", false, checkoutContext
);

boolean enhancedAnalytics = analyticsClient.getBooleanValue(
    "analytics.enhanced", false, analyticsContext
);
{{< /code-block >}}

`Provider` 인스턴스는 전역적으로 공유됩니다. 클라이언트 이름은 구성 목적일 뿐이며 별도의 공급자 인스턴스를 생성하지 않습니다. 모든 클라이언트는 동일한 기본 Datadog 공급자 및 플래그 구성을 사용합니다.

## 자체 데이터 저장소에 노출 기록 {#record-exposures-in-your-own-data-store}

`com.datadog.openfeature.ExposureHook`를 사용하여 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 노출을 기록합니다. 이 후크는 플래그를 평가할 때마다 사용자 코드를 호출하고, 공급자가 Datadog에 노출을 기록할 때 사용하는 것과 동일한 노출 여부를 전달합니다. Datadog으로 노출 전송을 중지하려면 `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`를 설정하세요. [자체 데이터 저장소에 Feature Flag 노출 기록][19]을 참조하세요.

## 평가 텔레메트리 및 노출 구성 {#configure-evaluation-telemetry-and-exposures}

두 옵션 모두 기본적으로 활성화되어 있으며 구성한 공급자에만 적용됩니다.

| 공급자 옵션 | `false` |으로 설정된 경우
| --- | --- |
| `evaluationTelemetryEnabled` | 공급자는 플래그 평가 이벤트를 전송하지 않고, `feature_flag.evaluations` 메트릭을 기록하지 않으며, APM 스팬에 플래그 평가 데이터를 추가하지 않습니다. |
| `exposuresEnabled` | 공급자를 통한 평가는 노출로 기록되지 않습니다. 공급자는 Datadog에 노출을 전송하지 않으며 `ExposureHook`에도 노출을 보고하지 않습니다. 이러한 평가는 다른 공급자에 대한 노출 중복 제거에 포함되지 않습니다. |

두 옵션은 독립적입니다. 어느 쪽도 플래그 값이나 할당을 변경하지 않습니다. 공급자는 생성될 때 이를 읽습니다.

`Provider.Options`에서 옵션을 설정합니다.

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI.getInstance().setProviderAndWait(new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));
```

프로세스 전체를 제어하려면 다음 환경 변수를 사용합니다.

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`을 사용하면 Datadog으로 노출을 전송하지 않습니다. `exposuresEnabled`을 `false`로 설정한 경우와 달리, 노출 기록은 계속되며 `ExposureHook`에도 노출이 계속 전달됩니다.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` 플래그 평가 이벤트만 중지합니다.

### 이후 평가에서 노출 기록 {#record-the-exposure-at-a-later-evaluation}

일부 애플리케이션은 대상이 경험하기 전에 변형을 할당합니다. 예를 들어, 애플리케이션이 보낼 알림 버전을 선택하고, 대상이 알림을 열 때 해당 버전을 확인합니다. 이후 평가에서만 노출을 기록하려면, 두 옵션을 모두 `false`로 설정한 상태에서 자체 OpenFeature 도메인 아래에 두 번째 제공자를 등록하세요. 다른 모든 평가에 대해서는 기본 제공자를 유지하세요:

```java
import com.datadog.openfeature.Provider;
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.MutableContext;
import dev.openfeature.sdk.OpenFeatureAPI;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
api.setProviderAndWait("no-exposures", new Provider(new Provider.Options()
    .evaluationTelemetryEnabled(false)
    .exposuresEnabled(false)));

Client client = api.getClient();
Client noExposuresClient = api.getClient("no-exposures");

MutableContext user = new MutableContext("user-123");

// When sending the notification: the variant, with no exposure or evaluation telemetry.
String planned = noExposuresClient.getStringValue("digest-subject-line", "control", user);

// When the subject opens the notification: the same variant, and the exposure.
String seen = client.getStringValue("digest-subject-line", "control", user);
```

- 두 제공자 모두 동일한 플래그 구성을 사용하므로, 동일한 플래그, 타겟팅 키 및 속성에 대해 동일한 변형을 반환합니다.
- `no-exposures` 클라이언트를 통한 평가는 대상을 노출된 것으로 표시하지 않으므로, 기본 클라이언트를 통한 이후 평가는 여전히 노출을 기록합니다.
- 실험 결과는 기록된 노출만 집계합니다. 대상이 기본 제공자를 통한 평가 없이 변형을 경험하면, 해당 대상은 결과에서 누락됩니다. `no-exposures` 클라이언트는 노출을 기록하는 평가 이전에 수행되는 평가에만 사용하세요.
- 두 제공자 모두 프로세스 내에서 하나의 플래그 구성을 공유합니다. 두 번째 제공자는 구성을 다시 다운로드하지 않습니다.
- `experimentationOptOutMode`을 설정하는 경우, 두 제공자 모두에 동일한 값을 설정하세요.

## 모범 사례 {#best-practices}

### 조기 초기화 {#initialize-early}
애플리케이션 수명 주기에서 가능한 한 빨리(예: `main()` 또는 애플리케이션 시작 시) OpenFeature 공급자를 초기화하세요. 이렇게 하면 비즈니스 로직이 실행되기 전에 플래그가 준비되도록 할 수 있습니다.

### 의미 있는 기본값 사용 {#use-meaningful-default-values}
플래그 평가가 실패할 경우 안전한 동작을 유지할 수 있는 합리적인 기본값을 항상 제공하세요.

{{< code-block lang="java" >}}
// Good: Safe default that maintains current behavior
boolean useNewAlgorithm = client.getBooleanValue("algorithm.new", false, context);

// Good: Conservative default for limits
int rateLimit = client.getIntegerValue("rate.limit", 100, context);
{{< /code-block >}}

### 컨텍스트 한 번 생성 {#create-context-once}
요청/사용자/세션당 평가 컨텍스트를 한 번만 생성하고 모든 플래그 평가에 재사용하세요.

{{< code-block lang="java" >}}
// In a web filter or request handler
EvaluationContext userContext = new MutableContext(userId)
    .add("email", user.getEmail())
    .add("tier", user.getTier());

// Reuse context for all flags in this request
boolean featureA = client.getBooleanValue("feature.a", false, userContext);
boolean featureB = client.getBooleanValue("feature.b", false, userContext);
{{< /code-block >}}

모든 플래그 평가마다 평가 컨텍스트를 다시 빌드하면 불필요한 오버헤드가 추가됩니다. 요청 수명 주기 시작 시 컨텍스트를 한 번 생성한 다음, 이후의 모든 플래그 평가에 전달하세요.

### 초기화 실패 처리(선택 사항) {#handle-initialization-failures-optional}
애플리케이션이 기본 플래그 값으로 작동할 수 있는 경우 초기화 실패 처리를 고려해 보세요.

{{< code-block lang="java" >}}
try {
    api.setProviderAndWait(new Provider());
} catch (ProviderNotReadyError e) {
    // Log error and continue with defaults
    logger.warn("Feature flags not ready, using defaults", e);
    // Application will use default values for all flags
}
{{< /code-block >}}

기능 플래그가 애플리케이션 작동에 필수적인 경우, 예외를 전파하여 시작을 방지하세요.

### 일관된 타겟팅 키 사용 {#use-consistent-targeting-keys}
타겟팅 키로 일관되고 안정적인 식별자를 사용하세요.
- **좋은 예**: 사용자 ID, 세션 ID, 장치 ID
- **피해야 할 예**: 타임스탬프, 임의 값, 자주 변경되는 ID

### 플래그 평가 모니터링 {#monitor-flag-evaluation}
상세 평가 결과를 로깅 및 디버깅에 활용하세요.

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("feature.critical", false, context);

logger.info("Flag: {} | Value: {} | Variant: {} | Reason: {}",
    "feature.critical",
    details.getValue(),
    details.getVariant(),
    details.getReason()
);
{{< /code-block >}}

## 평가 이벤트 및 개인정보 보호 {#evaluation-events-and-privacy}

EVP 플래그 평가 이벤트에서 타겟팅 키 해싱 및 환경 제어 컨텍스트 수집을 위해 `dd-openfeature` 및 `dd-java-agent` 1.68.0 이상을 사용하세요. 이 이벤트는 기본적으로 활성화되어 있습니다. 이 이벤트 경로만 비활성화하려면 `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`를 설정하세요. 수집되는 데이터, 옵트아웃 범위 및 전달 요구 사항에 대해서는 [서버 측 평가 이벤트 및 개인정보 보호][23]를 참조하세요.

## 테스트 {#testing}

`com.datadog.openfeature.Provider`을 사용하여 전용 Datadog 환경에서 테스트하거나 OpenFeature의 `InMemoryProvider`을 사용하여 테스트에서 플래그 값을 제어하세요. 다음 예제에서는 오프라인 테스트에 `InMemoryProvider`을 사용합니다. 이는 `dd-openfeature`에 포함된 OpenFeature SDK 종속성으로 제공됩니다.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.Client;
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.providers.memory.Flag;
import dev.openfeature.sdk.providers.memory.InMemoryProvider;
import java.util.Map;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class CheckoutFlagTest {
    private Client client;

    @BeforeEach
    void setUp() {
        Map<String, Flag<?>> flags = Map.of(
            "new-checkout-flow", Flag.<Boolean>builder()
                .variant("on", true)
                .variant("off", false)
                .defaultVariant("on")
                .build(),
            "ui-theme", Flag.<String>builder()
                .variant("dark", "dark")
                .variant("light", "light")
                .defaultVariant("light")
                .build()
        );

        OpenFeatureAPI api = OpenFeatureAPI.getInstance();
        api.setProviderAndWait(new InMemoryProvider(flags));
        client = api.getClient();
    }

    @AfterEach
    void tearDown() {
        OpenFeatureAPI.getInstance().shutdown();
    }

    @Test
    void newCheckoutEnabledByDefault() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false));
    }

    @Test
    void missingFlagReturnsDefault() {
        assertFalse(client.getBooleanValue("does-not-exist", false));
    }
}
{{< /code-block >}}

`OpenFeatureAPI.getInstance()`는 싱글톤입니다. 항상 `@AfterEach`에서 `shutdown()`을 호출하세요(또는 동등한 작업 수행). 그렇지 않으면 공급자 상태가 테스트 클래스 간에 유출되어 불안정한 스위트가 발생합니다.

Spring Boot 테스트에서는 `InMemoryProvider`를 `@TestConfiguration` 빈을 통해 등록하거나 `@SpringBootTest` 클래스의 `@BeforeAll` 훅에서 등록하세요. OpenFeature API 싱글톤은 Spring 컨텍스트의 수명 동안 유지되므로 초기화는 한 번만 실행하면 됩니다.

## 문제 해결 {#troubleshooting}

**플래그 지정 플랫폼**에서 선택한 구성 소스를 거쳐 **Java SDK**로 이어지는 플래그 데이터 경로를 따르세요. Agentless와 Remote Configuration은 요구 사항이 다릅니다. 연결 문제를 해결하기 전에 활성 소스를 확인하세요.

### 1. 플래그 지정 플랫폼: 플래그 구성 확인 {#1-flagging-platform-verify-flag-configuration}

인프라를 확인하기 전에 플래그 자체가 올바르게 설정되었는지 확인하세요.

1. 플래그가 대상 환경에 대해 **활성화**되어 있으며 비활성화되어 있지 않습니다. 플래그는 각 환경에서 기본적으로 비활성화되어 있습니다.
2. 플래그가 **올바른 환경**(`DD_ENV`)을 대상으로 합니다. 플래그는 특정 서비스를 대상으로 하지 않으며, 활성화된 환경 내의 모든 서비스에 적용됩니다.
3. `DD_ENV` 값이 [{{< ui >}}Feature Flag Environments{{< /ui >}}][5]에 나타납니다. 환경에 아직 플래그 트래픽이 수신되지 않은 경우, 이 항목은 표시되지 않습니다.

### 2. 구성 소스 확인 {#2-verify-the-configuration-source}

#### Agentless 전달 {#agentless-delivery}

1. `dd-openfeature`가 버전 1.69.0 이상인지 확인합니다.
2. `DD_FEATURE_FLAGS_ENABLED`가 설정되지 않았거나 `true`로 설정되어 있는지 확인합니다.
3. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`가 설정되어 있는지, 또는 소스 및 레거시 제공자 설정이 설정되어 있지 않은지 확인합니다.
4. 애플리케이션 코드가 `com.datadog.openfeature.Provider`을 초기화하는지 확인합니다.
5. 애플리케이션 프로세스에 `DD_API_KEY` 및 올바른 `DD_ENV`가 있는지 확인합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`가 설정되어 있는지 확인합니다.
6. 애플리케이션이 Datadog으로 아웃바운드 HTTPS 요청을 보낼 수 있는지 확인합니다.
7. 디버그 로깅을 활성화하고 인증, 시간 초과 또는 잘못된 형식의 구성 메시지가 있는지 확인합니다.

#### Agent 전달 {#agent-delivery}

1. `dd-openfeature` 및 `dd-java-agent`가 버전 1.69.0 이상인지 확인합니다.
2. JVM이 `-javaagent`를 사용하여 `dd-java-agent`를 로드하는지 확인합니다.
3. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`가 설정되어 있는지 확인합니다.
4. `DD_FEATURE_FLAGS_ENABLED`가 설정되지 않았거나 `true`로 설정되어 있는지 확인합니다.
5. Agent 7.55 이상 버전이 실행 중이며 연결 가능한지 확인합니다. [애플리케이션 성능 모니터링(APM) 연결 오류][2]를 참조하세요.
6. Agent에서 Remote Configuration이 활성화되어 있는지 확인합니다. [Remote Configuration][1]을 참조하세요.
7. Agent에 유효한 API 키와 올바른 `DD_SITE`가 있는지 확인합니다.
8. `datadog-agent status`를 실행하고 Remote Configuration 섹션을 검토합니다. [Agent 명령][6]을 참조하세요.

### 3. SDK: Java SDK 상태 확인 {#3-sdk-verify-java-sdk-state}

#### 디버그 로깅 활성화 {#enable-debug-logging}

애플리케이션 로깅 구성에서 `com.datadog.openfeature`에 대한 DEBUG 로깅을 활성화합니다. Agentless 전달의 경우, 제공자 초기화 후에 구성 폴링이 시작되는지 확인합니다. 평가 진단도 활성화하려면 `DD_TRACE_DEBUG=true`을 설정합니다.

`remote_config` 사용 시 제공자는 Java 에이전트 연결이 필요합니다. 연결을 사용할 수 없는 경우, 평가는 `PROVIDER_NOT_READY`와 함께 호출자 기본값을 반환합니다. 제공자 등록만으로는 구성 전달이 확인되지 않습니다. 제공자는 Agentless 전달로 전환되지 않습니다.

#### 공급자 상태 변경 모니터링{#monitor-provider-state-changes}

공급자 수명 주기 전환을 관찰하려면 애플리케이션 시작 초기에 이벤트 리스너를 추가하세요. 이벤트 리스너는 초기화 후 연결 변경 사항을 탐지합니다.

{{< code-block lang="java" >}}
import dev.openfeature.sdk.ProviderEvent;

client.on(ProviderEvent.PROVIDER_READY, (event) -> {
    logger.info("Feature flag provider is ready");
});

client.on(ProviderEvent.PROVIDER_ERROR, (event) -> {
    logger.error("Feature flag provider error: {}", event.getMessage());
});

client.on(ProviderEvent.PROVIDER_STALE, (event) -> {
    logger.warn("Feature flag provider configuration is stale");
});

client.on(ProviderEvent.PROVIDER_CONFIGURATION_CHANGED, (event) -> {
    logger.info("Feature flag configuration updated");
});
{{< /code-block >}}

정상 작동 후 발생하는 `PROVIDER_ERROR` 또는 `PROVIDER_STALE` 이벤트는 선택한 구성 소스에 중단이 있음을 나타냅니다.

#### 공급자 준비 안 됨{#provider-not-ready}

공급자가 선택한 소스에서 첫 번째 구성을 받기 전에 플래그 평가를 시도하면 `PROVIDER_NOT_READY`가 반환됩니다.

일반적인 원인:

- **비동기 초기화**: `setProvider()`가 `setProviderAndWait()` 대신 사용되었습니다. 첫 번째 구성이 도착하기 전의 평가는 `PROVIDER_NOT_READY`를 반환합니다.
- **초기화 시간 초과**: `setProviderAndWait()`이 시간 초과(기본값 30초)되어 `ProviderNotReadyError`가 발생했으며, 이는 포착되었습니다. 애플리케이션은 첫 번째 구성을 기다리는 동안 플래그 평가를 계속합니다.

`PROVIDER_NOT_READY`가 폴링 및 초기화 간격 이후에도 지속되면 선택한 소스를 다시 확인하세요.

#### 플래그 평가 디버깅{#debug-flag-evaluations}

플래그가 예상치 못한 값을 반환하는 경우 `getBooleanValue()` 대신 `getBooleanDetails()`를 사용하세요. `Details` 변형은 공급자의 내부 상태를 노출하는 `FlagEvaluationDetails` 객체를 반환합니다.

{{< code-block lang="java" >}}
FlagEvaluationDetails<Boolean> details =
    client.getBooleanDetails("your.flag.key", false, context);

logger.info("Flag evaluation details: value={}, variant={}, reason={}, errorCode={}",
    details.getValue(),
    details.getVariant(),
    details.getReason(),
    details.getErrorCode());
{{< /code-block >}}

공급자가 특정 결과를 반환한 이유를 이해하려면 `reason` 및 `errorCode`를 검토하세요.

#### 유형 불일치 오류 {#type-mismatch-errors}

평가 메서드가 플래그의 구성된 유형과 일치하지 않을 때 `TYPE_MISMATCH`가 반환됩니다. `getBooleanValue()`, `getStringValue()`, `getIntegerValue()`, `getDoubleValue()` 등 각 플래그 유형에 맞는 올바른 메서드를 사용하세요.

### 4. 플래깅 플랫폼: Datadog에 데이터가 나타나는지 확인 {#4-flagging-platform-verify-data-appears-in-datadog}

<div class="alert alert-warning">지원되는 텔레메트리 경로가 구성되지 않은 경우, Java는 노출 이벤트 또는 <code>feature_flag.evaluations</code> 메트릭을 내보내지 않습니다. 이러한 이벤트가 없다고 해서 구성 로드나 로컬 평가가 실패한 것은 아닙니다.</div>

#### 플래그 평가 메트릭 {#flag-evaluation-metrics}

플래그 평가 횟수는 Datadog에 플래그 키, 결과 변형, 평가 이유로 태그가 지정된 `feature_flag.evaluations` 카운터 메트릭으로 나타납니다. 전체 설정 가이드 및 문제 해결 단계는 <a href="/feature_flags/guide/server_flag_evaluation_metrics/">서버 측 플래그 평가 메트릭 설정</a>을 참조하세요.

#### 실험 노출 {#experiment-exposures}

선택한 구성 경로가 노출을 지원하는 경우, 노출은 실험과 관련된 플래그에 대해서만 나타납니다. 표준 기능 플래그는 노출 이벤트를 생성하지 않습니다. 노출이 누락된 경우:

1. Datadog UI에서 플래그가 실험과 연결되어 있는지 확인합니다.
2. 독립형 Agentless 전달 방식을 사용하는 경우, 애플리케이션 API 키, 사이트 및 아웃바운드 HTTPS 연결을 확인합니다. Agent 이벤트 프록시를 사용하는 경우, Agent 연결을 확인합니다.
3. Agent 전달 방식을 사용하는 경우, 애플리케이션이 시작될 때 Agent를 사용할 수 있었는지 확인합니다. 그렇지 않은 경우 애플리케이션을 다시 시작합니다. [Agent 가용성][18]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/remote_configuration/
[2]: /ko/tracing/troubleshooting/connection_errors/
[3]: /ko/agent/troubleshooting/site/
[5]: https://app.datadoghq.com/feature-flags/settings/environments
[6]: /ko/agent/configuration/agent-commands/
[7]: /ko/account_management/api-app-keys/#api-keys
[8]: /ko/feature_flags/guide/server_flag_evaluation_metrics/
[9]: /ko/feature_flags/concepts/configuration_sources/
[10]: /ko/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[11]: /ko/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[12]: /ko/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[13]: /ko/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[14]: /ko/getting_started/site/
[18]: /ko/feature_flags/concepts/configuration_sources/#agent-availability
[19]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/
[20]: /ko/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[21]: /ko/feature_flags/guide/apm_trace_enrichment/
[22]: /ko/tracing/trace_collection/dd_libraries/java/
[23]: /ko/feature_flags/guide/server_evaluation_events/
[24]: /ko/feature_flags/concepts/opt_out/
[25]: /ko/feature_flags/concepts/opt_out/#configure-server-sdks