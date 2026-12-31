---
aliases:
- /fr/metrics/guide/agent-filtering-for-dogstatsd-custom-metrics/
- /fr/metrics/guide/agent-filtering-for-custom-metrics/
description: Filtrez les Custom Metrics inutilisées au niveau du Datadog Agent pour
  réduire le volume ingéré et indexé, ou côté serveur pour réduire le volume indexé.
further_reading:
- link: /metrics/custom_metrics/
  tag: Documentation
  text: En savoir plus sur Custom Metrics
- link: /account_management/billing/custom_metrics/?tab=countrate
  tag: Documentation
  text: Facturation des Custom Metrics
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentation
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: Documentation
  text: Metrics without Limits™
- link: /metrics/catalog/
  tag: Documentation
  text: Metrics Catalog
- link: https://www.datadoghq.com/blog/custom-metrics-governance/
  tag: Blog
  text: Bonnes pratiques pour la gouvernance de bout en bout des métriques personnalisées
title: Filtrage des Custom Metrics
---
{{< callout url="#" header="faux" btn_hidden="true" >}}
Le filtrage côté Agent et côté serveur pour les Custom Metrics est en version Preview.
{{< /callout >}}

## Présentation {#overview}

Utilisez le filtrage de métriques pour supprimer les Custom Metrics inutilisées ou indésirables. Vous gérez les règles de filtrage de manière centralisée dans Datadog, et Datadog les applique à deux niveaux :

- **Le filtrage côté Agent** supprime les métriques provenant de DogStatsD et des intégrations de l'Agent au niveau du Datadog Agent, avant que l'Agent ne les envoie à Datadog. Cela réduit le volume de Custom Metrics à la fois ingérées et indexées.
- **Le filtrage côté serveur** supprime les métriques dans le pipeline d'ingestion de Datadog, avant qu'elles ne soient indexées. Cela s'applique aux Custom Metrics provenant de n'importe quelle source, y compris l'API. Cela réduit le volume de Custom Metrics indexées, mais pas le volume ingéré.

Vous pouvez utiliser les deux types de filtrage ensemble. Le filtrage côté serveur couvre les métriques qui atteignent tout de même Datadog. Par exemple, il couvre les métriques provenant d'Agents qui n'appliquent pas de règles côté Agent, ainsi que les métriques qui ne transitent pas par un Agent. Pour réduire à la fois le volume ingéré et indexé, utilisez le filtrage côté Agent pour les métriques provenant de DogStatsD et des intégrations de l'Agent.

La création et la mise à jour de règles de filtrage nécessitent l'autorisation RBAC [`metric_tags_write`][1]. Tous les utilisateurs peuvent consulter les règles de filtrage.

## Prérequis pour le filtrage côté Agent {#prerequisites-for-agent-side-filtering}

- Mettez à niveau vers Datadog Agent v7.67.0 ou une version supérieure.
    - L'utilisation de la v7.70.0 ou d'une version supérieure est recommandée pour filtrer les métriques DogStatsD.
    - L'utilisation de la v7.74.0 ou d'une version supérieure est requise pour filtrer les métriques d'intégration de l'Agent.
- Avec les autorisations [`org_management`][2], activez [Remote Configuration][3] pour votre organisation.
- Avec les autorisations [`api_keys_write`][4], activez la [fonctionnalité Remote Configuration sur les clés d'API][5] utilisées par vos Agents. Après avoir activé Remote Configuration sur une clé d'API, redémarrez vos Agents pour que le changement prenne effet.

{{<img src="agent/remote_config/RC_Key_updated.png" alt="Bouton « Activer » pour les propriétés de la clé d'API dotées de la fonctionnalité Remote Configuration." width="90%" style="center">}}

## Créer une règle de filtrage des métriques {#create-a-metric-filtering-rule}

Vous pouvez créer une règle de filtrage des métriques depuis la [page Metrics Settings][6] ou la [page Metrics Catalog][7].

Les règles côté Agent s'appliquent uniquement aux Agents qui répondent aux exigences de la section [Prérequis pour le filtrage côté Agent](#prerequisites-for-agent-side-filtering). Les règles côté serveur peuvent filtrer les métriques provenant d'autres Agents.

Les mises à jour des règles côté Agent sont déployées sur les Agents en 1 à 2 minutes.

### Créer une règle depuis la page Metrics Settings {#create-a-rule-from-the-metrics-settings-page}

1. Cliquez sur {{< ui >}}\+ Create Rule{{< /ui >}}.
2. Cliquez sur {{< ui >}}Metric Name Filtering{{< /ui >}}.
3. Saisissez un nom pour la règle.
4. Sélectionnez les métriques à filtrer dans la liste déroulante {{< ui >}}Metrics to Filter{{< /ui >}}. Pour ajouter des métriques à partir d'un fichier CSV à la place, cliquez sur {{< ui >}}Upload CSV{{< /ui >}}, sélectionnez le fichier, puis cliquez sur {{< ui >}}Open{{< /ui >}}. Vous pouvez importer plusieurs fichiers CSV.
5. Cliquez sur {{< ui >}}Create Rules{{< /ui >}}.
6. Examinez la boîte de dialogue de confirmation et cliquez à nouveau sur {{< ui >}}Create Rules{{< /ui >}}.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/server-only-creation-form.png" alt="Formulaire de règle de filtrage Metric Name avec un nom de règle, une métrique sélectionnée et une bannière indiquant que les métriques seront filtrées côté serveur." width="80%" style="center">}}

### Créer une règle depuis la page Metrics Catalog {#create-a-rule-from-the-metrics-catalog-page}

1. Cliquez sur {{< ui >}}Actions{{< /ui >}}.
2. Cliquez sur {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}}.
3. Saisissez un nom pour la règle.
4. Sélectionnez les métriques à filtrer dans la liste déroulante {{< ui >}}Metrics to Filter{{< /ui >}}. Pour ajouter des métriques à partir d'un fichier CSV à la place, cliquez sur {{< ui >}}Upload CSV{{< /ui >}}, sélectionnez le fichier, puis cliquez sur {{< ui >}}Open{{< /ui >}}. Vous pouvez importer plusieurs fichiers CSV.
5. Cliquez sur {{< ui >}}Create Rules{{< /ui >}}.
6. Examinez la boîte de dialogue de confirmation et cliquez à nouveau sur {{< ui >}}Create Rules{{< /ui >}}.

### Comment Datadog crée des règles côté Agent et côté serveur {#how-datadog-creates-agent-side-and-server-side-rules}

Selon votre environnement, Datadog crée une ou deux règles :

- **Une règle** : une règle côté serveur uniquement. Datadog crée une règle lorsque Remote Configuration n'est pas activée dans votre environnement ou que celui-ci n'exécute pas le Datadog Agent.
- **Deux règles** : une règle côté Agent et une règle côté serveur, qui partagent le même nom. La règle côté serveur inclut tous les noms de métriques que vous avez sélectionnés. La règle côté Agent inclut les noms de métriques sélectionnés jusqu'à la limite côté Agent de 10 000 noms. Les métriques au-delà de cette limite sont filtrées uniquement côté serveur.

Par exemple, si vous sélectionnez 20 000 noms de métriques :

- La règle côté Agent inclut 10 000 noms de métriques.
- La règle côté serveur inclut les 20 000 noms de métriques.

Les 10 000 noms de métriques qui figurent uniquement dans la règle côté serveur sont toujours ingérés, mais ils sont filtrés avant l'indexation.

<!-- SCREENSHOT: Confirmation dialog for a two-rule create -->

### Vérifier les règles créées {#verify-the-created-rules}

Une fois les règles créées, confirmez que chaque règle inclut les métriques attendues. Si Datadog a créé deux règles, examinez chacune d'entre elles. Sur la [page Metrics Settings][6], les règles côté Agent se trouvent sous {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}. Les règles côté serveur se trouvent sous {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}.

Pour les règles côté Agent, confirmez également que la règle a atteint vos Agents :

1. Sous {{< ui >}}Active Rules{{< /ui >}}, développez {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}.
2. Vérifiez le statut de déploiement à côté du nom de la règle.
3. Cliquez sur la règle pour voir le pourcentage d'Agents sur lesquels la règle est déployée.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-deployment-status.png" alt="Section Ingestion Controls de Metrics Settings avec des règles côté Agent, chacune affichant le statut Deployed to all agents." style="center">}}

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-coverage.png" alt="Détails de la règle côté Agent affichant le statut de déploiement Deployed to all agents et une Agent coverage de 100 %." width="70%" style="center">}}

## Modifier une règle de filtrage de métriques {#edit-a-metric-filtering-rule}

Vous pouvez modifier une règle de filtrage de métriques depuis la [page Metrics Settings][6]. La modification d'une règle ne change que cette règle. Si Datadog a créé une règle côté Agent et une règle côté serveur portant le même nom, modifiez chacune d'elles pour changer les deux.

1. Sous {{< ui >}}Active Rules{{< /ui >}}, développez la section correspondant au type de règle :
   - **Règles côté Agent** : {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}
   - **Règles côté serveur** : {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}
2. Cliquez sur la règle pour la modifier.
3. Cliquez sur {{< ui >}}Edit{{< /ui >}} dans le coin supérieur droit.
4. Ajoutez des métriques à partir du menu déroulant {{< ui >}}Metrics to Filter{{< /ui >}}. Pour ajouter des métriques à partir d'un fichier CSV à la place, cliquez sur {{< ui >}}Upload CSV{{< /ui >}}, sélectionnez le fichier, puis cliquez sur {{< ui >}}Open{{< /ui >}}. Supprimez toutes les métriques que vous ne souhaitez plus voir filtrées par la règle.
5. Cliquez sur {{< ui >}}Save{{< /ui >}}.
6. Examinez la boîte de dialogue de confirmation et cliquez sur {{< ui >}}Filter Metrics{{< /ui >}}.

## Afficher toutes les règles et les métriques filtrées {#view-all-rules-and-filtered-metrics}

Vous pouvez afficher toutes vos règles de filtrage et métriques filtrées depuis la [page Metrics Settings][6].

### Afficher toutes les règles de filtrage {#view-all-filtering-rules}

Pour voir les règles côté Agent, développez {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}} sous {{< ui >}}Active Rules{{< /ui >}}. Pour voir les règles côté serveur, développez {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}.

Cliquez sur une règle pour ouvrir ses détails, où vous pouvez la modifier ou la supprimer.

### Afficher toutes les métriques filtrées {#view-all-filtered-metrics}

Sélectionnez l'onglet {{< ui >}}Filtered Metrics{{< /ui >}} dans la barre latérale pour voir une liste de toutes vos métriques filtrées. Les colonnes {{< ui >}}Agent Rules{{< /ui >}} et {{< ui >}}Server-Side Rules{{< /ui >}} listent les règles qui filtrent chaque métrique.

Cliquez sur une règle dans l'une ou l'autre colonne pour la modifier ou la supprimer.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/metric-with-agent-and-server-rules.png" alt="Tableau Filtered Metrics présentant une métrique avec une règle côté Agent dans la colonne Agent Rules et une règle côté serveur dans la colonne Server-Side Rules." style="center">}}

## Supprimer une règle de filtrage de métriques {#delete-a-metric-filtering-rule}

Vous pouvez supprimer les règles de filtrage de métriques depuis la [page Metrics Settings][6].

**Remarque** : la suppression d'une règle n'arrête pas le filtrage d'une métrique si une autre règle la filtre également. Pour arrêter de filtrer une métrique, supprimez toutes les règles qui lui sont associées, tant côté Agent que côté serveur. Pour trouver les règles associées à une métrique, consultez [Afficher toutes les métriques filtrées](#view-all-filtered-metrics).

1. Cliquez sur la règle que vous souhaitez supprimer. Les règles côté Agent se trouvent sous {{< ui >}}Ingestion Controls{{< /ui >}}, et les règles côté serveur se trouvent sous {{< ui >}}Indexing Controls{{< /ui >}}.
2. Dans le coin supérieur droit, ouvrez le menu déroulant à côté de {{< ui >}}Edit{{< /ui >}} et cliquez sur {{< ui >}}Delete rule{{< /ui >}}.
3. Dans la boîte de dialogue de confirmation, cliquez sur {{< ui >}}Confirm{{< /ui >}}.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/delete-rule-menu.png" alt="Panneau de détails de la règle avec le menu déroulant ouvert à côté de Edit, affichant l'option Delete rule." style="center">}}

## Gérer les règles de filtrage côté Agent via l'API {#manage-agent-side-filtering-rules-through-the-api}

<div class="alert alert-danger">Ces endpoints sont susceptibles de changer pendant que le filtrage côté Agent pour les métriques personnalisées est en version préliminaire.</div>

Ces points de terminaison gèrent uniquement le filtrage côté Agent. L'API ne prend pas en charge le filtrage côté serveur. Pour créer ou gérer des règles côté serveur, utilisez la [page Metrics Settings][6].

Ces endpoints nécessitent une clé d'API Datadog et une clé d'application valides. Consultez [Getting started][8] dans la référence de l'API pour plus d'informations.

L'URL de base pour votre [Datadog site][9] sélectionné est : {{<region-param key="dd_api" code="true">}}

Dans les points de terminaison suivants, remplacez `<BASE_URL>` par l'URL de base.

### Créer une politique de métrique filtrée {#create-a-filtered-metric-policy}

**POST** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### Exemple de corps {#example-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.one",
        "metric.name.two"
      ]
    }
  }
}
{{< /code-block >}}

### Mettre à jour une règle de filtrage de métriques (mise à jour partielle) {#update-a-filtered-metric-rule-partial-update}

**PATCH** `<BASE_URL>/api/unstable/remote_config/products/metric_control/rules/{rule-id}`

Utilisez `metrics_to_add` et `metrics_to_remove` pour modifier la liste de métriques d'une règle sans la remplacer. Envoyez les deux attributs et utilisez un tableau vide pour celui dont vous n'avez pas besoin. Les noms de métriques doivent correspondre exactement : listez donc chaque variante d'une métrique individuellement, comme `.count`, `.avg` et `.95percentile`.

`{rule-id}` est le `id` renvoyé par la requête dans la section [Lister les politiques de filtrage de métriques](#list-filtered-metric-policies).

#### Exemple de corps {#example-body-1}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "rule",
    "attributes": {
      "rule_name": "my rule",
      "metrics_to_add": [
        "metric.name.three",
        "metric.name.four"
      ],
      "metrics_to_remove": [
        "metric.name.five",
        "metric.name.six"
      ]
    }
  }
}
{{< /code-block >}}

#### Exemple de corps de réponse {#example-response-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "id": "abc-123-def",
    "type": "rule"
  }
}
{{< /code-block >}}

### Mettre à jour une politique de filtrage de métriques (remplacement complet) {#update-a-filtered-metric-policy-full-replace}

**PUT** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### Exemple de corps {#example-body-2}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.seven",
        "metric.name.eight"
      ]
    }
  }
}
{{< /code-block >}}

### Supprimer une politique {#delete-a-policy}

**DELETE** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

### Obtenir une politique de filtrage de métriques {#get-a-filtered-metric-policy}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### Exemple de corps de réponse {#example-response-body-1}

Le tableau `data` peut contenir jusqu'à environ 10 000 entrées. Cet exemple en montre deux.

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
  "data": [
    {
      "type": "filtered_metrics",
      "id": "metric.name.one",
      "attributes": {
        "updated_timestamp": 1745954352
      }
    },
    {
      "type": "filtered_metrics",
      "id": "metric.name.two",
      "attributes": {
        "updated_timestamp": 1745954389
      }
    }
  ],
  "links": {
    "self": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=200&page[limit]=100",
    "next": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=300&page[limit]=100",
    "prev": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=100&page[limit]=100",
    "first": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=0&page[limit]=100",
    "last": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=9900&page[limit]=100"
  },
  "meta": {
    "agent_coverage_percent": 100,
    "agents_with_latest_policy_count": 4,
    "deployment_failure": {
        "failed_agent_count": 0,
        "failure_message": ""
    },
    "deployment_status": "Deployed to all Agents",
    "deployment_strategy": "all",
    "policy_name": "test_policy_1",
    "total": 7,
    "total_agent_count": 4,
    "updated_by": "user@datadoghq.com",
    "updated_timestamp": 1758912365
  }
}
{{< /code-block >}}

### Lister les politiques de filtrage de métriques {#list-filtered-metric-policies}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### Exemple de corps de réponse {#example-response-body-2}

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
    "data": [
        {
            "id": "06b-fab-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 85,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy one",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547485,
                "version": 4            
            }
        },
        {
            "id": "07b-201-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 8,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy two",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547212,
                "version": 1
            }
        }
    ]
}
{{< /code-block >}}

## Limitations de la version préliminaire {#preview-limitations}

La version Preview présente les limitations suivantes.

### Filtrage côté Agent {#agent-side-filtering}

- Au maximum 10 000 noms de métriques peuvent être filtrés.
- Le filtrage côté Agent utilise jusqu'à 10 MB de mémoire supplémentaire (taille de l'ensemble résident, RSS) et n'augmente pas l'utilisation du processeur.
- Seules les métriques personnalisées reçues de DogStatsD ou des intégrations de l'Agent sont prises en charge.

### Filtrage côté serveur {#server-side-filtering}

- Au maximum 150 000 noms de métriques peuvent être filtrés.
- Les métriques personnalisées provenant de n'importe quelle source sont prises en charge, y compris les métriques soumises via l'API.
- Les règles de filtrage côté serveur ne peuvent être gérées que dans l'interface utilisateur Datadog. L'API prend uniquement en charge le filtrage côté Agent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/permissions/#metrics
[2]: /fr/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /fr/account_management/rbac/permissions#api-and-application-keys
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/metric/settings/rules
[7]: https://app.datadoghq.com/metric/catalog
[8]: /fr/api/latest/#getting-started
[9]: /fr/getting_started/site/