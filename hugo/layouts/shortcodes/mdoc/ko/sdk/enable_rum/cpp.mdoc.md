<!--
This partial contains instructions for enabling RUM with the C++ SDK.
-->

[C++ SDK를 초기화](/real_user_monitoring/setup/install/)한 후, RUM 기능을 등록하고 `Start()`을 호출하여 RUM 모듈을 활성화하고 데이터 전송을 시작합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure and register RUM
datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

// Start the core to begin collecting and uploading data
core->Start();
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure and register RUM */
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);

/* RUM keeps its own copy of the config, so destroy the config after registering RUM */
dd_rum_config_destroy(rum_config);

/* Start the core to begin collecting and uploading data */
dd_core_start(core);
```

**참고**: C API는 명시적인 정리가 필요합니다.

```c
/* Free all resources when finished */
dd_rum_destroy(rum);
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

C++ SDK는 애플리케이션을 자동으로 계측하지 않습니다. RUM이 등록되면 RUM API를 사용하여 뷰, 작업, 리소스 및 오류를 기록합니다.

### 진단 출력 확인 {% #check-diagnostic-output %}

기본적으로 SDK는 진단 경고와 오류를 `stderr`에 로그로 기록합니다. SDK가 데이터를 전송하고 있는지 확인하려면 `CoreConfig`에서 이 출력의 상세 수준을 높입니다.

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);
```
{% /tab %}
{% /tabs %}

SDK가 올바르게 구성되고 추적 동의가 부여되면 주기적인 콘솔 출력이 표시되어야 합니다. 다음과 같은 출력은 SDK가 데이터를 업로드하고 있음을 나타냅니다.

```
[DATADOG DEBUG] Initiating HTTP request
[DATADOG DEBUG] Batch upload OK; will delete and continue this upload cycle
[DATADOG STATUS] Upload cycle finished with all uploads successful
[DATADOG DEBUG] Scheduled next upload cycle for feature
```

**참고**: Release용으로 빌드하기 전에 진단 임계값 변경 사항을 되돌립니다. 진단 로깅에 대한 자세한 내용은 [고급 구성][1]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#diagnostic-logging
