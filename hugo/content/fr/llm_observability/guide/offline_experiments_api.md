---
aliases:
- /fr/llm_observability/guide/experiments_api/
- /fr/llm_observability/improve/experiments/api/
- /fr/llm_observability/experiments/api/
description: Référez-vous à l'API HTTP des expériences hors ligne d'Agent Observability.
title: API des expériences hors ligne
---
Au lieu d'[utiliser les expériences hors ligne d'Agent Observability avec le SDK Python][1], vous pouvez utiliser l'API HTTP des expériences hors ligne pour créer et exécuter des expériences hors ligne.

### Démarrage rapide avec Postman {#postman-quickstart}

Datadog recommande vivement d'importer la [collection Postman des expériences hors ligne][2] dans [Postman][3]. La fonctionnalité {{< ui >}}View documentation{{< /ui >}} de Postman peut vous aider à mieux comprendre cette API.

### Format de requête {#request-format}

| Champ | Type | Description |
| --------- | ---- | ----------- |
| `data`    | [Objet : Data](#object-data) | Le corps de la requête est imbriqué dans un champ `data` de premier niveau.|

**Exemple** : création d'un jeu de données

```json
{
  "data": {
    "type": "datasets",  # request type
    "attributes": {
        "name": "Dataset example",
        "description": "Description example"
    }
  }
}
```

### Format de réponse {#response-format}

| Champ | Type | Description |
| --------- | ---- | ----------- |
| `data`    | [Objet : Data](#object-data) | Le corps de la requête d'une API d'expérimentation est imbriqué dans un champ `data` de premier niveau.|
| `meta`    | [Objet : Page](#object-page) | Attributs de pagination. |

**Exemple** : récupération de jeux de données

```json
{
    "data": [
        {
            "id": "4ac5b6b2-dcdb-40a9-ab29-f98463f73b4z",
            "type": "datasets",
            "attributes": {
                "created_at": "2025-02-19T18:53:03.157337Z",
                "description": "Description example",
                "name": "Dataset example",
                "updated_at": "2025-02-19T18:53:03.157337Z"
            }
        }
    ],
    "meta": {
        "after": ""
    }
}
```

#### Objet : Data {#object-data}

| Champ | Type | Description |
| --------- | ---- | ----------- |
| `id`    | chaîne | L'identifiant d'une entité d'expérimentation. <br/>**Remarque** : Définissez votre référence de champ d'identifiant à ce niveau. |
| `type`    | chaîne | Identifie le type de ressource qu'un objet représente. Par exemple : `experiments`, `datasets`, etc. |
| `attributes` | json | Contient toutes les données de la ressource à l'exception de l'ID. |

#### Objet : Page {#object-page}

| Champ | Type | Description |
| ----- | ---- | ----------- |
| `after` | chaîne | Le curseur à utiliser pour obtenir les résultats suivants, le cas échéant. Fournissez le paramètre de requête `page[cursor]` dans votre requête pour obtenir les résultats suivants. |


### API des projets {#projects-api}

**Type de requête** : `projects`

{{% collapse-content title="GET /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-get" %}}

Lister tous les projets, triés par date de création. Les projets créés le plus récemment apparaissent en premier.

**Paramètres de requête**

| Paramètre | Type | Description |
| ---- | ---- | --- |
| `filter[id]` | chaîne | L'ID d'un projet à rechercher. |
| `filter[name]` | chaîne | Le nom d'un projet à rechercher. |
| `page[cursor]` | chaîne | Listez les résultats à l'aide du curseur fourni dans la requête précédente. |
| `page[limit]` | entier | Limite le nombre de résultats. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| _dans [Data](#object-data)_ | [][Project](#object-project) | Liste des projets. |

#### Objet : Projet {#object-project}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique du projet. Définissez-le dans le champ `id` de premier niveau de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du projet. |
| `description` | chaîne | Description du projet. |
| `created_at` | horodatage | Horodatage représentant la date de création de la ressource. |
| `updated_at` | horodatage | Horodatage représentant la date de la dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-post" %}}

Créer un projet. S'il existe déjà un projet portant le même nom, l'API renvoie le projet existant sans le modifier.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `name` (_requis_) | chaîne | Nom unique du projet. |
| `description` | chaîne | Description du projet. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique du projet. Définissez-le dans le champ `id` de premier niveau de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du projet. |
| `description` | chaîne | Description du projet. |
| `created_at` | horodatage | Horodatage représentant la date de création de la ressource. |
| `updated_at` | horodatage | Horodatage représentant la date de la dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/projects/{project_id}" level="h4" expanded=false id="api-projects-patch" %}}

Mettre à jour partiellement un objet projet. Indiquez les champs à mettre à jour dans la charge utile.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `name` | chaîne | Nom unique du projet. |
| `description` | chaîne | Description du projet. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique du projet. Définissez-le dans le champ `id` de premier niveau de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du projet. |
| `description` | chaîne | Description du projet. |
| `created_at` | horodatage | Horodatage représentant la date de création de la ressource. |
| `updated_at` | horodatage | Horodatage représentant la date de la dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects/delete" level="h4" expanded=false id="api-projects-delete" %}}

Supprimer un ou plusieurs projets.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `project_ids` (_requis_) | []UUID | Liste des identifiants de projet à supprimer. |

**Réponse**

Corps vide en cas de succès.

{{% /collapse-content %}}

### API des jeux de données {#datasets-api}

**Type de requête** : `datasets`

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-get" %}}

Lister tous les jeux de données, triés par date de création. Les jeux de données créés le plus récemment apparaissent en premier.

**Paramètres de requête**

| Paramètre | Type | Description |
| ---- | ---- | --- |
| `filter[name]` | chaîne | Le nom d'un jeu de données à rechercher. |
| `filter[id]` | chaîne | L'ID d'un jeu de données à rechercher. |
| `page[cursor]` | chaîne | Listez les résultats à l'aide du curseur fourni dans la requête précédente. |
| `page[limit]` | entier | Limite le nombre de résultats. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| _dans [Data](#object-data)_ | [][Dataset](#object-dataset) | Liste des jeux de données. |

#### Objet : Dataset {#object-dataset}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | chaîne | ID unique du jeu de données. Définissez-le dans le champ `id` de premier niveau de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du jeu de données. |
| `description` | chaîne | Description du jeu de données. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées au jeu de données. |
| `current_version` | entier | Le numéro de version actuel du jeu de données. Les versions commencent à 0 et s'incrémentent lorsque des enregistrements sont ajoutés ou modifiés. |
| `created_at` | horodatage | Horodatage représentant le moment où la ressource a été créée. |
| `updated_at` | horodatage | Horodatage représentant le moment où la ressource a été mise à jour pour la dernière fois. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-post" %}}

Créer un jeu de données. S'il existe déjà un jeu de données portant le même nom, l'API renvoie le jeu de données existant sans le modifier.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `name` (_requis_) | chaîne | Nom unique du jeu de données. |
| `description` | chaîne | Description du jeu de données. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées au jeu de données. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique du jeu de données. Défini dans le champ de premier niveau `id` de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du jeu de données. |
| `description` | chaîne | Description du jeu de données. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées au jeu de données. |
| `current_version` | entier | Le numéro de version actuel du jeu de données. Commence à 0 pour les nouveaux jeux de données. |
| `created_at` | horodatage | Horodatage représentant la date de création de la ressource. |
| `updated_at` | horodatage | Horodatage représentant la date de dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-list-records" %}}

Listez tous les enregistrements du jeu de données, triés par date de création. Les enregistrements créés le plus récemment apparaissent en premier.

**Paramètres de requête**

| Paramètre | Type | Description |
| ---- | ---- | --- |
| `filter[version]` | entier | Listez les résultats pour une version donnée du jeu de données. Si non spécifié, la version actuelle du jeu de données est utilisée par défaut. Les numéros de version commencent à 0. |
| `page[cursor]` | chaîne | Lister les résultats avec un curseur fourni dans la requête précédente. |
| `page[limit]` | entier | Limite le nombre de résultats. |

**Remarques** :
- Sans `filter[version]`, vous obtenez uniquement les enregistrements de la **version actuelle**, et non ceux de toutes les versions.
- Pour récupérer des enregistrements d'une version historique spécifique, utilisez `filter[version]=N` où N est le numéro de version.
- Les numéros de version commencent à 0 lors de la création d'un jeu de données.

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| _dans [Data](#object-data)_ | [][Record](#object-record) | Liste des enregistrements du jeu de données. |

#### Objet : Record {#object-record}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | chaîne | ID d'enregistrement unique. |
| `dataset_id` | chaîne | ID de jeu de données unique. |
| `input` | any (chaîne, nombre, booléen, objet, tableau) | Données servant de point de départ pour une expérience. |
| `expected_output` | any (chaîne, nombre, booléen, objet, tableau) | Sortie attendue. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'enregistrement. |
| `created_at` | horodatage | Horodatage représentant le moment où la ressource a été créée. |
| `updated_at` | horodatage | Horodatage représentant le moment où la ressource a été mise à jour pour la dernière fois. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-append-records" %}}

Ajoute des enregistrements pour un jeu de données donné.

**Requête**

| Champ | Type | Description |
| ---- | ---- | --- |
| `records` (_requis_) | [][RecordReq](#object-recordreq) | Liste des enregistrements à créer. |

#### Objet : RecordReq {#object-recordreq}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | chaîne | ID d'enregistrement facultatif fourni par l'utilisateur. Doit comporter 128 caractères ou moins et correspondre à `^[a-zA-Z0-9_\-\.]+$`. S'il n'est pas fourni, le système en génère un automatiquement. Si l'ID correspond à un enregistrement existant, l'enregistrement existant est mis à jour (sémantique d'upsert). |
| `input` (_requis_) | any (chaîne, nombre, booléen, objet, tableau) | Données servant de point de départ pour une expérience. |
| `expected_output` | any (chaîne, nombre, booléen, objet, tableau) | Sortie attendue. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'enregistrement. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | Liste des enregistrements créés. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}" level="h4" expanded=false id="api-datasets-patch" %}}

Mettre à jour partiellement un objet de jeu de données. Spécifiez les champs à mettre à jour dans la charge utile.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `name` | chaîne | Nom unique du jeu de données. |
| `description` | chaîne | Description du jeu de données. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées au jeu de données. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique du jeu de données. Défini dans le champ de premier niveau `id` de l'objet [Data](#object-data). |
| `name` | chaîne | Nom unique du jeu de données. |
| `description` | chaîne | Description du jeu de données. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées au jeu de données. |
| `current_version` | entier | Le numéro de version actuel du jeu de données. Les mises à jour portant uniquement sur les métadonnées n'incrémentent pas la version. |
| `created_at` | horodatage | Horodatage représentant la date de création de la ressource. |
| `updated_at` | horodatage | Horodatage représentant la date de la dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-update-records" %}}

Mettre à jour partiellement un ou plusieurs enregistrements de jeu de données. Spécifiez les champs à mettre à jour dans la charge utile.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `records` (_requis_) | [][RecordUpdate](#object-recordupdate) | Liste des enregistrements à mettre à jour. |

#### Objet : RecordUpdate {#object-recordupdate}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` (_requis_) | chaîne | ID d'enregistrement unique. |
| `input` | any (chaîne, nombre, booléen, objet, tableau) | Entrée mise à jour. |
| `expected_output` | any (chaîne, nombre, booléen, objet, tableau) | Sortie attendue mise à jour. |
| `metadata` | json | Métadonnées mises à jour. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | Liste des enregistrements mis à jour. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/delete" level="h4" expanded=false id="api-datasets-delete" %}}

Supprimer un ou plusieurs jeux de données.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `dataset_ids` (_requis_) | []UUID | Liste des identifiants de jeux de données à supprimer. |

**Réponse**

Corps vide en cas de succès.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records/delete" level="h4" expanded=false id="api-datasets-delete-records" %}}

Supprimer un ou plusieurs enregistrements de jeu de données.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `record_ids` (_requis_) | []string | Liste des identifiants d'enregistrement à supprimer. |

**Réponse**

Corps vide en cas de succès.

{{% /collapse-content %}}

### API des expériences hors ligne {#offline-experiments-api}

**Type de requête** : `experiments`

{{% collapse-content title="GET /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-get" %}}

Lister toutes les expériences hors ligne, triées par date de création. Les expériences hors ligne créées le plus récemment apparaissent en premier.

**Paramètres de requête**

| Paramètre | Type | Description |
| ---- | ---- | --- |
| `filter[project_id]` (_requis_ si le jeu de données n'est pas fourni) | string | L'identifiant d'un projet pour lequel récupérer les expériences hors ligne. |
| `filter[dataset_id]` | string | L'identifiant d'un jeu de données pour lequel récupérer les expériences hors ligne. |
| `filter[id]` | string | Identifiant de l'expérience ou des expériences à rechercher. Pour interroger plusieurs expériences hors ligne, utilisez `?filter[id]=<>&filter[id]=<>`. |
| `filter[experiment]` | string | Filtrer par le nom logique de l'expérience (le nom de pipeline partagé défini pour toutes les exécutions du même pipeline). Se combine avec `filter[project_id]` et `filter[dataset_id]`. |
| `filter[metadata]` | json (string) | Filtrer les expériences hors ligne dont les métadonnées contiennent toutes les paires clé-valeur fournies. Doit être une chaîne d'objet JSON valide (par exemple, `{"commit":"abc123","branch":"main"}`). Se combine avec `filter[experiment]` et d'autres filtres. |
| `filter[parent_experiment_id]` | string (UUID) | Filtrer les expériences hors ligne par l'ID de leur expérience parente (de référence). Renvoie toutes les expériences hors ligne qui ont été exécutées par rapport à la référence donnée. Peut être spécifié plusieurs fois : `?filter[parent_experiment_id]=<uuid1>&filter[parent_experiment_id]=<uuid2>`. |
| `page[cursor]` | string | Lister les résultats avec un curseur fourni dans la requête précédente. |
| `page[limit]` | int | Limite le nombre de résultats. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | --- |
| _dans [Data](#object-data)_ | [][Experiment](#object-experiment) | Liste des expériences hors ligne. |

#### Objet : Experiment {#object-experiment}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID d'expérience unique. Défini dans le champ `id` au niveau supérieur de l'objet [Data](#object-data). |
| `project_id` | string | ID de projet unique. |
| `dataset_id` | string | ID de jeu de données unique. |
| `name` | string | Nom unique de l'expérience. |
| `description` | string | Description de l'expérience. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'expérience. |
| `config` | json | Configuration utilisée lors de la création de l'expérience. |
| `created_at` | timestamp | Horodatage représentant le moment où la ressource a été créée. |
| `updated_at` | timestamp | Horodatage représentant le moment où la ressource a été mise à jour pour la dernière fois. |
| `aggregate_data` | json | Métriques agrégées précalculées pour cette exécution d'expérience (distributions des scores d'évaluation, coûts en jetons, taux d'erreur). Toujours renseigné lorsque disponible. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-post" %}}

Créer une expérience. S'il existe déjà une expérience portant le même nom, l'API renvoie l'expérience existante sans la modifier.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `project_id` (_requis_) | string | ID de projet unique. |
| `dataset_id` (_requis_) | string | ID de jeu de données unique. |
| `dataset_version` | int | Version du jeu de données. |
| `name` (_requis_) | string | Nom unique de l'expérience. |
| `description` | string | Description de l'expérience. |
| `ensure_unique` | bool | Si `true`, Datadog génère une nouvelle expérience avec un nom unique en cas de conflit. La valeur par défaut est `true`. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'expérience. |
| `config` | json | Configuration utilisée lors de la création de l'expérience. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique de l'expérience. Défini dans le champ `id` au niveau supérieur de l'objet [Data](#object-data). |
| `project_id` | string | ID unique du projet. |
| `dataset_id` | string | ID unique du jeu de données. |
| `name` | string | Nom unique de l'expérience. |
| `description` | string | Description de l'expérience. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'expérience. |
| `config` | json | Configuration utilisée lors de la création de l'expérience. |
| `created_at` | timestamp | Horodatage représentant le moment où la ressource a été créée. |
| `updated_at` | timestamp | Horodatage représentant le moment où la ressource a été mise à jour pour la dernière fois. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/experiments/{experiment_id}" level="h4" expanded=false id="api-experiments-patch" %}}

Mettre à jour partiellement un objet expérience. Spécifiez les champs à mettre à jour dans la charge utile.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `name` | string | Nom unique de l'expérience. |
| `description` | string | Description de l'expérience. |

**Réponse**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `id` | UUID | ID unique de l'expérience. Défini dans le champ `id` de premier niveau de l'objet [Data](#object-data). |
| `project_id` | string | ID unique du projet. |
| `dataset_id` | string | ID unique du jeu de données. |
| `name` | string | Nom unique de l'expérience. |
| `description` | string | Description de l'expérience. |
| `metadata` | json | Métadonnées arbitraires sous forme de paires clé-valeur associées à l'expérience. |
| `config` | json | Configuration utilisée lors de la création de l'expérience. |
| `created_at` | timestamp | Horodatage représentant la date de création de la ressource. |
| `updated_at` | timestamp | Horodatage représentant la date de dernière mise à jour de la ressource. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/delete" level="h4" expanded=false id="api-experiments-delete" %}}

Supprimer une ou plusieurs expériences hors ligne.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `experiment_ids` (_requis_) | []UUID | Liste des ID d'expériences à supprimer. |

**Réponse**

Corps vide en cas de succès.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/{experiment_id}/events" level="h4" expanded=false id="api-experiments-events" %}}

Envoyer des événements (spans et métriques) pour une expérience.

**Requête**

| Champ | Type | Description |
| ---- | ---- | ---- |
| `spans` | [][Span](#object-span) | Liste des spans capturant l'exécution de la tâche de l'expérience. |
| `metrics` | [][Metric](#object-metric) | Liste des métriques d'évaluation associées aux spans. |

#### Objet : Span {#object-span}

| Champ | Type | Description |
| ---- | ---- | ---- |
| `trace_id` | string | ID de trace. Doit être différent de la valeur `span_id`. |
| `span_id` | string | ID de span. Doit être différent de la valeur `trace_id`. |
| `project_id` | string | ID de projet. |
| `dataset_id` | string | ID de jeu de données. |
| `name` | string | Nom du span (par exemple, nom de la tâche). |
| `start_ns` | number | Heure de début du span en nanosecondes. |
| `duration` | number | Durée du span en nanosecondes. |
| `tags` | []string | Tags à associer au span (par exemple, modèle). |
| `status` | string | Statut du span (par exemple, `ok`). |
| `meta.input` | json | Charge utile d'entrée associée au span. |
| `meta.output` | json | Charge utile de sortie associée au span. |
| `meta.expected_output` | json | Sortie attendue pour le span. |
| `meta.error` | object | Détails de l'erreur : `message`, `stack`, `type`. |

#### Objet : Métrique {#object-metric}

| Champ               | Type     | Description                                              |
|---------------------|----------|----------------------------------------------------------|
| `span_id`           | string   | ID de span associé.                                      |
| `metric_type`       | string   | Type de métrique. L'un des éléments suivants : `score`, `categorical`, `boolean`, `json`. |
| `timestamp_ms`      | number   | Horodatage UNIX en millisecondes.                          |
| `label`             | string   | Étiquette de métrique (nom de l'évaluateur).                           |
| `score_value`       | number   | Valeur du score (lorsque `metric_type` est `score`).             |
| `higher_is_better`  | boolean  | Direction du score facultative (lorsque `metric_type` est `score`). Définissez la valeur sur `false` lorsque les valeurs inférieures sont préférables, ou sur `true` lorsque les valeurs supérieures sont préférables. |
| `categorical_value` | string   | Valeur catégorielle (lorsque `metric_type` est `categorical`). |
| `boolean_value`     | boolean  | Valeur booléenne (lorsque `metric_type` est `boolean`).         |
| `json_value`        | json     | Valeur JSON (lorsque `metric_type` est `json`).               |
| `metadata`          | json     | Métadonnées arbitraires clé-valeur associées à la métrique. |
| `metric_source`     | string   | Source de métrique facultative. L'un des éléments suivants : `custom`, `summary` (par défaut `custom`). |
| `error.message`     | string   | Message d'erreur facultatif pour la métrique.                   |
| `reasoning`         | string   | Explication facultative pour la métrique.                     |
| `assessment`        | string   | Évaluation facultative. L'un des éléments suivants : `pass`, `fail`.             |
| `tags`              | []string | Étiquettes à associer à la métrique.                       |

**Réponse**

Corps vide en cas de succès.

{{% /collapse-content %}}

[1]: /fr/llm_observability/guide/offline_experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments
[3]: https://www.postman.com/