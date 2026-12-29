---
description: Datadog의 Container Monitoring UI 기능 개요
title: Container Monitoring
---
[Datadog Agent를 설치][1]한 후 Datadog Container Monitoring을 사용하여 컨테이너 리소스를 시각화할 수 있습니다. Kubernetes 환경의 경우 리소스 활용도를 추적하고, 워크로드를 자동으로 스케일링하며, 문제를 조사하고 해결할 수도 있습니다.

## 컨테이너 탐색 {#explore-containers}

{{< img src="infrastructure/livecontainers/live-containers-overview_2.png" alt="요약 정보가 포함된 라이브 컨테이너" width="80%" >}}

Datadog의 [**Containers Explorer**][2]는 모든 컨테이너에 대한 실시간 가시성을 제공합니다. 이 페이지를 구성하려면 [Containers Explorer 문서][3]를 읽어보세요.

## 컨테이너 이미지 탐색 {#explore-container-images}

{{< img src="security/vulnerabilities/container_images.png" alt="취약점과 컨테이너 열 정렬 기능을 강조하는 컨테이너 이미지 뷰" width="80%">}}

[**Container Images Explorer**][4]는 환경에서 사용되는 모든 이미지에 대한 인사이트를 제공하여 [Cloud Security][5] 취약점을 포함한 이미지의 배포 범위를 평가하도록 돕습니다. 이 페이지를 구성하려면 [Container Images Explorer 문서][6]를 읽어보세요. 

## Kubernetes 리소스 탐색 {#explore-kubernetes-resources}

{{< img src="infrastructure/livecontainers/orch_ex.png" alt="Kubernetes 포드를 보여주는 Orchestrator Explorer" style="width:80%;">}}

[**Kubernetes Explorer**][7]를 사용하면 포드, 클러스터, 워크로드 및 기타 Kubernetes 리소스를 모니터링할 수 있습니다. 이 페이지를 구성하려면 [Kubernetes Explorer 문서][8]를 읽어보세요.

### Kubernetes 리소스 활용도 {#kubernetes-resource-utilization}

인프라 전반에서 컴퓨팅 리소스가 어떻게 사용되는지에 대한 인사이트를 얻으려면 Kubernetes 섹션에서 [**Resource Utilization**][9] 탭을 선택하세요. 자세한 내용은 [Kubernetes Resource Utilization 문서][10]를 읽어보세요.

### Kubernetes Autoscaling {#kubernetes-autoscaling}

스케일링 권장 사항을 확인하고 자동 스케일링을 배포하려면 Kubernetes 섹션에서 [**Autoscaling**][11] 탭을 선택하세요. 자세한 내용은 [Autoscaling 설명서][12]를 참조하세요.

### Kubernetes 문제 해결 {#kubernetes-remediation}

Kubernetes 섹션에서 [**Remediation**][13] 탭을 선택하여 [Bits Code][14]로 오류를 조사하고 수정하세요. 자세한 내용은 [Bits Remediation 문서][15]를 참조하세요.

{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-remediation/"
 btn_hidden="false" header="미리 보기에 참여하세요!">}}
Bits Remediation의 자동 수정 기능은 미리 보기 상태입니다. 가입하려면 <strong>Request Access</strong>를 클릭한 후 양식을 작성합니다.
{{< /callout >}}

## Amazon Elastic Container Service(ECS) 리소스 탐색 {#explore-amazon-elastic-container-service-ecs-resources}

{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS 작업을 표시하는 ECS Explorer" style="width:80%;">}}

[**ECS Explorer**][16]를 사용하면 AWS 계정 전반에서 작업, 서비스 및 기타 Amazon ECS 구성 요소를 모니터링할 수 있습니다. 이 페이지를 구성하려면 [ECS Explorer 설명서][17]를 참조하세요.


[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=overview
[2]: https://app.datadoghq.com/containers
[3]: /ko/containers/monitoring/containers_explorer/
[4]: https://app.datadoghq.com/container-images
[5]: /ko/security/cloud_security_management
[6]: /ko/infrastructure/containers/container_images/
[7]: https://app.datadoghq.com/orchestration/explorer
[8]: /ko/containers/monitoring/kubernetes_explorer
[9]: https://app.datadoghq.com/orchestration/resource/pod
[10]: /ko/infrastructure/containers/kubernetes_resource_utilization
[11]: https://app.datadoghq.com/orchestration/scaling/summary
[12]: /ko/containers/monitoring/autoscaling
[13]: https://app.datadoghq.com/orchestration/remediation
[14]: /ko/bits_ai/bits_code
[15]: /ko/containers/bits_ai_kubernetes_remediation/
[16]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[17]: /ko/infrastructure/containers/amazon_elastic_container_explorer