---
code_lang: linux
code_lang_weight: 30
further_reading:
- link: /security/application_security/how-it-works/
  tag: 설명서
  text: App and API Protection의 작동 방식
- link: /security/default_rules/?category=cat-application-security
  tag: 설명서
  text: OOTB App and API Protection 규칙
- link: /security/application_security/troubleshooting
  tag: 설명서
  text: App and API Protection 문제 해결
title: Linux에서 .NET용 App and API Protection 설정
type: multi-code-lang
---
{{% aap/aap_and_api_protection_dotnet_setup_options platform="linux" %}}
{{% aap/aap_and_api_protection_dotnet_overview %}}

## 전제 조건 {#prerequisites}

- Linux 운영체제
- .NET 애플리케이션
- 루트 또는 sudo 권한
- Systemd(서비스 관리용)
- Datadog API 키
- Datadog .NET SDK(버전 요구 사항은 [여기][1] 참조)

## 1. Datadog Agent 설치 {#1-installing-the-datadog-agent}

[Linux 호스트용 설정 지침][2]에 따라 Datadog Agent를 설치합니다.

## 2. App and API Protection 모니터링 활성화 {#2-enabling-app-and-api-protection-monitoring}

{{% aap/aap_and_api_protection_dotnet_navigation_menu %}}
{{% appsec-remote-config-activation %}}

### App and API Protection 모니터링 수동 활성화 {#manually-enabling-app-and-api-protection-monitoring}

**[Datadog .NET Tracer 패키지][3]**로 이동하여 다운로드할 최신 릴리스를 확인합니다.

{{< tabs >}}
{{% tab "AMD 64 플랫폼" %}}

운영 체제와 아키텍처를 지원하는 최신 *Datadog .NET Tracer 패키지*를 **다운로드하여 설치**합니다.

<div class="alert alert-danger">
  <strong>버전 참고:</strong> <strong>&#60;TRACER_VERSION&#62;</strong>을 라이브러리의 최신 3개 구성 요소 버전(예: 3.21.0)으로 바꿉니다.
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

다음 명령을 실행하여 패키지를 설치하고 적절한 권한으로 .NET 트레이서 로그 디렉터리 `/var/log/datadog/dotnet`을 만듭니다.

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && /opt/datadog/createLogPath.sh
```
{{% /tab %}}
{{% tab "ARM 64 플랫폼" %}}

운영 체제와 아키텍처를 지원하는 최신 *Datadog .NET Tracer 패키지*를 **다운로드하여 설치**합니다.

<div class="alert alert-danger">
  <strong>버전 참고:</strong> <strong>&#60;TRACER_VERSION&#62;</strong>을 라이브러리의 최신 3개 구성 요소 버전(예: 3.21.0)으로 바꿉니다.
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

다음 명령을 실행하여 패키지를 설치하고 적절한 권한으로 .NET 트레이서 로그 디렉터리 `/var/log/datadog/dotnet`을 만듭니다.

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz && /opt/datadog/createLogPath.sh
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger">
  SDK 설치에 문제가 있는 경우 <a href="/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux">트레이서 설치 가이드</a>를 확인하세요.
  <em>버전 참고:</em> <em>&lt;TRACER_VERSION&gt;</em>을 라이브러리의 최신 3개 구성 요소 버전(예: 3.21.0)으로 바꿉니다.
</div>


{{% collapse-content title="APM 추적 활성화" level="h4" %}}
필수 환경 변수를 설정하고 .NET 애플리케이션을 시작합니다.

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
```
{{% /collapse-content %}}

{{% collapse-content title="APM 추적 비활성화" level="h4" %}}
App and API Protection을 활성화한 상태에서 APM 추적을 비활성화하려면 APM 추적 변수를 'false'로 설정해야 합니다.

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
export DD_APM_TRACING_ENABLED=false
```

{{% /collapse-content %}}

## 3. 애플리케이션 실행 {#3-run-your-application}

위 설정으로 .NET 애플리케이션을 시작합니다.

{{% aap/aap_and_api_protection_verify_setup %}}

## 문제 해결 {#troubleshooting}

.NET 애플리케이션에 App and API Protection을 설정하는 과정에서 문제가 발생할 경우, [.NET App and API Protection 문제 해결 가이드][4]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/application_security/setup/compatibility/dotnet
[2]: /ko/agent/?tab=Linux
[3]: https://github.com/DataDog/dd-trace-dotnet/releases
[4]: /ko/security/application_security/setup/dotnet/troubleshooting