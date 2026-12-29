---
aliases:
- /fr/infrastructure/containers/amazon_elastic_container_explorer
further_reading:
- link: https://www.datadoghq.com/blog/ecs-default-monitors/
  tag: Blog
  text: Détectez et corrigez les problèmes ECS plus rapidement avec les monitors par
    défaut et ECS Explorer.
- link: https://www.datadoghq.com/blog/ecs-managed-instances
  tag: Blog
  text: Surveillez les instances gérées ECS avec Datadog
- link: https://www.datadoghq.com/blog/amazon-ecs-datadog-mcp-server/
  tag: Blog
  text: Dépanner les charges de travail Amazon ECS depuis votre agent IA à l'aide
    du Datadog MCP Server
title: Amazon Elastic Container (ECS) Explorer
---
{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS Explorer affichant des tâches ECS." style="width:80%;">}}

## Présentation {#overview}

Le Datadog Agent et l'intégration Amazon ECS de Datadog peuvent récupérer des ressources ECS pour l'[ECS Explorer][1]. Cette fonctionnalité vous permet de surveiller le statut des tâches EC2 et Fargate, des services et d'autres composants ECS sur l'ensemble de vos comptes AWS. Vous pouvez afficher les spécifications des ressources pour les tâches au sein d'un service et les corréler avec les logs, les métriques, les données de profilage associées, et plus encore.

**Remarque** : le Datadog Agent rapporte uniquement les tâches ECS. Activez la collecte de ressources AWS pour répertorier toutes les ressources ECS.

### Prérequis {#prerequisites}

* **[Collecte de ressources AWS][10]** : requise pour la collecte des ressources ECS.
* **[Intégration ECS sur EC2][2]** : requise pour surveiller les clusters utilisant le type de lancement EC2.
* **[Intégration ECS sur Fargate][3]** : requise pour surveiller les clusters utilisant le type de lancement Fargate.
* **Datadog Agent version >= 7.58.0** : recommandé pour un intervalle de rafraîchissement plus court sur la page ECS Explorer.

## Configuration {#setup}

Assurez-vous d'avoir activé la [collecte de ressources AWS][10], l'[intégration ECS sur EC2][2] et l'[intégration ECS sur Fargate][3].

**Remarque** : l'intervalle de collecte pour ces intégrations est d'environ 15 minutes. Datadog recommande d'installer le Datadog Agent dans votre cluster ECS pour obtenir un intervalle de collecte plus court de 15 secondes.

{{< tabs >}}
{{% tab "Définition de tâche" %}}

Si vous utilisez la [définition de tâche pour installer le Datadog Agent][4], ajoutez cette variable d'environnement au conteneur du Datadog Agent pour activer cette fonctionnalité.

Cette fonctionnalité est activée par défaut dans la version 7.64.0 du Datadog Agent et les versions ultérieures.

```yaml
{
  "containerDefinitions": [
    {
      "name": "datadog-agent",
      "environment": [
        {
          "name": "DD_ECS_TASK_COLLECTION_ENABLED",
          "value": "true"
        }
        # (...)
      ]
      # (...)
    }
  ],
# (...)
}
```

[4]: /fr/containers/amazon_ecs/?tab=awscli#setup

{{% /tab %}}
{{% tab "Fichier de configuration" %}}
Pour une configuration manuelle, ajoutez la ligne suivante dans le fichier de configuration du Datadog Agent.

```yaml
ecs_task_collection_enabled: true
```
{{% /tab %}}
{{< /tabs >}}

### Logs {#logs}

Pour ECS sur Fargate, il est recommandé d'utiliser l'[intégration AWS FireLens][11] basée sur le plugin de sortie Fluent Bit de Datadog pour envoyer les logs à Datadog. Pour vous assurer que les logs sont correctement corrélés entre les ressources ECS et le Log Explorer, définissez `dd_source` sur `ecs` :

```
{
  "logConfiguration": {
    "logDriver": "awsfirelens",
    "options": {
      "Name": "datadog",
      "apikey": "<DATADOG_API_KEY>",
      "Host": "http-intake.logs.datadoghq.com",
      "dd_service": "...",
      "dd_source": "ecs",
      "dd_message_key": "log",
      "dd_tags": "...",
      "TLS": "on",
      "provider": "ecs"
    }
  }
}
```

## Utilisation {#usage}

### Vues {#views}

Utilisez le menu déroulant {{< ui >}}Select Resources{{< /ui >}} dans le coin supérieur gauche de la page pour basculer entre {{< ui >}}Tasks{{< /ui >}}, {{< ui >}}Services{{< /ui >}}, {{< ui >}}Clusters{{< /ui >}} et d'autres ressources ECS.

Chaque vue inclut un tableau de données pour organiser les informations par champs tels que le statut, le nom et les tags AWS, ainsi qu'une Cluster Map détaillée pour fournir une vue d'ensemble de vos tâches et clusters ECS.

Consultez [Détails des filtres de requête](#query-filter-details) pour plus d'informations sur le filtrage de ces vues.

#### Grouper par fonctionnalité et facettes {#group-by-functionality-and-facets}

Groupez les tâches par tags pour obtenir une vue agrégée qui vous aide à trouver des informations plus efficacement. Vous pouvez grouper les tâches en utilisant la barre {{< ui >}}Group by{{< /ui >}} située en haut à droite de la page ou en cliquant sur un tag spécifique et en trouvant la fonction de regroupement dans le menu contextuel, comme illustré ci-dessous.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_groupby.png" alt="Exemple de regroupement par type de lancement" style="width:80%;">}}

De plus, utilisez les facettes sur le côté gauche de la page pour filtrer ou grouper les ressources selon vos besoins, par exemple les tâches avec le type de lancement Fargate.

{{< img src="infrastructure/livecontainers/fargate.mp4" alt="Exemple de regroupement de tâches Fargate" video=true style="width:80%;">}}

### Cluster Map {#cluster-map}

La Cluster Map offre une vue complète de vos tâches et clusters ECS, vous permettant de voir toutes les ressources sur un seul écran avec des groupes et des filtres personnalisables. Vous pouvez également sélectionner les métriques selon lesquelles colorer les nœuds.

Pour examiner les ressources sur la Cluster Map, cliquez sur n'importe quel cercle ou groupe pour afficher un volet détaillé.

{{< img src="infrastructure/livecontainers/ecs-cluster-map.mp4" alt="Une Cluster Map avec des groupes et des filtres personnalisés" video=true style="width:80%;">}}

### Information panel {#information-panel}

Cliquez sur une ligne du tableau ou sur un objet dans la Cluster Map pour afficher des informations détaillées sur une ressource spécifique dans un volet latéral.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_panel.png" alt="Vue des ressources dans le volet latéral, affichant les ressources associées." style="width:80%;">}}

L'onglet {{< ui >}}Task Definition{{< /ui >}} dans le volet latéral affiche la définition de tâche complète.

Pour les définitions de tâche, il fournit également un historique de sept jours, vous permettant de voir toutes les révisions de définition de tâche utilisées par les tâches en cours d'exécution au cours de la semaine passée et de comparer les changements entre elles.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_manifest_history.png" alt="Vue des détails de la ressource dans le volet latéral, mettant en évidence la fonctionnalité d'historique de définition de tâche" style="width:80%;">}}

Les autres onglets comportent des informations supplémentaires permettant de résoudre les éventuels problèmes concernant la ressource sélectionnée :

* {{< ui >}}Related Resources{{< /ui >}} : Affichez toutes les ressources associées dans une structure arborescente.
* [**Logs**][5] : Accédez aux logs de votre conteneur ou ressource. Cliquez sur n'importe quelle entrée de log pour afficher les détails complets du log dans le Log Explorer.
* [**Metrics**][6] : Affichez les métriques en direct pour votre conteneur ou ressource. Vous pouvez agrandir n'importe quel graphique pour une visualisation en plein écran, partager un instantané ou l'exporter depuis cet onglet.
* [**APM**][7] : Accédez aux traces de votre conteneur ou ressource, y compris des détails tels que la date, le service, la durée, la méthode et le code d'état.
* {{< ui >}}Network{{< /ui >}} : Affichez les métriques de performance réseau d'un conteneur ou d'une ressource, y compris la source et la destination, le volume envoyé et reçu, et le débit. Utilisez le champ {{< ui >}}Destination{{< /ui >}} pour filtrer par des tags tels que `DNS` ou `ip_type`, ou utilisez le filtre {{< ui >}}Group by{{< /ui >}} pour regrouper les données réseau par tags, tels que `task_name` ou `service`.
* {{< ui >}}Monitors{{< /ui >}} : Affichez les moniteurs associés à cette ressource par des tags, un périmètre ou un regroupement.

## Détails du filtre de requête {#query-filter-details}

Vous pouvez affiner les ressources affichées en saisissant une requête dans la barre de recherche {{< ui >}}Filter by{{< /ui >}} en haut à gauche de la page. Le filtrage par requête fonctionne de la même manière que le filtrage dans le [Kubernetes Explorer][8].

### Tags AWS {#aws-tags}

Dans l'ECS Explorer, vous pouvez utiliser `tag#` pour effectuer des recherches à la fois sur les tags Datadog et les tags AWS.

### Tags extraits {#extracted-tags}

En plus des tags que vous avez [configurés][9] dans votre Datadog Agent, Datadog génère des tags supplémentaires basés sur les attributs des ressources, qui peuvent répondre à vos besoins de recherche et de regroupement. Ces tags sont ajoutés conditionnellement aux ressources lorsqu'ils sont pertinents.

#### Toutes les ressources {#all-resources}

Toutes les ressources incluent les tags suivants :

* `aws_account` : ID de compte AWS
* `region` : Région de compte AWS
* `<resource_name>_arn` : Tags d'ARN de ressource, tels que `task_arn`, `task_definition_arn`, `service_arn` et plus encore.
* `ecs_<resource_name>` : Tags de nom de ressource, tels que `ecs_task`, `ecs_task_definition`, `ecs_service` et plus encore.

#### Relations {#relationships}

Les ressources associées sont taguées les unes par rapport aux autres. Voici quelques exemples :

- Une tâche appartenant au service « XYZ », avec un ARN de `XYZ-ARN`, peut avoir les tags `ecs_service:xyz` et `service_arn:xyz-arn`.
- Un service faisant partie du cluster « XYZ », identifié par l'ARN `XYZ-ARN`, peut avoir les tags `ecs_cluster:xyz` et `cluster_arn:xyz-arn`.

> **Conseil :** Utilisez la fonctionnalité de saisie semi-automatique de la requête de filtre pour explorer les tags de ressources associées disponibles. Tapez `ecs_` pour voir les résultats suggérés.

#### Tags spécifiques aux ressources {#resource-specific-tags}

Certaines ressources ont des tags spécifiques. Les tags suivants sont disponibles en plus des tags partagés mentionnés ci-dessus.

| Ressource | Tags extraits |
|---|---|
| **Tâche** | `task_family`<br>`task_version`<br>`task_launch_type` |
| **Définition de tâche** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`task_definition_status` |
| **Service** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`service_status` |

## Remarques et problèmes connus {#notes-and-known-issues}

* La configuration de l'Agent et de l'intégration AWS affecte la fréquence d'actualisation de l'ECS Explorer :

| **Ressource**        | **Collecte de ressources avec le Datadog Agent** | **Collecte de ressources sans le Datadog Agent** |  **Datadog Agent sans collecte de ressources** |
|---------------------|------------------------|--------------------------|--------------------------|
| **Cluster**         | ~15 minutes             | ~15 minutes               | Non collecté               |
| **Tâche**            | ~15 secondes             | ~15 minutes                 | ~15 secondes               |
| **Définition de tâche** | ~15 secondes             | ~15 minutes                 | Non collectée               |
| **Service**         | ~15 secondes             | ~15 minutes                 | Non collecté               |
| **Instance de conteneur**         | ~15 minutes               | ~15 minutes                 | Non collectée               |

* Un service ECS nouvellement créé est généralement collecté en 15 secondes environ. Cependant, pour les changements d'état d'un service existant, une actualisation en 15 secondes n'est pas garantie.
* L'installation du Datadog Agent dans votre cluster permet d'obtenir une visibilité sur les changements du cycle de vie des tâches. Sans le Datadog Agent, les tâches arrêtées peuvent apparaître comme étant en cours d'exécution jusqu'à 15 minutes.
* L'installation du Datadog Agent dans votre cluster fournit des tags supplémentaires pertinents au niveau du host, tels que `availability_zone`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[2]: /fr/integrations/amazon_ecs
[3]: /fr/integrations/ecs_fargate
[5]: /fr/logs
[6]: /fr/metrics
[7]: /fr/tracing
[8]: /fr/infrastructure/containers/orchestrator_explorer/?tab=manual#query-filter-details
[9]: /fr/getting_started/tagging/assigning_tags/?tab=containerizedenvironments
[10]: /fr/integrations/amazon_web_services/#resource-collection
[11]: /fr/integrations/aws-fargate/?tab=webui#fluent-bit-and-firelens