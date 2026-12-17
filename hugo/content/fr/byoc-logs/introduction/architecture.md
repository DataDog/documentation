---
aliases:
- /fr/cloudprem/architecture/
- /fr/cloudprem/introduction/architecture/
description: Comprenez comment Observability Pipelines et le moteur BYOC Logs collectent,
  stockent, maintiennent et interrogent les logs dans votre environnement.
further_reading:
- link: /observability_pipelines/
  tag: Documentation
  text: Observability Pipelines
- link: /byoc-logs/install/
  tag: Documentation
  text: Prérequis à l'installation de BYOC Logs
- link: /byoc-logs/introduction/network/
  tag: Documentation
  text: Connecter BYOC Logs à Datadog
title: Architecture
---
## Présentation {#overview}

{{< img src="/cloudprem/overview_architecture_v2.png" alt="Architecture de BYOC Logs montrant les sources de logs envoyant des données via Observability Pipelines vers le moteur BYOC Logs. Le moteur contient des indexeurs, des compacteurs, des searchers, un plan de contrôle, un metastore et un janitor, et utilise le stockage objet et PostgreSQL. Les searchers se connectent à l'interface utilisateur Datadog." style="width:100%;" >}}

BYOC (Bring Your Own Cloud) Logs se compose de deux blocs principaux :

- [**Observability Pipelines**][1] collecte, traite et achemine les logs.
- Le **moteur BYOC Logs** indexe, stocke et interroge les logs. Datadog distribue le moteur sous forme d'image `datadog/cloudprem` Docker.

L'Observability Pipelines Worker et le moteur BYOC Logs traitent les données de log dans votre environnement. Datadog héberge l'interface utilisateur de configuration des pipelines et le Log Explorer, et achemine les requêtes vers le moteur.

Le moteur BYOC Logs sépare le calcul du stockage objet. Vous pouvez mettre à l'échelle l'ingestion, le compactage et la recherche indépendamment en fonction de la charge de travail tout en conservant les données de log dans votre stockage objet.

## Composants de l'architecture {#architecture-components}

### Observability Pipelines {#observability-pipelines}

Observability Pipelines est le bloc d'ingestion pour BYOC Logs. L'Observability Pipelines Worker reçoit les logs des agents Datadog et d'autres sources, applique les règles de traitement définies dans votre pipeline et achemine les logs traités vers le moteur BYOC Logs. Vous configurez le pipeline dans Datadog, et le Worker s'exécute dans votre environnement.

### Moteur BYOC Logs {#byoc-logs-engine}

Le moteur BYOC Logs s'exécute dans votre environnement. Dans les déploiements Kubernetes, l'image `datadog/cloudprem` s'exécute avec différents rôles :

**Indexeurs**
: Reçoivent les logs traités depuis Observability Pipelines, créent des fichiers d'index appelés *splits* et écrivent les splits dans le stockage objet.

**Compacteurs**
: Lisent les splits depuis le stockage objet, les fusionnent et réécrivent les splits fusionnés. Les compacteurs s'exécutent sur des nœuds dédiés pour isoler le travail de fusion de l'indexation.

**Searchers**
: Exécutent les requêtes depuis Datadog, lisent les métadonnées d'index via le metastore et récupèrent les données correspondantes depuis le stockage objet.

**Metastore**
: Fournit un accès aux métadonnées d'index, y compris les emplacements des splits dans le stockage objet. Le metastore conserve ces métadonnées dans PostgreSQL.

**Plan de contrôle**
: Planifie des tâches d'indexation appelées *pipelines d'indexation* sur les indexeurs.

**Janitor**
: Effectue des tâches de maintenance, applique les politiques de rétention, supprime les splits expirés et exécute des tâches de requêtes de suppression.

### Magasins de données {#data-stores}

Le moteur utilise deux magasins de données dans votre environnement :

- **Le stockage objet** stocke les données de logs indexées sous forme de splits. Les services pris en charge incluent Amazon S3, Azure Blob Storage, Google Cloud Storage et le stockage compatible S3.
- **PostgreSQL** stocke les métadonnées d'index utilisées par le metastore.

## Flux de données {#data-flow}

### Chemin d'ingestion et de compactage {#ingestion-and-compaction-path}

Les logs restent dans votre environnement tout au long de l'ingestion :

1. Les applications et autres sources envoient les logs à un **Observability Pipelines Worker**.
2. Le Worker traite les logs et les achemine vers le moteur BYOC Logs.
3. **Les indexeurs** créent des splits dans le stockage objet et enregistrent leurs métadonnées via le metastore.
4. **Les compacteurs** fusionnent de manière asynchrone les splits sur des nœuds dédiés et réécrivent les splits fusionnés dans le stockage objet.

**Aucune donnée de log ne quitte votre environnement pendant l'ingestion.** Les logs sont stockés exclusivement dans votre propre stockage objet.

### Chemin de requête {#query-path}

Lorsque vous recherchez des données BYOC Logs dans Log Explorer, la requête transite par une connexion sécurisée entre Datadog et le moteur BYOC Logs :

1. L'interface utilisateur Datadog envoie la requête de recherche au backend de Datadog.
2. Datadog transmet la requête au moteur via une connexion inversée ou un ingress.
3. **Les searchers** utilisent les métadonnées de PostgreSQL pour récupérer les données correspondantes depuis le stockage objet.
4. Le moteur renvoie uniquement les résultats correspondants à Datadog pour affichage.

**Seuls les résultats de requête transitent entre votre environnement et Datadog.** L'ensemble du jeu de données reste dans votre stockage objet et n'est jamais transféré vers Datadog.

## Connexion à l'interface utilisateur Datadog {#connection-to-datadog-ui}

Connectez l'interface utilisateur Datadog au moteur BYOC Logs de l'une des manières suivantes. Les déploiements gérés par le [Datadog Operator][4] ne prennent en charge que la connexion inversée :

- **[Connexion inversée][2]** : Laissez le moteur initier une connexion sécurisée vers Datadog.
- **[Requêtes externes depuis Datadog][3]** : Fournissez à Datadog un endpoint DNS et configurez un ingress public pour accepter les requêtes.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/observability_pipelines/
[2]: /fr/byoc-logs/introduction/network/
[3]: /fr/byoc-logs/configure/ingress/
[4]: /fr/byoc-logs/install/datadog_operator/