---
algolia:
  tags:
  - uninstall
  - uninstalling
description: 인프라 모니터링 및 Custom Metrics 수집을 위해 IBM AIX 시스템에서 Datadog UNIX Agent를 설치하고
  관리하세요.
further_reading:
- link: /agent/architecture/#agent-architecture
  tag: 설명서
  text: Agent 아키텍처 자세히 알아보기
- link: /agent/configuration/network#configure-ports
  tag: 설명서
  text: 인바운드 포트 구성
- link: https://www.datadoghq.com/blog/announcing-ibm-aix-agent/
  tag: 블로그
  text: Datadog UNIX Agent로 AIX 모니터링
title: AIX용 Datadog UNIX Agent
---
이 페이지에서는 레거시 Datadog UNIX Agent를 다룹니다. 최신 기능과 지속적인 지원을 위해 [AIX용 Agent 7][12]을 설치하거나 해당 버전으로 업그레이드하는 것이 좋습니다. Agent 7이 지원하는 AIX 버전은 [지원되는 플랫폼][5]을 참조하세요.

## 개요 {#overview}
[Datadog UNIX Agent][4]는 IBM AIX(PowerPC 8+)에 호스트 수준 모니터링 기능을 제공하므로 시스템 메트릭을 시각화하고, 추가 Datadog 제품을 활성화하며, 여전히 온프레미스에서 실행 중인 서비스의 문제를 해결할 수 있습니다.

UNIX Agent는 [DogStatsD][11]를 사용하여 Infrastructure Monitoring과 Custom Metrics를 지원합니다. APM, 실시간 프로세스 모니터링, Cloud Network Monitoring, Log Management와 같은 다른 제품은 UNIX Agent에서 지원되지 않습니다. 지원되는 AIX 버전의 전체 목록은 [지원되는 플랫폼][5]을 참조하세요.

이 페이지에서는 AIX에서 Datadog UNIX Agent를 설치, 운영 및 제거하는 방법을 안내합니다.

## 설치 {#installation}

### 전제 조건 {#prerequisites}
- 각 호스트에 대한 루트 권한(또는 sudo)
- `.datadoghq.com`로의 아웃바운드 HTTPS(443)
- curl 또는 ksh(AIX에 기본적으로 포함됨)
- 호스트가 [지원되는 AIX 버전][5]을 실행 중인지 확인하세요.

### Agent 설치 {#install-the-agent}

AIX에 Agent를 설치하려면 `<DATADOG_API_KEY>`를 [Datadog API 키][8]로 바꾼 후 다음 명령을 실행하세요.

```shell
DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" ksh -c "$(curl -L https://raw.githubusercontent.com/DataDog/datadog-unix-agent/master/scripts/install_script.sh)"
```

### 설치 로그 파일 {#installation-log-files}

Agent 설치 로그는 `dd-aix-install.log` 파일에서 찾을 수 있습니다. 이 로깅을 비활성화하려면 설치 명령에서 `-e dd-aix-install.log` 파라미터를 제거하세요.

## 명령어 {#commands}

| 설명   | 명령어(root 권한으로)           |
|---------------|-----------------------------|
| Agent 시작   | `startsrc -s datadog-agent` |
| Agent 중지    | `stopsrc -s datadog-agent`  |
| Agent 서비스의 상태 | `lssrc -s datadog-agent`|
| Agent 상태 페이지 | `datadog-agent status`      |
| Flare 전송 | `datadog-agent flare` |
| 모든 명령 표시 | `datadog-agent --help`  |


## Agent 구성 {#configure-the-agent}

[Datadog Agent 구성 파일][7]은 `/etc/datadog-agent/datadog.yaml`에 위치해 있습니다. 이 YAML 파일에는 Datadog에 데이터를 전송하는 데 사용되는 호스트 전체 연결 세부 정보가 포함되어 있습니다.
- `api_key`: 조직의 [Datadog API 키][8]
- `site`: 대상 Datadog 리전([Datadog 사이트][1] 참조)
- `proxy`: 아웃바운드 트래픽에 대한 HTTP/HTTPS 프록시 엔드포인트([Datadog Agent 프록시 구성][9] 참조)
-  기본 태그, 로그 레벨 및 Datadog 구성

완전 주석형 참조 파일은 `/etc/datadog-agent/datadog.yaml.example`에 위치해 있으며, 비교하거나 복사하여 붙여넣을 수 있는 모든 사용 가능한 옵션을 나열합니다.

또는 사용 가능한 모든 구성 옵션을 확인하려면 [datadog.yaml.example 파일][10]을 참조하세요.


### 통합 파일 {#integration-files}

통합용 구성 파일은 `/etc/datadog-agent/conf.d/`에 있습니다.
각 통합에는 `<INTEGRATION>.d/`라는 자체 하위 디렉터리가 있으며, 여기에는 다음이 포함됩니다.
- `conf.yaml`: 통합이 메트릭과 로그를 수집하는 방식을 제어하는 활성 구성
- `conf.yaml.example`: 지원되는 키와 기본값을 보여주는 샘플


## 사용 가능한 통합 {#available-integrations}

기본 제공 통합
: `cpu`
: `filesystem`
: `iostat`
: `load`
: `memory`
: `uptime`
: `disk`
: `network`

추가 통합
: `process`
: `lparstats`
: `ibm_was` (WebSphere Application Server)


**참고:** 메트릭 커버리지는 UNIX, Linux, Windows 및 macOS 통합과 다를 수 있습니다.


## Agent 가동 시간 모니터링 {#monitor-agent-uptime}

`datadog.agent.running` 메트릭을 사용하여 Agent의 가동 시간을 모니터링할 수 있습니다. Agent가 Datadog에 보고 중인 경우 메트릭은 `1` 값을 내보냅니다.

## Agent 제거 {#uninstall-the-agent}

설치된 Agent를 제거하려면 다음 `installp` 명령을 실행하세요.

{{< code-block lang="shell" >}}
installp -e dd-aix-uninstall.log -uv datadog-unix-agent
{{< /code-block >}}

**참고:** Agent 제거 로그는 `dd-aix-uninstall.log` 파일에서 찾을 수 있습니다. 이 로깅을 비활성화하려면 제거 명령에서 `-e` 파라미터를 제거하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/site/#access-the-datadog-site
[4]: https://github.com/DataDog/datadog-unix-agent/blob/master/README.md
[5]: /ko/agent/supported_platforms/?tab=aix
[7]: /ko/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[8]: https://app.datadoghq.com/organization-settings/api-keys
[9]: /ko/agent/configuration/proxy/
[10]: https://github.com/DataDog/datadog-unix-agent/blob/master/docs/datadog.yaml.example
[11]: /ko/extend/dogstatsd/?tab=hostagent
[12]: /ko/agent/supported_platforms/aix/