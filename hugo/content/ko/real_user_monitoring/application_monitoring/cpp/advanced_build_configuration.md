---
description: CMake를 사용하지 않는 프로젝트를 위해 Datadog C++ SDK 빌드를 구성하고, CMake 옵션을 사용자 지정하며,
  플랫폼별 링커 요구 사항을 알아보세요.
further_reading:
- link: /real_user_monitoring/setup/install/?platform=cpp
  tag: 설명서
  text: C / C++ 모니터링 설정
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: 소스 코드
  text: dd-sdk-cpp의 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: C / C++ 고급 빌드 구성
---
## 개요 {#overview}

이 페이지에서는 [C / C++ 모니터링 설정][1]에 설명된 표준 CMake 설정 외의 빌드 구성 주제를 다룹니다. 여기에는 CMake를 사용하지 않는 프로젝트에 SDK를 통합하기 위한 지침이 포함되어 있습니다.

## CMake 타겟 및 datadog_enable() {#cmake-targets-and-datadog-enable}

CMake 프로젝트에 SDK를 종속성으로 추가하려면 실행 파일 타겟을 `datadog_enable()`에 전달하세요.

```cmake
add_executable(my-app main.cpp)
datadog_enable(my-app)
```

이 함수는 SDK를 종속성으로 추가하는 동시에 빌드 구성에서 요구하는 추가 빌드 단계를 구성합니다<!--CRASHPAD--, such as deploying a crash handler executable when using Crashpad--CRASHPAD-->.

CMake 종속성을 직접 구성하려면 `Datadog::sdk` 타겟을 사용할 수 있습니다.

```cmake
target_link_libraries(my-app PRIVATE Datadog::sdk)
```

`datadog_enable()`의 전체 정의는 [`DatadogConvenience.cmake`][2]를 참조하세요.

## CMake 설치 규칙 및 datadog_install() {#cmake-installation-rules-and-datadog-install}

빌드 구성에 따라 애플리케이션의 설치 가능한 빌드와 함께 추가 파일을 패키징해야 할 수도 있습니다.

<!--CRASHPAD--
- If you build the SDK as a shared library, your application will need to load `.so`/`.dylib`/`.dll` files at runtime.
- When using Crashpad, an additional crash handler executable must be distributed with your application.
--CRASHPAD-->

`install()`을 사용하여 CMake 프로젝트의 설치 규칙을 정의하는 경우 `datadog_install()`을 호출하세요.

```cmake
install(TARGETS my-app RUNTIME DESTINATION bin LIBRARY DESTINATION lib)
datadog_install(my-app
   RUNTIME_DESTINATION bin  # Optional, defaults to CMAKE_INSTALL_BINDIR if set
   LIBRARY_DESTINATION lib  # Optional, defaults to CMAKE_INSTALL_LIBDIR if set
                            # (Not used for Windows or static-library builds)
)
```

이 함수는 `cmake --install`을 사용하거나 생성된 install 타겟을 빌드할 때 애플리케이션 바이너리와 함께 필요한 모든 런타임 아티팩트를 배포합니다.

`datadog_install()`의 전체 정의는 [`DatadogConvenience.cmake`][2]를 참조하세요.

## SDK 빌드 사용자 지정 {#customizing-the-sdk-build}

`FetchContent`를 사용하여 소스에서 빌드하거나 CMake를 사용하지 않는 빌드를 위해 사전 컴파일된 바이너리를 생성할 때 CMake 옵션으로 SDK 빌드를 사용자 지정할 수 있습니다.

- `CMakeList.txt` 또는 `.cmake` 파일에서: `set(DD_CRASH_MODE inprocess)`
- `cmake`로 프로젝트를 구성할 때: `cmake -DDD_CRASH_MODE=inprocess ...`
- CMake GUI에서

다음은 소스에서 SDK를 빌드할 때 고려해야 할 몇 가지 중요한 옵션입니다.

<table>
  <colgroup>
    <col style="width:25%">
    <col style="width:75%">
  </colgroup>
  <thead>
    <tr><th>옵션</th><th>설명</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CMAKE_BUILD_TYPE</code></td>
      <td>
        이는 표준 CMake 옵션이며, 일반적으로 <code>RelWithDebInfo</code> 또는 <code>Release</code> 프로덕션 빌드용입니다. SDK를 다음의 종속성으로 포함하는 경우 <code>FetchContent</code>, 프로젝트 빌드에서 이 옵션을 설정할 책임은 사용자에게 있습니다.
      </td>
    </tr>
    <tr>
      <td><code>DD_BUILD_SHARED</code></td>
      <td>
        <code>OFF</code>: SDK가 정적 라이브러리로 빌드됩니다.<br>
        <code>ON</code>: SDK가 공유/동적 라이브러리로 빌드됩니다.<br>
        기본값은 다음 값으로 설정됩니다. <code>BUILD_SHARED_LIBS</code>, 이 값은 기본적으로 <code>OFF</code> 입니다.
      </td>
    </tr>
    <tr>
      <td><code>DD_CRASH_MODE</code></td>
      <td>
        <code>inprocess</code> <i>(기본값)</i>: SDK는 프로세스 내 핸들러를 사용하여 충돌을 감지합니다.<br>
        <!--CRASHPAD--<code>crashpad</code>: SDK는 별도의 실행 파일을 시작하여 충돌을 감지합니다.<br>--CRASHPAD-->
        <code>noop</code>: SDK는 충돌을 감지하지 않습니다.</li>
      </td>
    </tr>
    <tr>
      <td><code>DD_HTTP_USE_SYSTEM_LIBCURL</code></td>
      <td>
        <code>OFF</code>: libcurl은 소스에서 정적 라이브러리로 빌드되어 SDK에 링크됩니다.<br>
        <code>ON</code>: SDK는 시스템에 설치된 공유 라이브러리를 libcurl용으로 사용합니다.<br>
        기본값은 <code>OFF</code> Windows 빌드의 경우, <code>ON</code> for Linux and macOS.
      </td>
    </tr>
  </tbody>
</table>

전체 구성 옵션 목록은 [SDK 소스][3]를 참조하세요.

## CMake를 사용하지 않는 빌드에 SDK 통합 {#integrating-the-sdk-into-a-non-cmake-build}

애플리케이션이 CMake로 빌드되지 않은 경우, 프로젝트의 빌드 시스템을 사용하여 `libddsdkcpp.a` (Windows의 경우 `ddsdkcpp.lib`)에 링크할 수 있습니다. 링크 가능한 SDK 빌드를 얻는 방법에는 두 가지가 있습니다:

1. **사전 컴파일된 바이너리 사용:** 공식적으로 게시된 Datadog 릴리스를 다운로드하세요.
2. **소스에서 빌드:** SDK를 복제하고 직접 빌드하세요.

### 사전 컴파일된 바이너리 사용 {#using-precompiled-binaries}

SDK의 [GitHub 릴리스][4] 페이지에서 원하는 릴리스를 찾은 다음, 플랫폼용 아카이브를 다운로드하세요. 내용을 프로젝트 내 디렉터리로 추출합니다. 아래 예시에서는 `external/datadog-sdk/`을 사용합니다. 

### 소스에서 빌드 {#building-from-source}

또는 직접 SDK 바이너리를 빌드할 수 있습니다. SDK를 복제하고 원하는 [CMake 옵션](#customizing-the-sdk-build)으로 구성한 다음, 빌드를 실행하고 `cmake --install`을 사용하여 프로젝트 내 디렉터리에 배포하세요. 예를 들면 다음과 같습니다.

{{< tabs >}}
{{% tab "POSIX" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo -S . -B build
cmake --build build
cmake --install build --prefix "$YOUR_PROJECT/external/datadog-sdk/"
```
{{% /tab %}}
{{% tab "Windows" %}}

```
git clone https://github.com/DataDog/dd-sdk-cpp.git
cd dd-sdk-cpp
cmake -G"Visual Studio 17 2022" -S . -B build
cmake --build build --config RelWithDebInfo
cmake --install build --config RelWithDebInfo --prefix "%YOUR_PROJECT%\external\datadog-sdk"
```
{{% /tab %}}
{{< /tabs >}}

이렇게 하면 `external/datadog-sdk/`이 채워지며 필요한 모든 파일이 `include/`, `lib/` 등에 배치됩니다.

### 컴파일러 및 링커 종속성 구성 {#configuring-compiler-and-linker-dependencies}

재배포 가능한 SDK 빌드를 준비한 후 프로젝트의 빌드 구성에 다음 변경 사항을 적용하세요.

- **포함 디렉터리:** `external/datadog-sdk/include/` 추가
- **라이브러리 디렉터리:** `external/datadog-sdk/lib/` 추가
- **링크할 라이브러리:** POSIX에서는 `-lddsdkcpp` 추가; Windows에서는 `ddsdkcpp.lib` 추가

플랫폼에 따라 몇 가지 다른 라이브러리를 추가해야 할 수도 있습니다.

{{< tabs >}}
{{% tab "Linux" %}}

Linux에서 SDK를 링크하려면 다음이 필요합니다.

- `-luuid`
- `-lcurl` (`DD_HTTP_USE_SYSTEM_LIBCURL=OFF`로 SDK를 빌드하지 않은 경우)

{{% /tab %}}
{{% tab "macOS" %}}

macOS에서 SDK를 링크하려면 다음이 필요합니다.

- `-framework CoreFoundation`
- `-lcurl` (`DD_HTTP_USE_SYSTEM_LIBCURL=OFF`로 SDK를 빌드하지 않은 경우)
{{% /tab %}}
{{% tab "Windows" %}}

Windows에서 SDK를 링크하려면 다음이 필요합니다.

- `ole32.lib`
- `wbemuuid.lib`

MSVC는 `#pragma` 지시문 덕분에 이러한 라이브러리를 자동으로 포함해야 합니다.

{{% /tab %}}
{{< /tabs >}}

### 추가 파일 배포 {#deploying-additional-files}

SDK를 공유 라이브러리로 빌드한 경우 공유 라이브러리를 애플리케이션과 함께 번들로 제공하세요.

- **Linux:** `libddsdkcpp.so`
- **macOS:** `libddsdkcpp.dylib`
- **Windows:** `ddsdkcpp.dll`

macOS 및 Linux에서는 실행 파일의 런타임 검색 경로에 이 파일의 위치도 포함되어야 합니다.

<!--CRASHPAD--
If using `DD_CRASH_MODE=crashpad`, you'll also need to copy the crashpad handler executable to the same directory as your application's executable.
--CRASHPAD-->

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/cmake/DatadogConvenience.cmake
[3]: https://github.com/DataDog/dd-sdk-cpp
[4]: https://github.com/DataDog/dd-sdk-cpp/releases