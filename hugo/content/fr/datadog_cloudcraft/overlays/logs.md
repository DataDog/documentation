---
description: Utilisez la superposition Logs dans Cloudcraft pour afficher et rechercher
  les logs des ressources cloud sur vos diagrammes d'architecture.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentation
  text: Superposition d'infrastructure
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentation
  text: Superposition d'observabilité
- link: /datadog_cloudcraft/overlays/apm/
  tag: Documentation
  text: Superposition APM
- link: /logs/
  tag: Documentation
  text: Log Management
site_support_id: cloudcraft_logs_overlay
title: Logs
---
## Présentation {#overview}

La superposition Logs affiche les logs de vos ressources cloud dans le contexte de votre diagramme Cloudcraft. Utilisez-la pour examiner les logs d'une ressource sans quitter la vue architecture.

Pour ouvrir la superposition, cliquez sur l'onglet {{< ui >}}Logs{{< /ui >}} dans le sélecteur de superposition en haut de votre diagramme.

La superposition ajoute une épingle à chaque ressource prise en charge qui possède des logs. L'épingle affiche le statut de log le plus critique pour cette ressource et le nombre de logs ayant ce statut. Elle affiche également le nombre total de logs ayant un autre statut. Par exemple, une épingle peut afficher **9 Emergency, 14k other**.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_logs_overlay_diagram.png" alt="Superposition Logs de Cloudcraft affichant un panneau de recherche de logs et des épingles de logs indiquant le nombre de logs par statut sur les ressources d'un diagramme AWS." style="width:100%;" >}}

## Prérequis {#prerequisites}

Activez Log Management dans votre organisation Datadog. Pour commencer à collecter des logs, consultez [Log Collection and Integrations][1].

## Types de ressources pris en charge {#supported-resource-types}

La superposition Logs prend en charge les types de ressources suivants :

| Fournisseur | Hôtes | Containers | Serverless | Bases de données gérées |
|----------|-------|------------|------------|-------------------|
| AWS | Instances EC2 | Services ECS | Fonctions Lambda | Instances RDS |
| Azure | Instances de VM | Aucun | Azure Functions | Azure SQL Server |
| Google Cloud | Instances Compute Engine | Aucun | Services Cloud Run, fonctions Cloud Run (anciennement Cloud Functions) | Aucune |

Pour Azure SQL Server, la superposition affiche les logs du serveur et de ses bases de données sur la ressource serveur.

La superposition Logs ne prend pas en charge les équilibreurs de charge Elastic Load Balancing (ELB).

### Logs des services ECS {#logs-from-ecs-services}

Pour un service ECS, la superposition affiche les logs suivants :

- **Événements ECS de l'intégration AWS** : Événements tels que les démarrages de tâches, les messages d'état stable et les échecs de placement de tâches. Ces logs ont toujours le statut `info`, même lorsque le message signale un échec. Par conséquent, l'épingle d'un service ECS peut afficher `info` lorsque le service est défaillant. Lisez les messages de log pour confirmer l'état du service.
- **Logs des conteneurs provenant du Datadog Agent** : logs d'application provenant de conteneurs exécutés sur le type de lancement EC2. Pour collecter ces logs, consultez [Amazon ECS Log Collection][3].

La superposition n'affiche pas les logs ECS suivants :

- Logs des conteneurs provenant de tâches exécutées sur le type de lancement Fargate
- Logs envoyés via le pilote de log `awslogs` vers CloudWatch Logs
- Logs envoyés via FireLens

## Examiner les logs {#investigate-logs}

La superposition Logs affiche une barre de recherche, une liste de résultats de logs et les épingles sur votre diagramme.

Pour examiner les logs :

1. Dans la barre de recherche, saisissez une requête pour filtrer les logs. La barre de recherche utilise la [syntaxe de recherche de logs][2] standard.
1. (Facultatif) Pour modifier la plage horaire, utilisez le sélecteur de période à côté du bouton bascule {{< ui >}}Group Patterns{{< /ui >}}.
1. (Facultatif) Activez {{< ui >}}Group Patterns{{< /ui >}} pour regrouper les logs similaires. Pour plus d'informations, consultez [Regroupement des logs en modèles][4].
1. Dans la liste des résultats, cliquez sur un log pour afficher ses détails dans le panneau latéral du log.

Pour ouvrir la requête actuelle dans le Log Explorer, cliquez sur l'icône <i class="icon-external-link"></i> **(View in Explorer)** en haut à droite de la liste des résultats.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/log_collection/
[2]: /fr/logs/explorer/search_syntax/
[3]: /fr/containers/amazon_ecs/logs/
[4]: /fr/logs/explorer/analytics/patterns/