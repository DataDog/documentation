---
description: Connectez les pools SQL dédiés Azure Synapse à Datadog Data Observability
  pour cataloguer vos tableaux et suivre le nombre de lignes et la taille de chaque
  tableau.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitors Data Observability
- link: /integrations/azure/
  tag: Documentation
  text: Intégration Azure
title: Azure Synapse
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability pour Azure Synapse est en version préliminaire. Contactez votre représentant Datadog pour l'activer dans votre organisation.
{{< /callout >}}

## Présentation {#overview}

L'intégration Azure Synapse connecte Datadog Data Observability à vos pools SQL dédiés Azure Synapse Analytics. Datadog crée un catalogue de vos pools, schémas, tableaux et colonnes, et suit le nombre de lignes et la taille de chaque tableau.

Datadog prend en charge les deux types de pools SQL dédiés :

- **Pools d'espace de travail** : pools SQL dédiés dans un espace de travail Synapse, sur `<WORKSPACE_NAME>.sql.azuresynapse.net`.
- **Pools autonomes** : pools SQL dédiés autonomes (anciennement Azure SQL Data Warehouse) sur un serveur logique Azure SQL, sur `<SERVER_NAME>.database.windows.net`. Datadog collecte uniquement les pools SQL dédiés du serveur, et non ses bases de données Azure SQL.

Datadog s'authentifie auprès de Synapse avec l'enregistrement d'application (principal de service) configuré dans votre intégration Azure de Datadog. Datadog utilise l'API Azure Resource Manager pour découvrir vos espaces de travail Synapse, vos serveurs SQL et vos pools SQL dédiés. Il se connecte ensuite à chaque pool en tant qu'utilisateur Microsoft Entra pour lire les métadonnées à partir des vues système du pool.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- L'[intégration Azure de Datadog][1] configurée avec un enregistrement d'application. Le transfert de logs et la collecte de métriques ne sont pas requis pour Data Observability.
- Un ou plusieurs **pools SQL dédiés** Azure Synapse. Les pools SQL Serverless ne sont pas pris en charge.
- Autorisation d'attribuer des rôles Azure sur les abonnements, les espaces de travail Synapse ou les serveurs SQL que vous souhaitez surveiller.
- Un compte Microsoft Entra capable de créer des utilisateurs dans chaque pool : l'administrateur Microsoft Entra de l'espace de travail ou du serveur SQL, ou un utilisateur disposant de l'autorisation `ALTER ANY USER` dans le pool. Connectez-vous avec l'authentification Microsoft Entra, car les connexions par authentification SQL ne peuvent pas exécuter `CREATE USER ... FROM EXTERNAL PROVIDER`.

  Un serveur SQL autonome n'a pas d'administrateur Microsoft Entra par défaut. Pour en définir un, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Microsoft Entra ID{{< /ui >}} du serveur dans le portail Azure.

## Accorder l'accès à Datadog dans Azure {#grant-datadog-access-in-azure}

### Étape 1 : Attribuer le rôle Reader {#step-1-assign-the-reader-role}

Attribuez à l'enregistrement d'application le rôle **Reader** au niveau des abonnements, des espaces de travail Synapse ou des serveurs SQL que vous souhaitez surveiller. Pour les pools autonomes, attribuez-lui ce rôle sur les serveurs SQL qui les hébergent ou sur leurs groupes de ressources. Datadog utilise ce rôle pour découvrir vos espaces de travail, serveurs et pools SQL dédiés.

Si l'enregistrement d'application possède déjà le rôle **Reader** ou **Monitoring Reader** sur ces abonnements pour l'intégration Azure de Datadog, vous pouvez ignorer cette étape.

### Étape 2 : Créer un utilisateur de base de données dans chaque pool {#step-2-create-a-database-user-in-each-pool}

Connectez-vous à chaque pool SQL dédié que vous souhaitez surveiller avec un compte Microsoft Entra autorisé à créer des utilisateurs (voir la section [Prérequis](#prerequisites)) et exécutez les instructions T-SQL suivantes. Les pools des espaces de travail et les pools autonomes utilisent les mêmes instructions. Remplacez `<APP_REGISTRATION_NAME>` par le nom de l'enregistrement d'application utilisé par l'intégration Azure de Datadog :

```sql
-- Run in each dedicated SQL pool you want to monitor
CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
-- Repeat for each schema to monitor
GRANT SELECT ON SCHEMA :: dbo TO [<APP_REGISTRATION_NAME>];
-- Row counts and sizes
GRANT VIEW DATABASE STATE TO [<APP_REGISTRATION_NAME>];
```

**Remarques** :

- Datadog ne voit que les schémas sur lesquels vous accordez `SELECT`. Si vos tableaux ne sont pas dans `dbo`, remplacez `dbo` par le schéma qui les contient et répétez l'instruction `GRANT SELECT` pour chaque schéma.
- Sans `VIEW DATABASE STATE`, Datadog répertorie toujours vos tableaux, mais ne peut pas collecter leur nombre de lignes ni leur taille.
- Si le nom de l'enregistrement d'application contient un `]`, écrivez-le sous la forme `]]` entre crochets.
- L'utilisateur de base de données reste lié à l'enregistrement d'application : renommer celui-ci ultérieurement n'interrompt donc pas l'accès.

Datadog exécute uniquement des requêtes de lecture.

### Étape 3 : Autoriser Datadog dans le pare-feu {#step-3-allow-datadog-in-the-firewall}

Ajoutez les adresses IP de Datadog aux règles de pare-feu de chaque espace de travail Synapse et de chaque serveur SQL qui héberge des pools autonomes. Ajoutez les adresses dans le champ `webhooks` de la requête [List IP Ranges][2]. Sans ces adresses, Datadog ne peut pas se connecter à vos pools.

- Assurez-vous que l'accès au réseau public est activé sur chaque espace de travail et serveur SQL.
- Le paramètre {{< ui >}}Allow Azure services and resources to access this workspace{{< /ui >}} (ou {{< ui >}}Allow Azure services and resources to access this server{{< /ui >}} sur un serveur SQL) ne couvre pas Datadog car Datadog ne se connecte pas depuis Azure.
- Les modifications des règles de pare-feu peuvent prendre jusqu'à 5 minutes pour prendre effet.

<div class="alert alert-warning">Les plages d'adresses IP sont différentes pour chaque site Datadog. Consultez la {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} page pour confirmer que vous récupérez les adresses IP à partir de l'URL de l'endpoint propre au site concerné.</div>

Les espaces de travail et les serveurs qui autorisent uniquement les endpoints privés ne sont pas pris en charge.

## Configurer l'intégration dans Datadog {#configure-the-integration-in-datadog}

1. Dans Datadog, accédez à {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][3].
2. Dans la section {{< ui >}}Azure Synapse{{< /ui >}}, cliquez sur {{< ui >}}Configure{{< /ui >}}.

   Si la section affiche {{< ui >}}Install Azure integration{{< /ui >}}, configurez d'abord l'[intégration Azure de Datadog][1] avec un enregistrement d'application.

3. Sélectionnez l'enregistrement d'application auquel vous avez accordé l'accès, puis cliquez sur {{< ui >}}Configure{{< /ui >}}.
4. Activez {{< ui >}}Monitor Azure Synapse{{< /ui >}}.
5. Ajoutez éventuellement {{< ui >}}Pool filters{{< /ui >}}. Laissez le champ vide pour surveiller chaque pool SQL dédié auquel l'enregistrement d'application peut accéder, ou ajoutez un filtre pour chaque espace de travail, serveur ou pool :
   - `<WORKSPACE_NAME>` : correspond à chaque pool SQL dédié dans cet espace de travail.
   - `<SERVER_NAME>` : correspond à chaque pool SQL dédié autonome sur ce serveur SQL. Utilisez le nom du serveur sans `.database.windows.net`.
   - `<WORKSPACE_NAME>/<POOL_NAME>` ou `<SERVER_NAME>/<POOL_NAME>` : correspond à un pool SQL dédié.

   Les filtres ne sont pas sensibles à la casse. Si un espace de travail et un serveur SQL portent le même nom, un filtre sur ce nom correspond aux deux.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.

Pour vérifier la configuration, cliquez sur {{< ui >}}Test{{< /ui >}} sur la carte de compte Azure Synapse dans le [Data Observability Catalog][4]. Si votre liste de filtres de pool contient plusieurs espaces de travail ou pools, choisissez-en un dans {{< ui >}}Pools to test{{< /ui >}}, ou choisissez {{< ui >}}All allowed pools{{< /ui >}}. Le test vérifie chaque pool qui est en ligne. Il ignore les pools suspendus et les liste dans une note sur le résultat.

## Dépannage {#troubleshooting}

Si des tableaux sont manquants ou si le test de connexion échoue, vérifiez les points suivants :

| Problème | Cause et solution |
|---|---|
| Un pool n'affiche aucune nouvelle donnée, ou le test l'ignore | Le pool est suspendu. Datadog ignore les pools suspendus et ne les réactive jamais. Datadog collecte à nouveau les métadonnées du pool après que vous l'avez réactivé. |
| Échec de connexion | Datadog ne peut pas atteindre l'espace de travail ou le serveur SQL. Ajoutez les plages IP `webhooks` à son pare-feu et activez l'accès au réseau public, comme décrit dans la section [Autoriser Datadog dans le pare-feu](#step-3-allow-datadog-in-the-firewall). Les espaces de travail et les serveurs qui autorisent uniquement les endpoints privés ne sont pas pris en charge. |
| `CREATE USER` échoue car le principal est introuvable ou n'est pas unique | Connectez-vous avec l'authentification Microsoft Entra, et non avec l'authentification SQL. Vérifiez que le nom correspond exactement au nom d'affichage de l'enregistrement de l'application et qu'aucun autre objet Microsoft Entra ne porte le même nom. Si un autre objet porte le même nom, donnez à l'enregistrement de l'application un nom d'affichage unique et exécutez à nouveau l'instruction. |
| Échec de connexion, ou l'enregistrement de l'application n'a aucun utilisateur dans le pool | Le pool n'a aucun utilisateur de base de données pour l'enregistrement de l'application. Exécutez `CREATE USER ... FROM EXTERNAL PROVIDER` dans ce pool, comme décrit dans la section [Créer un utilisateur de base de données dans chaque pool](#step-2-create-a-database-user-in-each-pool). |
| Des tables sont manquantes dans un schéma | L'utilisateur n'a pas de `SELECT` sur ce schéma. Accordez `SELECT` sur chaque schéma que vous souhaitez surveiller. |
| Le nombre de lignes et les tailles sont manquants | L'utilisateur n'a pas de `VIEW DATABASE STATE`. Exécutez `GRANT VIEW DATABASE STATE` dans le pool. |
| Un endpoint serverless n'est pas pris en charge | Le host se termine par `-ondemand.sql.azuresynapse.net`, qui est le pool SQL serverless. Seuls les pools SQL dédiés sont pris en charge. |
| Identifiants non valides | L'ID client, l'ID de locataire ou le secret client dans l'intégration Datadog Azure est incorrect, ou le secret a expiré. Mettez à jour l'enregistrement de l'application dans l'[intégration Datadog Azure][1]. |
| Un pool n'est jamais découvert | L'enregistrement de l'application n'a pas le rôle Reader ou Monitoring Reader sur l'abonnement, l'espace de travail ou le serveur SQL, ou le pool ne correspond pas à vos filtres de pool. |

## Limitations {#limitations}

- Seuls les pools SQL dédiés sont pris en charge. Les pools SQL Serverless, les pools Spark, les pools Data Explorer et les bases de données Azure SQL ne sont pas pris en charge.
- Les espaces de travail et les serveurs qui autorisent uniquement les endpoints privés, y compris les hosts `privatelink.database.windows.net`, ne sont pas pris en charge.
- Datadog ne reprend jamais un pool suspendu ; les pools suspendus ne sont donc pas collectés tant que vous ne les reprenez pas.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/azure/
[2]: /fr/api/latest/ip-ranges/list-ip-ranges/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: https://app.datadoghq.com/data-obs/catalog?platform=azuresynapse