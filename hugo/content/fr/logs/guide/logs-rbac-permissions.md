---
further_reading:
- link: /logs/guide/logs-rbac
  tag: Documentation
  text: Configuration du RBAC pour les logs
- link: account_management/rbac/permissions
  tag: Documentation
  text: En savoir plus sur les autorisations RBAC
title: Autorisations RBAC pour les logs
---
## Présentation {#overview}

Une fois que vous avez créé des [rôles RBAC pour les logs][1], attribuez des [autorisations][2] au rôle ou retirez-lui des autorisations.

{{< tabs >}}
{{% tab "IU" %}}

Attribuez ou supprimez une autorisation pour un rôle directement en [mettant à jour le rôle sur le site Datadog][1].


[1]: https://app.datadoghq.com/access/roles

{{% /tab %}}
{{% tab "API" %}}

Attribuez ou supprimez une autorisation pour un rôle directement via l'[API des autorisations Datadog][1].

[1]: /fr/api/v2/roles/
{{% /tab %}}
{{< /tabs >}}

Plus de détails sur les autorisations individuelles ci-dessous.

## Accès à la configuration des logs {#log-configuration-access}

### `logs_generate_metrics` {#logs-generate-metrics}

Accorde à un rôle la possibilité d'utiliser la fonctionnalité [Generate Metrics][3].

Cette autorisation est globale et permet aussi bien de créer de nouvelles métriques que de modifier ou de supprimer les métriques existantes.

### `logs_write_facets` {#logs-write-facets}

Accorde à un rôle la possibilité d'utiliser la fonctionnalité [Create, Edit, and Delete facets][4].

Cette autorisation est globale et permet aussi bien de créer de nouvelles facettes que de modifier ou de supprimer les facettes existantes.

### `logs_modify_indexes` {#logs-modify-indexes}

Accorde à un rôle la possibilité de créer et de modifier des [index de logs][5]. Ceci inclut :

- Configuration des [filtres d'index][6] déterminant quels logs sont acheminés vers un index.
- Définition de la [rétention des logs][7] pour un index.
- Octroi à un autre rôle des autorisations [Logs Read Index Data](#logs_read_index_data) et [Logs Write Exclusion Filters](#logs_write_exclusion_filters), limitées à un index spécifique.

Cette autorisation est globale et permet aussi bien de créer de nouveaux index que de modifier les index existants.

### `logs_write_exclusion_filters` {#logs-write-exclusion-filters}

Accorde à un rôle la possibilité de créer ou de modifier des [filtres d'exclusion][8] au sein d'un index.

Cette autorisation peut être attribuée globalement ou restreinte à un sous-ensemble d'index.

**Sous-ensemble d'index** :

{{< tabs >}}
{{% tab "IU" %}}

1. Supprimez l'autorisation globale sur le rôle.
2. Accordez cette autorisation au rôle sur [la page Index du site Datadog][1] en modifiant un index et en ajoutant un rôle dans le champ Grant editing Exclusion Filters of this index.

[1]: /fr/logs/log_configuration/indexes/
{{% /tab %}}
{{% tab "API" %}}

Cette configuration n'est prise en charge que via l'interface utilisateur.

{{% /tab %}}
{{< /tabs >}}

### `logs_write_pipelines` {#logs-write-pipelines}

Accorde à un rôle la possibilité de créer et de modifier des [pipelines de traitement de logs][9]. Ceci inclut :

- Définition du nom du pipeline
- Définition des filtres de pipelines pour déterminer quels logs doivent entrer dans le pipeline de traitement
- Réorganisation des pipelines
- Gestion des [attributs standard][10] ou des [facettes d'alias][11]
- Création, modification et suppression de processeurs (y compris les pipelines imbriqués) dans le pipeline

**Remarque** : sur les pipelines soumis à des restrictions de modification, seuls les utilisateurs, équipes ou rôles figurant dans la liste des restrictions du pipeline peuvent modifier ce pipeline et ses processeurs. Consultez la section [Pipeline permissions][19] de la page Pipelines.

### `logs_write_archives` {#logs-write-archives}

Accorde la possibilité de créer, de modifier ou de supprimer des [Log Archives][12]. Ceci inclut :

- Définition des filtres d'archives pour déterminer quels logs doivent être acheminés vers l'archive
- Définition du nom de l'archive
- Réorganisation des archives
- Restreindre l'autorisation [Logs Read Archives](#logs_read_archives) à un sous-ensemble de rôles.

Cette autorisation est globale et permet de créer de nouvelles archives, ainsi que de modifier et de supprimer celles existantes.

### `logs_read_archives` {#logs-read-archives}

Accorde la possibilité d'accéder aux détails de la configuration de l'archive. Associée à [`logs_archive_search`](#logs_archive_search) ou à [`logs_write_historical_view`](#logs_write_historical_view), cette autorisation permet également d'effectuer une [Archive Search][18] ou de déclencher une [réhydratation][13] à partir des archives.

Cette autorisation peut être limitée à un sous-ensemble d'archives. Une archive sans restrictions est accessible à toute personne appartenant à un rôle disposant de l'autorisation `logs_read_archives`. Une archive soumise à des restrictions n'est accessible qu'aux utilisateurs appartenant à l'un des rôles enregistrés, à condition que ces rôles disposent de l'autorisation `logs_read_archives`.

Dans l'exemple suivant, en supposant que tous les rôles sauf `Guest` disposent de l'autorisation `logs_read_archive` :

* Staging est accessible à tous les utilisateurs, sauf à ceux qui appartiennent **uniquement** au rôle `Guest`.
* Prod est accessible à tous les utilisateurs appartenant à `Customer Support`.
* Security-Audit n'est pas accessible aux utilisateurs appartenant à `Customer Support`, sauf s'ils appartiennent également à `Audit & Security`.

{{< img src="account_management/rbac/logs_archives_list.png" alt="Créer un rôle personnalisé" style="width:90%;">}}

{{< tabs >}}
{{% tab "IU" %}}

Procédez à la création de l'archive, ou mettez-la à jour à tout moment lors de la modification de l'archive.

{{< img src="account_management/rbac/logs_archive_restriction.png" alt="Créer un rôle personnalisé" style="width:90%;">}}

{{% /tab %}}
{{% tab "API" %}}

Utilisez l'API Logs Archive pour [attribuer][1] un rôle à une archive donnée ou le lui [retirer][2].


[1]: /fr/api/v2/logs-archives/#grant-role-to-an-archive
[2]: /fr/api/v2/logs-archives/#revoke-role-from-an-archive
{{% /tab %}}
{{< /tabs >}}

### `logs_archive_search` {#logs-archive-search}

Accorde la possibilité d'exécuter [Archive Search][18] uniquement en mode **Search mode**. Les résultats sont diffusés en temps réel et sont conservés pendant 24 heures. L'option Rehydrate n'est pas disponible avec cette autorisation.

Cette autorisation est globale. Les utilisateurs ont également besoin de l'autorisation [Logs Read Archives](#logs_read_archives) pour chaque archive dans laquelle ils souhaitent effectuer une recherche.

Pour autoriser également le mode **Search & Rehydration**, accordez [`logs_write_historical_view`](#logs_write_historical_view).

### `logs_write_historical_view` {#logs-write-historical-view}

Accorde la possibilité d'exécuter [Archive Search][18] en modes **Search** et **Search & Rehydration**, ainsi que de déclencher [Log Rehydration*][13] (vues historiques).

Cette autorisation est globale. Elle permet aux utilisateurs de déclencher une réhydratation pour les archives pour lesquelles ils disposent de l'autorisation [Logs Read Archives](#logs_read_archives).

{{< img src="account_management/rbac/logs_hv_roles_combination.png" alt="Write Historical View" style="width:70%;">}}

Dans l'exemple ci-dessus :

* `ADMIN`Les membres du rôle **peuvent** réhydrater à partir de `Audit Archive`, car ils disposent de l'autorisation Write Historical View (Rehydrate) ainsi que de l'autorisation Read Archive pour cette archive.
* `AUDIT` Les membres du rôle **ne peuvent pas** réhydrater à partir de `Audit Archive`, car ils ne disposent pas de l'autorisation Write Historical View (Rehydrate).
* `PROD` Les membres du rôle **ne peuvent pas** réhydrater à partir de `Audit Archive`, car ils ne disposent pas de l'autorisation Read Archive.


Lorsque vous attribuez des balises `team:audit` à tous les logs réhydratés depuis `Audit Archive`, assurez-vous que les membres du rôle `Audit` dont la lecture est limitée aux logs `team:audit` ne peuvent accéder qu'au contenu réhydraté. Pour en savoir plus sur l'ajout de balises et la réhydratation, consultez la [section sur la configuration des archives de logs][12].

Pour les logs `service:ci-cd` réhydratés à partir de `Prod Archive`, notez ce qui suit :

* Si vous **n'utilisez pas** l'autorisation héritée [Log Read Index Data](#logs_read_index_data), ces logs sont accessibles aux membres du rôle `CI-CD`.
* Si vous **utilisez** l'autorisation héritée [Log Read Index Data](#logs_read_index_data), ces logs ne sont pas accessibles aux membres du rôle `CI-CD`, car la vue historique qui en résulte est réservée aux membres des rôles `PROD` et `ADMIN`.

### Supprimé : `logs_public_config_api` {#removed-logs-public-config-api}

Datadog a supprimé l'autorisation `logs_public_config_api`.

Cinq autorisations distinctes permettent de consulter, de créer ou de modifier la configuration des logs via la Datadog API :
* [`logs_generate_metrics`](#logs_generate_metrics)
* [`logs_modify_indexes`](#logs_modify_indexes)
* [`logs_write_archives`](#logs_write_archives)
* [`logs_write_pipelines`](#logs_write_pipelines)
* [`user_access_manage`][14]

## Accès aux données de log {#log-data-access}

Accordez les autorisations suivantes pour gérer l'accès en lecture à des sous-ensembles de données de log :

* [Logs Read Data](#logs_read_data) (recommandé) offre un contrôle d'accès plus précis en limitant l'accès d'un rôle aux logs correspondant aux requêtes de restriction de logs.
* [Logs Read Index Data](#logs_read_index_data) est l'ancienne méthode permettant de restreindre l'accès aux données des logs indexés, index par index (cette autorisation doit toujours être activée pour accéder aux données indexées).

### `logs_read_data` {#logs-read-data}

Accès en lecture aux données de log. Si elle est accordée, d'autres restrictions s'appliquent, notamment `logs_read_index_data` ou une [requête de restriction][15].

Les rôles sont additifs. Si un utilisateur appartient à plusieurs rôles, les données auxquelles il a accès correspondent à l'union de toutes les autorisations de chacun des rôles.

**Exemple** :

* Si un utilisateur appartient à un rôle autorisant la lecture des données de logs et à un rôle ne l'autorisant pas, il peut lire ces données.
* Si l'accès d'un utilisateur est limité à `service:sandbox` par un rôle et à `env:prod` par un autre, il peut accéder à tous les logs `env:prod` et `service:sandbox`.

{{< img src="account_management/rbac/logs_rq_roles_combination.png" alt="Accès en lecture aux données" style="width:70%;">}}


{{< tabs >}}
{{% tab "IU" %}}

Pour restreindre les utilisateurs afin qu'ils ne voient que les logs correspondant à une requête de restriction, utilisez la [page Data Access][1] :

1. [Créez](#create-a-restriction-query) une requête de restriction.
2. [Attribuez](#assign-a-role-to-a-restriction-query) un ou plusieurs rôles à cette requête de restriction.
3. [Vérifiez](#check-restriction-queries) quels rôles et utilisateurs sont attribués à quelles requêtes de restriction.

Cette vue répertorie :

* **`Restricted Access` section** : toutes les requêtes de restriction et le ou les rôles qui leur sont associés,
* **`Unrestricted Access` section** : tous les rôles qui disposent de l'autorisation `log_read_data` sans restriction supplémentaire,
* **`No Access` section** : tous les rôles qui ne disposent pas de l'autorisation `log_read_data`.

## Créer une requête de restriction {#create-a-restriction-query}

Créez une nouvelle requête de restriction en définissant son filtre de requête. La nouvelle requête apparaît dans la liste des restrictions sans aucun rôle qui lui soit associé.

{{< img src="account_management/rbac/logs_rq-create.mp4" alt="Créer une requête de restriction" video=true style="width:70%;">}}

### Attribuer un rôle à une requête de restriction {#assign-a-role-to-a-restriction-query}

Sélectionnez le rôle où qu'il se trouve et attribuez-le à la requête de restriction souhaitée.

**Remarque** : Gardez à l'esprit qu'un rôle ne peut être associé qu'à une seule requête de restriction. C'est-à-dire que lorsque vous attribuez un rôle à une requête de restriction, il perd sa connexion avec la requête de restriction à laquelle il était déjà associé.

{{< img src="account_management/rbac/logs_rq-assign_roles.mp4" alt="Attribuer un rôle à une requête de restriction" video=true style="width:70%;">}}

De même, utilisez la même interaction Move pour accorder `Unrestricted Access` à un rôle ou, inversement, pour le transformer en rôle `No Access`.

### Vérifier les requêtes de restriction {#check-restriction-queries}

La page Data Access affiche un maximum de 50 requêtes de restriction et 50 rôles par section. Si vous avez plus de rôles et de requêtes de restriction que la page ne peut en afficher, utilisez les filtres pour réduire le périmètre de cette vue :

* avec le filtre de requête de restriction :

{{< img src="account_management/rbac/logs_rq-filter.png" alt="Filter Restriction Queries" style="width:70%;">}}

* avec le filtre de rôle :

{{< img src="account_management/rbac/logs_rq-view_as_role.png" alt="View as Roles" style="width:70%;">}}

* avec le filtre d'utilisateur, ce qui est un moyen pratique de voir à quoi un utilisateur spécifique appartenant à plusieurs rôles a réellement accès :

{{< img src="account_management/rbac/logs_rq-view_as_user.png" alt="View as Roles" style="width:70%;">}}

[1]: https://app.datadoghq.com/logs/pipelines/data-access
{{% /tab %}}
{{% tab "API" %}}

Révoquez ou accordez cette autorisation à un rôle avec la [Roles API][1].
Utilisez les [Restriction Queries][2] pour limiter le périmètre de l'autorisation à un sous-ensemble de données de logs.

[1]: /fr/api/#roles
[2]: /fr/api/?lang=bash#roles-restriction-queries-for-logs
{{% /tab %}}
{{< /tabs >}}

## Autorisations héritées {#legacy-permissions}

Ces autorisations sont soit activées globalement par défaut pour tous les utilisateurs, soit uniquement disponibles pour les utilisateurs auxquels l'accès a été précédemment accordé (droits acquis).

L'autorisation [Logs Read Data](#logs_read_data) s'ajoute à ces autorisations héritées. Par exemple, supposons qu'un utilisateur soit limité à la requête `service:api`.

* Si cet utilisateur dispose de l'autorisation [Read Index Data](#logs_read_index_data) limitée aux index `audit` et `errors`, il ne voit que les logs `service:api` dans ces index.
* Si cet utilisateur dispose de l'autorisation [livetail](#logs_live_tail), cet utilisateur ne voit que les logs `service:api` dans le livetail.

{{% collapse-content title="logs_read_index_data" level="h3" expanded=false %}}

Accorde à un rôle un accès en lecture sur un certain nombre d'index de logs. Peut être définie globalement ou limitée à un sous-ensemble d'index de logs.

Pour limiter cette autorisation à un sous-ensemble d'index, supprimez d'abord les autorisations `logs_read_index_data` et `logs_modify_indexes` du rôle. Ensuite :

{{< tabs >}}
{{% tab "IU" %}}

Accordez à ce rôle l'accès à l'index sur la [page Configuration][1].

{{< img src="account_management/rbac/logs_read_index_data.png" alt="Accorder un accès en lecture aux index à des rôles spécifiques" style="width:75%;" >}}


[1]: https://app.datadoghq.com/logs/pipelines/indexes
{{% /tab %}}
{{% tab "API" %}}

* [Obtenez l'ID du rôle][1] que vous souhaitez attribuer à des pipelines spécifiques.
* [Obtenez l'ID de l'autorisation][2] pour l'API de l'autorisation `logs_write_processors` de votre région.
* Accordez l'autorisation à ce rôle avec l'appel suivant :

```bash
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```


[1]: /fr/api/v2/roles/#list-roles
[2]: /fr/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="logs_live_tail" level="h3" expanded=false %}}

Accorde à un rôle la capacité d'utiliser la fonctionnalité [Live Tail][16].

Cette autorisation est globale et accorde l'accès au livetail indépendamment de l'autorisation [Log Read Index Data](#logs_read_index_data).

{{% /collapse-content %}}

{{% collapse-content title="logs_write_processors" level="h3" expanded=false %}}


Cette autorisation n'est disponible que pour les utilisateurs ayant déjà obtenu l'accès (droits acquis). 

Accorde à un rôle la capacité de créer, modifier ou supprimer des processeurs et des pipelines imbriqués.

Cette autorisation peut être attribuée globalement ou restreinte à un sous-ensemble de pipelines.

{{< tabs >}}
{{% tab "IU" %}}

Attribuez le ou les rôles dans la fenêtre modale `Edit` d'un pipeline spécifique.

{{% /tab %}}
{{% tab "API" %}}

1. [Obtenez l'ID du rôle][1] que vous souhaitez attribuer à des pipelines spécifiques.
2. [Obtenez l'identifiant de l'autorisation][2] correspondant à l'autorisation API `logs_write_processors` pour votre région.
3. Accordez l'autorisation à ce rôle avec l'appel suivant :

```sh
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```

[1]: /fr/api/v2/roles/#list-roles
[2]: /fr/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Log Rehydration est une marque de commerce de Datadog, Inc.

[1]: /fr/logs/guide/logs-rbac/
[2]: /fr/account_management/rbac/permissions
[3]: /fr/logs/logs_to_metrics/
[4]: /fr/logs/explorer/facets/#overview
[5]: /fr/logs/indexes
[6]: /fr/logs/indexes#indexes-filters
[7]: /fr/logs/indexes#update-log-retention
[8]: /fr/logs/indexes#exclusion-filters
[9]: /fr/logs/log_configuration/pipelines
[10]: /fr/logs/log_configuration/attributes_naming_convention/#standard-attributes
[11]: /fr/logs/explorer/facets/#alias-facets
[12]: /fr/logs/archives
[13]: /fr/logs/archives/rehydrating
[14]: /fr/account_management/rbac/permissions/#access-management
[15]: /fr/api/v2/logs-restriction-queries/
[16]: /fr/logs/explorer/live_tail/
[18]: /fr/logs/explorer/archive_search/
[19]: /fr/logs/log_configuration/pipelines/#pipeline-permissions