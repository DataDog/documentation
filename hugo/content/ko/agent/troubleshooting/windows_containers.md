---
further_reading:
- link: /containers/docker/?tab=windows
  tag: 설명서
  text: Docker Agent
- link: /containers/kubernetes/
  tag: 설명서
  text: Kubernetes Agent
- link: /agent/troubleshooting/
  tag: 설명서
  text: Agent 문제 해결
- link: /containers/guide/kubernetes-windows-deployments
  tag: 설명서
  text: Windows 노드가 있는 Kubernetes에 Datadog Agent 설치
title: Windows 컨테이너 문제
---
이 페이지에서는 컨테이너화된 Windows 애플리케이션 모니터링에 대한 알려진 미해결 문제를 설명합니다. 혼합 노드 Kubernetes 클러스터의 초기 설정을 보려면 [Windows 노드가 있는 Kubernetes에 Datadog Agent 설치][1]를 참조하세요.

## 일반적인 문제 {#common-issues}

컨테이너화된 Windows 애플리케이션 모니터링에는 Datadog Agent 7.19 이상이 필요합니다.

지원되는 OS 버전은 다음과 같습니다.
- Windows Server 2019(LTSC / 1809)
- Windows Server 2019 1909(Agent 7.39까지, Microsoft에서 더 이상 지원하지 않음)
- Windows Server 2019 2004 또는 20H1(Agent 7.39까지, Microsoft에서 더 이상 지원하지 않음)
- Windows Server 2019 20H2(Agent 7.33~7.39, Microsoft에서 더 이상 지원하지 않음)
- Windows Server 2022 LTSC(Agent >=7.34)

Hyper-V 격리 모드는 지원되지 않습니다.

디스크, IO 및 네트워크에 대한 호스트 메트릭은 비활성화되어 있습니다. Windows 서버에서 지원하지 않으므로 Agent 검사가 기본적으로 비활성화되어 있습니다.

## Docker 문제 {#docker-issues}

실시간 프로세스는 컨테이너에 표시되지 않습니다(Datadog Agent 제외).

## Kubernetes 문제 {#kubernetes-issues}

실시간 프로세스는 컨테이너에 표시되지 않습니다(Datadog Agent 제외).

### 혼합 클러스터(Linux + Windows) {#mixed-clusters-linux-windows}

혼합 노드 클러스터에 Datadog Agent를 배포하는 권장 방법을 알아보려면 [Windows 노드가 있는 Kubernetes에 Datadog Agent 설치][1]를 참조하세요. 이 설정은 클러스터 수준 모니터링을 위한 하나의 Cluster Agent 배포와 두 개의 DaemonSet(Linux 노드용 하나, Windows 노드용 하나)을 배포합니다. 각 Agent 포드는 자체 노드를 모니터링합니다. DaemonSet은 `nodeSelector` 및 `nodeAffinity` 규칙을 사용하여 올바른 노드에 포드를 예약합니다.

노드에 기본 `kubernetes.io/os: linux` 및 `kubernetes.io/os: windows` 레이블이 없는 경우 기본 DaemonSet 설정이 실패합니다. 각 노드에 일치하는 레이블을 추가하세요.

### Windows 배포에 대한 제한된 설정 옵션 {#limited-configuration-options-for-windows-deployments}

<div class="alert alert-info"> <code>DatadogAgent</code> 리소스만 사용하여 Windows 노드에 에이전트를 배포하는 것은 지원되지 않습니다.</div>

일부 기능은 Windows Kubernetes 노드에서 사용할 수 없습니다. 목록을 보려면 [Windows 배포에 대한 제한된 설정 옵션][2]을 참조하세요.

### Windows 배포에 대한 제한된 메트릭 {#limited-metrics-for-windows-deployments}

플랫폼 제한으로 인해 Windows 노드의 Agent 포드는 표준 메트릭의 일부만 보고합니다. 목록을 보려면 [수집된 데이터][3]를 참조하세요.

### APM 또는 DogStatsD용 HostPort {#hostport-for-apm-or-dogstatsd}

`HostPort`는 기본 OS 버전 및 CNI 플러그인에 따라 Kubernetes에서 부분적으로 지원됩니다.
`HostPort`가 작동하기 위한 요구 사항은 다음과 같습니다.

* Windows Server 버전이 1909 이상이어야 합니다.
* CNI 플러그인은 `portMappings` 기능을 지원해야 합니다.

다음 CNI 플러그인이 이 기능을 지원합니다.

* 공식 `win-bridge` 플러그인(버전 >= 0.8.6) - GKE에서 사용
* Azure CNI 플러그인 - AKS에서 사용
* `vpc-bridge` 플러그인(Kubernetes 1.27.1 이상) - EKS에서 사용

설정이 이러한 요구 사항을 충족하지 않는 경우, 애플리케이션 성능 모니터링(APM) 및 DogStatsD는 트레이서와 Agent 간 포드 투 포드 네트워킹이 설정된 경우에만 작동합니다. 포드 간 네트워킹을 설정하려면 [Kubernetes 서비스 기반 통신][4]을 사용하세요.

### Kubelet 검사 {#kubelet-check}

Kubernetes 버전에 따라 일부 Kubelet 메트릭을 사용할 수 없거나 Kubelet 검사가 시간 초과될 수 있습니다.
최적의 환경을 위해 Datadog Agent v7.19.2 이상에서 다음 중 하나를 사용하세요.

* Kubelet v1.16.13 이상(GKE의 경우 v1.16.11 이상)
* Kubelet v1.17.9 이상(GKE의 경우 v1.17.6 이상)
* Kubelet v1.18.6 이상
* Kubelet v1.19 이상

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/containers/guide/kubernetes-windows-deployments
[2]: /ko/containers/guide/kubernetes-windows-deployments#limited-configuration-options-for-windows-deployments
[3]: /ko/containers/guide/kubernetes-windows-deployments#data-collected
[4]: /ko/tracing/guide/setting_up_apm_with_kubernetes_service