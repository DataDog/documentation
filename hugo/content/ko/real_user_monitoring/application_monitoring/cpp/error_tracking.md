---
description: C 및 C++ 애플리케이션을 위한 Error Tracking을 설정하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: 설명서
  text: 탐색기에서 Error Tracking 데이터 시각화
- link: https://www.datadoghq.com/blog/monitor-native-apps-datadog-rum/
  tag: 블로그
  text: Datadog RUM으로 C 및 C++ 애플리케이션 모니터링
title: C / C++ 크래시 보고 및 Error Tracking
---
## 개요 {#overview}

C 및 C++ 애플리케이션에 대한 크래시 보고를 활성화하여 [Error Tracking][1]에서 크래시를 확인하고, 분류하고, 디버깅하세요. Linux 및 macOS에서 C++ SDK는 처리되지 않은 신호(예: `SIGSEGV` 및 `SIGABRT`)를 캡처합니다. Windows에서는 처리되지 않은 구조적 예외를 캡처합니다. 두 경우 모두 SDK는 크래시가 발생한 스레드의 스택 트레이스가 포함된 크래시 보고서를 다음 애플리케이션 실행 시 업로드할 수 있도록 로컬에 저장합니다.

크래시 보고서는 [Error Tracking][1]에 표시되며, 중복이 제거되고 이슈로 그룹화되어 영향이 가장 큰 크래시의 우선순위를 지정하고 해결하는 데 도움이 됩니다.

## 설정 {#setup}

RUM C++ SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [RUM C++ 설정 설명서][3]를 참조하세요.

크래시 보고를 활성화하려면 [오류 및 크래시 추적][6]을 참조하세요.

### 크래시 보고 모드 {#crash-reporting-modes}

크래시 보고 모드는 `DD_CRASH_MODE` CMake 변수를 사용하여 빌드 시점에 설정됩니다.

#### 인프로세스(기본값) {#in-process-default}

기본 모드인 `inprocess`는 크래시가 발생한 스레드의 스택 트레이스를 캡처하여 다음 실행 시 업로드할 수 있도록 로컬에 저장합니다.

```cmake
set(DD_CRASH_MODE "inprocess" CACHE STRING "")
```

Linux 및 macOS에서 정확한 스택 트레이스를 얻으려면 `-fno-omit-frame-pointer` 옵션으로 애플리케이션을 컴파일하세요. 인프로세스 핸들러는 프레임 포인터를 사용하여 호출 스택을 탐색하며, 이 플래그가 없으면 스택 트레이스가 불완전하거나 부정확할 수 있습니다.

<!--CRASHPAD--
#### Crashpad {#crashpad}

Crashpad는 인프로세스 핸들러보다 더 강력한 크래시 캡처 기능을 제공하는 아웃오브프로세스 크래시 핸들러입니다. 별도의 실행 파일로 실행되므로 스택 오버플로 또는 힙 손상으로 인한 크래시와 같이 인프로세스 핸들러가 보고할 수 없는 크래시도 보고할 수 있습니다.

Crashpad는 C++20을 요구하며(기본 `inprocess` 모드는 C++17만 요구함), `crashpad_handler` 실행 파일은 애플리케이션과 함께 배포되어야 합니다. 배포 지침은 [고급 빌드 구성][5]을 참조하세요.

Crashpad를 활성화하려면 `DD_CRASH_MODE=crashpad`를 설정하고 C++20을 사용하도록 프로젝트를 구성하세요.

```cmake
set(DD_CRASH_MODE "crashpad" CACHE STRING "")
set(CMAKE_CXX_STANDARD 20)
```

기본적으로 SDK는 애플리케이션 바이너리와 동일한 디렉터리에서 `crashpad_handler`를 찾습니다. 다른 위치를 지정하려면 `SetHandlerExePath()` (C++) 또는 `dd_crash_reporting_config_set_handler_exe_path()` (C)를 사용하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CrashReportingConfig crash_config;
crash_config.SetHandlerExePath("/path/to/crashpad_handler");
auto crash_reporting = datadog::CrashReporting::Register(core, crash_config);
```

{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_crash_reporting_config_t* crash_config = dd_crash_reporting_config_create();
dd_crash_reporting_config_set_handler_exe_path(crash_config, "/path/to/crashpad_handler");
dd_crash_reporting_t* crash_reporting = dd_crash_reporting_init(core, crash_config);
dd_crash_reporting_config_destroy(crash_config);
```

{{% /tab %}}
{{< /tabs >}}
--CRASHPAD-->

#### 비활성화됨 (noop) {#disabled-noop}

코드에서 API 호출을 제거하지 않고 크래시 보고를 완전히 비활성화하려면 `DD_CRASH_MODE`를 `noop`로 설정하세요.

```cmake
set(DD_CRASH_MODE "noop" CACHE STRING "")
```

### 심볼화 {#symbolication}

크래시 보고서에서 사람이 읽을 수 있는 함수 이름과 줄 번호를 확인하려면 애플리케이션의 디버그 심볼을 Datadog에 업로드하세요. 설정 지침은 [RUM 디버그 심볼][4]을 참조하세요.

## 구현 테스트 {#test-your-implementation}

크래시 보고가 작동하는지 확인하려면 다음을 수행하세요.

1. 크래시 보고가 활성화된 상태로 애플리케이션을 실행하세요.
2. 크래시를 유발하세요. 가장 간단한 방법은 직접 시스템 호출을 사용하는 것입니다.

{{< tabs >}}
{{% tab "POSIX" %}}

```cpp
#include <signal.h>
raise(SIGSEGV);
```
{{% /tab %}}
{{% tab "Windows" %}}

```c
#include <windows.h>
RaiseException(EXCEPTION_ACCESS_VIOLATION, 0, 0, NULL);
```
{{% /tab %}}
{{< /tabs >}}

3. 애플리케이션을 다시 시작하세요. 크래시 보고서는 다음 실행 시 업로드됩니다.
4. 몇 초 후 Datadog의 [Error Tracking][1]으로 이동하여 크래시 보고서가 나타나는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ko/real_user_monitoring/setup/install/?platform=cpp
[4]: https://app.datadoghq.com/source-code/setup/rum
[5]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp