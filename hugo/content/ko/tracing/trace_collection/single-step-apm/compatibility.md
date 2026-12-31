---
aliases:
- /ko/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/
  tag: 설명서
  text: 단일 단계 APM 계측
title: 호환성
---
## 개요 {#overview}

단일 단계 계측(SSI)에는 운영 체제, 환경 및 언어 런타임에 따라 달라지는 호환성 요구 사항이 있습니다. 이 페이지에서는 사용 중인 설정에서 SSI에 영향을 줄 수 있는 지원 플랫폼, 요구 사항 및 알려진 제한 사항을 설명합니다.

## 애플리케이션 환경별 호환성 {#compatibility-by-application-environment}

환경을 선택하여 호환성 요구 사항과 제한 사항을 확인하세요.

{{< tabs >}}
{{% tab "Linux 호스트" %}}

### 호환성 {#compatibility}

- **상태**: GA
- **지원되는 운영 체제**: [Linux 배포판 참조](#linux-distributions-reference)를 확인하세요.
- **지원되는 아키텍처**: x86_64, arm64

### Requirements {#requirements}

- APM 계측이 활성화된 Datadog Agent
- [지원되는 Linux 배포판](#linux-distributions-reference)

### Limitations {#limitations}

- **SELinux**: 강화된 SELinux 환경은 지원되지 않습니다.
- **소규모 VM 인스턴스**: 매우 작은 인스턴스 유형(예: `t2.micro`)에서는 시간 초과가 발생할 수 있습니다. `t2.small` 이상의 더 큰 인스턴스 유형을 사용하세요.

{{% /tab %}}

{{% tab "Docker" %}}

### 호환성 {#compatibility-1}

- **상태**: GA
- **지원되는 운영 체제**: [Linux 배포판 참조](#linux-distributions-reference)를 확인하세요.
- **지원되는 아키텍처**: x86_64, arm64

### Requirements {#requirements-1}

- APM 계측이 활성화된 Datadog Agent
- [지원되는 Linux 배포판](#linux-distributions-reference)에서 실행 중인 Docker

### 제한 사항 {#limitations-1}

- **루트리스 Docker 모드**: Docker를 루트리스 모드에서 실행할 때는 SSI가 Docker에 연결할 수 있도록 `/etc/datadog-agent/inject/docker_config.yaml`의 소켓 경로를 업데이트하세요. 기본 경로는 `/run/user/$UID/docker.sock`이지만 환경에 따라 다를 수 있습니다.
- **사용자 지정 `runc` shim**: 환경에서 사용자 지정 `runc` shim(예: GPU 워크로드용)을 사용하는 경우, `/etc/datadog-agent/inject/docker_config.yaml`의 `runtimes` 항목을 업데이트하여 사용자 지정 런타임과 SSI에 필요한 Datadog 런타임을 모두 포함하세요.

{{% /tab %}}

{{% tab "Kubernetes" %}}

<div class="alert alert-info">EKS Fargate 지원은 미리 보기 상태입니다.</div>

### 호환성 {#compatibility-2}

- **상태**: GA
- **지원되는 노드 풀**: Linux 노드만 해당([Linux 배포판 참조](#linux-distributions-reference))
- **지원되는 아키텍처**: x86_64, arm64

### 요구 사항 {#requirements-2}

- [Datadog Admission Controller][1] 활성화됨
- [지원되는 Linux 배포판](#linux-distributions-reference)을 실행하는 Kubernetes 노드

### 제한 사항 {#limitations-2}

- **Linux 노드 풀 전용**: Linux 노드 풀만 지원됩니다.
- **Windows 파드**: Windows 파드가 있는 Kubernetes 클러스터의 경우, 네임스페이스 포함/제외 설정을 사용하거나 애플리케이션에 어노테이션을 지정하여 Windows 파드를 라이브러리 주입 대상에서 제외하세요.

[1]: /ko/containers/cluster_agent/admission_controller/

{{% /tab %}}

{{% tab "Windows IIS" %}}

### 호환성 {#compatibility-3}

- **상태**: GA
- **지원되는 런타임**: .NET 전용

### 요구 사항 {#requirements-3}

- Datadog Agent v7.67.1 이상
- Datadog .NET SDK v3.19.0 이상
- IIS에서 실행되는 애플리케이션

### 제한 사항 {#limitations-3}

- **IIS 전용**: IIS에서 실행되는 .NET 애플리케이션만 지원됩니다.

{{% /tab %}}

{{% tab "Serverless" %}}

### 호환성 {#compatibility-4}

- **상태**: 미리 보기
- **지원 플랫폼**:
  - **Amazon ECS Fargate**: Linux 작업 (`x86_64`, `arm64`)
  - **Google Cloud Run**: 컨테이너 서비스 및 2세대 함수 (`x86_64`)
  - **Azure Container Apps**: 컨테이너 앱 (`x86_64`)
  - **Azure App Service**: 코드 기반 Linux 웹 앱 (`x86_64`)

### 요구 사항 {#requirements-4}

- 지원되는 다음 Datadog 계측 도구 중 하나:
  - Datadog CLI (`@datadog/datadog-ci`) v5.25.0 이상
  - Amazon ECS Fargate Terraform 모듈 v1.3.0 이상
  - Google Cloud Run Terraform 모듈 v2.3.0 이상
  - Azure Container Apps Terraform 모듈 v1.3.0 이상
  - `datadog-cdk-constructs-v2` v5.3.0 이상 (Amazon ECS Fargate 전용)
- **Azure App Service (Linux Code)**: 앱의 [SCM (Kudu) 사이트][1]에 대한 액세스

### 제한 사항 {#limitations-4}

- **지원되지 않는 워크로드**: Windows 작업 및 앱, Cloud Run 함수(1세대), Cloud Run 작업, 컨테이너화된 Azure Web Apps 및 Azure Function Apps는 지원되지 않습니다.
- **플랫폼 런타임 제약 조건**: .NET은 ECS Fargate `arm64`에서 지원되지 않습니다. Ruby는 Azure App Service (Linux Code)에서 지원되지 않습니다.
- **Go**: Go는 지원되지 않습니다. 대신 애플리케이션 이미지에 `dd-trace-go`를 설치하세요.

[1]: https://learn.microsoft.com/en-us/azure/app-service/resources-kudu

{{% /tab %}}
{{< /tabs >}}

## 지원되는 언어 런타임 {#supported-language-runtimes}

SSI는 런타임에 [호환되는 Datadog 언어 SDK를 로드하여][2] 다음 언어로 작성된 애플리케이션을 자동으로 계측합니다. 언어를 선택하여 최소 SDK 버전, 지원되는 런타임 버전 및 제한 사항을 확인하세요.

<div class="alert alert-info">

SSI 호환성은 다음 두 가지 요소에 따라 달라집니다.

1. **SDK 버전**: SSI는 Datadog 언어 SDK 버전을 지원해야 합니다.
2. **런타임 버전**: Datadog 언어 SDK는 애플리케이션의 언어 런타임 버전을 지원해야 합니다.

두 요구 사항 중 하나라도 충족되지 않으면 SSI는 문제없이 계측을 건너뛰고 애플리케이션은 계측 없이 실행됩니다.

</div>

{{< programming-lang-wrapper langs="java,python,ruby,nodejs,dotnet,php" >}}

{{< programming-lang lang="java" >}}

### 최소 SDK 버전 {#minimum-sdk-version}

**Java SDK**: 1.44.0 이상

### 지원되는 런타임 버전 {#supported-runtime-versions}

지원되는 Java 버전의 전체 목록은 [Java SDK 호환성 문서][1]를 참조하세요.

<div class="alert alert-info">SSI는 <code>--enable-native-access=ALL-UNNAMED</code> Java 24 이상에서 클래스 경로의 모든 코드에 대한 네이티브 액세스를 활성화하는 플래그를 사용합니다. 이는 네이티브 액세스가 필요한 Profiling과 같은 제품에 필요합니다. 자세한 정보는 <a href="https://openjdk.org/jeps/472">JEP 472</a>를 참조하세요.</div>

### 제한 사항 {#limitations-5}

기본적으로 SSI는 성능 오버헤드나 조치할 수 없는 추적을 방지하기 위해 일부 Java 애플리케이션 및 라이브러리를 계측하지 않습니다. 이러한 제외 항목은 [Java SDK 거부 목록][2]에 정의되어 있습니다. 워크로드가 이 제외 목록에 포함되어 있으면 SSI는 Java SDK 로드를 건너뜁니다.

### 알려진 문제 {#known-issues}

**환경 변수 길이**: 애플리케이션이 광범위한 명령줄 옵션이나 환경 변수를 사용하는 경우 초기화 실패가 발생할 수 있습니다. 이는 일반적으로 JVM 인수나 기타 시작 구성이 많은 경우에 발생합니다. 이 문제를 해결하려면 다음을 수행하세요.
- 필수적이지 않은 JVM 인수 최소화
- 일부 구성을 `.properties` 파일로 이동하는 것을 고려하세요.
- 애플리케이션 로그에서 특정 초기화 오류를 확인하세요.

[1]: /ko/tracing/trace_collection/compatibility/java/
[2]: https://github.com/DataDog/dd-trace-java/blob/master/metadata/requirements.json

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

### 최소 SDK 버전 {#minimum-sdk-version-1}

**Python SDK**: 2.20.1 이상

### 지원되는 런타임 버전 {#supported-runtime-versions-1}

**최소 Python 버전**: 3.7 이상

지원되는 Python 버전의 전체 목록은 [Python SDK 호환성 문서][1]를 참조하세요.

### 운영 체제 고려 사항 {#operating-system-considerations}

Python 3.7+가 기본적으로 제공되는 배포판은 다음과 같습니다.
- CentOS Stream 8+
- Red Hat Enterprise Linux 8+

다른 배포판의 경우 Python 3.7+를 별도로 설치해야 할 수 있습니다.

### 알려진 문제 {#known-issues-1}

**프리포킹 WSGI 서버**: 프리포킹 WSGI 서버에서 실행되는 Python 애플리케이션은 SSI가 활성화된 경우 시작 시 워커 프로세스 충돌(SIGSEGV)이 발생할 수 있습니다. 이는 프리포킹 모드의 uWSGI, `--preload`을 사용하는 gunicorn, 사전 로딩을 사용하는 데몬 모드의 Apache `mod_wsgi`에 영향을 미칩니다.

최근 Python SDK 릴리스에는 부분적인 수정 사항이 포함되어 있습니다. 최신 상태는 [dd-trace-py 릴리스 페이지][2]를 참조하세요.

완화 방법:
- 영향을 받는 서비스에 대해 SSI를 비활성화하세요. 제거 단계는 [플랫폼의 SSI 설정 페이지][3]를 참조하세요.
- 지연 로딩 배포 패턴으로 전환하세요(예: `--preload`이 없는 gunicorn 또는 lazy-apps 모드를 사용하는 uWSGI).
- SSI를 사용하는 대신 [Python SDK][4]를 수동으로(`pip install ddtrace` + `ddtrace-run`) 설치합니다.

[1]: /ko/tracing/trace_collection/compatibility/python
[2]: https://github.com/DataDog/dd-trace-py/releases
[3]: /ko/tracing/trace_collection/automatic_instrumentation/single-step-apm/#instrument-sdks-across-applications
[4]: /ko/tracing/trace_collection/dd_libraries/python/

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

### 최소 SDK 버전 {#minimum-sdk-version-2}

**Ruby SDK**: 2.6.0 이상


### 지원되는 런타임 버전 {#supported-runtime-versions-2}

지원되는 Ruby 버전의 전체 목록은 [Ruby SDK 호환성 문서][1]를 참조하세요.

### 운영 체제 요구 사항 {#operating-system-requirements}

- glibc 2.17 이상을 사용하는 Linux 배포판이 필요합니다.
- Alpine Linux 또는 기타 musl 기반 배포판과는 호환되지 않습니다.
- Bundler >= 2.4, < 4.0 및 RubyGems >= 3.4, < 4.0이 필요합니다.

### 알려진 문제 {#known-issues-2}

**SSI 제거**: Ruby 애플리케이션에서 Single Step Instrumentation을 제거할 때는 오류를 방지하기 위해 다음 단계를 따릅니다.

1. **제거 전**: `Gemfile` 및 `Gemfile.lock`의 백업을 만듭니다.
2. **제거 후**, 다음 중 하나를 수행합니다.
   - 원래 `Gemfile` 및 `Gemfile.lock`를 복원합니다.
   - 종속성을 다시 빌드하려면 `bundle install`을 실행합니다.

[1]: /ko/tracing/trace_collection/compatibility/ruby

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

### 최소 SDK 버전 {#minimum-sdk-version-3}

**Node.js SDK**: 4.0 이상

### 지원되는 런타임 버전 {#supported-runtime-versions-3}

지원되는 Node.js 버전의 전체 목록은 [Node.js SDK 호환성 문서][1]를 참조하세요.

### 운영 체제 고려 사항 {#operating-system-considerations-1}

지원되는 Node.js 버전이 기본적으로 제공되는 운영 체제는 다음과 같습니다.
- CentOS Stream 9+
- Red Hat Enterprise Linux 9+

다른 배포판의 경우 Node.js를 별도로 설치해야 할 수도 있습니다.

### 제한 사항 {#limitations-6}

- **ESM 모듈**: ESM(ECMAScript 모듈) 계측은 지원되지 않습니다.

[1]: /ko/tracing/trace_collection/compatibility/nodejs

{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

### 최소 SDK 버전 {#minimum-sdk-version-4}

**.NET SDK**: 3.7.0 이상

### 지원되는 런타임 버전 {#supported-runtime-versions-4}

SSI는 .NET Core 및 .NET Framework 런타임을 모두 지원합니다. 지원되는 버전의 전체 목록은 다음을 참조하세요.

- [.NET Core SDK 호환성][1]
- [.NET Framework SDK 호환성][2]

### 알려진 문제 {#known-issues-3}

**기존 .NET 프로파일러**: .NET CLR 프로파일링 API는 프로세스당 하나의 프로파일러만 로드합니다. 애플리케이션에 이미 .NET 프로파일러(Datadog 또는 다른 APM 공급업체)가 있는 경우, SSI는 성공적으로 설치되지만 런타임 시 기존 프로파일러가 우선 적용됩니다. 결과적으로 Datadog 추적이 Agent에 도달하지 않습니다.

이 문제를 해결하려면 SSI를 활성화하기 전에 충돌하는 `CORECLR_*` 환경 변수와 기존 프로파일러를 참조하는 모든 `LD_PRELOAD` 항목을 제거합니다.

- **Linux 호스트 및 Docker**: 애플리케이션의 시작 환경에서 변수를 제거한 다음 애플리케이션을 다시 시작합니다.
- **Kubernetes**: SSI 어드미션 웹훅은 다른 공급업체의 운영자, init 컨테이너 또는 포드 템플릿에 의해 주입된 `CORECLR_*` 변수를 덮어쓰지 않습니다. 변수를 해당 소스(변수를 주입한 운영자, init 컨테이너, 포드 템플릿 또는 Helm 값)에서 제거한 다음 영향을 받는 포드를 다시 시작합니다.

.NET CLR의 프로세스당 프로파일러 하나 제한에 대한 자세한 내용은 [.NET Core 설치][3]를 참조하세요.

[1]: /ko/tracing/trace_collection/compatibility/dotnet-core
[2]: /ko/tracing/trace_collection/compatibility/dotnet-framework
[3]: /ko/tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}

### 최소 SDK 버전 {#minimum-sdk-version-5}

**PHP SDK**: 1.6.0 이상

### 지원되는 런타임 버전 {#supported-runtime-versions-5}

지원되는 PHP 버전의 전체 목록은 [PHP SDK 호환성 문서][1]를 참조하세요.

### 제한 사항 {#limitations-7}

SSI는 다음을 감지하면 자동으로 비활성화됩니다.
- PHP의 Just-In-Time(JIT) 컴파일
- 다음 확장 프로그램 중 하나:
  - Xdebug
  - ionCube Loader
  - NewRelic
  - Blackfire
  - pcov

<div class="alert alert-info">이러한 도구와 함께 SSI를 실행해야 하는 경우, 다음을 설정하여 SSI를 강제로 활성화할 수 있습니다. <code>DD_INJECT_FORCE=true</code>대신 사용합니다.</div>

[1]: /ko/tracing/trace_collection/compatibility/php

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Linux 배포판 참조 {#linux-distributions-reference}

모든 배포 플랫폼(Linux 호스트, Docker, Kubernetes)에서 SSI를 지원하는 Linux 배포판 및 아키텍처는 다음과 같습니다.

| OS                           | 버전                                          | 아키텍처                        |
|------------------------------|--------------------------------------------------|-------------------------------------|
| Amazon Linux                 | 2, 2022, 2023                                    | x86_64, arm64                       |
| CentOS                       | 7, 8                                             | x86_64, arm64                       |
| Debian                       | 8, 9, 10, 11, 12, 13                             | x86_64, arm64 (9 이상)         |
| Red Hat                      | 7, 8, 9, 10                                      | x86_64, arm64                       |
| Ubuntu                       | 14.04, 16.04, 18.04, 20.04, 22.04, 24.04, 26.04 (LTS) | x86_64, arm64 (16.04 이상) |
| Fedora                       | 26 이상                                     | x86_64, arm64 (27 이상)        |
| AlmaLinux                    | 8, 9, 10                                         | x86_64, arm64                       |
| Oracle Linux                 | 8, 9, 10                                         | x86_64, arm64                       |
| Rocky Linux                  | 8, 9, 10                                         | x86_64, arm64                       |
| SUSE Linux Enterprise Server | 12, 15, 16                                       | x86_64                              |
| openSUSE Leap                | 15, 16                                           | x86_64                              |

<div class="alert alert-info">사용 중인 프로그래밍 언어에 대한 추가 운영 체제 요구 사항은 <a href="#supported-language-runtimes">지원되는 언어 런타임</a>을 참조하세요.</div>

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/containers/cluster_agent/admission_controller/
[2]: /ko/tracing/guide/injectors/