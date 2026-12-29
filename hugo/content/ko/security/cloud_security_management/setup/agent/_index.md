---
aliases:
- /ko/security/cloud_security_management/setup/csm_cloud_workload_security/agent
- /ko/security/cloud_security_management/setup/csm_pro/agent
- /ko/security/cloud_security_management/setup/csm_enterprise/agent
title: Agent에서의 Cloud Security 배포
type: multi-code-lang
---
다음 지침에 따라 Unified Datadog Agent에서 Cloud Security 구성 오류 및 취약점을 활성화합니다. Agent 배포는 호스트 및 런타임 컨텍스트, 실시간 취약점 업데이트, 호스트 벤치마크를 추가합니다.

Agent를 사용하지 않는 Identity Risks에 대해서는 [클라우드 통합][1]을 참조하세요. 모든 데이터 수집 방법을 비교하려면 [Cloud Security 범위 및 데이터 수집 방법][2]을 참조하세요.

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/docker/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/ecs_ec2/" src="integrations_logos/amazon_ecs.png" alt="ECS EC2" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/windows/" src="integrations_logos/windows.png" alt="Windows" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/linux/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

[1]: /ko/security/cloud_security_management/setup/cloud_integrations/
[2]: /ko/security/cloud_security_management/setup/coverage_data_collection_methods/