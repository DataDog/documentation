---
description: Datadog C++ SDK를 사용하여 C 및 C++ 애플리케이션에서 로그를 수집하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: 소스 코드
  text: dd-sdk-cpp의 소스 코드
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
site_support_id: cpp_log_collection
title: C / C++ Log Collection
---
## 개요 {#overview}

[Datadog의 `dd-sdk-cpp` 라이브러리][1]를 사용하여 C 및 C++ 애플리케이션에서 Datadog으로 로그를 전송하고 다음 기능을 사용하세요.

* 로그를 기본적으로 JSON 형식으로 Datadog에 전송하세요.
* 전송하는 각 로그에 사용자 지정 속성을 추가하세요.
* 실제 클라이언트 IP 주소를 기록하세요.
* 자동 일괄 포스트를 사용해 네트워크 사용량 최적화

## 설정 {#setup}

1. 빌드 시스템에서 C++ SDK를 종속성으로 선언하여 추가하세요.

{{< tabs >}}
{{% tab "CMake (FetchContent)" %}}

CMake의 `FetchContent` 모듈을 사용하면 소스에서 SDK를 다운로드하고 빌드하므로 바이너리 호환성이 보장되며 빌드 구성을 완벽하게 제어할 수 있습니다.

프로젝트의 `CMakeLists.txt`에서 CMake의 `FetchContent` 모듈을 사용하여 SDK를 프로젝트의 일부로 다운로드하고 빌드하세요.

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

`<version>`을 SDK의 [GitHub Releases][4]에 있는 릴리스 태그(예: `0.3.0`)로 바꾸거나 선택한 릴리스의 전체 커밋 SHA를 사용하세요.

애플리케이션의 종속성으로 SDK를 추가하려면 해당 CMake 타겟을 `datadog_enable()`에 전달하세요.

```cmake
datadog_enable(my-app)
```

CMake 설정에 대한 자세한 내용은 [고급 빌드 구성][5]을 참조하세요.

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "CMake (find_package)" %}}

CMake를 사용하지만 사전 컴파일된 SDK 바이너리를 선호하는 경우 CMake의 `find_package()` 명령을 사용하세요.

- SDK의 [GitHub Releases][4]에서 플랫폼용 릴리스 아카이브를 다운로드한 다음 프로젝트의 디렉터리(예: `external/datadog-sdk/`)에 압축을 푸세요.
- `CMakeLists.txt`에서 해당 디렉터리를 `CMAKE_PREFIX_PATH`에 추가하고 `find_package`을 호출하세요.

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

애플리케이션의 종속성으로 SDK를 추가하려면 해당 CMake 타겟을 `datadog_enable()`에 전달하세요.

```cmake
datadog_enable(my-app)
```

CMake 설정에 대한 자세한 내용은 [고급 빌드 구성][5]을 참조하세요.

[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{% tab "기타 빌드 시스템" %}}

CMake를 사용하지 않는 경우 사전 컴파일된 바이너리를 다운로드하거나 소스에서 SDK를 빌드하세요. 그런 다음 컴파일러와 링커가 적절한 헤더와 라이브러리를 가리키도록 설정하세요. 예를 들어, `Makefile`에서는 다음과 같습니다.

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

빌드 구성에 대한 자세한 내용은 [고급 빌드 구성][5]을 참조하세요.

[5]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration

{{% /tab %}}
{{< /tabs >}}

2. 애플리케이션 컨텍스트와 [Datadog 클라이언트 토큰][2]을 사용하여 Datadog SDK를 초기화하세요. 보안상의 이유로 클라이언트 토큰을 사용해야 합니다. [Datadog API 키][3]로 `dd-sdk-cpp` 라이브러리를 구성하면 해당 키가 애플리케이션 바이너리를 통해 클라이언트 측에 노출되기 때문입니다.

클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][2]를 참조하세요.

애플리케이션 코드에 적절한 SDK 헤더를 포함하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
#include "datadog.hpp"
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
#include "datadog.h"
```
{{% /tab %}}
{{< /tabs >}}

애플리케이션 시작 시퀀스에서 가능한 한 빨리 `Core`을 생성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::CoreConfig config("<client_token>", "<service>", "<env>");
config.SetApplicationStoragePath("<app-storage-dir>");
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

C API는 명시적인 정리가 필요합니다.

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

{{< site-region region="us3" >}}
#### Datadog 사이트 구성 {#configure-datadog-site}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us3);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-1}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us5);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-2}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::eu1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-3}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap1);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-4}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::ap2);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-5}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
#### Datadog 사이트 구성 {#configure-datadog-site-6}

`SetSite`을 사용하여 SDK를 Datadog 사이트에 맞게 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

`<app-storage-dir>`은 애플리케이션에서 독점적으로 사용하는 기존 디렉터리여야 합니다. SDK는 그 안에 `.datadog/` 하위 디렉터리를 생성하여 모든 임시 데이터를 저장합니다.

GDPR 규정 준수를 위해 SDK는 초기화 시 추적 동의 값이 필요합니다. 추적 동의는 다음 값 중 하나를 선택할 수 있습니다.

- `Pending`: SDK가 데이터 수집 및 로컬 저장을 시작하지만, Datadog으로 전송하지는 않습니다. SDK는 새 추적 동의 값을 기다린 후 저장된 데이터를 어떻게 처리할지 결정합니다.
- `Granted`: SDK가 보류 중인 모든 데이터와 향후 데이터를 Datadog으로 전송합니다.
- `NotGranted`: SDK가 보류 중인 모든 데이터를 삭제하고 더 이상 데이터를 수집하지 않습니다.

SDK 초기화 후 추적 동의를 업데이트하려면:

{{< tabs >}}
{{% tab "C++" %}}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{{% /tab %}}
{{< /tabs >}}

기타 SDK 구성 옵션에 대한 자세한 내용은 [고급 구성][6]을 참조하세요.

3. 로깅 기능을 활성화하고 SDK를 시작하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logging = datadog::Logging::Register(core);
core->Start();
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_t* logging = dd_logging_init(core);
dd_core_start(core);
```

C API는 명시적인 정리가 필요합니다.

```c
/* Free all resources when finished */
dd_logging_destroy(logging);
dd_core_destroy(core);
```
{{% /tab %}}
{{< /tabs >}}

4. `Logger`을 생성하고 구성하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
auto logger = logging->CreateLogger(
    datadog::LoggerConfig()
        .SetName("<logger_name>")
        .SetRemoteLogThreshold(datadog::LogLevel::Info)
);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_config_t* logger_config = dd_logger_config_create();
dd_logger_config_set_name(logger_config, "<logger_name>");
dd_logger_config_set_remote_log_threshold(logger_config, DD_LOG_LEVEL_INFO);
dd_logger_t* logger = dd_logger_create(logging, logger_config);

/* The logger keeps its own copy of the config, so destroy the config after creating the logger */
dd_logger_config_destroy(logger_config);
```

C API는 명시적인 정리가 필요합니다.

```c
/* Free the logger when finished */
dd_logger_destroy(logger);
```
{{% /tab %}}
{{< /tabs >}}

5. 다음 메서드 중 하나를 사용하여 Datadog에 사용자 지정 로그 항목을 전송하세요.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
logger->Debug("A debug message.");
logger->Info("Some relevant information.");
logger->Notice("Have you noticed?");
logger->Warn("An important warning.");
logger->Error("An error occurred!");
logger->Critical("Something critical happened!");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_debug(logger, "A debug message.", NULL, NULL);
dd_logger_info(logger, "Some relevant information.", NULL, NULL);
dd_logger_notice(logger, "Have you noticed?", NULL, NULL);
dd_logger_warn(logger, "An important warning.", NULL, NULL);
dd_logger_error(logger, "An error occurred!", NULL, NULL);
dd_logger_critical(logger, "Something critical happened!", NULL, NULL);
```
{{% /tab %}}
{{< /tabs >}}

6. (선택 사항) `LogError`을 사용하여 로그 항목에 오류 컨텍스트를 첨부하세요. 이는 진단 메시지와 함께 포착된 오류나 예외를 기록하는 데 유용합니다. `LogError`에는 `message`, `kind`, `stack`의 세 가지 선택적 필드가 있습니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::LogError err;
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
logger->Error("Failed to fetch config", err);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_log_error_t err = {0};
err.message = "connection timed out";
err.kind    = "NetworkError";
err.stack   = "<stack trace>";
dd_logger_error(logger, "Failed to fetch config", &err, NULL);
```

모든 `dd_log_error_t` 필드는 선택 사항입니다. 사용하지 않는 필드는 `NULL`로 설정하세요.
{{% /tab %}}
{{< /tabs >}}

7. (선택 사항) 로그 메시지와 함께 속성을 제공하여 전송된 로그에 컨텍스트를 추가하세요. 속성은 객체로 전달되어야 하며, 각 명명된 속성은 결과 로그 이벤트에 포함됩니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
datadog::Attribute attrs = datadog::Attribute::Object(1);
attrs.SetObjectProperty("context", datadog::Attribute::String("onboarding flow"));
logger->Info("Clicked OK", {}, attrs);
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t attrs = dd_attribute_object(1);
dd_attribute_t context = dd_attribute_string("onboarding flow");
dd_attribute_object_property_set(&attrs, "context", &context);
dd_attribute_free(&context);

dd_logger_info(logger, "Clicked OK", NULL, &attrs);
dd_attribute_free(&attrs);
```
{{% /tab %}}
{{< /tabs >}}

## 고급 로깅 {#advanced-logging}

### 로거 초기화 {#logger-initialization}

로거를 생성할 때 `LoggerConfig`의 다음 메서드를 사용할 수 있습니다.

| 메서드 | 설명 |
|--------|-------------|
| `SetName()` | 이 로거에서 생성된 모든 로그에 첨부되는 `logger.name` 속성의 값 |
| `SetService()` | 이 로거에 대해 `service` [표준 특성][7]을 재정의합니다. SDK 초기화 시 설정된 서비스로 기본값이 지정됩니다. |
| `SetRemoteLogThreshold()` | Datadog으로 전송되는 최소 로그 수준 이 수준 미만의 로그는 삭제됩니다. |
| `SetRemoteSampleRate()` | 업로드할 로그 이벤트의 비율(0.0-100.0; 기본값: 100.0). |
| `SetEnrichWithRumContext()` | 활성 RUM 뷰 및 세션 컨텍스트를 각 로그 이벤트에 첨부합니다(기본값: `true`). |

### 전역 구성 {#global-configuration}

다음 메서드를 사용하여 특정 로거에서 보낸 모든 로그에 첨부된 태그와 속성을 추가하거나 제거하세요.

#### 전역 태그 {#global-tags}

##### 태그 추가 {#add-tags}

`AddTag`을 사용해 특정 로거에서 보낸 모든 로그에 태그를 추가합니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds a tag "build_type:release"
logger->AddTag("build_type", "release");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_add_tag_kv(logger, "build_type", "release");
```
{{% /tab %}}
{{< /tabs >}}

`<TAG_VALUE>`은 `String`이어야 합니다. 자세한 내용은 [태그 시작하기][8]를 참조하세요.

##### 태그 제거 {#remove-tags}

`RemoveTagsWithKey`을 사용해 특정 로거에서 보낸 로그에서 지정된 키를 가진 모든 태그를 제거합니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes all tags with key "build_type"
logger->RemoveTagsWithKey("build_type");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_tags_with_key(logger, "build_type");
```
{{% /tab %}}
{{< /tabs >}}

#### 전역 속성 {#global-attributes}

##### 속성 추가 {#add-attributes}

`AddAttribute`을 사용해 특정 로거에서 보낸 모든 로그에 영구 속성을 추가합니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_code" with an integer value for this logger instance.
logger->AddAttribute("version_code", datadog::Attribute::Int(42));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_int(42);
dd_logger_add_attribute(logger, "version_code", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

`Logging` 기능 객체에서 `AddAttribute`을 호출하여 모든 로거 인스턴스에 전역적으로 속성을 추가할 수도 있습니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This adds an attribute "version_name" with a string value in all logger instances.
logging->AddAttribute("version_name", datadog::Attribute::String("1.2.3"));
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_attribute_t ver = dd_attribute_string("1.2.3");
dd_logging_add_attribute(logging, "version_name", &ver);
dd_attribute_free(&ver);
```
{{% /tab %}}
{{< /tabs >}}

`<ATTRIBUTE_VALUE>`은 문자열, 정수, 배정밀도 실수, 불리언, 중첩 객체 또는 배열 등 모든 `Attribute` 유형이 될 수 있습니다.

##### 속성 제거 {#remove-attributes}

`RemoveAttribute`을 사용해 특정 로거에서 향후 전송될 로그에 속성을 첨부하지 않도록 합니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_code" from all further logs sent from this logger instance.
logger->RemoveAttribute("version_code");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logger_remove_attribute(logger, "version_code");
```
{{% /tab %}}
{{< /tabs >}}

모든 로거 인스턴스에서 전역 속성을 제거하려면 다음을 수행합니다.

{{< tabs >}}
{{% tab "C++" %}}

```cpp
// This removes the attribute "version_name" from all further logs sent from all logger instances.
logging->RemoveAttribute("version_name");
```
{{% /tab %}}
{{% tab "C (FFI)" %}}

```c
dd_logging_remove_attribute(logging, "version_name");
```
{{% /tab %}}
{{< /tabs >}}

## 일괄 처리 수집 {#batch-collection}

모든 로그는 로컬 장치에 배치 단위로 저장되며, SDK는 주기적으로 HTTP를 통해 데이터 배치를 업로드하려고 시도합니다. 네트워크를 사용할 수 없거나 업로드가 실패하면 성공적으로 전송될 때까지 배치가 유지됩니다.

디스크의 데이터는 SDK의 디스크 사용량을 제한하기 위해 너무 오래되면 자동으로 삭제됩니다.

데이터가 Datadog에 업로드되기 전에 구성한 애플리케이션 저장소 디렉터리에 평문으로 저장됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-cpp
[2]: /ko/account_management/api-app-keys/#client-tokens
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: https://github.com/DataDog/dd-sdk-cpp/releases
[5]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[6]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[7]: /ko/logs/log_configuration/attributes_naming_convention/
[8]: /ko/getting_started/tagging/