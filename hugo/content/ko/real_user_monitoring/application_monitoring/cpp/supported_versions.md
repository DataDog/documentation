---
description: Datadog C++ SDK에서 지원하는 컴파일러, 운영 체제 및 아키텍처
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration/
  tag: 설명서
  text: RUM C / C++ 고급 구성
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: 소스 코드
  text: dd-sdk-cpp의 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: RUM 데이터를 탐색하는 방법 알아보기
title: C / C++ 모니터링 지원 버전
---
## 개요 {#overview}

Datadog C++ SDK는 Linux, macOS 및 Windows의 네이티브 C 및 C++ 애플리케이션을 지원합니다. SDK 빌드는 다양한 컴파일러 툴체인 및 64비트 CPU 아키텍처에서 테스트됩니다.

SDK는 CMake로 빌드되며 CMake 3.21 이상과 공식적으로 통합됩니다. 다른 빌드 시스템을 사용하는 애플리케이션은 사전 컴파일된 SDK 바이너리에 직접 링크할 수 있습니다.

## 컴파일러 지원 {#compiler-support}

C++ SDK 빌드는 다음 운영 체제, 컴파일러 및 아키텍처에서 공식적으로 테스트되었습니다.

| 플랫폼 | 컴파일러 툴체인                 | 빌드 환경                                |
|----------|------------------------------------|-----------------------------------------|
| Linux    | GCC 11, GCC 13, Clang 15, Clang 20 | Ubuntu 22.04 (x86_64)                   |
| macOS    | AppleClang 15 (Xcode 15.3)         | macOS 14 Sonoma (arm64)                 |
| Windows  | MSVC 2022 (v17.14, toolset v143)   | Windows Server 2022 (x86_64) |

C++17을 지원하는 다른 컴파일러도 작동할 것으로 예상되지만 CI에서 공식적으로 검증되지는 않았습니다.

C API는 C99와 호환되며 C++ 언어 지원이 없는 애플리케이션에서도 사용할 수 있습니다.

## 종속성 {#dependencies}

타사 구성 요소의 전체 목록은 SDK 저장소의 [`LICENSE-3rdparty.csv`][2]를 참조하세요.

### libcurl {#libcurl}

SDK는 HTTP 전송을 위해 libcurl을 사용합니다. Linux 및 macOS에서 SDK는 기본적으로 시스템에서 제공하는 libcurl에 링크됩니다. CMake 옵션 `DD_HTTP_USE_SYSTEM_LIBCURL=OFF`을 설정하여 정적 libcurl 빌드를 번들로 포함하도록 이를 재정의할 수 있습니다. Windows에서 libcurl은 항상 SDK 빌드의 일부로 소스 코드에서 빌드됩니다.

<!--CRASHPAD--
### Crashpad 

When built with `DD_CRASH_MODE=crashpad`, the SDK's Crash Reporting functionality uses Crashpad, and a crashpad handler executable must be included with your application. See [Crash Reporting][3] for more details.
--CRASHPAD-->

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/install/?platform=cpp
[2]: https://github.com/DataDog/dd-sdk-cpp/blob/main/LICENSE-3rdparty.csv
[3]: /ko/real_user_monitoring/application_monitoring/cpp/error_tracking