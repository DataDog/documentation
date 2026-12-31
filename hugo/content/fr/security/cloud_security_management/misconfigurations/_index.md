---
algolia:
  tags:
  - cspm
aliases:
- /fr/security_platform/cspm/
- /fr/security/cspm/#glossary
- /fr/security/cspm/
- /fr/security/misconfigurations/
title: Mauvaises configurations de Cloud Security
---
Cloud Security Misconfigurations facilite l'évaluation et la visualisation de la posture de sécurité actuelle et historique de vos ressources cloud, l'automatisation de la collecte de preuves d'audit et la remédiation des mauvaises configurations qui exposent votre organisation à des attaques. En identifiant en continu les faiblesses de sécurité résultant de mauvaises configurations, les équipes peuvent atténuer les risques tout en garantissant la conformité aux normes du secteur.

Misconfigurations utilise des [intégrations cloud][16] pour évaluer les ressources cloud et utilise l'[Unified Datadog Agent][18] pour exécuter les benchmarks des hosts pris en charge. Misconfigurations est distinct d'Agentless Scanning, qui détecte les vulnérabilités des ressources prises en charge. Consultez [Couverture de Cloud Security et méthodes de collecte de données][17] pour comparer ces méthodes de collecte de données.

## Détecter les mauvaises configurations sur l'ensemble de vos ressources cloud {#detect-misconfigurations-across-your-cloud-resources}

Renforcez votre posture de sécurité et assurez une conformité continue en détectant, en hiérarchisant et en corrigeant les mauvaises configurations sur l'ensemble de vos ressources cloud à l'aide des [règles de conformité prêtes à l'emploi](#maintain-compliance-with-industry-frameworks-and-benchmarks) de Datadog.

Affichez une vue d'ensemble de votre posture de sécurité sur la [page Overview][1]. Examinez les détails des mauvaises configurations et analysez les configurations historiques avec la [page Misconfigurations Findings][2].

Cloud Security Misconfigurations évalue les ressources à des intervalles compris entre 15 minutes et 4 heures (selon le type). Datadog signale les nouvelles mauvaises configurations dès qu'une analyse est terminée et conserve un historique complet de toutes les mauvaises configurations des 15 derniers mois afin qu'elles soient disponibles en cas d'enquête ou d'audit.

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Page Misconfigurations Findings de Cloud Security Misconfigurations" width="100%">}}

## Maintenir la conformité avec les cadres et les benchmarks du secteur {#maintain-compliance-with-industry-frameworks-and-benchmarks}

Cloud Security Misconfigurations est fourni avec plus de 1 000 règles de conformité prêtes à l'emploi, maintenues par une équipe d'experts en sécurité. Les règles correspondent aux contrôles et aux exigences des normes de conformité et des benchmarks du secteur, tels que les cadres de conformité PCI et SOC2.

[Affichez les rapports de conformité][3] pour voir votre niveau de conformité par rapport à chaque contrôle d'un cadre de conformité. Les rapports présentent notamment les ressources ayant le plus de mauvaises configurations, une répartition détaillée du nombre de ressources dont les contrôles de configuration ont réussi ou échoué, ainsi que les trois principales règles à gravité élevée non respectées.

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="Cadres de conformité de Cloud Security Misconfigurations" width="100%">}}

## Gérer les règles de détection prêtes à l'emploi et personnalisées {#manage-out-of-the-box-and-custom-detection-rules}

Les [règles de détection prêtes à l'emploi][4] font ressortir les risques les plus importants afin que vous puissiez prendre immédiatement des mesures pour y remédier. Datadog développe en continu de nouvelles règles par défaut, qui sont automatiquement importées dans votre compte. [Personnalisez les règles][5] en définissant la manière dont chaque règle analyse votre environnement, [créez des règles personnalisées][6] et [configurez des notifications en temps réel en cas de détection de mauvaises configurations](#set-up-real-time-notifications).

{{< img src="security/cspm/detection_rules.png" alt="Règles de détection de Cloud Security Misconfigurations" width="100%">}}

## Configurer des notifications en temps réel {#set-up-real-time-notifications}

[Envoyez des notifications en temps réel][7] lorsqu'une nouvelle mauvaise configuration est détectée dans votre environnement, afin que vos équipes puissent prendre des mesures pour atténuer le risque. Les notifications peuvent être envoyées vers [Slack, e-mail, PagerDuty, webhooks et plus encore][8].

Utilisez des variables de modèle et le Markdown pour [personnaliser les messages de notification][9]. Modifiez, désactivez et supprimez les règles de notification existantes, ou créez de nouvelles règles et définissez une logique personnalisée pour le déclenchement d'une notification en fonction de la gravité et du type de règle.

## Examiner et corriger les mauvaises configurations {#review-and-remediate-misconfigurations}

Examinez les détails sur la [page Misconfigurations Findings][10], où vous pouvez consulter des informations détaillées sur une ressource, telles que sa configuration, les règles de conformité qui lui sont appliquées et les tags qui fournissent un contexte supplémentaire sur son propriétaire et son emplacement au sein de votre environnement. Si une mauvaise configuration ne correspond pas à votre cas d'utilisation métier ou constitue un risque accepté, vous pouvez [mettre la mauvaise configuration en sourdine][13] pour une durée indéterminée.

Pour remédier à une mauvaise configuration, vous pouvez :
- [Créer un ticket][15] et l'assigner à une équipe
- Utiliser [Workflow Automation][14] pour créer des workflows de remédiation automatisés (avec ou sans intervention humaine)
- Pour les ressources Terraform prises en charge :
  - Localiser le fichier et la ligne où se trouve la mauvaise configuration et identifier les propriétaires du code
  - Générer une pull request dans GitHub avec des modifications de code qui corrigent la mauvaise configuration sous-jacente

## Démarrez {#get-started}

{{< learning-center-callout header="Essayez Detect, Prioritize, and Remediate Cloud Security Risks with Datadog Cloud Security dans le Learning Center" btn_title="Inscrivez-vous maintenant" btn_url="https://learn.datadoghq.com/courses/csm-misconfigurations">}}
  Le Datadog Learning Center regorge de cours pratiques pour vous aider à en apprendre davantage sur ce sujet. Inscrivez-vous gratuitement pour apprendre à sécuriser vos environnements cloud grâce à la détection des mauvaises configurations de Cloud Security.
{{< /learning-center-callout >}}

{{< whatsnext >}}
  {{< nextlink href="/security/cloud_security_management/setup">}}Terminer l'installation et la configuration{{< /nextlink >}}
  {{< nextlink href="/getting_started/security/cloud_security_management">}}Premiers pas avec Cloud Security{{< /nextlink >}}
  {{< nextlink href="/account_management/rbac/permissions/#cloud-security-platform">}}Autorisations des rôles Datadog pour Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-cloud">}}Règles de détection cloud prêtes à l'emploi pour Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/default_rules/#cat-posture-management-infra">}}Règles de détection d'infrastructure prêtes à l'emploi pour Cloud Security Misconfigurations{{< /nextlink >}}
  {{< nextlink href="/security/cloud_security_management/misconfigurations/findings">}} En savoir plus sur les mauvaises configurations{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-azure-with-datadog/">}} Surveiller la posture de sécurité et de conformité de votre environnement Azure{{< /nextlink >}}
  {{< nextlink href="https://www.datadoghq.com/blog/cspm-for-gcp-with-datadog/">}} Améliorer la posture de conformité et de sécurité de votre environnement Google Cloud{{< /nextlink >}}
{{< /whatsnext >}}

[1]: https://app.datadoghq.com/security/csm
[2]: https://app.datadoghq.com/security/compliance
[3]: /fr/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[4]: /fr/security/default_rules/#cat-posture-management-cloud
[5]: /fr/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks#view-your-compliance-posture
[6]: /fr/security/cloud_security_management/misconfigurations/custom_rules
[7]: /fr/security/notifications/
[8]: /fr/security/notifications/#notification-channels
[9]: /fr/security/notifications/#detection-rule-notifications
[10]: /fr/security/cloud_security_management/misconfigurations/findings
[13]: /fr/security/cloud_security_management/review_remediate/mute_issues
[14]: /fr/security/cloud_security_management/review_remediate/workflows/
[15]: /fr/security/ticketing_integrations
[16]: /fr/security/cloud_security_management/setup/cloud_integrations/
[17]: /fr/security/cloud_security_management/setup/coverage_data_collection_methods/
[18]: /fr/security/cloud_security_management/setup/agent/