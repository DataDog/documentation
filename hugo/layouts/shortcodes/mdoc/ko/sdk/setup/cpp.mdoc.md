<!--
This partial contains setup instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog C++ SDK를 사용하여 C++ 애플리케이션을 계측하는 방법을 설명합니다.

C++ SDK는 [Real User Monitoring (RUM)][1], [Error Tracking][6] 및 [Product Analytics][7]를 지원합니다.

## 전제 조건 {% #prerequisites %}

시작하기 전에 다음이 필요합니다.

- RUM 또는 Error Tracking이 활성화된 Datadog 계정
- C++17 호환 컴파일러
- CMake를 사용하는 경우: CMake 3.21 이상을 사용하여 정의된 프로젝트

## 설정 {% #setup %}

{% stepper level="h3" %}

{% step title="종속성 추가" %}

SDK의 공용 헤더를 프로젝트의 include 경로에 추가하고 SDK를 링커 종속성으로 추가하세요.

{% tabs %}
{% tab label="CMake (FetchContent)" %}

CMake의 `FetchContent` 모듈을 사용하면 소스에서 SDK를 다운로드하고 빌드하여 바이너리 호환성을 보장하고 빌드 구성을 완벽하게 제어할 수 있습니다.

프로젝트의 `CMakeLists.txt`에서 CMake의 `FetchContent` 모듈을 사용하여 프로젝트의 일부로 SDK를 다운로드하고 빌드하세요.

```cmake
include(FetchContent)
FetchContent_Declare(
    Datadog
    GIT_REPOSITORY https://github.com/DataDog/dd-sdk-cpp.git
    GIT_TAG        <version>
)
FetchContent_MakeAvailable(Datadog)
```

SDK의 [GitHub 릴리스][2]에 있는 릴리스 태그(예: `0.3.0`) 또는 선택한 릴리스의 전체 커밋 SHA를 `<version>` 대신 사용하세요.

SDK를 애플리케이션의 종속성으로 추가하려면 SDK의 CMake 타겟을 `datadog_enable()`에 전달하세요.

```cmake
datadog_enable(my-app)
```

CMake 설정에 대한 자세한 내용은 [고급 빌드 구성][3]을 참조하세요.

{% /tab %}
{% tab label="CMake (find_package)" %}

CMake를 사용하여 애플리케이션을 빌드하지만 사전 컴파일된 SDK 바이너리를 사용하려는 경우 CMake의 `find_package()` 명령을 사용하세요.

1. SDK의 [GitHub 릴리스][2]에서 플랫폼용 릴리스 아카이브를 다운로드한 다음 프로젝트의 디렉터리(예: `external/datadog-sdk/`)에 압축을 푸세요.

2. `CMakeLists.txt`에서 해당 디렉터리를 `CMAKE_PREFIX_PATH`에 추가하고 `find_package`을 호출하세요.

```cmake
list(APPEND CMAKE_PREFIX_PATH external/datadog-sdk)
find_package(Datadog REQUIRED)
```

SDK를 애플리케이션의 종속성으로 추가하려면 SDK의 CMake 타겟을 `datadog_enable()`에 전달하세요.

```cmake
datadog_enable(my-app)
```

CMake 설정에 대한 자세한 내용은 [고급 빌드 구성][3]을 참조하세요.

{% /tab %}
{% tab label="기타 빌드 시스템" %}

CMake를 사용하지 않는 경우, 사전 컴파일된 바이너리를 다운로드하거나 CMake를 사용하여 소스에서 SDK를 빌드하세요. 그런 다음 컴파일러와 링커가 적절한 헤더와 라이브러리를 가리키도록 설정하세요. 예를 들어, `Makefile`에서는 다음과 같습니다:

```makefile
INCLUDES = -Iexternal/datadog-sdk/include
LDFLAGS  = -Lexternal/datadog-sdk/lib
LDLIBS   = -lddsdkcpp -lcurl -luuid
```

<!--CRASHPAD--
If your SDK build uses Crashpad, you'll also need to ensure that the `crashpad_handler` executable is deployed alongside your application.
--CRASHPAD-->

빌드 구성에 대한 자세한 내용은 [고급 빌드 구성][3]을 참조하세요.

{% /tab %}
{% /tabs %}

{% /step %}

{% step title="SDK 초기화" %}

애플리케이션 코드에 적절한 SDK 헤더를 포함하세요.

{% tabs %}
{% tab label="C++" %}

```cpp
#include "datadog.hpp"
```
{% /tab %}
{% tab label="C" %}

```c
#include "datadog.h"
```
{% /tab %}
{% /tabs %}

다음으로, 애플리케이션 시작 시퀀스에서 가능한 한 빨리 RUM 애플리케이션을 식별하는 구성 세부 정보를 사용하여 `Core`을 초기화하세요.

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure the SDK with your client token and unified service tagging values
datadog::CoreConfig config("<client_token>", "<service>", "<env>");

// Provide the SDK with the path to a storage directory owned by your application
config.SetApplicationStoragePath("<app-storage-dir>");

// Create the core with your initial tracking consent value
auto core = datadog::Core::Create(config, datadog::TrackingConsent::Granted);
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure the SDK with your client token and unified service tagging values */
dd_core_config_t* config = dd_core_config_create("<client_token>", "<service>", "<env>");

/* Provide the SDK with the path to a storage directory owned by your application */
dd_core_config_set_application_storage_path(config, "<app-storage-dir>");

/* Create the core with your initial tracking consent value */
dd_core_t* core = dd_core_create(config, DD_TRACKING_CONSENT_GRANTED);

/* The core keeps its own copy of the config, so destroy the config after creating the core */
dd_core_config_destroy(config);
```

**참고**: C API에는 명시적인 정리가 필요합니다.

```c
/* Free all resources held by the core when finished */
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

<!-- Begin duplicated sections for site values -->

<!-- We can't use region-param in code snippets here because Cdocs outputs a UUID placeholder which Chroma fragments into multiple spans, preventing browser-side JS from performing string replacement. -->

<!-- us1 is the default; it doesn't need a "Configure Datadog site" section -->

{% site-region region="us3" %}
#### Datadog 사이트 구성 {% #configure-datadog-site %}
`SetSite`를 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us3);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US3);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-1 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us5);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US5);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-2 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::eu1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_EU1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-3 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap1);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP1);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-4 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::ap2);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_AP2);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-5 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us1_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US1_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
#### Datadog 사이트 구성 {% #configure-datadog-site-6 %}
`SetSite`을 사용하여 Datadog 사이트에 맞게 SDK를 구성합니다.
{% tabs %}
{% tab label="C++" %}

```cpp
config.SetSite(datadog::Site::us2_fed);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_site(config, DD_SITE_US2_FED);
```
{% /tab %}
{% /tabs %}
{% /site-region %}

<!-- End duplicated sections for site values -->

#### 애플리케이션 저장소 경로 구성 {% #configure-an-application-storage-path %}

SDK에는 애플리케이션 저장소 경로가 필요하며, 이는 애플리케이션에서 독점적으로 사용하는 기존 디렉터리여야 합니다. SDK는 해당 디렉터리 내에 `.datadog/` 하위 디렉터리를 생성하고 모든 임시 파일을 그 안에 저장합니다.

#### 기타 옵션 {% #other-options %}

기타 SDK 구성 옵션에 대한 자세한 내용은 [고급 구성][5]을 참조하세요.

`SetSessionSampleRate`을 사용하여 세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][8]를 사용하여 보존되는 데이터의 양을 제어할 것을 권장합니다. 자세한 내용은 [세션 관리][9]를 참조하세요.

{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

GDPR 규정 준수를 위해 SDK는 초기화 시 추적 동의 값이 필요합니다. 애플리케이션에서 이 값을 다음 중 하나로 설정할 수 있습니다.

1. `Pending`: SDK가 데이터 수집 및 로컬 저장을 시작하지만 Datadog으로 전송하지는 않습니다.
2. `Granted`: SDK가 보류 중인 모든 데이터와 향후 데이터를 Datadog으로 전송합니다.
3. `NotGranted`: SDK가 보류 중인 모든 데이터를 삭제하고 더 이상 데이터를 수집하지 않습니다.

Core가 존재하는 한 언제든지 추적 동의 값을 업데이트할 수 있습니다.

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetTrackingConsent(datadog::TrackingConsent::Pending);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_set_tracking_consent(core, DD_TRACKING_CONSENT_PENDING);
```
{% /tab %}
{% /tabs %}

{% /step %}

{% step title="데이터 전송을 시작하려면 RUM 활성화" %}

Core가 구성된 후 RUM 기능을 등록하고 Core를 시작하세요. 자세한 내용은 [Datadog RUM 모듈 활성화][4]를 참조하세요.

{% /step %}

{% /stepper %}

[1]: /ko/real_user_monitoring/
[2]: https://github.com/DataDog/dd-sdk-cpp/releases
[3]: /ko/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration
[4]: /ko/real_user_monitoring/setup/enable_rum/?platform=cpp
[5]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp
[6]: /ko/error_tracking/
[7]: /ko/product_analytics/
[8]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[9]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=cpp
