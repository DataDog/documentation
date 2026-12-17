<!--
.NET profiler setup — self-contained.
Includes its own Requirements, Installation, Enabling the Profiler, and Configuration sections.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

.NET Framework에서 지원되는 운영 체제
: Windows 10{% br /%}
Windows Server 2012 이상 버전

.NET Core 및 .NET 5 이상에서 지원되는 운영 체제
: glibc 2.17 이상을 사용하는 Linux(예: CentOS 7 이상) 및 musl 기반(Alpine){% br /%}
Windows 10{% br /%}
Windows Server 2012 이상 버전

Serverless
: Azure App Service Windows 및 Linux: Web Apps만 지원, Function Apps는 지원되지 않음

지원되는 .NET 런타임(64비트 애플리케이션)
: .NET Framework 4.6.1 이상{% br /%}
.NET Core 2.1, 3.1{% br /%}
.NET 5{% br /%}
.NET 6{% br /%}
.NET 7{% br /%}
.NET 8{% br /%}
.NET 9{% br /%}
.NET 10

{% alert level="danger" %}
컨테이너의 경우 **2개 이상의 코어**가 필요합니다. 자세한 내용은 [문제 해결 문서][3]를 참조하세요.
{% /alert %}

지원되는 언어
: C#, F#, Visual Basic과 같이 .NET 런타임을 대상으로 하는 모든 언어.

다음 프로파일링 기능은 아래에 나와 있는 `dd-trace-dotnet` 라이브러리의 최소 버전부터 사용할 수 있습니다.

| 기능                    | 필수 `dd-trace-dotnet` 버전 | 필수 .NET 런타임 버전                                                           |
|----------------------------|------------------------------------|------------------------------------------------------------------------------------------|
| 경과 시간 프로파일링        | 2.7.0 이상                             | 지원되는 모든 런타임 버전                                                          |
| CPU 프로파일링              | 2.15.0 이상                            | 지원되는 모든 런타임 버전                                                          |
| GC CPU 사용량         | 3.19.0 이상                            | .NET 5 이상                                                          |
| 예외 프로파일링       | 2.31.0 이상                            | 지원되는 모든 런타임 버전                                                          |
| 할당 프로파일링      | 3.12.0 이상/3.28.0 이상                  | .NET Framework(Datadog Agent 7.51 이상 및 3.12.0 이상 필요)/.NET 6 이상(2.18.0 이상 필요. 단, Datadog은 3.28 이상과 .NET 10을 권장함)   |
| 잠금 경합 프로파일링 | 2.49.0 이상                            | .NET Framework(Datadog Agent 7.51 이상 필요) 및 .NET 5 이상                                |
| 라이브 힙 프로파일링        | 3.28.0 이상                            | .NET 7 이상이지만 Datadog은 .NET 10 이상을 권장함                                                                                  |
| [트레이스와 프로파일링 통합][4]         | 2.30.0 이상                            | 지원되는 모든 런타임 버전                                                          |
| [엔드포인트 프로파일링][5]  | 2.15.0 이상                            | 지원되는 모든 런타임 버전                                                          |
| 타임라인                  | 2.30.0 이상(베타 버전의 50ms를 초과하는 발신 HTTP 요청과 스레드 시작 및 종료 이벤트의 경우 3.19.0 이상 필요)     | 지원되는 모든 런타임 버전(단, 가비지 컬렉션 세부 정보에는 .NET 5 이상이 필요하며, 발신 HTTP 요청에는 .NET 7 이상이 필요함) |
| [메모리 누수 조사][6] | 3.33.0 이상      | .NET 6 이상(미리 보기로 제공됨)  |

- .NET Framework용 할당 및 잠금 경합 프로파일링을 사용하려면 Datadog Agent와 프로파일링 대상 애플리케이션이 동일한 머신에서 실행 중이어야 합니다.
- .NET Framework의 제한 사항으로 인해 할당 프로파일링은 할당 크기를 표시하지 않습니다. 대신 개수만 표시합니다.
- 할당 프로파일링과 라이브 힙 프로파일링은 .NET 10에서 사용할 수 있습니다. 이전 버전의 .NET에서는 할당 샘플링의 통계적 분포가 정확하지 않을 수 있으므로 크기가 큰 객체가 실제보다 더 자주 표시될 수 있습니다.
- AWS Lambda에서는 Continuous Profiler가 지원되지 않습니다.
- Continuous Profiler는 ARM64를 지원하지 않습니다.

{% alert level="danger" %}
APM과 달리 Continuous Profiler는 APM 패키지가 설치될 때 기본적으로 활성화되지 않습니다. 프로파일링하려는 애플리케이션에 대해 명시적으로 활성화해야 합니다.
{% /alert %}

## 설치 {% #installation %}

Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][7] 사용을 권장합니다. 프로파일러는 SDK와 함께 제공되므로(v2.8.0부터), 이미 애플리케이션에 [APM을 사용하여 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 [프로파일러 활성화](#enabling-the-profiler)로 이동할 수 있습니다.

그렇지 않은 경우 운영 체제에 따라 다음 단계에 따라 프로파일러를 설치합니다.

{% alert level="danger" %}
Datadog의 자동 계측은 .NET CLR 프로파일링 API를 사용합니다. 이 API는 구독자를 하나만 허용하므로, 애플리케이션 환경에서 APM 솔루션을 하나만 실행하세요.
{% /alert %}

Datadog .NET Profiler는 시스템 전체에 설치하여 해당 시스템의 모든 서비스에 계측을 적용할 수도 있고, 애플리케이션별로 설치하여 개발자가 애플리케이션 종속성을 통해 계측을 관리하도록 할 수도 있습니다. 시스템 전체 설치 방법을 보려면 **Windows** 또는 **Linux** 탭을 클릭하세요. 애플리케이션별 설치 지침을 보려면 **NuGet** 탭을 클릭하세요.

{% tabs %}

{% tab label="Single Step APM Instrumentation을 사용하는 Linux" %}
1. [Single Step APM Instrumentation][8]을 사용하면 별도로 설치할 것이 없습니다. 애플리케이션에 프로파일러를 활성화하는 방법은 [프로파일러 활성화](#enabling-the-profiler)를 참조하세요.

{% alert level="danger" %}
APM이 이미 수동으로 설치된 경우 다음 환경 변수를 제거하여 APM을 제거해야 합니다.{% br /%}
- `CORECLR_ENABLE_PROFILING`{% br /%}
- `CORECLR_PROFILER`{% br /%}
- `CORECLR_PROFILER_PATH`{% br /%}
- `LD_PRELOAD`{% br /%}에서 `Datadog.Linux.ApiWrapper.x64.so`를 가리키는 값
{% br /%}
예를 들어, 서비스용 Dockerfile에서 이러한 환경 변수를 설정하는 경우 Single Step Instrumentation과의 충돌을 방지하기 위해 해당 설정을 제거해야 합니다.
환경 변수가 그대로 설정되어 있으면 Single Step Instrumentation으로 설치한 버전 대신 이전에 설치된 해당 버전이 별도의 알림 없이 사용됩니다.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
.NET Profiler를 시스템 전체에 설치하려면 다음 단계를 수행합니다.

1. 운영 체제와 아키텍처를 지원하는 최신 [.NET Tracer 패키지][9]를 다운로드합니다.

2. 다음 명령 중 하나를 실행하여 패키지를 설치하고 적절한 권한으로 .NET 로그 디렉터리 `/var/log/datadog/dotnet`을 만듭니다.

   Debian 또는 Ubuntu
   : `sudo dpkg -i ./datadog-dotnet-apm_<TRACER_VERSION>_amd64.deb && sudo /opt/datadog/createLogPath.sh`

   CentOS 7 이상 또는 Fedora
   : `sudo rpm -Uvh datadog-dotnet-apm<TRACER_VERSION>-1.x86_64.rpm && sudo /opt/datadog/createLogPath.sh`

   Alpine 또는 다른 musl 기반 배포판
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm<TRACER_VERSION>-musl.tar.gz && sudo sh /opt/datadog/createLogPath.sh`

   다른 배포판
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && sudo /opt/datadog/createLogPath.sh`
{% /tab %}

{% tab label="Windows" %}
.NET Profiler를 시스템 전체에 설치하려면 다음 단계를 수행합니다.

1. [.NET Monitoring MSI 설치 프로그램][9]을 사용하여 최신 버전을 설치하거나 최신 버전으로 업그레이드합니다. Continuous Profiler는 64비트 Windows를 지원하므로 `datadog-dotnet-apm-<VERSION>-x64.msi`와 같은 파일이 필요합니다.

2. 관리자 권한으로 설치 프로그램을 실행합니다.
{% /tab %}

{% tab label="NuGet" %}
{% alert level="danger" %}
이 설치 방식은 IIS에서 실행되는 애플리케이션을 계측하지 않습니다. IIS에서 실행되는 애플리케이션의 경우, Windows 시스템 전체 설치 절차를 따르세요.
{% /alert %}

애플리케이션별로 .NET Profiler를 설치하려면 다음 단계를 수행합니다.

1. 애플리케이션에 `Datadog.Trace.Bundle` [NuGet 패키지][10]를 추가합니다.
{% /tab %}

{% tab label="Azure App Service" %}
{% alert level="danger" %}
웹 앱만 지원됩니다. 함수는 지원되지 않습니다.
{% /alert %}

웹 앱별로 .NET Profiler를 설치하는 방법:
1. 웹 앱에 [Windows용][11] Azure App Service Datadog APM 확장 프로그램을 설치하거나 [Linux 설정][12]을 사용합니다.
{% /tab %}

{% /tabs %}

## 프로파일러 활성화 {% #enabling-the-profiler %}

{% alert level="danger" %}
Datadog은 머신 수준에서 또는 모든 IIS 애플리케이션에 대해 프로파일러를 활성화하는 것을 권장하지 않습니다. 머신 전체에 활성화한 경우, 모든 시스템 애플리케이션에 대해 프로파일러를 활성화할 때 발생하는 오버헤드를 줄이는 방법에 대한 정보는 [문제 해결 문서][13]를 참조하세요.
{% /alert %}

{% tabs %}

{% tab label="Single Step APM Instrumentation을 사용하는 Linux" %}
[Single Step APM Instrumentation][8]을 사용하는 경우, 애플리케이션에 대해 프로파일러를 활성화하려면 `DD_PROFILING_ENABLED`만 설정하면 됩니다.

```text
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

`DD_PROFILING_ENABLED` 환경 변수에서 지원하는 값은 다음과 같습니다.

| 값                         | 설명                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `1` 또는 `true`                 | 프로파일러를 활성화합니다.                                                                                                |
| `Auto`                        | (1) 트레이스가 생성되었고 (2) 애플리케이션이 30초 넘게 실행되는 경우에만 프로파일러를 활성화합니다. |
| `0` 또는 `false`                | 프로파일러를 비활성화합니다.                                                                                                 |

{% alert %}
Auto 값은 트레이스가 없는 단기 실행 프로세스의 프로파일링을 피하기 위한 것입니다. 이 기능은 미리 보기로 제공되고 있습니다.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
애플리케이션에 자동 계측을 연결하려면 다음 필수 환경 변수를 설정합니다.

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
DD_DOTNET_TRACER_HOME=/opt/datadog
LD_PRELOAD=/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

독립 실행형 애플리케이션인 경우 평소처럼 애플리케이션을 수동으로 다시 시작합니다.

선택 사항: [Source Code Integration][14]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

애플리케이션을 시작한 후 몇 분이 지나면 [Datadog APM > Profiler 페이지][15]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][16] 가이드를 참조하세요.
{% /tab %}

{% tab label="Internet Information Services(IIS)" %}
Profiler를 구성하고 활성화하려면 필요한 환경 변수를 설정합니다.
IIS 애플리케이션에 대해 Profiler를 활성화하려면 `HKLM\System\CurrentControlSet\Services\WAS` 및 `HKLM\System\CurrentControlSet\Services\W3SVC` 노드 아래의 레지스트리에 `DD_PROFILING_ENABLED` 환경 변수를 설정해야 합니다.

{% alert %}
v2.14.0부터는 MSI를 사용하여 SDK를 설치한 경우 `CORECLR_PROFILER` 또는 `COR_PROFILER`를 설정할 필요가 없습니다.
{% /alert %}

**레지스트리 편집기 사용:**

레지스트리 편집기에서 `HKLM\System\CurrentControlSet\Services\WAS` 및 `HKLM\System\CurrentControlSet\Services\W3SVC` 노드에 있는 `Environment`이라는 다중 문자열 값을 수정하고 값 데이터를 다음과 같이 설정합니다.

.NET Core 및 .NET 5 이상의 경우:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="IIS에서 .NET Core 애플리케이션에 대한 환경 변수를 생성하기 위해 레지스트리 편집기 사용" style="width:90%" /%}

.NET Framework의 경우:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="IIS에서 .NET Framework 애플리케이션에 대한 환경 변수를 생성하기 위해 레지스트리 편집기 사용" style="width:90%" /%}

환경 변수는 *모든* IIS 애플리케이션에 적용됩니다. IIS 10부터는 [`C:\Windows\System32\inetsrv\config\applicationhost.config` 파일][17]에서 각 IIS 애플리케이션에 대한 환경 변수를 설정할 수 있습니다. 자세한 내용은 [Microsoft 설명서][18]를 참조하세요.

관리자 권한으로 다음 명령을 실행하여 IIS를 완전히 중지하고 시작합니다.

```shell
net stop /y was
net start w3svc
```

{% alert level="danger" %}
`stop` 및 `start` 명령을 사용합니다. 재설정이나 재시작이 항상 작동하는 것은 아닙니다.
{% /alert %}

선택 사항: [Source Code Integration][14]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

애플리케이션을 시작한 후 몇 분이 지나면 [Datadog APM > Profiler 페이지][15]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][16] 가이드를 참조하세요.
{% /tab %}

{% tab label="Windows 서비스" %}
Profiler를 구성하고 활성화하려면 필요한 환경 변수를 설정합니다. 서비스에 대해 Profiler를 활성화하려면 서비스와 연결된 레지스트리 키에 `DD_PROFILING_ENABLED` 환경 변수를 설정해야 합니다. 프로파일러가 단독으로 실행 중인 경우(SDK가 비활성화됨) 선택적으로 `DD_SERVICE`, `DD_ENV` 및 `DD_VERSION` 환경 변수를 추가할 수 있습니다.

{% alert %}
v2.14.0부터는 MSI를 사용하여 SDK를 설치한 경우 `CORECLR_PROFILER` 또는 `COR_PROFILER`를 설정할 필요가 없습니다.
{% /alert %}

**레지스트리 편집기 사용:**

레지스트리 편집기에서 `HKLM\System\CurrentControlSet\Services\MyService` 키 아래에 `Environment`라는 이름의 다중 문자열 값을 생성한 다음, 값 데이터에 다음 내용을 설정합니다.

.NET Core 및 .NET 5 이상의 경우:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="Windows 서비스에 대한 환경 변수를 생성하기 위해 레지스트리 편집기 사용" style="width:90%" /%}

.NET Framework의 경우:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="Windows 서비스에 대한 환경 변수를 생성하기 위해 레지스트리 편집기 사용" style="width:90%" /%}

**PowerShell 스크립트 사용:**

.NET Core 및 .NET 5 이상의 경우:

```powershell
[string[]] $v = @(
    "CORECLR_ENABLE_PROFILING=1",
    "CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

.NET Framework의 경우:

```powershell
[string[]] $v = @(
    "COR_ENABLE_PROFILING=1",
    "COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

선택 사항: [Source Code Integration][14]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

애플리케이션을 시작한 후 몇 분이 지나면 [Datadog APM > Profiler 페이지][15]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][16] 가이드를 참조하세요.
{% /tab %}

{% tab label="Windows 독립 실행형 애플리케이션" %}
{% alert %}
v2.14.0부터는 MSI를 사용하여 SDK를 설치한 경우 `CORECLR_PROFILER` 또는 `COR_PROFILER`를 설정할 필요가 없습니다.
{% /alert %}

콘솔, ASP.NET(Core), Windows Forms 또는 WPF와 같은 비서비스 애플리케이션에 대해 프로파일러를 구성하고 활성화하려면 필요한 환경 변수를 설정합니다. 독립 실행형 애플리케이션에 대해 프로파일러를 활성화하려면 `DD_PROFILING_ENABLED` 환경 변수를 설정해야 합니다. 프로파일러가 단독으로 실행 중인 경우(SDK가 비활성화됨), 선택적으로 `DD_SERVICE`, `DD_ENV` 및 `DD_VERSION` 환경 변수를 설정할 수 있습니다. 권장되는 방법은 이러한 변수를 설정하고 애플리케이션을 시작하는 배치 파일을 만든 다음, 해당 배치 파일을 사용하여 애플리케이션을 실행하는 것입니다.

.NET Core 및 .NET 5 이상의 경우:

```shell
SET CORECLR_ENABLE_PROFILING=1
SET CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

.NET Framework의 경우:

```shell
SET COR_ENABLE_PROFILING=1
SET COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

선택 사항: [Source Code Integration][14]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

애플리케이션을 시작한 후 몇 분이 지나면 [Datadog APM > Profiler 페이지][15]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][16] 가이드를 참조하세요.
{% /tab %}

{% tab label="NuGet" %}
애플리케이션에 프로파일링을 연결하려면 다음 필수 환경 변수를 설정합니다.

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=<System-dependent path>
DD_PROFILING_ENABLED=1
LD_PRELOAD=<System-dependent path>
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
DD_DOTNET_TRACER_HOME=<APP_DIRECTORY>/datadog
```

`<APP_DIRECTORY>` 플레이스홀더의 값은 애플리케이션의 `.dll` 파일이 포함된 디렉터리 경로입니다. `CORECLR_PROFILER_PATH` 환경 변수의 값은 애플리케이션이 실행되는 시스템에 따라 달라집니다.

| 운영 체제 및 프로세스 아키텍처 | CORECLR_PROFILER_PATH 값 | LD_PRELOAD 값 |
|------------------------------------------|-------------------------------------|---------------------------|
| Alpine Linux x64 | `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux x64        | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Trace.ClrProfiler.Native.so` | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux ARM64      | `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Linux.ApiWrapper.x64.so`|
| Windows x64      | `<APP_DIRECTORY>\datadog\win-x64\Datadog.Trace.ClrProfiler.Native.dll` | 해당 없음 |
| Windows x86      | `<APP_DIRECTORY>\datadog\win-x86\Datadog.Trace.ClrProfiler.Native.dll` | 해당 없음 |

Linux에서 실행되는 Docker 이미지의 경우 `createLogPath.sh` 스크립트를 실행하도록 이미지를 구성합니다.

```text
RUN /<APP_DIRECTORY>/datadog/createLogPath.sh
```

Docker 예시는 [`dd-trace-dotnet` 리포지토리][19]에서 확인할 수 있습니다.

독립 실행형 애플리케이션인 경우 애플리케이션을 수동으로 다시 시작합니다.
{% /tab %}

{% tab label="Azure App Service" %}
다음 설치 지침([Windows][11] 또는 [Linux][12])에 따라 `DD_PROFILING_ENABLED=1`를 설정하여 프로파일러를 활성화합니다.
{% /tab %}

{% /tabs %}

## 구성 {% #configuration %}

다음 환경 변수를 사용하여 프로파일러를 구성할 수 있습니다. 이 설정 대부분은 Tracer 구성에도 적용됩니다. 이 설정 중 하나라도 변경되면 애플리케이션을 다시 시작합니다.

| 환경 변수                             | 유형          | 설명                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                   | 문자열        | [환경][20] 이름(예: `production`). 설정하지 않으면 `unspecified-environment` |입니다.
| `DD_SERVICE`               | 문자열        | [서비스][20] 이름(예: `web-backend`). 지정하지 않으면 .NET 프로파일러가 애플리케이션 이름(프로세스 진입 어셈블리 또는 프로세스 이름)에서 서비스 이름을 자동으로 확인하려고 시도합니다.    |
| `DD_VERSION`               | 문자열        | 서비스의 [버전][20]. 설정하지 않으면 `unspecified-version` |입니다.
| `DD_TAGS`                  | 문자열        | 업로드된 프로필에 적용할 태그입니다. 쉼표로 구분된 `<key>:<value>` 목록이어야 합니다(예: `layer:api,team:intake`).   |
| `DD_AGENT_HOST`            | 문자열        | 프로필을 보낼 호스트(Agent가 실행 중인 호스트)를 설정합니다. 호스트 이름 또는 IP 주소일 수 있습니다. `DD_TRACE_AGENT_URL`이 설정되어 있다면 무시됩니다. 기본값은 `localhost`입니다.  |
| `DD_TRACE_AGENT_PORT`      | 문자열        | 프로필이 전송되는 포트를 설정합니다(Agent가 연결을 수신 대기하는 포트). `DD_TRACE_AGENT_URL`이 설정되어 있다면 무시됩니다. 기본값은 `8126`입니다.  |
| `DD_TRACE_AGENT_URL`       | 문자열        | 프로필이 전송되는 URL 엔드포인트를 설정합니다. 설정하면 `DD_AGENT_HOST` 및 `DD_TRACE_AGENT_PORT`보다 우선 적용됩니다. 기본값은 `http://<DD_AGENT_HOST>:<DD_TRACE_AGENT_PORT>`입니다.  |
| `DD_TRACE_DEBUG`           | 불리언        | 디버그 로깅을 활성화하거나 비활성화합니다(문제 해결 조사 시 도움이 될 수 있음). 유효한 값은 `true` 또는 `false`입니다. 기본값은 `false`입니다.  |
| `DD_TRACE_LOG_DIRECTORY`   | 문자열        | .NET 프로파일러 로그용 디렉터리를 설정합니다. 기본값은 `%ProgramData%\Datadog .NET Tracer\logs\`입니다. (v2.24 이전에는 기본 디렉터리가 `%ProgramData%\Datadog-APM\logs\`였습니다.)  |
| `DD_PROFILING_ENABLED`     | 불리언        | `true`로 설정하면 .NET 프로파일러를 활성화합니다. 기본값은 `false`입니다.  |
| `DD_PROFILING_WALLTIME_ENABLED` | 불리언        | `false`로 설정하면 경과 시간 프로파일링을 비활성화합니다. 기본값은 `true`입니다.  |
| `DD_PROFILING_CPU_ENABLED` | 불리언        | `false`로 설정하면 CPU 프로파일링을 비활성화합니다. 기본값은 `true`입니다.  |
| `DD_PROFILING_EXCEPTION_ENABLED` | 불리언        | `false`로 설정하면 예외 프로파일링을 비활성화합니다. 기본값은 `true`입니다.  |
| `DD_PROFILING_ALLOCATION_ENABLED` | 불리언        | `true`로 설정하면 할당 프로파일링(미리 보기로 제공됨)을 활성화합니다. 기본값은 `false`입니다.  |
| `DD_PROFILING_LOCK_ENABLED` | 불리언        | `false`로 설정하면 잠금 경합 프로파일링을 비활성화합니다. 기본값은 `true`입니다.  |
| `DD_PROFILING_HEAP_ENABLED` | 불리언        | `true`로 설정하면 라이브 힙 프로파일링(미리 보기로 제공됨)을 활성화합니다. 기본값은 `false`입니다.  |
| `DD_PROFILING_GC_ENABLED` | 불리언        | `false`로 설정하면 타임라인 사용자 인터페이스에서 사용되는 가비지 컬렉션 프로파일링을 비활성화합니다. 기본값은 `true`입니다.  |
| `DD_PROFILING_HTTP_ENABLED` | 불리언        | `true`로 설정하면 타임라인 사용자 인터페이스에서 사용되는 송신 HTTP 요청 프로파일링을 활성화합니다. 기본값은 `false`입니다.  |
| `DD_PROFILING_HEAPSNAPSHOT_ENABLED` | 불리언        | `true`로 설정하면 메모리 사용량 증가가 감지될 때 힙 스냅샷을 정기적으로 생성하는 기능을 활성화합니다. 이는 [메모리 누수 사용자 인터페이스][6]에서 사용됩니다. 기본값은 `false`입니다.  |

{% alert level="danger" %}
IIS 애플리케이션의 경우, 위 Windows 서비스 탭에 표시된 대로 레지스트리(`HKLM\System\CurrentControlSet\Services\WAS` 및 `HKLM\System\CurrentControlSet\Services\W3SVC` 노드 아래)에서 환경 변수를 설정해야 합니다. 환경 변수는 *모든* IIS 애플리케이션에 적용됩니다.
IIS 10부터는 [`C:\Windows\System32\inetsrv\config\applicationhost.config` 파일][17]에서 각 IIS 애플리케이션에 대한 환경 변수를 설정할 수 있습니다. 자세한 내용은 [Microsoft 설명서][18]를 참조하세요.
{% /alert %}

[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: /ko/profiler/profiler_troubleshooting/dotnet#linux-containers
[4]: /ko/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[5]: /ko/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[6]: /ko/profiler/guide/solve-memory-leaks/
[7]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[8]: https://docs.datadoghq.com/ko/tracing/trace_collection/automatic_instrumentation/single-step-apm
[9]: https://github.com/DataDog/dd-trace-dotnet/releases
[10]: https://www.nuget.org/packages/Datadog.Trace.Bundle
[11]: /ko/serverless/azure_app_services/azure_app_services_windows/?tab=net#installation
[12]: /ko/serverless/azure_app_services/azure_app_services_linux/?tab=nodenetphppython#setup
[13]: /ko/profiler/profiler_troubleshooting/?code-lang=dotnet#avoid-enabling-the-profiler-machine-wide
[14]: /ko/integrations/guide/source-code-integration/?tab=net
[15]: https://app.datadoghq.com/profiling
[16]: /ko/profiler/profiler_troubleshooting/dotnet/
[17]: https://docs.microsoft.com/en-us/iis/get-started/planning-your-iis-architecture/introduction-to-applicationhostconfig
[18]: https://docs.microsoft.com/en-us/iis/configuration/system.applicationhost/applicationpools/add/environmentvariables/
[19]: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples/NugetDeployment
[20]: /ko/getting_started/tagging/unified_service_tagging
