---
description: Linux, Windows, macOS 및 클라우드 환경을 포함한 Datadog Agent 지원 운영 체제 및 플랫폼 전체
  목록
disable_toc: false
further_reading:
- link: agent/
  tag: 설명서
  text: Datadog Agent
title: 지원 플랫폼
---
Datadog Agent는 널리 사용되는 다양한 운영 체제 및 플랫폼에서 지원됩니다. 사용 중인 운영 체제가 아래 목록에 없는 경우, [소스 설치][1]가 도움이 될 수 있습니다.

{{< tabs >}}
{{% tab "Linux" %}}

## 64-BIT X86 {#64-bit-x86}

<table>
  <thead>
    <th>운영 체제</th>
    <th>OS 버전</th>
    <th>Agent 5 버전</th>
    <th>Agent 6 버전</th>
    <th>Agent 7 버전</th>
  </thead>
  <tr>
    <th rowspan='3'><a href='/agent/basic_agent_usage/amazonlinux/'>Amazon Linux</a></th>
    <td>2</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <td>2022</td>
    <td></td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <td>2023</td>
    <td></td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/deb/'>Debian</a> (systemd)</th>
    <td>7.0 (wheezy)</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.35.2</td>
    <td><= 7.35.2</td>
  </tr>
  <tr>
    <td>>= 8.0 (jessie)</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='2'>Debian (SysVinit)</th>
    <td>7.0 (wheezy)</td>
    <td></td>
    <td>6.6.0 - 6.35.2</td>
    <td><= 7.35.2</td>
  </tr>
  <tr>
    <td>>= 8.0 (jessie)</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/ubuntu/'>Ubuntu</a></th>
    <td>12.04</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
  </tr>
  <tr>
    <td>>= 14.04</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='3'><a href='/agent/basic_agent_usage/redhat/'>RedHat/<br>CentOS/</a><br>
    <a href="/agent/basic_agent_usage/oracle">Oracle Linux</a><br></th>
    <td>5.0</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
  </tr>
  <tr>
    <td>6.0</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.51.1</td>
    <td><= 7.51.1</td>
  </tr>
  <tr>
    <td>>= 7.0</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>AlmaLinux /<br>Rocky</a></th>
    <td>>= 8.0</td>
    <td></td>
    <td>>= 6.33.0</td>
    <td>>= 7.33.0</td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/suse/'>SUSE Enterprise Linux (systemd)</a></th>
    <td>11 SP4</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.32.4</td>
    <td><= 7.32.4</td>
  </tr>
  <tr>
    <td>>= 12.0</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th>SUSE Enterprise Linux (SysVinit)</th>
    <td>11 SP4</td>
    <td></td>
    <td>6.16.0 - 6.33.0</td>
    <td>7.16.0 - 7.33.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/suse/'>OpenSUSE (systemd)</a></th>
    <td>>= 15.0</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/fedora/'>Fedora</a></th>
    <td>>= 26</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
</table>

체크 표시({{< X >}})는 모든 마이너 및 패치 버전에 대한 지원을 나타냅니다.

## 64-BIT ARM V8 {#64-bit-arm-v8}

<table>
  <thead>
    <th>운영 체제</th>
    <th>OS 버전</th>
    <th>Agent 6 버전</th>
    <th>Agent 7 버전</th>
  </thead>
  <tr>
    <th rowspan=3><a href='/agent/basic_agent_usage/amazonlinux/'>Amazon Linux</a></th>
    <td>2</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <td>2022</td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <td>2023</td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/deb/'>Debian</a> (systemd)</th>
    <td>>= 9.0 (stretch)</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/ubuntu/'>Ubuntu</a></th>
    <td>>= 16.04</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>RedHat /<br>CentOS/</a><br>
    <a href='/agent/basic_agent_usage/oracle/'>Oracle Linux<br></a></th>
    <td>>= 8.0</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>AlmaLinux /<br>Rocky</a></th>
    <td>>= 8.0</td>
    <td>>= 6.33.0</td>
    <td>>= 7.33.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/fedora/'>Fedora</a></th>
    <td>>= 27</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
</table>

[1]: /ko/agent/basic_agent_usage/amazonlinux/
[2]: /ko/agent/basic_agent_usage/deb/
[3]: /ko/agent/basic_agent_usage/ubuntu/
[4]: /ko/agent/basic_agent_usage/redhat/
[7]: /ko/agent/basic_agent_usage/fedora/

{{% /tab %}}
{{% tab "Windows" %}}

<table>
  <thead>
    <th>운영 체제</th>
    <th>OS 버전</th>
    <th>Agent 5 버전</th>
    <th>Agent 6 버전</th>
    <th>Agent 7 버전</th>
    <th>참고</th>
  </thead>
  <tr>
    <th rowspan=3><a href='/agent/basic_agent_usage/windows/'>Windows Server</a></th>
    <td>2008 R2</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.45.1</td>
    <td><= 7.45.1</td>
    <td>Server 2008 R2는 <a href="https://github.com/golang/go/issues/24489">클록 드리프트 및 Go와 관련된 알려진 문제</a>의 영향을 받습니다.</td>
  </tr>
  <tr>
    <td>2012/R2</td>
    <td></td>
    <td><= 6.49.1</td>
    <td><= 7.49.1</td>
    <td></td>
  </tr>
  <tr>
    <td>2016, 2019, 2022, 2025</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
  <tr>
    <td rowspan=4>Windows</td>
    <td>7</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
    <td></td>
  </tr>
  <!-- Supported versions intentionally lowered from 7.49.x to 7.46.x, for more information see https://github.com/DataDog/documentation/pull/22642 -->
  <tr>
    <td>8.1</td>
    <td></td>
    <td><= 6.46.0</td>
    <td><= 7.46.0</td>
    <td></td>
  </tr>
  <tr>
    <td>10</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
  <tr>
    <td>11</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
</table>

체크 표시({{< X >}})는 모든 마이너 및 패치 버전에 대한 지원을 나타냅니다.

특정 버전의 Windows Agent를 설치하려면 [설치 프로그램 목록][8]을 참조하세요.

[8]: https://ddagent-windows-stable.s3.amazonaws.com/installers_v2.json

{{% /tab %}}
{{% tab "macOS" %}}

## 64-BIT X86 {#64-bit-x86-1}

| macOS 버전 | Agent 5   | Agent 6   | Agent 7         |
|---------------|-----------|-----------|-----------------|
| 10.10 - 10.11 | <= 5.11.3 |           |                 |
| 10.12         |           | <= 6.34.0 | <= 7.34.0       |
| 10.13         |           | <= 6.38.2 | <= 7.38.2       |
| 10.14         |           |           | 7.39.0 - 7.61.0 |
| 11            |           |           | 7.39.0 - 7.74.1 |
| 12            |           |           | 7.39.0 - 7.87.x |
| >= 13.0       |           |           | >= 7.39.0       |

## Apple ARM64 {#apple-arm64}

| macOS 버전 | Agent 7               |
|---------------|-----------------------|
| 11            | 7.70.0 - 7.74.1*      |
| 12            | 7.70.0 - 7.87.x*      |
| >= 13.0       | >= 7.70.0*            |

*64-BIT X86용 이전 버전은 [Rosetta 2](https://support.apple.com/en-us/102527) 에뮬레이션을 통해 Apple ARM64에서 사용할 수 있습니다.

{{% /tab %}}

{{% tab "클라우드 및 컨테이너" %}}

## 64-BIT X86 지원 {#64-bit-x86-support}

| Agent | [Docker][5] | [Kubernetes][6] | [Azure Stack HCI OS][7]  |
|-------|-------------|-----------------|--------------------------|
| 5 | >= 1.14 | 1.3 - 1.8 ||
| 6 | >= 1.14 | >= 1.3 | 모든 버전 |
| 7 | >= 1.14 | >= 1.3 | 모든 버전 |


## 64-BIT ARM V8 지원 {#64-bit-arm-v8-support}

Agent 6 및 7은 다음 64-BIT ARM V8 플랫폼을 지원합니다.

| 플랫폼    | 지원되는 버전 | 64-BIT ARM V8 지원 | 64-BIT X86 지원 |
|-------------|--------------------|-----------------------|--------------------|
| [Docker][5] | >= 1.14     | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| [Kubernetes][6] | >= 1.3   | <i class='icon-check-bold'> | <i class='icon-check-bold'> |


[5]: /ko/agent/docker/
[6]: /ko/agent/basic_agent_usage/kubernetes/
[7]: /ko/agent/basic_agent_usage/windows/

{{% /tab %}}

{{% tab "AIX" %}}

## Agent 7 {#agent-7}

Agent 7.85.0 이상 버전은 다음 [AIX][1] 버전을 지원합니다.

- 7.2 TL5 이상
- 7.3 TL1 이상

## Datadog UNIX Agent {#datadog-unix-agent}

[Datadog UNIX Agent][2]는 AIX용 레거시 Agent입니다. 다음 AIX 버전을 지원합니다.

- 6.1 TL9 SP6
- 7.1 TL5 SP3
- 7.2 TL3 SP0
- 7.3 TL3 SP0

**참고**: Datadog UNIX Agent는 특정 시스템 아키텍처용으로 개발되었으며, Windows, Linux 및 macOS Agent와는 다릅니다.

[1]: /ko/agent/supported_platforms/aix/
[2]: /ko/agent/guide/install-unix-agent-aix/
{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/supported_platforms/source/