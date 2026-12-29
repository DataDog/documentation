---
aliases:
- /ja/security/cloud_security_management/setup/csm_cloud_workload_security/agent
- /ja/security/cloud_security_management/setup/csm_pro/agent
- /ja/security/cloud_security_management/setup/csm_enterprise/agent
title: Agent への Cloud Security のデプロイ
type: multi-code-lang
---
以下の手順に従って、Unified Datadog Agent で Cloud Security Misconfigurations と Vulnerabilities を有効にします。Agent のデプロイにより、ホストとランタイムのコンテキスト、リアルタイムの脆弱性の更新、ホストのベンチマークが追加されます。

Agent を使用しない Identity Risks については、[クラウドインテグレーション][1] を参照してください。すべてのデータ収集方法を比較するには、[Cloud Security のカバレッジとデータ収集方法][2] を参照してください。

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/docker/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/ecs_ec2/" src="integrations_logos/amazon_ecs.png" alt="ECS EC2" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/windows/" src="integrations_logos/windows.png" alt="Windows" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/linux/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

[1]: /ja/security/cloud_security_management/setup/cloud_integrations/
[2]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/