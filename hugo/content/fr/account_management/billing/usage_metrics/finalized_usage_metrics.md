---
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation estimée
- link: /account_management/billing/usage_attribution/
  tag: Documentation
  text: Usage Attribution
title: Métriques d'utilisation finalisées
---
## Présentation {#overview}

Les métriques d'utilisation finalisées indiquent les totaux d'utilisation agrégés par heure pour les produits Datadog, avec des ventilations par tag.

Dans la plupart des endroits où vous interrogez des métriques, tels que Metrics Explorer, les dashboards, les notebooks et les moniteurs, vous pouvez remplacer la source de votre requête de **Metrics** par **Usage**. La source Usage répertorie les produits que votre organisation utilise et affiche l'utilisation pour chacun d'eux. Vous pouvez filtrer et regrouper l'utilisation par tags [Usage Attribution][4] et d'autres tags pertinents pour le produit, de la même manière que vous le faites avec d'autres métriques.

### Métriques d'utilisation finalisées dans les comptes multi-organisations {#finalized-usage-metrics-in-multi-org-accounts}

Si votre compte Datadog possède plusieurs organisations, les métriques d'utilisation finalisées indiquent l'utilisation à chaque niveau du compte. Chaque organisation voit sa propre utilisation et l'utilisation de ses organisations enfants, avec un tag `child_org_name` qui identifie chaque organisation enfant. Les organisations ne voient pas l'utilisation des organisations sœurs ou parentes.

### Métriques d'utilisation finalisées et votre facture {#finalized-usage-metrics-and-your-bill}

Les métriques d'utilisation finalisées indiquent l'utilisation totale traitée pour un produit, ce qui peut différer de l'utilisation facturée sur la page [Plan & Usage][5]. Votre contrat peut facturer l'utilisation en fonction de différentes agrégations et fenêtres temporelles. Les métriques d'utilisation finalisées sont des totaux d'utilisation traitée précis, et elles constituent des données d'entrée pour votre facture.

## Exigence {#requirement}

Pour afficher et utiliser les métriques d'utilisation finalisées, vous avez besoin de la [permission][1] Usage Read (`usage_read`).

## Afficher les métriques d'utilisation finalisées {#view-finalized-usage-metrics}

Pour afficher les métriques d'utilisation finalisées dans un notebook, un dashboard, le [Metrics Explorer][3] ou tout autre endroit où vous interrogez des métriques :

1. Dans l'éditeur de requête, cliquez sur **Metrics** et sélectionnez **Usage**.

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="Menu déroulant de la source de requête sur un éditeur de graphique avec Usage sélectionné au lieu de Metrics." style="width:100%;" >}}

2. Sélectionnez le produit pour lequel vous souhaitez afficher l'utilisation.
3. (Facultatif) Filtrez ou regroupez par tags spécifiques au produit et par tags Usage Attribution.

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="Requête d'utilisation pour Infra Hosts filtrée par child_org_name:self et regroupée par env, avec une agrégation horaire par somme." style="width:100%;" >}}

## Créer un moniteur d'utilisation {#create-a-usage-monitor}

Créez un moniteur sur les métriques d'utilisation finalisées pour être alerté lorsque votre utilisation diffère de ce que vous attendez.

1. Accédez à [**Monitors > New Monitor**][2] et sélectionnez **Usage**.

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="Option Usage sur la page New Monitor." style="width:20%;" >}}

2. Sélectionnez un type de moniteur d'utilisation : **Usage Threshold** ou **Usage Change**.
3. Spécifiez l'utilisation à suivre. Sélectionnez un produit, puis filtrez ou regroupez par tags.
4. Définissez les conditions d'alerte.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Configuration du moniteur d'utilisation avec les types de moniteur Usage Threshold et Usage Change, la requête d'utilisation et les conditions d'alerte." style="width:80%;" >}}

## Produits pris en charge {#supported-products}

Les métriques d'utilisation finalisées pour chaque produit ont une latence de **Same Day** (4-12 heures) ou **Next Day** (16-24 heures).

### IA {#ai}

| Produit | Latence |
| --- | --- |
| Agent Observability | Same Day |
| AI Credits | Same Day |
| Bits AI SRE Investigations | Same Day |
| GPU Monitoring | Same Day |

### Application Performance Monitoring {#application-performance-monitoring}

| Produit | Latence |
| --- | --- |
| APM | Next Day |
| APM DevSecOps | Next Day |
| APM Edge Device Monitoring | Same Day |
| APM Ephemeral | Next Day |
| APM Ingest | Same Day |
| DBM Hosts | Same Day |
| Fargate APM | Same Day |
| Fargate APM (+ Profiler add-on) | Same Day |
| Indexed Spans | Same Day |
| Ingested Spans | Same Day |
| Profiled Containers | Next Day |
| Profiled Fargate Tasks | Next Day |
| Profiled Hosts | Next Day |
| Serverless APM (Functions) | Next Day |
| Serverless APM (Managed Apps) | Next Day |
| USM Hosts | Next Day |
| USM on Infra Hosts | Next Day |

### Data Observability {#data-observability}

| Produit | Latence |
| --- | --- |
| Data Observability: Jobs Monitoring (Clusters) | Same Day |
| Data Observability: Jobs Monitoring (Databricks Serverless) DBU | Next Day |
| Data Observability: Jobs Monitoring (Orchestrators) | Same Day |
| Data Observability : Quality Monitoring | Same Day |
| Data Stream Monitoring | Same Day |
| DSM Kafka Console Brokers | Same Day |
| Serverless Apps DSM Fargate | Next Day |

### Gestion de l'expérience numérique {#digital-experience-management}

| Produit | Latence |
| --- | --- |
| DEM Experiments | Same Day |
| Export Pipelines | Same Day |
| Mobile App Testing and Monitoring | Same Day |
| Parallel Testing Slots | Same Day |
| Product Analytics | Same Day |
| RUM | Next Day |
| RUM Investigate | Same Day |
| RUM Managed Archive (180 Day Retention) | Same Day |
| RUM Managed Archive (30 Day Retention) | Same Day |
| Archive gérée RUM (rétention de 90 jours) | Le jour même |
| RUM Measure | Le jour même |
| Profilage RUM | Le jour même |
| RUM avec Session Replay | Le lendemain |
| RUM sans Session Replay | Le lendemain |
| Session Replay | Le jour même |
| Exécutions de tests d'API Synthetics | Le jour même |
| Exécutions de tests de navigateur Synthetics | Le jour même |

### Infrastructure Monitoring {#infrastructure-monitoring}

| Produit | Latence |
| --- | --- |
| Cloud Cost Management | Le lendemain |
| Dépenses Cloud Cost Management surveillées | Le lendemain |
| Cloud Network Hosts | Le jour même |
| Containers | Le lendemain |
| Custom Metrics | Le lendemain |
| Tâches Fargate | Le lendemain |
| Points indexés | Le lendemain |
| Infra Basic éphémère | Le lendemain |
| Hôtes Infra Basic | Le lendemain |
| Infra DevSecOps Enterprise Containers | Le lendemain |
| Hôtes Infra DevSecOps | Le lendemain |
| Infra DevSecOps Pro Containers | Le lendemain |
| Surveillance des appareils Infra Edge | Le lendemain |
| Infra éphémère | Le lendemain |
| Infra Hosts | Le lendemain |
| Gestion du stockage Infra | Le jour même |
| vCPU Infra | Le lendemain |
| Custom Metrics ingérées | Le lendemain |
| Points ingérés | Le lendemain |
| Appareils IoT | Le lendemain |
| vCPU Kubernetes Autoscaling | Le jour même |
| Noms de métriques | Le lendemain |
| Points d'accès sans fil NDM | Le jour même |
| Enregistrements NetFlow | Le jour même |
| Appareils réseau | Le jour même |
| Network Path | Le jour même |
| Fonctions Serverless | Le lendemain |
| Invocations Serverless | Le lendemain |
| Serverless Monitoring (fonctions) | Le lendemain |
| Serverless Monitoring (applications gérées) | Le lendemain |
| Métriques standard | Le lendemain |

### Gestion des logs {#log-management}

| Produit | Latence |
| --- | --- |
| Calcul Flex Logs (très grand) | Le jour même |
| Calcul Flex Logs (très petit) | Le jour même |
| Calcul Flex Logs (grand) | Le jour même |
| Calcul Flex Logs (moyen) | Le jour même |
| Calcul Flex Logs (petit) | Le jour même |
| Instances Flex Logs Compute Extra Small Plus | Le jour même |
| Flex Logs stockés | Le jour même |
| Flex Logs stockés (Starter) | Le jour même |
| Logs indexés | Le lendemain |
| Logs ingérés | Le jour même |
| Go analysés par Logs Archive Search | Le jour même |
| Logs Forwarding | Le jour même |
| Observability Pipelines | Le lendemain |
| Archives en ligne | Le jour même |

### Fonctionnalités de la plateforme {#platform-capabilities}

| Produit | Latence |
| --- | --- |
| Audit Trail | Le jour même |
| Transfert d'événements Audit Trail | Le jour même |

### Security {#security}

| Produit | Latence |
| --- | --- |
| Offre groupée Advanced Code Security | Le lendemain |
| Jetons AI Guard | Le jour même |
| App and API Protection (tâches Fargate) | Le lendemain |
| App and API Protection (hôtes) | Le jour même |
| App and API Protection (Serverless) | Le lendemain |
| Cloud Security Management Containers | Le lendemain |
| Cloud Security Management Hosts | Le lendemain |
| Cloud Security Posture Management Containers | Le lendemain |
| Cloud Security Posture Management Hosts | Le lendemain |
| Cloud SIEM | Le lendemain |
| Cloud SIEM - Logs analysés (module complémentaire) | Le jour même |
| Cloud SIEM - Rétention de 12 mois | Le jour même |
| Cloud SIEM - Rétention de 6 mois | Le jour même |
| Offre groupée Core Code Security | Le lendemain |
| IaC Security | Le jour même |
| Offre groupée Pro Code Security | Le lendemain |
| Runtime Code Analysis (IAST) | Le jour même |
| Secret Scanning | Le jour même |
| Logs Security analysés et indexés | Le jour même |
| Sensitive Data Scanner | Le jour même |
| Software Composition Analysis (SCA) | Le jour même |
| Software Composition Analysis (SCA) Fargate | Le jour suivant |
| Static Code Analysis (SAST) | Le jour même |
| Static Software Composition Analysis (SCA) | Le jour même |
| Workload Protection Containers | Le jour suivant |
| Workload Protection Fargate | Le jour suivant |
| Workload Protection Hosts | Le jour même |

### Service Management {#service-management}

| Produit | Latence |
| --- | --- |
| App Builder Published Apps | Le jour même |
| Événements personnalisés | Le jour même |
| Enterprise Incident Response Seats | Le jour même |
| Event Management | Le jour même |
| Incident Management | Le jour même |
| On-Call | Le jour même |
| Exécutions de workflow | Le jour même |

### Software Delivery et développeurs {#software-delivery-and-developers}

| Produit | Latence |
| --- | --- |
| CI Pipeline Visibility | Le jour même |
| CI Pipeline Visibility Indexed Spans | Le jour même |
| Code Coverage | Le jour même |
| Error Tracking | Le jour même |
| Feature Flags | Le jour même |
| Test Optimization Committers | Le jour même |
| Test Optimization Spans | Le jour même |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /fr/metrics/explorer/
[4]: /fr/account_management/billing/usage_attribution/
[5]: /fr/account_management/plan_and_usage/