## 자동 오류 보고 {% #automated-error-reporting %}

크래시(Linux/macOS의 `SIGSEGV`/`SIGABRT` 또는 Windows의 구조적 예외 등)를 보고하려면 코어를 시작하기 전에 `CrashReporting` 기능을 등록합니다.

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"

datadog::CoreConfig config("<client_token>", "<service_name>", "<environment>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
auto crash_reporting = datadog::CrashReporting::Register(core);

datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

core->Start();
```
{% /tab %}
{% tab label="C (FFI)" %}

```c
#include "datadog.h"

dd_core_config_t* config =
    dd_core_config_create("<client_token>", "<service_name>", "<environment>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);
dd_core_config_destroy(config);
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, NULL);

dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);
dd_rum_config_destroy(rum_config);

dd_core_start(core);
```
{% /tab %}
{% /tabs %}

### 크래시 보고 모드 {% #crash-reporting-modes %}

크래시 보고 모드는 `DD_CRASH_MODE` CMake 변수를 사용하여 빌드 시점에 설정됩니다.

#### 인프로세스(기본값) {% #in-process-default %}

기본 모드 `inprocess`에서는 크래시가 발생한 스레드의 스택 트레이스를 캡처하여 다음 실행 시 업로드할 수 있도록 로컬에 저장합니다.

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Linux 및 macOS에서 정확한 스택 트레이스를 얻으려면 `-fno-omit-frame-pointer` 옵션을 사용하여 애플리케이션을 컴파일합니다. 인프로세스 핸들러는 프레임 포인터를 사용하여 호출 스택을 탐색하며, 이 플래그가 없으면 스택 트레이스가 불완전하거나 부정확할 수 있습니다.

#### 비활성화(noop) {% #disabled-noop %}

코드에서 API 호출을 제거하지 않고 크래시 보고를 완전히 비활성화하려면 `DD_CRASH_MODE` 값을 `noop`로 설정합니다.

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

## 수동 오류 보고 {% #manual-error-reporting %}

`AddError`을 사용하여 현재 뷰의 컨텍스트에서 사용자 지정 오류를 보고합니다. `source` 필드는 오류의 발생 위치를 분류하며, 애플리케이션 코드의 버그에는 `Source`, 연결 문제에는 `Network`, 그 밖의 일반적인 오류에는 `Custom` 값을 사용합니다. `type` 및 `stack_trace` 매개변수는 선택 사항입니다.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddError(datadog::RumErrorSource::Source,
              "Failed to deserialize save data",
              "SerializationError");
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_add_error(rum, DD_RUM_ERROR_SOURCE_SOURCE,
                 "Failed to deserialize save data",
                 "SerializationError", NULL, NULL);
```

{% /tab %}
{% /tabs %}

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

## 난독화가 해제된 스택 트레이스를 위한 디버그 기호 업로드 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

크래시 보고서에는 원시 메모리 주소가 포함되어 있습니다. 사람이 읽을 수 있는 함수 이름과 줄 번호를 얻으려면 애플리케이션 빌드 시 생성된 디버그 기호를 Datadog에 업로드합니다.

1. 디버그 기호를 활성화하여 애플리케이션을 빌드합니다.
2. 배포하는 각 빌드의 기호 파일을 업로드하려면 [{% ui %}RUM Debug Symbols{% /ui %}][2] 페이지의 인앱 지침을 따릅니다.
3. 업로드가 완료되면 Datadog이 새로 수신한 크래시 보고서를 해당 기호와 자동으로 연결합니다.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=cpp#error
[2]: https://app.datadoghq.com/source-code/setup/rum
