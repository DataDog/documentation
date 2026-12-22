---
aliases:
- /fr/security/cloud_security_management/setup/csm_cloud_workload_security/agent
- /fr/security/cloud_security_management/setup/csm_pro/agent
- /fr/security/cloud_security_management/setup/csm_enterprise/agent
title: Déploiement de Cloud Security sur l'Agent
type: multi-code-lang
---
Utilisez les instructions suivantes pour activer la détection des erreurs de configuration et des vulnérabilités de Cloud Security sur l'Unified Datadog Agent. Les déploiements de l'Agent ajoutent des informations contextuelles sur le host et l'environnement d'exécution, des mises à jour en temps réel sur les vulnérabilités et des référentiels pour le host.

Pour les risques liés à l'identité, qui n'utilisent pas l'Agent, consultez les [intégrations cloud][1]. Pour comparer toutes les méthodes de collecte de données, consultez [Couverture de Cloud Security et méthodes de collecte de données][2].

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< card-grid card_width="225px" image_width="200" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/docker/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/ecs_ec2/" src="integrations_logos/amazon_ecs.png" alt="ECS EC2" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/windows/" src="integrations_logos/windows.png" alt="Windows" >}}
  {{< image-card href="/security/cloud_security_management/setup/agent/linux/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

[1]: /fr/security/cloud_security_management/setup/cloud_integrations/
[2]: /fr/security/cloud_security_management/setup/coverage_data_collection_methods/