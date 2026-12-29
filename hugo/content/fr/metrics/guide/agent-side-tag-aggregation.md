---
description: Réduisez le volume de métriques personnalisées en filtrant les tags et
  en réagrégeant les métriques personnalisées au niveau du Datadog Agent avant leur
  ingestion.
further_reading:
- link: /metrics/custom_metrics/
  tag: Documentation
  text: En savoir plus sur Custom Metrics
- link: /metrics/guide/filtering-for-custom-metrics/
  tag: Documentation
  text: Filtrage des Custom Metrics
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentation
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: Documentation
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
title: Agrégation de tags côté Agent
---
{{< callout url="#" header="faux" btn_hidden="true" >}}
L'agrégation de tags côté Agent est en Preview.
{{< /callout >}}

## Présentation {#overview}

L'agrégation de tags côté Agent vous permet de réduire le volume de métriques personnalisées. Elle filtre les tags indésirables et réagrège les métriques personnalisées sélectionnées dans le Datadog Agent avant que ces métriques ne soient envoyées à Datadog.

## Prérequis {#prerequisites}

La création et la mise à jour des règles d'agrégation de tags côté Agent nécessitent l'autorisation RBAC [`metric_tags_write`][3]. Tous les utilisateurs peuvent consulter les règles d'agrégation de tags existantes.

Avant de créer des règles d'agrégation de tags côté Agent, effectuez les étapes décrites dans les sections suivantes :

1. [Activez Remote Configuration](#enable-remote-configuration) sur les clés d'API utilisées par vos Agents.
2. [Activez l'Agent Data Plane](#enable-the-agent-data-plane).

L'agrégation de tags côté Agent est prise en charge à partir de la version 7.80.0 de l'Agent. Datadog recommande la version 7.81.0 ou ultérieure, qui offre une large rétrocompatibilité de l'Agent Data Plane avec les options de configuration préexistantes de l'Agent. Sur Windows et macOS, utilisez la version 7.85.0 ou ultérieure de l'Agent.

### Activer Remote Configuration {#enable-remote-configuration}

Remote Configuration doit être activée pour votre organisation et pour les clés d'API utilisées par vos Agents. Pour plus d'informations sur le modèle de sécurité de Remote Configuration, consultez le [livre blanc sur la sécurité de Remote Configuration][4].

Des instructions complètes sont disponibles dans la [documentation de Remote Configuration][5]. Les étapes sont résumées ci-dessous :

1. Avec l'autorisation [`org_management`][6], activez Remote Configuration pour votre organisation.
2. Avec l'autorisation [`api_keys_write`][7], activez la fonctionnalité Remote Configuration sur les clés d'API utilisées par vos Agents.
3. Redémarrez vos Agents après avoir activé Remote Configuration sur les clés d'API. La modification de la fonctionnalité de la clé d'API ne prend effet qu'après le redémarrage des Agents.

### Activer l'Agent Data Plane {#enable-the-agent-data-plane}

Mettez à niveau vos Agents vers la version 7.80.0 ou ultérieure (7.81.0 ou ultérieure recommandée, 7.85.0 ou ultérieure sur Windows et macOS) et activez l'Agent Data Plane. L'agrégation de tags côté Agent nécessite l'[Agent Data Plane][11], un pipeline de données haute performance qui réduit l'utilisation combinée des ressources des processus et des conteneurs de l'Agent.

Lorsque l'Agent Data Plane est activé :

- Dans les environnements Kubernetes, un nouveau conteneur `agent-data-plane` s'exécute.
- Dans les environnements Linux, un nouveau `agent-data-plane` service systemd et un nouveau processus s'exécutent.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Avec la version 1.27.0 ou ultérieure de l'Operator, ajoutez ce qui suit à votre CRD `DatadogAgent` :

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true # enable the Agent Data Plane feature
  override:
    nodeAgent:
      image:
        tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Avec la version 3.202.5 ou ultérieure du chart Helm, ajoutez ce qui suit à votre `values.yaml` :

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
  dogstatsd:
    enabled: true # enable the Agent Data Plane feature
agents:
  image:
    tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Host (Linux, Windows, macOS)" %}}

Avec la version 7.80.0 ou ultérieure de l'Agent sur Linux (7.81.0 ou ultérieure recommandée), ou la version 7.85.0 ou ultérieure sur Windows et macOS, ajoutez ce qui suit à votre `datadog.yaml` :

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Fonctionnement {#how-it-works}

L'agrégation de tags est effectuée localement par l'Agent, mais les règles sont gérées de manière centralisée dans l'interface Datadog. Cela offre aux équipes un emplacement unique pour configurer, visualiser et mettre à jour le comportement d'agrégation de tags, tandis que les Agents éligibles appliquent ces règles avant l'ingestion.

Pour chaque métrique personnalisée configurée pour l'agrégation de tags côté Agent, les tags conservés ou supprimés sont déterminés par la configuration de tags de cette métrique. Cette configuration est résolue à partir des [règles d'indexation de tags][1] et de toute substitution de tags [Metrics without Limits™][2] par métrique.

## Application des règles {#how-rules-are-applied}

Les règles d'agrégation de tags côté Agent ne sont appliquées que par les Agents qui répondent à toutes les exigences suivantes :

- Agent version 7.80.0 ou ultérieure (7.85.0 ou ultérieure sur Windows et macOS)
- Remote Configuration activée
- Agent Data Plane activé

Les Agents antérieurs à 7.80.0, les Agents Windows et macOS antérieurs à 7.85.0, les Agents sans Remote Configuration activée et les Agents sans Agent Data Plane activé n'appliquent pas les règles d'agrégation de tags côté Agent.

Les mises à jour des règles sont généralement déployées sur les Agents éligibles en environ 1 minute et peuvent prendre jusqu'à 2 minutes.

Lorsque la configuration des tags pour une métrique personnalisée change via des règles d'indexation de tags ou des remplacements de tags par métrique, toutes les règles d'agrégation de tags côté Agent incluant la métrique personnalisée sont mises à jour automatiquement. Ces mises à jour peuvent prendre jusqu'à 30 minutes.

## Gestion des tags {#how-tags-are-handled}

L'agrégation de tags côté Agent peut filtrer les tags avant que les métriques ne soient envoyées à Datadog. Cependant, elle ne peut pas supprimer le tag `host` ni les tags au niveau du host.

Lorsque des tags sont supprimés, l'Agent réagrège les points de métrique correspondants avant l'ingestion. Cela peut réduire le volume de métriques personnalisées ingérées en diminuant le nombre de combinaisons de tags uniques soumises à Datadog.

### Comportement des métriques count et rate DogStatsD {#dogstatsd-count-and-rate-behavior}

Lorsqu'une métrique count ou rate DogStatsD est configurée pour l'agrégation de tags côté Agent, les requêtes utilisant des agrégations autres que `sum by` peuvent renvoyer des résultats différents.

Cela est dû au fait que l'Agent réagrège les points de métrique après avoir supprimé les tags, en utilisant un `sum` pour les métriques count et rate. Les requêtes qui dépendent d'agrégations autres que `sum by` (telles que `avg by`) peuvent ne plus se comporter de la même manière avec l'agrégation de tags côté Agent. Pour plus de détails sur ce comportement, consultez l'[exemple](#example-query-impact-on-count-and-rate-metrics) ci-dessous.

## Créer des règles d'agrégation de tags côté Agent {#create-agent-side-tag-aggregation-rules}

Une fois que Remote Configuration et l'Agent Data Plane sont activés, vous pouvez configurer l'agrégation de tags côté Agent depuis l'interface utilisateur de Datadog.

Pour créer une règle :

1. Accédez au [Metrics Catalog][8].
2. Sélectionnez une ou plusieurs métriques personnalisées pour l'agrégation de tags côté Agent.

Vos règles d'agrégation de tags sont visibles depuis la page [Metric Settings][10], où vous pouvez également les créer et les modifier directement.

## Limitations de la version préliminaire {#preview-limitations}

Cette version Preview initiale présente les limitations suivantes :

- Jusqu'à 500 noms de métriques peuvent être configurés pour l'agrégation de tags côté Agent.
- Seules les métriques de distribution DogStatsD et les métriques de type count et rate DogStatsD sont prises en charge.
- L'API des règles d'agrégation de tags côté Agent est en Preview. Vous pouvez créer, lister, récupérer, mettre à jour et supprimer des règles via l'API. Pour plus de détails, consultez la [référence de l'API des règles d'agrégation de tags][12].

Lorsque les règles d'agrégation de tags côté Agent sont configurées, l'utilisation des ressources de l'Agent Data Plane peut augmenter jusqu'à 10 % pour le CPU et jusqu'à 25 % pour la taille de l'ensemble résident (RSS). Ces limites visent à minimiser l'impact sur l'utilisation des ressources de l'Agent pendant la Preview.

## Exemple : impact des requêtes sur les métriques de type count et rate {#example-query-impact-on-count-and-rate-metrics}

### Exemple de configuration {#example-setup}

Deux métriques de type count et rate sont émises avec les mêmes valeurs et tags (une incrémentation de `1` émise toutes les 10 secondes, une fois avec `org:1` et une fois avec `org:2`) :

- Les deux sont configurées avec la même règle Tag Indexing ou Metrics without Limits™, qui exclut la clé de tag `org`.
- L'une est configurée pour l'agrégation de tags ; l'autre ne l'est pas.

### Résultats de la requête {#query-results}

Le tableau suivant compare la façon dont l'Agent traite les deux métriques de type count et rate lorsque l'agrégation de tags est désactivée et activée :

|                                          | Agrégation de tags désactivée                                   | Agrégation de tags activée     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` tag                                | Conservé par l'Agent                                          | Supprimé par l'Agent        |
| Points envoyés à Datadog (toutes les 10 secondes)  | 2 (valeur `1` avec `org:1` et valeur `1` avec `org:2`)      | 1 (valeur `2`, aucun tag `org`) |
| `sum by {*}` résultat                      | `2`                                                        | `2`                         |
| `avg by {*}` résultat                      | `1`                                                        | `2`                         |

Lorsque l'agrégation de tags est désactivée, l'Agent conserve le tag `org` et envoie deux points. Tag Indexing et Metrics without Limits™ préservent le résultat `avg by`, même lorsque le tag `org` est exclu de l'indexation.

Lorsque l'agrégation de tags est activée, l'Agent supprime le tag `org` et réagrège les deux points en un seul à l'aide d'une `sum`. Cela réduit la cardinalité et le volume ingérés, mais modifie le résultat `avg by`.

L'agrégation `sum` effectuée par l'Agent préserve les résultats des requêtes qui utilisent `sum by`, les requêtes les plus courantes et les plus utiles pour les métriques de type count et rate. Elle ne préserve pas les résultats pour les requêtes qui utilisent `avg by` ou d'autres agrégations, telles que `min by` et `max by`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/metrics/guide/tag-indexing-rules/
[2]: /fr/metrics/metrics-without-limits/
[3]: /fr/account_management/rbac/permissions/#metrics
[4]: https://trust.datadoghq.com/?itemUid=dd962673-065c-4c86-83e6-21dcdbe26435&source=search
[5]: /fr/remote_configuration/#enable-remote-configuration
[6]: /fr/account_management/rbac/permissions/#access-management
[7]: /fr/account_management/rbac/permissions/#api-and-application-keys
[8]: https://app.datadoghq.com/metric/catalog
[10]: https://app.datadoghq.com/metric/settings
[11]: /fr/agent/configuration/agent-data-plane/
[12]: /fr/api/latest/metrics/#create-a-tag-aggregation-rule