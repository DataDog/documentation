---
aliases:
- /fr/cloudprem/introduction/features/
description: Découvrez quelles fonctionnalités de Datadog Log Explorer sont prises
  en charge dans BYOC for Logs
further_reading:
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: Blog
  text: Unifiez les données sur Datadog BYOC avec des requêtes inter-clusters pour
    les équipes et les agents IA
title: Fonctionnalités prises en charge
---
## Présentation {#overview}

Datadog BYOC (Bring Your Own Cloud) for Logs apporte les principales fonctionnalités de Log Explorer à votre environnement auto-hébergé. Cette page présente les fonctionnalités disponibles, note les différences éventuelles avec la plateforme SaaS et vous aide à planifier vos workflows de logs.

## Fonctionnalités prises en charge {#supported-features}

### Recherche et visualisation {#search-and-visualization}

- Recherche plein texte sur n'importe quel attribut de log
- Visualisations Liste, Série temporelle, Top list, Tableau, Treemap, Graphique en secteurs et Nuage de points
- Regroupement dans Fields et Patterns (sauf décalage temporel mensuel)
- Regroupement et tri, y compris avec comptage des valeurs uniques
- Requêtes de regroupement à plat
- Filtrage et exploration basés sur des facettes
- Téléchargement au format CSV
- Pagination
- Notebooks (Preview)
- [Requêtes DDSQL dans les Notebooks][2] (Preview)

### Dashboards et monitors {#dashboards-and-monitors}

- Dashboards avec des données BYOC
- Moniteurs de logs sur les index BYOC

### Gestion des index {#index-management}

- Index multiples avec des périodes de rétention et des règles de routage indépendantes

### Contrôle d'accès {#access-control}

- RBAC via [Log Restriction Queries][1]

### Corrélation {#correlation}

- Corrélation entre un log dans BYOC et des métriques envoyées au SaaS Datadog
- Corrélation entre un log dans BYOC et des traces envoyées au SaaS Datadog
- Corrélation entre un log dans BYOC et des processus envoyés au SaaS Datadog

### Traitement {#processing}

- Pipelines de traitement configurables via Observability Pipelines
- Connexion Observability Pipeline

### Fonctionnalités IA {#ai-features}

- Bits Investigation (Preview)
- MCP Server (Preview)

<div class="alert alert-info">Bits Investigation et le serveur MCP ont le statut Preview. Les requêtes que ces fonctionnalités exécutent sur les données BYOC peuvent présenter des performances réduites.</div>

## Fonctionnalités non prises en charge {#unsupported-features}

BYOC ne prend pas en charge les fonctionnalités suivantes :

- SIEM
- Watchdog
- Recherche fédérée
- LiveTail
- Vue du contexte des logs

### Fonctionnalités de requête non prises en charge {#unsupported-query-capabilities}

- Requête CIDR
- Regroupement par transactions
- Fonctionnalités de requête avancées :
  - Champs calculés, y compris les champs calculés en ligne dans les requêtes DDSQL
  - Extraction Grok (parsing au moment de la requête)

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/logs-restriction-queries/
[2]: /fr/byoc-logs/guides/query_logs_with_ddsql/