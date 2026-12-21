---
description: Découvrez comment utiliser la source Microsoft SQL Server dans un pipeline
  de logs.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Source SQL Server
---
{{< product-availability >}}

## Présentation {#overview}

{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
La source Microsoft SQL Server est en Preview. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

{{% observability_pipelines/database_source/overview source="SQL Server" %}}

### Quand utiliser cette source {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="SQL Server" %}}

## Comment le Worker exécute les requêtes {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### Requêtes incrémentielles {#incremental-queries}

Pour l'interrogation incrémentielle, les requêtes SQL doivent inclure les éléments suivants afin que les résultats soient cohérents :

- Une clause `WHERE <incremental_column> <operation> <placeholder>` afin que la source SQL Server puisse remplacer `placeholder` par la [valeur de point de contrôle](#checkpoint-values) lors de chaque exécution planifiée, et récupérer les derniers résultats.
  - `incremental_column` : Une colonne avec des valeurs incrémentielles. Cette valeur doit être identique à la valeur de colonne définie dans la configuration de la source SQL Server.
  - `operation` : Saisissez `>`, `<`, `>=` ou `<=` en fonction de votre cas d'utilisation.
  - `placeholder` : Saisissez `@P1`.
- Une clause `ORDER BY <incremental_column>` afin que la base de données renvoie les lignes dans l'ordre attendu pour que la source SQL Server puisse récupérer les dernières valeurs.

Par exemple, la requête suivante utilise toutes les options :

```sql
SELECT TOP 500 * FROM orders WHERE order_id > @P1 ORDER BY order_id;
```

Si la dernière valeur de point de contrôle est `7`, cette requête récupère toutes les lignes où la valeur de la colonne `order_id` est supérieure à `7`.

**Remarques** :

- La requête doit utiliser `@P1` exactement une fois.
- Comparez `@P1` directement avec la colonne incrémentielle, comme `WHERE order_id > @P1`. Si vous encapsulez `@P1` dans une expression telle que `COALESCE(@P1, 0)`, la requête échoue car SQL Server ne peut pas déterminer le type de données du paramètre.
- Les autres paramètres nommés, tels que `@region`, ne sont pas pris en charge.

#### Colonnes incrémentielles {#incremental-columns}

Le Worker utilise des colonnes incrémentielles pour suivre la progression de chaque requête. Les types de colonnes suivants sont pris en charge pour les requêtes incrémentielles :

- `tinyint`, `smallint`, `int`, `bigint`
- `decimal`, `numeric`, `float`, `real`
- `char`, `varchar`, `nchar`, `nvarchar`
- `date`, `smalldatetime`, `datetime`, `datetime2`, `datetimeoffset`
- `rowversion` (`timestamp` est l'ancien nom de ce type dans SQL Server)
    - La [valeur de point de contrôle](#checkpoint-values) de départ doit être un nombre entier non négatif, tel que `0`, et non une valeur hexadécimale telle que `0x00000000000007D1`.
    Les valeurs - `rowversion` apparaissent sous forme d'entiers dans les logs. Lorsqu'une ligne est mise à jour, elle obtient un nouveau `rowversion`, donc le Worker renvoie la ligne.

Datadog recommande d'utiliser un identifiant incrémentiel unique, tel qu'une colonne `bigint IDENTITY` ou `rowversion`, pour la colonne incrémentielle. Si vous utilisez un identifiant qui n'est pas unique, tel qu'un horodatage, il pourrait y avoir :

- Une perte de données si vous utilisez des opérateurs stricts, tels que `>` ou `<`, dans votre requête.
- Des données en double si vous utilisez des opérateurs inclusifs, tels que `>=`.

**Remarque** : Le Worker stocke le point de contrôle sous forme de nombre à virgule flottante. Les valeurs entières supérieures à 2<sup>53</sup> et les valeurs décimales comportant plus de 15 chiffres significatifs peuvent perdre en précision. En cas de perte de précision, le Worker pourrait renvoyer ou ignorer des lignes.

#### Valeurs de point de contrôle {#checkpoint-values}

Chaque requête incrémentielle possède son propre point de contrôle, qui enregistre la dernière valeur de colonne incrémentielle envoyée par le Worker. Pendant l'exécution de la requête, le Worker met à jour le point de contrôle après chaque envoi d'un ensemble de 1 000 lignes au maximum. Si une exécution échoue ou expire en cours de route, l'exécution suivante reprend après les dernières lignes envoyées par le Worker.

Le Worker enregistre les valeurs de point de contrôle dans son répertoire de données toutes les 5 secondes et lorsqu'il s'arrête. Le répertoire de données est défini par `DD_OP_DATA_DIR` et est `/var/lib/observability-pipelines-worker` par défaut. Après le redémarrage du Worker ou la mise à jour du pipeline, chaque requête reprend à partir de sa valeur de point de contrôle enregistrée au lieu de sa valeur de point de contrôle initiale. Après un arrêt inattendu ou un plantage, le Worker reprend à partir du point de contrôle enregistré.

**Remarques** :

- Une requête redémarre à partir de sa valeur de point de contrôle initiale si vous la renommez ou si vous modifiez sa colonne incrémentielle ou sa valeur de point de contrôle initiale. Lorsque vous supprimez une requête, sa valeur de point de contrôle enregistrée est supprimée.
- Si le Worker ne peut pas écrire dans son répertoire de données, il conserve les valeurs de point de contrôle uniquement en mémoire et consigne cet avertissement : `Cannot store checkpoints in the data directory, keeping them in memory.`
- Sur Kubernetes, les valeurs de point de contrôle persistent après la replanification d'un pod uniquement si le répertoire de données se trouve sur un volume persistant. Pour activer les volumes persistants, définissez `persistence.enabled: true` dans le chart Helm d'Observability Pipelines. Consultez la section [Persistance et planification des pods][8] de la page Installer le Worker pour plus d'informations.

### Requêtes multiples {#multiple-queries}

{{% observability_pipelines/database_source/multiple_queries source="SQL Server" %}}

## Prérequis {#prerequisites}

Avant de configurer la source SQL Server, remplissez les conditions préalables suivantes afin qu'Observability Pipelines puisse valider les informations d'identification, la connectivité et les requêtes avant de les utiliser. Utilisez un outil externe à Observability Pipelines, tel que SQL Server Management Studio (SSMS) ou un outil tiers, pour effectuer ces étapes. Consultez la section [Outils externes pour valider les requêtes](#external-tools-for-validating-queries) pour connaître les outils recommandés.

1. [Créer un rôle de base de données et un utilisateur](#create-a-database-role-and-user).
1. [Valider la chaîne de connexion](#validate-the-connection-string).
1. [Écrire, valider et tester les requêtes SQL](#write-validate-and-test-sql-queries).
1. [Stocker les requêtes SQL dans des fichiers locaux](#store-the-sql-queries-in-local-files).

### Créer un rôle de base de données et un utilisateur {#create-a-database-role-and-user}

1. Créez un [rôle][4] de base de données pour la collecte de logs, si vous n'en avez pas déjà un. Le rôle doit :
    - Avoir un accès en lecture seule, sans autorisations permettant de modifier ou d'écrire des données.
    - Avoir l'autorisation d'exécuter les requêtes cibles utilisées pour la collecte des logs.
    - Être limité uniquement aux bases de données, schémas et tables requis pour votre collecte de logs.

    Par exemple, les instructions suivantes créent un rôle avec un accès en lecture au schéma `dbo` :

    ```sql
    CREATE ROLE opw_reader;
    GRANT SELECT ON SCHEMA::dbo TO opw_reader;
    ```
1. Créez un utilisateur de base de données pour le Worker :
    - **Authentification SQL Server** : Créez un identifiant de connexion et un utilisateur de base de données membre du rôle. Pour SQL Server sur site, le serveur doit utiliser le mode d'authentification SQL Server et Windows.
    - **Microsoft Entra ID** : Le serveur doit disposer d'un administrateur Microsoft Entra. Créez un utilisateur de base de données pour l'identité Microsoft Entra :

        ```sql
        CREATE USER [<identity>] FROM EXTERNAL PROVIDER;
        ```
1. Ajoutez l'utilisateur au rôle :

    ```sql
    ALTER ROLE opw_reader ADD MEMBER <user>;
    ```

### Valider la chaîne de connexion {#validate-the-connection-string}

La chaîne de connexion doit :

- Être capable de s'authentifier en utilisant l'utilisateur de l'étape [Créer un rôle et un utilisateur de base de données](#create-a-database-role-and-user).
- Permettre la connexion à la base de données depuis l'environnement dans lequel s'exécute l'Observability Pipelines Worker.
    - Le host du Worker doit pouvoir accéder au port TCP du serveur, qui est `1433` par défaut. Pour Azure SQL Database, ajoutez une règle de pare-feu de serveur ou utilisez un endpoint privé.
- Être une [chaîne de connexion ADO.NET][3], telle que `Server=myServerAddress;Database=myDataBase;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;`.
- Utiliser le serveur, le port, le nom de la base de données et le mécanisme d'authentification corrects.
- Être testée avant de la configurer dans Observability Pipelines, afin d'éviter les échecs à l'exécution.

**Remarque** : le chiffrement est activé par défaut, le host du Worker doit donc faire confiance au certificat TLS du serveur. Si le host ne fait pas confiance au certificat, définissez `Server Certificate` dans la chaîne de connexion sur le chemin d'accès au certificat du serveur. À des fins de test uniquement, vous pouvez définir `TrustServerCertificate=True` à la place. Consultez [Champs de chaîne de connexion ADO.NET pris en charge](#supported-adonet-connection-string-fields) pour plus d'informations.

### Écrire, valider et tester les requêtes SQL {#write-validate-and-test-sql-queries}

Écrivez et testez vos requêtes SQL. Avant de configurer vos requêtes dans Observability Pipelines, validez-les avec un [outil externe](#external-tools-for-validating-queries). [Stockez les requêtes SQL dans des fichiers locaux](#store-the-sql-queries-in-local-files) pour que le Worker les exécute.

**Remarques** :

- Le Worker exécute uniquement des requêtes en lecture seule : les instructions `SELECT` et `SELECT DISTINCT` ainsi que les expressions de tableau communes (`WITH ... SELECT`). Les requêtes qui modifient les données, telles que `INSERT`, `UPDATE`, `DELETE` et les instructions DDL, sont rejetées.
- Les requêtes paramétrées sont prises en charge pour une exécution incrémentielle. Consultez [Requêtes incrémentielles](#incremental-queries) pour plus d'informations.
- Vérifiez que chaque requête s'exécute correctement en utilisant le rôle en lecture seule et renvoie le schéma attendu.
- Pour les requêtes incrémentielles, Datadog recommande d'indexer la colonne incrémentielle. Sans index, SQL Server analyse le tableau entier à chaque exécution, ce qui prend plus de temps et augmente la charge sur la base de données à mesure que le tableau s'agrandit.

#### Outils externes pour la validation des requêtes {#external-tools-for-validating-queries}

Datadog recommande ces outils pour valider et tester les requêtes :

- Outils tiers :
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Outil SQL Server natif : SQL Server Management Studio (SSMS)

### Stocker les requêtes SQL dans des fichiers locaux {#store-the-sql-queries-in-local-files}

Stockez chaque requête SQL exécutée par le Worker dans son propre fichier local.

**Remarques** :

- Chaque fichier de requête SQL doit contenir une seule instruction, avec au plus un point-virgule final (`;`).
- Les fichiers doivent appartenir au groupe `observability-pipelines-worker` et à l'utilisateur `observability-pipelines-worker`, ou être au moins lisibles par le groupe ou l'utilisateur.
- Les fichiers doivent se trouver dans le répertoire de données de configuration, qui est `/var/lib/observability-pipelines-worker/config/` par défaut. Consultez [Configurations avancées des workers][2] pour plus d'informations.

## Configuration {#setup}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement les identifiants de la chaîne de connexion ADO.NET et, le cas échéant, le secret client d'authentification Azure et le mot de passe du certificat. Ne <b>saisissez pas</b> les valeurs réelles.</div>

Effectuez d'abord les [étapes préalables](#prerequisites). Ensuite, configurez la source SQL Server et ses variables d'environnement lorsque vous [configurez un pipeline][1]. Les instructions de cette section concernent la configuration de la source dans l'UI.

Après avoir sélectionné la source SQL Server dans le pipeline UI :

1. Saisissez l'identifiant de votre chaîne de connexion ADO.NET. Si vous laissez le champ vide, la [valeur par défaut](#secret-defaults) est utilisée.
    - Consultez [Champs de chaîne de connexion ADO.NET pris en charge](#supported-adonet-connection-string-fields) pour plus d'informations.
    - Si vous avez plusieurs sources de base de données dans le pipeline, chaque source doit utiliser un identifiant unique. Consultez [Utilisation de plusieurs sources de base de données dans un pipeline](#using-multiple-database-sources-in-a-pipeline) pour plus d'informations.
1. Dans le menu déroulant {{< ui >}}Authentication{{< /ui >}}, sélectionnez {{< ui >}}SQL Server authentication{{< /ui >}} ou {{< ui >}}Microsoft Entra ID{{< /ui >}}. Si vous sélectionnez :
    - {{< ui >}}SQL Server authentication{{< /ui >}} : votre chaîne de connexion doit contenir un nom d'utilisateur et un mot de passe.
    - {{< ui >}}Microsoft Entra ID{{< /ui >}} : sélectionnez la méthode d'authentification Azure que le Worker doit utiliser et saisissez ses informations d'identification. Consultez [Authentification Microsoft Entra ID](#microsoft-entra-id-authentication) pour connaître les champs requis par chaque méthode.
        - **Remarque** : la chaîne de connexion ne doit pas contenir `User ID` ou `Password`. Sinon, la source échoue avec l'erreur `MSSQL auth strategy entra_id authenticates with the Azure credential: remove User ID and Password from the connection string`.
1. Définissez les paramètres de chaque requête SQL.
    1. Saisissez le nom de votre requête. Les noms de requête doivent être uniques au sein de chaque source SQL Server. Ils peuvent comporter jusqu'à 64 caractères et ne contenir que des lettres, des chiffres, des traits de soulignement (`_`) et des traits d'union (`-`).
    1. Saisissez le chemin d'accès au fichier local contenant la requête SQL validée.
        - **Remarque** : Les chemins de fichiers sont relatifs au répertoire de données de configuration. Par exemple, si le chemin du fichier SQL est `/var/lib/observability-pipelines-worker/config/db_queries/query.sql`, saisissez le chemin `db_queries/query.sql`.
    1. Sélectionnez votre type de requête ({{< ui >}}Batch{{< /ui >}} ou {{< ui >}}Incremental{{< /ui >}}). Consultez [Comment le Worker exécute les requêtes](#how-the-worker-runs-queries) pour plus d'informations.
        - Pour {{< ui >}}Incremental{{< /ui >}} :
            1. Définissez la [colonne incrémentielle](#incremental-columns).
            1. Définissez la [valeur de point de contrôle](#checkpoint-values) de départ. Par exemple, `2000-01-01T00:00:00` pour une colonne d'horodatage.
    1. Définissez la planification de votre requête en utilisant la syntaxe cron. Voici des exemples de syntaxe cron pour différents plannings de requêtes :
        | Planning de requête             | Expression cron |
        |----------------------------|-----------------|
        | À la 17e minute de chaque heure | `17 */1 * * *`  |
        | À la 45e minute de chaque heure | `45 * * * *`    |
        | Chaque minute               | `*/1 * * * *`   |
        | Chaque jour à 08:00             | `0 8 * * *`     |
    1. Cliquez sur {{< ui >}}Add query{{< /ui >}} pour ajouter une autre requête. Consultez la section [Requêtes multiples](#multiple-queries) pour plus d'informations.
1. (Facultatif) Dans le champ {{< ui >}}Max connections{{< /ui >}}, saisissez le nombre maximal de connexions simultanées que le Worker peut ouvrir vers la base de données. Si vous le laissez vide, la source utilise une connexion par requête, jusqu'à 50. Consultez la section [Requêtes multiples](#multiple-queries) pour plus d'informations.

{{< img src="observability_pipelines/sources/sql_server_source_config.png" alt="Les paramètres de la source SQL Server avec les champs de chaîne de connexion, d'authentification, de requête incrémentielle et de connexions maximales." style="width:50%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### Champs de chaîne de connexion ADO.NET pris en charge {#supported-adonet-connection-string-fields}

Le Worker prend en charge les champs suivants pour la chaîne de connexion ADO.NET :

| Champ                      | Synonymes                                       | Remarques                                                                                         |
|----------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| `Data Source`              | `Server`, `Address`, `Addr`, `Network Address` | Requis. Utilisez `host`, `host,port` ou `tcp:host,port`. Le port par défaut est `1433`.           |
| `Initial Catalog`          | `Database`                                     |                                                                                               |
| `User ID`                  | `UID`, `User`                                  | Requis pour l'authentification SQL Server. Ne doit pas être défini pour Microsoft Entra ID.               |
| `Password`                 | `PWD`                                          | Requis pour l'authentification SQL Server. Ne doit pas être défini pour Microsoft Entra ID.               |
| `Encrypt`                  |                                                | `mandatory` (par défaut ; également `true` ou `yes`), `optional` (également `false` ou `no`), ou `strict` (TDS 8.0). |
| `Trust Server Certificate` | `TrustServerCertificate`                       | La valeur par défaut est `false`. Ignoré lorsque `Encrypt` est `strict`.                                      |
| `Host Name In Certificate` | `HostNameInCertificate`                        |                                                                                               |
| `Server Certificate`       | `ServerCertificate`                            | Chemin d'accès au fichier de certificat du serveur.                                                        |
| `Application Name`         | `App`                                          | La valeur par défaut est `Datadog Observability Pipelines Worker`.                                         |
| `Application Intent`       | `ApplicationIntent`                            | `ReadWrite` (par défaut) ou `ReadOnly`.                                                          |
| `Multi Subnet Failover`    | `MultiSubnetFailover`                          | La valeur par défaut est `false`.                                                                          |
| `Workstation ID`           | `WSID`                                         |                                                                                               |
| `Packet Size`              |                                                | En octets.                                                                                     |

Vous pouvez généralement utiliser une chaîne de connexion provenant du portail Azure telle quelle.

Le Worker consigne un avertissement et ignore les champs de chaîne de connexion suivants :
- Champs qu'il ne reconnaît pas, tels que `Persist Security Info` ou `MultipleActiveResultSets`.
- Champs dont le Worker tire les valeurs des paramètres source. Ceux-ci incluent `Connect Timeout`, `Connection Timeout`, `Timeout`, `Command Timeout`, `Pooling`, `Min Pool Size`, `Max Pool Size`, `Authentication`, `Integrated Security` et `Trusted_Connection`.
  - Dans les paramètres source, utilisez {{< ui >}}Max connections{{< /ui >}} pour définir la taille du pool de connexions et la liste déroulante {{< ui >}}Authentication{{< /ui >}} pour sélectionner la méthode d'authentification. Voir [Configuration](#setup) pour plus d'informations.

Le Worker renvoie une erreur si la chaîne de connexion contient une valeur non valide pour `Encrypt`, `Trust Server Certificate`, `Application Intent`, `Multi Subnet Failover` ou `Packet Size`.

### Authentification Microsoft Entra ID {#microsoft-entra-id-authentication}

Les champs d'identification pour l'authentification Microsoft Entra ID dépendent de la méthode d'authentification Azure que vous sélectionnez.

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

La méthode d'authentification Azure CLI utilise les informations d'identification du compte connecté à [Azure CLI][9] sur le host où le Worker s'exécute. Aucun champ supplémentaire n'est requis.

{{% /collapse-content %}}

{{% collapse-content title="Certificat client" level="h4" expanded=false id="client-certificate" %}}

La méthode d'authentification par certificat client utilise un ID client et un certificat d'une [application Microsoft Entra (principal de service)][10]. Configurez les champs suivants :

- **Client ID** : Saisissez l'ID client de votre application Microsoft Entra.
- **Tenant ID** : Saisissez votre ID de locataire Microsoft Entra.
- **Certificate Path** : Saisissez le chemin d'accès au fichier de certificat PKCS12 (`.pfx`) qui contient la clé privée RSA, tel que `path/to/certificate.pfx`.
- (Facultatif) **Certificate Password** : Si le certificat est protégé par un mot de passe, saisissez l'identifiant qui référence le mot de passe du certificat. Ne saisissez **pas** la valeur réelle. Si vous laissez le champ vide, la [valeur par défaut](#secret-defaults) est utilisée.

{{% /collapse-content %}}

{{% collapse-content title="Secret client" level="h4" expanded=false id="client-secret" %}}

La méthode d'authentification par secret client utilise un ID client et un secret client d'une [application Microsoft Entra (principal de service)][10]. Configurez les champs suivants :

- **Client ID** : Saisissez l'ID client de votre application Microsoft Entra.
- **Tenant ID** : Saisissez votre ID de locataire Microsoft Entra.
- **Client Secret** : Saisissez l'identifiant qui référence le secret client de votre application Microsoft Entra. Ne saisissez **pas** la valeur réelle. Si vous laissez le champ vide, la [valeur par défaut](#secret-defaults) est utilisée.

{{% /collapse-content %}}

{{% collapse-content title="Identité gérée" level="h4" expanded=false id="managed-identity" %}}

La méthode d'authentification par identité gérée utilise une [identité gérée Azure][11] affectée à la ressource où le Worker s'exécute. Configurez les champs suivants :

- (Facultatif) **User-Assigned Managed Identity ID** : Saisissez l'ID de l'identité gérée affectée par l'utilisateur à utiliser. Si vous laissez le champ vide, l'identité gérée affectée par le système est utilisée.
- (Facultatif) **User-Assigned Managed Identity ID Type** : Sélectionnez le type d'ID que vous avez saisi pour l'identité gérée affectée par l'utilisateur : **Client ID**, **Object ID** ou **Resource ID**. La valeur par défaut est **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identité gérée (assertion client)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

La méthode d'authentification par identité gérée (assertion client) utilise une identité gérée pour obtenir une assertion client. L'assertion client est échangée contre un jeton d'accès pour l'application cible. Configurez les champs suivants :

- **Client Assertion Client ID** : Saisissez l'ID client de l'application cible.
- **Client Assertion Tenant ID** : Saisissez l'ID de locataire de l'application cible.
- (Facultatif) **User-Assigned Managed Identity ID** : Saisissez l'ID de l'identité gérée affectée par l'utilisateur à utiliser. Si vous laissez le champ vide, l'identité gérée affectée par le système est utilisée.
- (Facultatif) **User-Assigned Managed Identity ID Type** : Sélectionnez le type d'ID que vous avez saisi pour l'identité gérée affectée par l'utilisateur : **Client ID**, **Object ID** ou **Resource ID**. La valeur par défaut est **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identité de charge de travail" level="h4" expanded=false id="workload-identity" %}}

La méthode d'authentification par identité de charge de travail utilise un jeton fédéré [Microsoft Entra Workload ID][12], tel qu'un jeton de compte de service Kubernetes, pour s'authentifier. Configurez les champs suivants :

- (Facultatif) **Client ID** : Saisissez l'ID client de votre application Microsoft Entra ou de votre identité gérée. Si vous laissez le champ vide, la variable d'environnement `AZURE_CLIENT_ID` est utilisée.
- (Facultatif) **Tenant ID** : Saisissez votre ID de locataire Microsoft Entra. Si vous laissez ce champ vide, la variable d'environnement `AZURE_TENANT_ID` est utilisée.
- (Facultatif) **Token File Path** : Saisissez le chemin d'accès au fichier contenant le jeton de compte de service Kubernetes, tel que `/var/run/secrets/azure/tokens/azure-identity-token`. Si vous laissez ce champ vide, la variable d'environnement `AZURE_FEDERATED_TOKEN_FILE` est utilisée.

{{% /collapse-content %}}

## Utilisation de plusieurs sources de base de données dans un pipeline {#using-multiple-database-sources-in-a-pipeline}

Vous pouvez ajouter plusieurs sources SQL Server ou d'autres sources de base de données à un pipeline. Chaque source de base de données doit utiliser un identifiant unique pour sa chaîne de connexion. Si deux sources de base de données utilisent le même identifiant, ou utilisent toutes deux l'identifiant par défaut `SOURCE_DATABASE_CONNECTION_STRING`, elles utilisent la même chaîne de connexion.

Pour chaque source de base de données, entrez un identifiant différent dans le champ de la chaîne de connexion. Ensuite, stockez chaque chaîne de connexion sous son propre identifiant :

- **Secrets Management** : Stockez chaque chaîne de connexion dans votre gestionnaire de secrets avec l'identifiant que vous avez saisi, par exemple `SQLSERVER_ORDERS_CONNECTION_STRING` et `SQLSERVER_BILLING_CONNECTION_STRING`.
- **Variables d'environnement** : Définissez une variable d'environnement pour chaque chaîne de connexion. Le nom de la variable d'environnement correspond à l'identifiant que vous avez saisi, précédé de `DD_OP_`. Par exemple, si vous avez saisi `SQLSERVER_ORDERS_CONNECTION_STRING` et `SQLSERVER_BILLING_CONNECTION_STRING` comme identifiants, définissez ces variables d'environnement :

  ```
  DD_OP_SQLSERVER_ORDERS_CONNECTION_STRING=Server=orders-db.example.com;Database=orders;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  DD_OP_SQLSERVER_BILLING_CONNECTION_STRING=Server=billing-db.example.com;Database=billing;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  ```

Si vos sources SQL Server utilisent des informations d'identification Microsoft Entra ID différentes, utilisez également un identifiant unique pour le secret client ou le mot de passe du certificat de chaque source. Sinon, les sources utilisent le même secret client ou le même mot de passe de certificat.

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de chaîne de connexion ADO.NET :
	- Fait référence à la chaîne de connexion ADO.NET qui contient les paramètres nécessaires, tels que le host, le port, le nom de la base de données et les informations d'identification, pour se connecter à une base de données.
	- L'identifiant par défaut est `SOURCE_DATABASE_CONNECTION_STRING`.
- Identifiant du mot de passe du certificat client Azure pour la méthode d'authentification [certificat client](#client-certificate) :
	- Référence le mot de passe du fichier de certificat PKCS12 si le certificat est protégé par un mot de passe.
	- L'identifiant par défaut est `SOURCE_DATABASE_CERTIFICATE_PASSWORD`.
- Identifiant de secret client Azure pour la méthode d'authentification [secret client](#client-secret) :
	- Référence le secret client de votre application Microsoft Entra.
	- L'identifiant par défaut est `SOURCE_DATABASE_CLIENT_SECRET`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{< /tabs >}}

## Limites et exigences {#limits-and-requirements}

### Worker et pipelines {#worker-and-pipelines}

#### Exigences d'exécution sur un seul nœud {#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="SQL Server" %}}

### Gérer les identifiants et l'IAM en externe {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## Métriques de santé {#health-metrics}

Pour les [métriques de composant][5] et les [métriques de tampon source][6] émises par toutes les sources, consultez la documentation sur les [Pipelines Usage Metrics][7]. Pour filtrer ou regrouper par métriques de source de base de données, utilisez le tag `component_type:database`.

### Métriques de point de contrôle {#checkpoint-metrics}

La source SQL Server émet également ces métriques pour chaque requête incrémentielle et les tague avec `query_name`.

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### Surveiller la progression du point de contrôle {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /fr/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[3]: https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/connection-string-syntax
[4]: https://learn.microsoft.com/en-us/sql/t-sql/statements/create-role-transact-sql
[5]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /fr/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[10]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[11]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[12]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview