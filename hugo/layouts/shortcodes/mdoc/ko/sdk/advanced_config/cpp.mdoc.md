<!--
This partial contains advanced configuration instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

C++ SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][1]을 따르거나 [RUM C++ 설정 설명서][2]를 참조하세요.

## 작업 추적 {% #track-operations %}

작업을 사용하면 여러 뷰에 걸쳐 있을 수 있는 다단계 워크플로(예: 로그인, 결제, 파일 업로드)를 측정할 수 있습니다. SDK는 작업이 시작되고 끝날 때 이벤트를 전송하며, Datadog은 이를 소요 시간 및 성공률 메트릭으로 집계합니다.

{% alert level="info" %}
작업 API는 현재 미리 보기 상태이며 향후 릴리스에서 변경될 수 있습니다.
{% /alert %}

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StartOperation("user_login");

if (login_succeeded) {
    rum->SucceedOperation("user_login");
} else {
    rum->FailOperation("user_login", datadog::RumOperationFailureReason::Error);
}
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_start_operation(rum, "user_login", NULL, NULL);

if (login_succeeded) {
    dd_rum_succeed_operation(rum, "user_login", NULL, NULL);
} else {
    dd_rum_fail_operation(rum, "user_login", DD_RUM_FAILURE_REASON_ERROR, NULL, NULL);
}
```

{% /tab %}
{% /tabs %}

자세한 내용은 [작업 모니터링][3]을 참조하세요.

## 진단 로깅 {% #diagnostic-logging %}

기본적으로 SDK는 `stderr`에 경고와 오류를 출력합니다. 임계값과 핸들러 모두 구성 가능합니다.

**임계값**은 어떤 심각도 수준이 전송될지 제어합니다. 임계값 미만의 수준은 별도 알림 없이 무시됩니다.

{% tabs %}
{% tab label="C++" %}

```cpp
// Emit all messages (debug, status, warning, error)
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);

// Emit only errors
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Error);
```

{% /tab %}
{% tab label="C" %}

```c
/* Emit all messages (debug, status, warning, error) */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);

/* Emit only errors */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_ERROR);
```

{% /tab %}
{% /tabs %}

**핸들러**는 메시지가 전송될 때 수행할 작업을 제어합니다. SDK 메시지를 자체 로깅 시스템으로 라우팅하려면 콜백을 제공하세요. 메시지의 `text` 필드는 핸들러 호출 중에만 유효하므로, 영구적으로 저장해야 하는 경우 복사해 두세요.

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticHandler([&](const datadog::DiagnosticMessage& message) {
    my_logger.write(message.text);
});

// Pass nullptr to suppress all diagnostic output
config.SetDiagnosticHandler(nullptr);
```

{% /tab %}
{% tab label="C" %}

```c
void my_handler(const dd_diagnostic_message_t* message, void* userdata) {
    my_logger_t* logger = (my_logger_t*)userdata;
    my_logger_write(logger, message->text);
}

/* Wire up the handler and supply a context pointer */
dd_core_config_set_diagnostic_handler(config, my_handler);
dd_core_config_set_diagnostic_handler_userdata(config, &my_logger);

/* Pass NULL to suppress all diagnostic output */
dd_core_config_set_diagnostic_handler(config, NULL);
```

{% /tab %}
{% /tabs %}

## 애플리케이션 저장소 경로 {% #application-storage-path %}

{% alert level="warning" %}
구성하는 저장소 경로는 애플리케이션에서 독점적으로 사용하는 디렉터리여야 합니다. SDK는 해당 위치에 생성하는 `.datadog/` 하위 디렉터리에 대한 소유권을 가지며, 정상 작동 중에 그 안의 파일을 자유롭게 생성하고 삭제합니다.
{% /alert %}

`SetApplicationStoragePath`을 호출하지 않으면 SDK는 기본적으로 현재 작업 디렉터리를 사용합니다. 이는 권장되지 않으며, 경로가 명시적으로 구성되지 않은 경우 SDK는 시작 시 진단 경고를 보냅니다.

현재 작업 디렉터리를 사용하고 경고를 표시하지 않으려면 `"."`을 명시적으로 전달하세요.

{% tabs %}
{% tab label="C++" %}

```cpp
// Recommended: use a dedicated directory owned by your application
config.SetApplicationStoragePath("/var/data/myapp");

// Accepted: explicitly use the current working directory
config.SetApplicationStoragePath(".");
```

{% /tab %}
{% tab label="C" %}

```c
/* Recommended: use a dedicated directory owned by your application */
dd_core_config_set_application_storage_path(config, "/var/data/myapp");

/* Accepted: explicitly use the current working directory */
dd_core_config_set_application_storage_path(config, ".");
```

{% /tab %}
{% /tabs %}

## SDK 구성 참조 {% #sdk-configuration-reference %}

### 필수 파라미터 {% #required-parameters %}

SDK를 초기화하려면 다음 파라미터가 필요합니다. 처음 세 개는 `CoreConfig`에 전달되고, `application_id`은 `RumConfig`에 전달됩니다.

| 파라미터 | 설명 |
| --- | --- |
| `client_token` | RUM 애플리케이션과 연결된 클라이언트 토큰입니다. |
| `service` | 통합 서비스 태깅에 사용되는 애플리케이션 또는 서비스 이름입니다. |
| `env` | 배포 환경(예: `prod` 또는 `staging`)입니다. |
| `application_id` | RUM 애플리케이션의 ID입니다. |

### 추가 파라미터 {% #additional-parameters %}

`CoreConfig`은 다음 선택적 파라미터를 허용합니다.

| 파라미터 | 설명 |
| --- | --- |
| `version` | 애플리케이션 버전 문자열로, 릴리스별로 세션을 필터링하고 버전 간 오류율을 추적하는 데 사용됩니다. `SetVersion()`로 설정합니다. |
| `variant` | 빌드 플레이버 또는 구성(예: `free` 또는 `pro`)입니다. 모든 이벤트에 메타데이터로 첨부됩니다. |
| `site` | 조직의 Datadog 데이터 센터입니다. 기본값은 `us1`입니다. 사용 가능한 값은 [Datadog 사이트 시작하기][4]를 참조하세요. |

### 업로드 튜닝 {% #upload-tuning %}

이 파라미터들은 SDK가 이벤트 데이터를 일괄 처리하고 업로드하는 방식을 제어합니다. 기본값은 대부분의 애플리케이션에 적합하며, 리소스가 제한된 환경에 맞추거나 업로드 지연 시간을 조정하려면 값을 변경하세요.

| 매개변수 | 옵션 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `batch_size` | `Small`, `Medium`, `Large` | `Medium` | 이벤트 배치가 업로드 준비 상태로 간주되는 시점을 제어합니다. 배치 크기가 작으면 더 빈번하고 작은 HTTP 요청이 생성되며, 배치 크기가 크면 더 적고 큰 요청이 생성됩니다. |
| `upload_frequency` | `Frequent`, `Average`, `Rare` | `Average` | 업로드 주기가 시작되는 빈도를 제어합니다. 주기가 빈번할수록 이벤트가 기록된 시점과 Datadog으로 전송되는 시점 사이의 시간이 단축됩니다. |
| `batch_processing_level` | `Low`, `Medium`, `High` | `Medium` | 단일 업로드 주기에서 처리되는 최대 배치 수입니다. 값이 높을수록 처리량은 증가하지만 HTTP 요청이 급증할 수 있습니다. |

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetBatchSize(datadog::BatchSize::Small);
config.SetUploadFrequency(datadog::UploadFrequency::Frequent);
config.SetBatchProcessingLevel(datadog::BatchProcessingLevel::High);
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_batch_size(config, DD_BATCH_SIZE_SMALL);
dd_core_config_set_upload_frequency(config, DD_UPLOAD_FREQUENCY_FREQUENT);
dd_core_config_set_batch_processing_level(config, DD_BATCH_PROCESSING_LEVEL_HIGH);
```

{% /tab %}
{% /tabs %}

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 컨텍스트, 사용자 정보 등을 추가하려면 [RUM 데이터 보강][5]을 참조하세요.

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ko/real_user_monitoring/setup/install/?platform=cpp
[3]: /ko/real_user_monitoring/track_critical_operations/
[4]: /ko/getting_started/site/
[5]: /ko/real_user_monitoring/enrich_rum_data/
