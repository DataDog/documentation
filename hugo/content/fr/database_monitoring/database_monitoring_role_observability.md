---
description: Découvrez qui peut accéder à vos données PostgreSQL et comment cet accès
  a été obtenu, sans avoir à vous connecter à la base de données ou à interroger vous-même
  les catalogues système.
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/schema_explorer/
  tag: Documentation
  text: Schema Explorer
- link: /account_management/rbac/permissions/
  tag: Documentation
  text: Contrôle d'accès basé sur les rôles
title: Observabilité des rôles de Database Monitoring
---
{{< callout url="https://app.datadoghq.com/forms/share/e5e882f61f3c52f41b235035f4a9af213cc0605812945c987859a9490d10c1b6" btn_hidden="false" header="Preview" >}}
L'observabilité des rôles de Database Monitoring est en version préliminaire. Les API peuvent changer avant la disponibilité générale.
{{< /callout >}}

## Présentation {#overview}

L'observabilité des rôles montre qui peut accéder à vos données PostgreSQL et comment cet accès a été obtenu, sans avoir à vous connecter à la base de données ou à interroger vous-même les catalogues système. Après avoir activé l'observabilité des rôles avec l'option `collect_roles.enabled` dans `conf.d/postgres.d/conf.yaml` (désactivée par défaut), Datadog collecte les informations sur les rôles et les privilèges de chaque instance surveillée toutes les 10 minutes et les résout en une vue des accès effectifs. L'observabilité des rôles fait apparaître les relations, l'héritage et l'appartenance derrière chaque droit accordé.

Cette page explique comment :

- Confirmez que les données sur les rôles et les privilèges sont collectées pour vos bases de données PostgreSQL surveillées
- Interrogez les rôles, les privilèges et les relations d'appartenance via la Datadog API ou le serveur MCP
- Recherchez qui peut accéder à une base de données, un schéma ou un tableau spécifique

## Prérequis {#requirements}

- Une base de données PostgreSQL surveillée par [Database Monitoring][3].
- Datadog Agent version 7.86 ou ultérieure.
- Collecte des rôles activée dans l'Agent. Définissez `collect_roles.enabled: true` dans `conf.d/postgres.d/conf.yaml` et redémarrez l'Agent. `collect_roles.enabled` est `false` par défaut. Pour confirmer que les données sont transmises pour une instance donnée, appelez `GET /access/status`. Consultez [Utilisation de l'API](#using-the-api) pour plus d'informations.

## Interroger les données de rôle et d'accès {#query-role-and-access-data}

Les données de l'observabilité des rôles sont disponibles via la Datadog API et le [serveur Datadog MCP][2].

L'observabilité des rôles calcule chaque réponse à partir du dernier instantané des rôles et privilèges collecté par Database Monitoring pour l'instance. L'observabilité des rôles lit uniquement les métadonnées collectées : elle ne se connecte pas à votre base de données, n'exécute pas de requêtes en tant que rôle et ne modifie aucun droit.

### Utilisation du serveur MCP {#using-the-mcp-server}

Utilisez le [serveur Datadog MCP][2] pour demander à un agent de codage qui peut accéder à vos données et pourquoi. Pour l'ajouter à votre agent, consultez [Configurer le serveur Datadog MCP][4]. Les outils font partie de l'ensemble d'outils `dbm` :

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">Outil</th>
      <th style="width: 50%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_role_access_instances</code></td>
      <td>Répertorie les instances qui envoient des données sur les rôles et les privilèges, avec l'état de collecte de chaque instance et les bases de données qu'elle couvre. Les Agents l'utilisent pour trouver le nom de l'instance lorsque vous n'en fournissez pas.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access_status</code></td>
      <td>Vérifie si les données sur les rôles et les privilèges ont été collectées et sont prêtes pour une instance et une base de données.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_roles</code></td>
      <td>Répertorie les rôles sur une instance, avec leurs attributs tels que <code>LOGIN</code> et <code>SUPERUSER</code>. Les Agents l'utilisent pour traduire un nom de rôle en OID de rôle que les autres outils utilisent.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role</code></td>
      <td>Récupère les attributs, les appartenances directes et les paramètres de rôle d'un rôle.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_object_access</code></td>
      <td>Répond à « qui peut accéder à cet objet ? » pour un tableau, une vue, une séquence, une fonction, un schéma ou une base de données, éventuellement jusqu'à une colonne.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access</code></td>
      <td>Répond à « à quoi ce rôle peut-il accéder ? » sur une base de données logique, avec des filtres optionnels sur le schéma, le type d'objet, le nom et les privilèges.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>explain_datadog_database_access</code></td>
      <td>Répond à « pourquoi ce rôle peut-il accéder à cet objet ? » en renvoyant les droits qui contribuent à l'accès et le chemin d'appartenance derrière chacun d'eux. Pour les audits, il peut renvoyer le graphe de preuve complet à la place.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_default_privileges</code></td>
      <td>Répertorie les règles de privilèges par défaut (<code>ALTER DEFAULT PRIVILEGES</code>) qui déterminent les droits accordés aux objets créés à l'avenir.</td>
    </tr>
  </tbody>
</table>

Vous pouvez poser des questions en langage courant. Par exemple :

- « Pourquoi `reporting_svc` obtient-il `permission denied` sur `analytics.daily_revenue` ? »
- « Qui peut lire `analytics.daily_revenue` sur `orders-db-primary`, et via quel rôle ? »
- « Le groupe `bi_readers` est-il réellement en lecture seule ? »
- « Quels rôles auront accès aux nouvelles tables créées dans le schéma `analytics` ? »

{{< img src="database_monitoring/database_monitoring_role_observability/role_observability_mcp_example.png" alt="Un agent IA répond à la question « À quoi le rôle bigfoot peut-il accéder sur cette instance ? Et comment ? » en utilisant le serveur Datadog MCP. Il résume les attributs et l'appartenance du rôle, et répertorie ses droits dans un tableau qui affiche chaque objet, privilège et la manière dont l'accès est accordé, y compris l'accès en écriture à order_payment hérité via une chaîne de rôles." >}}

### Utilisation de l'API {#using-the-api}

Utilisez l'API d'observabilité des rôles pour répondre aux questions d'accès à l'aide de scripts et de processus automatisés, par exemple en planifiant une exportation pour un examen périodique des accès. Tous les endpoints sont des requêtes `GET` sous `/api/unstable/databases/postgres/`, et chaque requête, à l'exception de `/access/instances`, nécessite `filter[database_instance]`. Il s'agit du nom de l'instance affiché dans Database Monitoring (la même valeur que le tag `database_instance`). Pour rechercher les valeurs disponibles, appelez `GET /access/instances`.

Par exemple, pour lister chaque rôle pouvant accéder à une table :

```shell
curl -G "{{< region-param key="dd_api" >}}/api/unstable/databases/postgres/objects/access" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --data-urlencode "filter[database_instance]=orders-db-primary" \
  --data-urlencode "filter[database]=shop" \
  --data-urlencode "filter[schema]=billing" \
  --data-urlencode "filter[object]=invoices" \
  --data-urlencode "filter[object_type]=table"
```

La clé d'application doit appartenir à un utilisateur ou à un compte de service disposant de l'autorisation [**Database Monitoring Read**][1].

| Endpoint | Réponses | Nécessite également |
| -------- | ------- | ------------- |
| `GET /access/instances` | Quelles instances envoient des données de rôle ? | Aucun. Vous pouvez éventuellement restreindre la recherche par nom avec `filter[search]`. |
| `GET /access/status` | Les données de rôle sont-elles collectées et prêtes ? | |
| `GET /roles` | Quels rôles existent ? | |
| `GET /roles/{role_oid}` | Quels sont les attributs et les appartenances de ce rôle ? | |
| `GET /objects/access` | Qui peut accéder à cet objet ? | `filter[database]`, `filter[schema]`, `filter[object]`, `filter[object_type]` |
| `GET /roles/{role_oid}/access` | À quoi ce rôle peut-il accéder ? | `filter[database]` |
| `GET /access/explain` | Pourquoi ce rôle peut-il accéder à cet objet ? | Identique à `/objects/access`, plus `filter[role_oid]` |
| `GET /default-privileges` | Quels droits seront accordés aux nouveaux objets ? | `filter[database]` |

La plupart des endpoints acceptent également des filtres optionnels tels que `filter[privilege]` et `filter[column]`, et utilisent `page[size]` et `page[cursor]` pour la pagination.

Chaque résultat indique l'accès selon deux modes :
- `without_set_role`, pour les accès dont le rôle dispose directement ou du fait de son appartenance à un autre rôle
- `via_set_role`, pour l'accès qu'il ne peut obtenir qu'après `SET ROLE`

Chaque mode est l'un des suivants :
- `usable`
- `blocked` (une autorisation existe, mais une vérification de base de données `CONNECT` ou de schéma `USAGE` échoue)
- `unknown` (les données collectées ne permettent pas de trancher)
- `not_applicable` (le privilège ne s'applique pas à ce type d'objet, par exemple `INSERT` sur une fonction)

La réponse inclut également un chemin représentatif du rôle vers l'autorisation.

Si `meta.resolution_status` est `partial`, certains accès n'ont pas pu être résolus et `meta.warnings` explique pourquoi. Dans ce cas, un résultat vide ne prouve pas que personne n'a accès. Un `404` avec `role_data_not_collected` signifie qu'aucune donnée n'a encore été collectée ; vérifiez donc `/access/status`.

## Limitations {#limitations}

Role Observability répond aux questions concernant les personnes qui peuvent accéder à vos données PostgreSQL. Cette fonctionnalité ne couvre pas les autres moteurs, les politiques de filtrage des lignes ni la sensibilité des données.

- **PostgreSQL uniquement.** Les autres moteurs de base de données ne sont pas couverts.
- **Le périmètre est défini par base de données surveillée.** Le périmètre de chaque vue se limite à une seule base de données surveillée par Database Monitoring. Il n'existe aucun appel API unique pour comparer les rôles ou les privilèges entre les instances. Pour comparer deux instances, utilisez le serveur MCP et demandez à un agent de codage de récupérer les données et de relever leurs différences.
- **Les données sont actualisées toutes les 10 minutes.** Les changements de rôles et de privilèges effectués entre les cycles d'actualisation ne sont pas visibles avant le suivant.
- **La sécurité au niveau des lignes n'est pas affichée.** Les politiques définies avec `CREATE POLICY` ne sont pas incluses. Role Observability ne reflète que les accès définis par les autorisations.
- **Aucune classification de la sensibilité des données.** Role Observability montre l'accès aux objets de la base de données. Cette fonctionnalité ne décrit pas la sensibilité des données que ces objets contiennent. Associez-la à un outil de classification des données pour identifier qui peut lire les colonnes ou les tables sensibles.
- **Les API peuvent changer.** La fonctionnalité est en préversion ouverte, donc les structures des endpoints, les noms des paramètres et les formats de réponse peuvent changer avant la disponibilité générale.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/permissions/#database-monitoring
[2]: /fr/mcp_server/
[3]: /fr/database_monitoring/
[4]: /fr/mcp_server/setup/