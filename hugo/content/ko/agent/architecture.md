---
description: 주요 프로세스, Collector 및 Forwarder와 같은 구성 요소, 포트 구성을 포함한 Datadog Agent 아키텍처
  개요.
disable_toc: false
further_reading:
- link: /agent/supported_platforms/
  tag: Documentation
  text: 지원 플랫폼
- link: /agent/configuration/
  tag: Documentation
  text: Agent 구성
title: Agent 아키텍처
---
## Agent 아키텍처 {#agent-architecture}

Agent 6 및 7은 인프라 메트릭과 로그를 수집하고 [DogStatsD 메트릭][1]을 수신하는 메인 프로세스로 구성됩니다. 이 프로세스의 주요 구성 요소는 다음과 같습니다.

* Collector: 체크를 실행하고 메트릭을 수집합니다.
* Forwarder: Datadog으로 페이로드를 전송합니다.

다음 선택적 프로세스는 `datadog.yaml` 구성 파일에서 활성화된 경우 Agent에 의해 생성됩니다.

* APM Agent는 [트레이스][2]를 수집하는 프로세스입니다. 이 설정은 기본적으로 활성화되어 있습니다.
* Process Agent는 실시간 프로세스 정보를 수집하는 프로세스입니다. 기본적으로 Process Agent는 사용 가능한 컨테이너만 수집하며, 그렇지 않은 경우에는 비활성화됩니다.
* [Agent Data Plane][8] (미리 보기)은 메인 프로세스 대신 [DogStatsD 메트릭][1]을 수신, 집계 및 전달하는 프로세스입니다. 일부 Kubernetes 배포에서는 기본적으로 활성화되어 있습니다. [기본 활성화][9]를 참조하세요.

Windows에서 서비스는 다음과 같이 나열됩니다.

| 서비스               | 설명           |
|-----------------------|-----------------------|
| DatadogAgent          | Datadog Agent         |
| datadog-trace-agent   | Datadog Trace Agent   |
| datadog-process-agent | Datadog Process Agent |

기본적으로 Agent는 Linux에서 3개의 [포트][3]를, Windows 및 macOS에서 4개의 포트를 바인딩합니다.

| 포트 | 설명                                                                                 |
|------|---------------------------------------------------------------------------------------------|
| 5000 | Agent에 대한 런타임 메트릭을 노출합니다.                                                    |
| 5001 | Agent CLI 및 GUI에서 명령을 보내고 실행 중인 Agent로부터 정보를 가져오는 데 사용됩니다. |
| 5002 | Windows 및 macOS에서 GUI 서버를 구동합니다.                                                   |
| 8125 | DogStatsD 서버가 외부 메트릭을 수신하는 데 사용됩니다.                                  |

Agent Data Plane이 활성화되면 메인 프로세스 대신 포트 8125에 바인딩되며, 다음 추가 포트에도 바인딩됩니다.

| 포트 | 설명                                                                                           |
|------|-------------------------------------------------------------------------------------------------------|
| 5100 | Agent Data Plane에 대한 런타임 메트릭을 노출합니다.                                                   |
| 5101 | Agent Data Plane CLI 및 메인 Agent 프로세스가 Agent Data Plane으로 명령을 보내는 데 사용됩니다. |

포트 구성에 대한 자세한 내용은 [네트워크 트래픽][4]을 참조하세요.

### Collector {#collector}

Collector는 15초마다 모든 표준 메트릭을 수집합니다. Agent 6은 통합 및 [사용자 지정 검사][5]를 실행하기 위해 Python 2.7 인터프리터를 내장하고 있습니다.

### Forwarder {#forwarder}

Agent Forwarder는 HTTPS를 통해 Datadog으로 메트릭을 전송합니다. 버퍼링은 네트워크 분할이 메트릭 보고에 영향을 미치지 않도록 방지합니다. 메트릭은 크기 제한이나 미처리 전송 요청 수 제한에 도달할 때까지 메모리에 버퍼링됩니다. 그 후, Forwarder의 메모리 사용량을 관리 가능한 수준으로 유지하기 위해 가장 오래된 메트릭부터 삭제됩니다. 로그는 SSL 암호화 TCP 연결을 통해 Datadog으로 전송됩니다.

### DogStatsD {#dogstatsd}

Agent 6에서 DogStatsD는 [Etsy의 StatsD][6] 메트릭 집계 데몬을 Golang으로 구현한 것입니다. DogStatsD는 UDP 또는 UNIX 소켓을 통해 임의의 메트릭을 수신하고 취합하므로, 지연 시간 추가 없이 사용자 지정 코드를 계측할 수 있습니다. [DogStatsD][7]에 대해 자세히 알아보세요.

[Agent Data Plane][8]이 활성화되면 메인 Agent 프로세스 대신 DogStatsD 서버를 실행합니다. 체크에서 생성된 메트릭은 계속해서 메인 Agent 프로세스에 의해 처리됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/#metrics
[2]: /ko/tracing/guide/terminology/
[3]: /ko/agent/configuration/network/#open-ports
[4]: /ko/agent/configuration/network#configure-ports
[5]: /ko/extend/custom_checks/write_agent_check/
[6]: https://github.com/etsy/statsd
[7]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/
[8]: /ko/agent/configuration/agent-data-plane/
[9]: /ko/agent/configuration/agent-data-plane/#default-enablement