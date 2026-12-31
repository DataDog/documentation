---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-security-graph/
  tag: 블로그
  text: Datadog Security Graph로 클라우드 보안 관계를 시각화해 보세요.
- link: https://www.datadoghq.com/blog/security-graph-attack-paths
  tag: 블로그
  text: Datadog Cloud Security를 통해 리소스 간 노출 경로 추적
title: Security Graph를 사용한 공격 경로 조사
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Security Graph는 선택한 사이트에서 사용할 수 없습니다({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

클라우드 보안에서 가장 지속적인 과제 중 하나는 공격 경로 탐지 결과와 관련된 리소스 및 관계를 이해하는 것입니다. AWS와 Azure를 지원하는 Security Graph를 사용하면 탐지 결과의 측면 패널에 있는 **Context Graph**를 사용하여 노출, 취약점 및 권한이 탐지된 위험에 어떻게 기여하는지 이해할 수 있습니다.

그래프는 선택한 탐지 결과에 대한 컨텍스트를 보여줍니다. 표시되는 리소스와 관계는 탐지 규칙 및 사용 가능한 클라우드 데이터에 따라 다릅니다.

{{< img src="security/csm/security_graph.png" alt="AWS EC2 인스턴스, IAM 역할 및 S3 버킷 간의 관계를 보여주는 그래프" width="100%">}}

## 공격 경로의 Context Graph 열기 {#open-an-attack-paths-context-graph}

1. Datadog에서 **Security** > [**Inbox**][1]로 이동합니다.
1. **Finding Type** 목록에서 **attack_path** 옆의 **Only**를 클릭하여 Security Inbox 탐지 결과를 필터링합니다.
1. 탐지 결과를 클릭하여 측면 패널에서 확인합니다. Security Inbox에 그룹화가 적용된 경우, 그룹을 연 다음 그룹 내의 탐지 결과를 클릭하여 확인합니다.
1. 탐지 결과와 관련된 리소스 및 관계를 검사하려면 **Context Graph**로 스크롤합니다.
1. 그래프에서 리소스를 클릭하여 세부 정보를 확인합니다.

## 탐지된 위험 조사 {#investigate-the-detected-risk}

그래프에 표시된 관계를 따라가며 탐지 결과를 이해합니다. 예를 들어, AWS 공격 경로는 심각도가 높거나 치명적인 취약점이 있고 S3 버킷의 민감한 데이터를 읽을 수 있는 공개적으로 접근 가능한 EC2 인스턴스를 식별할 수 있습니다. 그래프는 이 탐지 결과와 관련된 노출 및 액세스 관계에 대한 컨텍스트를 제공합니다.

그래프와 함께 탐지 결과의 설명 및 수정 지침을 검토하여 해결해야 할 리소스 구성, 권한 또는 취약점을 결정합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/issues