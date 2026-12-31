---
aliases:
- /fr/security/cloud_security_management/setup/supported_deployment_types/
title: Couverture de Cloud Security et méthodes de collecte de données
---
{{< partial name="security-platform/CSW-billing-note.html" >}}

Cloud Security vous aide à trouver et à corriger les problèmes de sécurité en production et avant le déploiement. Choisissez une ou plusieurs méthodes de collecte de données, puis utilisez les tableaux de couverture pour comparer ce que chaque capacité prend en charge.

## Méthodes de collecte de données {#data-collection-methods}

### Agentless {#agentless}

- [Connectez un compte cloud][1] pour activer Misconfigurations et Identity Risks.
- [Activez l'analyse Agentless][2] pour trouver des vulnérabilités dans les environnements de production pris en charge.

### Unified Datadog Agent {#unified-datadog-agent}

- [Déployez l'Unified Datadog Agent][3] pour collecter le contexte de sécurité à partir des hosts, de Docker et des environnements Kubernetes.

### Intégrations de registre, de référentiel et de CI/CD {#registry-repository-and-cicd-integrations}

- Analysez les images de conteneur dans un [registre][4] ou un [pipeline CI/CD][5].
- Connectez des [référentiels][6] pour les vérifications IaC, les emplacements de code et la remédiation.

## Couverture de production par capacité {#production-coverage-by-capability}

| Environnement | Misconfigurations | Identity Risks | Vulnérabilités |
|---------------|-------------------------------------------|--------------------|-----------------------------------------|
| Compte cloud | Vérifications des ressources cloud | Intégrations cloud | Non applicable |
| Hosts | Benchmarks de l'Agent pour les hosts pris en charge | Non applicable | Hosts et images de hosts pris en charge |
| Docker | Benchmarks de l'Agent sur les hosts Docker | Non applicable | Images de conteneur |
| Kubernetes | Benchmarks de l'Agent et vérifications des ressources cloud | Non applicable | Hosts de cluster et images de conteneur |
| Serverless | Vérifications des ressources cloud | Non applicable | Fonctions et images de conteneur prises en charge |

- Les vérifications des ressources cloud utilisent des intégrations cloud. La fonctionnalité Misconfigurations est disponible pour AWS, Azure, Google Cloud et OCI. Les benchmarks de hosts nécessitent l'Agent ; consultez les [guides de configuration de l'Agent][3] pour connaître les exigences de la plateforme.
- Identity Risks utilise des intégrations cloud et est disponible pour AWS, Azure et Google Cloud.
- La couverture des vulnérabilités varie selon l'environnement et la méthode de collecte. L'Agentless Scanning couvre les ressources AWS, Azure et Google Cloud prises en charge ; utilisez l'Agent pour les hosts sur site pris en charge. Consultez [Compatibilité de Cloud Security Vulnerabilities][10] et [Compatibilité de l'Agentless Scanning][11].

## Trouver et corriger les problèmes avant la mise en production {#find-and-fix-issues-before-production}

| Où vous travaillez     | Ce que Datadog prend en charge                                                                                                           | Produit principal et documentation                                          |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| Registre de conteneurs | Analysez les images au repos dans Amazon ECR et Google Artifact Registry. Les autres registres pris en charge nécessitent une image en cours d'exécution ou mise en cache.                                                                        | [Registres d'images de conteneurs pour l'Agentless Scanning][4]                         |
| Pipeline CI/CD     | Analysez les images de conteneurs avant le déploiement et liez les résultats au Dockerfile et au commit qui les a introduits.                    | [Analyse d'images de conteneurs en CI/CD][5]                                     |
| Dépôt         | Exécutez des vérifications IaC avant la fusion et mappez les résultats de Cloud Security au dépôt IaC, au fichier, à la ligne et au propriétaire du code pour la remédiation. | [Code Security][8], [intégration du code source][6] et [remédiation IaC][9] |

Vous pouvez combiner ces méthodes : analysez avant le déploiement et utilisez des déploiements Agentless ou de l'Agent pour trouver des problèmes en production.

## Compatibilité détaillée {#detailed-compatibility}

Pour plus de détails sur le fournisseur, le système d'exploitation, le registre, la plateforme et l'implémentation, consultez les pages suivantes :

{{< whatsnext desc="Pour obtenir des instructions de configuration et des détails sur la compatibilité :" >}}
   {{< nextlink href="/security/cloud_security_management/setup/cloud_integrations/" >}}Intégrations cloud{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agentless_scanning/compatibility/" >}}Compatibilité de l'Agentless Scanning{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agent/" >}}Déployer Cloud Security sur l'Unified Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/ci_cd/" >}}Analyse d'images de conteneurs dans la CI/CD{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /fr/security/cloud_security_management/setup/cloud_integrations/
[2]: /fr/security/cloud_security_management/setup/agentless_scanning/enable/
[3]: /fr/security/cloud_security_management/setup/agent/
[4]: /fr/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[5]: /fr/security/cloud_security_management/setup/ci_cd/
[6]: /fr/security/cloud_security_management/code_locations/
[8]: /fr/security/code_security/
[9]: /fr/security/cloud_security_management/setup/iac_remediation/
[10]: /fr/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility/
[11]: /fr/security/cloud_security_management/setup/agentless_scanning/compatibility/