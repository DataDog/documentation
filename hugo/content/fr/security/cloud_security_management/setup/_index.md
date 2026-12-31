---
aliases:
- /fr/security_platform/cloud_workload_security/getting_started
- /fr/security/cloud_workload_security/getting_started
- /fr/security/cloud_workload_security/setup
- /fr/security/threats/setup
- /fr/security_platform/cspm/getting_started
- /fr/security/cspm/getting_started
- /fr/security/cspm/setup
- /fr/security/misconfigurations/setup
- /fr/security/vulnerabilities/setup
- /fr/security/infrastructure_vulnerabilities/setup/
- /fr/security/cloud_security_management/setup/csm_enterprise
- /fr/security/cloud_security_management/setup/csm_cloud_workload_security
- /fr/security/cloud_security_management/setup/csm_pro
further_reading:
- link: /security/cloud_security_management/setup/coverage_data_collection_methods
  tag: Documentation
  text: Couverture de Cloud Security et méthodes de collecte de données
- link: /security/guide/aws_fargate_config_guide
  tag: Documentation
  text: Guide de configuration AWS Fargate pour Datadog Security
- link: /security/cloud_security_management/guide/agent_variables/
  tag: Guide
  text: Variables de l'agent Cloud Security
title: Configuration de Cloud Security
---
## Présentation {#overview}

Les ressources suivantes contiennent des informations sur la prise en main de Cloud Security :

- [Choisir une méthode de couverture et de collecte](#choose-a-coverage-and-collection-method)
- [Activer l'analyse Agentless](#enable-agentless-scanning) pour détecter les vulnérabilités des ressources prises en charge sans Agent sur chaque ressource
- [Déployer l'Unified Datadog Agent](#deploy-the-agent-for-deeper-context) pour le contexte du host et du runtime
- [Déployer à l'aide d'intégrations cloud](#deploy-using-cloud-integrations) pour l'évaluation de la configuration cloud et de l'identité
- [Analyser les images de conteneur en CI/CD](#container-image-scanning-in-cicd) avant le déploiement
- [Activer les logs AWS CloudTrail](#aws-cloudtrail-logs) pour obtenir un contexte supplémentaire sur Identity Risks
- [Désactiver Cloud Security](#disable-cloud-security)
- [Pour aller plus loin](#further-reading)

## Choisir une méthode de couverture et de collecte {#choose-a-coverage-and-collection-method}

Cloud Security utilise trois méthodes de collecte de données. Vous pouvez en utiliser plusieurs :

- **Unified Datadog Agent** collecte le contexte du host et du runtime. Cela inclut les déploiements Host Agent, Cluster Agent et serverless Agent.
- **Agentless** inclut des intégrations cloud pour l'évaluation de la configuration cloud et de l'identité, ainsi que l'analyse Agentless pour détecter les vulnérabilités des ressources prises en charge dans AWS, Azure et GCP.
- **Les intégrations de registre, de dépôt et de CI/CD** analysent les images de conteneur dans les registres ou pipelines CI/CD pris en charge et associent les résultats au code source.

Pour comparer la couverture par fonctionnalité et par méthode de collecte de données, consultez [Couverture de Cloud Security et méthodes de collecte de données][10].

## Activer l'analyse Agentless {#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">L'analyse Agentless n'est pas disponible sur le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Pour détecter les vulnérabilités des ressources AWS, Azure et GCP prises en charge, commencez par [activer l'analyse Agentless][1]. L'analyse Agentless ne nécessite pas le Datadog Agent sur chaque ressource analysée, mais la couverture dépend du fournisseur, du type de ressource et de la plateforme. Elle ne remplace pas les intégrations cloud, l'analyse d'images CI/CD ou la détection des menaces à l'exécution avec Workload Protection.

Vous pouvez exécuter des scanners Agentless dans votre propre compte cloud (auto-hébergés) ou laisser Datadog les exécuter pour vous (hébergés par Datadog, en préversion pour AWS). Pour comparer les options, consultez [Choisir où exécuter les scanners][11]. Pour en savoir plus sur l'analyse Agentless, consultez [Analyse Agentless de Cloud Security][2].

## Déployer l'Agent pour obtenir un contexte plus approfondi {#deploy-the-agent-for-deeper-context}

Déployez l'Unified Datadog Agent sur les hosts et les charges de travail critiques lorsque vous avez besoin d'un contexte de sécurité plus approfondi, de mises à jour des vulnérabilités en temps réel, de benchmarks de hosts ou d'une détection des menaces à l'exécution. Le tableau suivant compare la couverture offerte par les intégrations cloud, l'analyse Agentless et les déploiements de l'Agent. Pour plus d'informations, consultez [Configurer Cloud Security sur l'Agent][3].

<table>
  <thead>
    <tr>
      <th>Fonctionnalité</th>
      <th>Agentless</th>
      <th>Agentless &#43; déploiement basé sur l'Agent</th>
      <th>Déploiement basé sur l'Agent</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security Identity Risks</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security Misconfigurations</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">Benchmarks de hosts</a></td>
    <td></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/vulnerabilities">Cloud Security Vulnerabilities</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">Priorisation des vulnérabilités</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />Avec contexte d'exécution</td>
    <td>{{< X >}}<br />Avec contexte d'exécution</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">Fréquence de mise à jour des vulnérabilités</td>
    <td>12 heures</td>
    <td>Temps réel</td>
    <td>Temps réel</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security Inbox</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />Avec des informations plus précises</td>
    <td>{{< X >}}<br />Avec des informations plus précises</td>
  </tr>
</table>

## Activer des fonctionnalités supplémentaires {#enable-additional-features}

### Analyse d'images de conteneurs en CI/CD {#container-image-scanning-in-cicd}

Analysez les images de conteneurs à la recherche de vulnérabilités pendant vos pipelines CI/CD, avant de déployer les images en production. La CLI Datadog Security s'exécute directement dans vos jobs CI, ce qui vous permet de contrôler quand et comment les analyses sont exécutées. Pour plus d'informations, consultez [Analyse d'images de conteneurs en CI/CD][9].

### Logs AWS CloudTrail {#aws-cloudtrail-logs}

Utilisez les logs AWS CloudTrail pour obtenir davantage de contexte dans [Cloud Security Identity Risks][6]. Obtenez des informations plus détaillées sur l'utilisation des ressources cloud, en identifiant les utilisateurs et les rôles présentant des écarts importants entre les autorisations accordées et utilisées. Pour plus d'informations, consultez [Configurer les logs AWS CloudTrail pour Cloud Security][4].

### Déployer à l'aide d'intégrations cloud {#deploy-using-cloud-integrations}

Surveillez votre couverture en matière de conformité et de sécurité et protégez votre infrastructure cloud contre les attaques liées à IAM en activant l'analyse des ressources AWS, Azure, Google Cloud et OCI. Pour plus d'informations, consultez [Déployer Cloud Security à l'aide des intégrations cloud][7].

## Désactivez Cloud Security {#disable-cloud-security}

Pour plus d'informations sur la désactivation de Cloud Security, consultez les éléments suivants :

- [Désactiver Cloud Security Vulnerabilities][8]

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /fr/security/cloud_security_management/setup/agentless_scanning
[3]: /fr/security/cloud_security_management/setup/agent
[4]: /fr/security/cloud_security_management/setup/cloudtrail_logs
[6]: /fr/security/cloud_security_management/identity_risks
[7]: /fr/security/cloud_security_management/setup/cloud_integrations
[8]: /fr/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /fr/security/cloud_security_management/setup/ci_cd
[10]: /fr/security/cloud_security_management/setup/coverage_data_collection_methods/
[11]: /fr/security/cloud_security_management/setup/agentless_scanning/#choose-where-scanners-run