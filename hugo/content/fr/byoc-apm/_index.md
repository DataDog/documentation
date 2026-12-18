---
description: Stockez et interrogez les spans APM dans votre propre compte AWS tout
  en utilisant l'interface utilisateur Datadog APM.
further_reading:
- link: /byoc-logs/
  tag: Documentation
  text: BYOC Logs
- link: /tracing/
  tag: Documentation
  text: APM
- link: /opentelemetry/
  tag: Documentation
  text: OpenTelemetry dans Datadog
title: BYOC APM
---
{{< callout url="#" btn_hidden="true" header="BYOC APM est en préversion" >}}
Pour demander l'accès, contactez l'équipe Datadog chargée de votre compte. L'installation en libre-service n'est pas disponible pour la préversion.
{{< /callout >}}

## Présentation {#overview}

Bring Your Own Cloud (BYOC) APM exécute l'ingestion, le traitement et le stockage des spans APM dans votre propre compte cloud. Vous examinez ces spans dans l'interface utilisateur Datadog APM.

Avec BYOC APM, vous contrôlez l'infrastructure et l'emplacement de vos données de trace. Vous utilisez Datadog pour rechercher des spans, explorer des services et surveiller les performances des applications.

BYOC APM étend l'offre BYOC pour les logs. Pour plus d'informations, consultez [BYOC Logs][1].

## Cas d'utilisation {#use-cases}

BYOC APM prend en charge les cas d'utilisation suivants :

- **Traçage à grande échelle** : si les coûts limitent votre couverture ou la durée de conservation de vos traces, exécutez le traitement et le stockage des spans sur votre propre infrastructure cloud. BYOC APM utilise le stockage d'objets comme couche de données durable. Vous pouvez appliquer vos engagements existants auprès de votre fournisseur cloud à cette infrastructure.
- **Résidence et contrôle des données** : stockez les données de trace dans votre propre compte cloud ou dans une zone géographique que vous approuvez. Utilisez cette option lorsque les réglementations, la politique de l'entreprise ou la sensibilité d'une application l'exigent.

<div class="alert alert-info">BYOC APM conserve le stockage des spans dans votre compte cloud, mais certaines données sont envoyées à Datadog. Les résultats des requêtes sont envoyés à Datadog pour affichage, et les métriques de trace, les métriques et les profils sont stockés dans Datadog. Incluez ces flux de données dans l'examen de la résidence des données, en plus du stockage des spans.</div>

## Fonctionnement {#how-it-works}

BYOC APM se compose de deux parties :

- **Plan de données** : s'exécute dans votre compte cloud. Il ingère, traite et stocke les spans.
- **Plan de contrôle et interface utilisateur APM** : s'exécutent dans Datadog. L'interface utilisateur APM envoie des requêtes au stockage de spans dans votre compte cloud.

### Composants {#components}

| Composant | Emplacement | Fonction |
| --- | --- | --- |
| [Datadog Operator][2] | Votre cluster Kubernetes | Déploie et met à niveau le plan de données. |
| OpenTelemetry Collector | Votre environnement | Envoie les traces et les métriques de trace via le protocole OpenTelemetry (OTLP). |
| [Observability Pipelines][3] Worker | Votre compte cloud | Reçoit les spans et les envoie vers la destination Datadog BYOC Traces. Au sein de cette destination, Datadog exécute un pipeline d'ingestion fixe qui prépare les spans pour le stockage et les requêtes. Vous ne pouvez pas modifier ce pipeline. |
| Cluster de base de données de traces | Votre compte cloud | Stocke les spans dans le stockage d'objets. Le cluster est dédié aux traces et est distinct des clusters BYOC Logs. |
| Métriques, métriques de trace et profils | Datadog | Reçoit les métriques de trace sans traitement, et stocke les métriques et les profils. |
| Interface utilisateur APM et plan de contrôle | Datadog | Envoie des requêtes au cluster de base de données de traces dans votre compte cloud et affiche les résultats dans l'interface utilisateur APM. |

### Flux de données {#data-flows}

BYOC APM fait circuler les données selon les flux suivants :

- **Spans** : votre application, instrumentée avec un SDK OpenTelemetry, envoie les spans à l'OpenTelemetry Collector via OTLP. L'OpenTelemetry Collector envoie les spans à l'Observability Pipelines Worker, qui les écrit dans le cluster de base de données de traces de votre compte cloud.
- **Métriques de trace** : l'OpenTelemetry Collector envoie des [métriques de trace][4], y compris les métriques RED (taux de requêtes, erreurs et latence), à l'Observability Pipelines Worker. Le Worker les envoie à Datadog sans traitement, afin que les métriques correspondent aux spans stockés dans votre compte cloud. Les métriques de trace fournissent les données pour les [pages de service][5], les [pages de ressource][6], les entrées du [Catalog][7] et les [moniteurs sur les métriques de trace][8].
- **Requêtes** : l'interface utilisateur APM dans Datadog interroge le cluster de base de données de traces dans votre compte cloud. Les résultats des requêtes s'affichent dans Datadog.

### Échantillonnage et attributs de span {#sampling-and-span-attributes}

BYOC APM n'échantillonne pas les spans. Pour contrôler le volume de spans, configurez l'échantillonnage dans votre SDK OpenTelemetry ou dans l'OpenTelemetry Collector.

BYOC APM mappe ces attributs de span OpenTelemetry principaux aux champs de span Datadog :

- Service
- Nom de l'opération
- Nom de la ressource
- Type de span
- Statut et erreur

### Configuration de l'organisation {#organization-setup}

Dans une organisation Datadog qui utilise BYOC APM :

- Toutes les traces sont stockées dans votre compte cloud, dans un cluster de base de données de traces.
- Les logs peuvent être stockés dans Datadog ou dans [BYOC Logs][1].

## Prérequis {#requirements}

Pour utiliser BYOC APM, vous avez besoin de :

- Un compte AWS et un cluster Amazon EKS
- Une équipe plateforme capable d'exploiter le plan de données, y compris l'installation et l'exploitation du [Datadog Operator][2]
- Un budget pour le calcul et le stockage d'objets utilisés par le plan de données
- Une organisation Datadog pour l'interface utilisateur APM et les métriques. Vous ne pouvez pas utiliser l'APM hébergé par Datadog et BYOC APM dans la même organisation.
- Applications instrumentées avec [OpenTelemetry][9] qui envoient des traces via OTLP par l'intermédiaire de l'OpenTelemetry Collector

La préversion prend uniquement en charge Amazon EKS. Les autres fournisseurs cloud et les déploiements sur site ne sont pas pris en charge.

L'installation de BYOC APM est similaire à celle de BYOC Logs. Pour les prérequis, tels que les versions minimales et les ressources cloud à créer, consultez [Installer BYOC Logs sur Amazon EKS][10].

## Fonctionnalités de la préversion {#preview-capabilities}

Le tableau suivant répertorie les fonctionnalités prises en charge et non prises en charge par BYOC APM dans la préversion :

| Domaine | Pris en charge | Non pris en charge |
| --- | --- | --- |
| Ingestion | Ingestion de traces OTLP et stockage de spans dans votre compte cloud | Ingestion par le Datadog Agent, personnalisation du pipeline |
| Recherche et analytique | Requêtes sur les spans historiques | Trace Queries, Live Search, DDSQL, regroupement par plusieurs attributs, tri selon un attribut de type chaîne, champs calculés, sélection de cluster dans [Trace Explorer][11] |
| Visualisations | | Widgets [Scatter Plot][12] et [Point Plot][13] |
| Métriques | Métriques RED : taux de requêtes, erreurs et latence | Tri par taux d'erreur, centiles, widget de distribution, [métriques personnalisées générées à partir de spans][14] |
| Services | [Pages de service][5], [pages de ressources][6], entrées du [Catalog][7] | Graphe de dépendance des services, configuration de remappage de service, [Error Tracking][15] |
| Moniteurs et SLO | [Moniteurs de métriques APM][8] (seuil et anomalie), [SLO basés sur des métriques][16] | Moniteurs d'analytique de traces |
| Logs | [Corrélation entre logs et traces][17], en utilisant l'ID de trace sur chaque log | |
| Agents IA | Outils du [Datadog MCP Server][18] permettant de rechercher des spans, de récupérer une trace et de la résumer | |
| Données de span | | Liens de span, événements de span, enrichissements |
| Gestion des données | | Filtres de rétention, Sensitive Data Scanner |

Datadog masque les fonctionnalités non prises en charge dans l'interface utilisateur, telles que les modèles de trace, la répartition de la latence, Generate Metrics et les pages de paramètres APM.

## Responsabilités {#responsibilities}

Vous et Datadog partagez la responsabilité d'un déploiement APM BYOC. Le plan de données s'exécute dans votre compte cloud ; votre équipe l'exploite donc et intervient en premier en cas de problème. Datadog fournit le logiciel qui s'exécute dans le plan de données, et exécute le plan de contrôle ainsi que l'interface utilisateur APM.

| Propriétaire | Responsabilités |
| --- | --- |
| Vous | Exploitez le plan de données : le cluster Kubernetes, l'infrastructure cloud et la gestion des versions. Utilisez le Datadog Operator pour automatiser le déploiement et les mises à niveau. Prenez en charge les coûts des ressources de calcul et du stockage d'objets utilisés par le plan de données. |
| Datadog | Fournit le Datadog Operator et le pipeline d'ingestion. Exécute le plan de contrôle et l'interface utilisateur APM. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/byoc-logs/
[2]: /fr/containers/datadog_operator/
[3]: /fr/observability_pipelines/
[4]: /fr/tracing/metrics/
[5]: /fr/tracing/services/service_page/
[6]: /fr/tracing/services/resource_page/
[7]: /fr/internal_developer_portal/catalog/
[8]: /fr/monitors/types/apm/
[9]: /fr/opentelemetry/
[10]: /fr/byoc-logs/install/aws_eks/#prerequisites
[11]: /fr/tracing/trace_explorer/
[12]: /fr/dashboards/widgets/scatter_plot/
[13]: /fr/dashboards/widgets/point_plot/
[14]: /fr/tracing/trace_pipeline/generate_metrics/
[15]: /fr/tracing/error_tracking/
[16]: /fr/service_level_objectives/metric/
[17]: /fr/tracing/other_telemetry/connect_logs_and_traces/
[18]: /fr/mcp_server/