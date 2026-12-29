---
aliases:
- /es/security/cloud_security_management/setup/csm_cloud_workload_security/agent
- /es/security/cloud_security_management/setup/csm_pro/agent
- /es/security/cloud_security_management/setup/csm_enterprise/agent
title: Implementación de Cloud Security en el Agent
type: multi-code-lang
---
Utilice las siguientes instrucciones para habilitar Cloud Security Misconfigurations y Vulnerabilities en el Unified Datadog Agent. Las implementaciones del Agent añaden contexto del servidor y del entorno de ejecución, actualizaciones de vulnerabilidades en tiempo real y benchmarks del servidor.

Para Identity Risks, que no utiliza el Agent, consulte [integraciones en la nube][1]. Para comparar todos los métodos de recopilación de datos, consulte [Cobertura de Cloud Security y métodos de recopilación de datos][2].

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/docker/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/ecs_ec2/" src="integrations_logos/amazon_ecs.png" alt="ECS EC2" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/windows/" src="integrations_logos/windows.png" alt="Windows" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/linux/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

[1]: /es/security/cloud_security_management/setup/cloud_integrations/
[2]: /es/security/cloud_security_management/setup/coverage_data_collection_methods/