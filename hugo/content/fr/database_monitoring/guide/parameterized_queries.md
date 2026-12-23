---
aliases:
- /fr/database_monitoring/parameterized_queries
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: Documentation
  text: Configuration de SQL Server
- link: /database_monitoring/setup_mysql/
  tag: Documentation
  text: Configuration de MySQL
- link: /database_monitoring/troubleshooting/
  tag: Documentation
  text: Dépannage de la solution Database Monitoring
title: Capture des valeurs des paramètres de requête SQL avec Database Monitoring
---
Les intégrations Database Monitoring collectent des métriques de requête agrégées, des exécutions de requêtes en cours et des plans d'exécution de requêtes sur l'ensemble de votre base de données. Par défaut, les textes SQL des requêtes et les plans d'exécution sont obfusqués et normalisés dans l'Agent avant d'être envoyés à Datadog afin de protéger les données sensibles, qui peuvent être exposées dans les paramètres de requête.

Cependant, l'exposition des instructions de requête avec les valeurs réelles des paramètres offre des capacités d'observabilité et de débogage améliorées. Database Monitoring prend en charge la capture de requêtes avec des valeurs de paramètres sur les intégrations PostgreSQL, SQL Server et MySQL.

L'accès aux paramètres de requête permet :

- **Analyse des performances** : associez les plans d'exécution à des valeurs de paramètres spécifiques pour comprendre pourquoi certains plans d'exécution sont choisis
- **Identification de la cause racine** : identifiez les valeurs de paramètres ou les modèles de requête qui provoquent des régressions de performance
- **Détection des points chauds** : découvrez les paramètres problématiques (par exemple, 90 % des requêtes lentes causées par `org_id:12345`)
- **Optimisation des requêtes** : examinez les plans d'exécution réels avec de vrais paramètres pour obtenir des statistiques d'exécution et identifier les opportunités d'optimisation
- **Optimisation des index** : affinez les index, réécrivez les requêtes ou ajustez les directives de requête en fonction des valeurs réelles des paramètres

## Avant de commencer {#before-you-begin}

<div class="alert alert-danger">Les instructions de requête et les plans d'exécution avec des valeurs paramétrées peuvent contenir des informations sensibles (par exemple, des mots de passe dans les paramètres de requête) ou des données à caractère personnel. L'activation de cette option permet à Datadog de collecter et d'ingérer les instructions de requête brutes et les plans d'exécution qui apparaissent dans les échantillons de requêtes ou les explain plans. Cette option est désactivée par défaut.</div>

Vous devez configurer Database Monitoring pour votre instance de base de données avant de poursuivre ce guide.

Bases de données prises en charge
: PostgreSQL, SQL Server, MySQL

Déploiements pris en charge
: Tous les types de déploiement.

## Autorisations {#permissions}

Pour afficher les valeurs des paramètres de requête dans l'interface utilisateur de Database Monitoring, les utilisateurs doivent disposer de l'autorisation **Database Monitoring Parameterized Queries Read**. Cette autorisation se trouve dans la section **Database Monitoring** sur la [page Roles][2]. Cette autorisation est activée par défaut dans le Datadog Admin Role, le Datadog Standard Role et le Datadog Read Only Role. Si votre organisation utilise des rôles personnalisés, ajoutez cette autorisation au rôle approprié. Pour plus d'informations sur la gestion des autorisations, consultez la [documentation RBAC][3].

## Configuration {#setup}
Pour capturer le texte des requêtes SQL et les plans d'exécution avec des valeurs de paramètres, mettez à jour le fichier `conf.yaml` d'intégration approprié en fonction de votre type de base de données :
- Pour PostgreSQL : modifiez `postgres.d/conf.yaml`
- Pour SQL Server : modifiez `sqlserver.d/conf.yaml`
- Pour MySQL : modifiez `mysql.d/conf.yaml`

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">
Pour SQL Server, la capture des valeurs de paramètres à partir d'instructions préparées nécessite l'activation de la capture des requêtes terminées via Extended Events. Consultez <a href="/database_monitoring/guide/sql_extended_events/">configurer votre instance SQL Server et votre intégration pour capturer les requêtes terminées</a> afin de terminer la configuration de la base de données. </div>

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```

La prise en charge des instructions préparées est disponible pour SQL Server et, avec des limitations, pour MySQL. Pour plus de détails, consultez [Pourquoi les valeurs des paramètres des instructions préparées sont limitées](#why-prepared-statement-parameter-values-are-limited).

## Capture des valeurs des paramètres de requête par type de SGBD {#query-parameter-value-capture-by-dbms-type}

### PostgreSQL {#postgresql}

| Méthode d'exécution de requête | Prise en charge | Description | Exemple | Version de l'Agent prise en charge |
|------------|---------|-------------|---------|---------------|
| Exécutions directes | {{< X >}} | Instructions SQL ad hoc exécutées directement, incluant les valeurs littérales dans le texte de la requête. | `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| Fonctions | {{< X >}} | Fonctions scalaires ou à valeur de tableau invoquées avec SELECT. | `SELECT get_user_name(123);` | 7.64.0+ |
| Procédures stockées | {{< X >}} | Procédures invoquées avec CALL. | `CALL procname(123)` | 7.64.0+ |
| Instructions préparées |  | Non prises en charge actuellement. Voir [Pourquoi les valeurs des paramètres des instructions préparées sont limitées](#why-prepared-statement-parameter-values-are-limited). Requêtes paramétrées exécutées via des instructions préparées. Peuvent être créées explicitement ou via des pilotes. | `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server {#sql-server}

| Méthode d'exécution de requête | Prise en charge | Description | Exemple | Version de l'Agent |
|------------|---------|-------------|---------|---------------|
| Exécutions directes | {{< X >}} | Instructions SQL ad hoc exécutées directement, incluant les valeurs littérales dans le texte de la requête. | `SELECT * FROM users WHERE id = 123` | 7.64.0+
| Fonctions | {{< X >}} | Fonctions scalaires ou à valeur de tableau invoquées avec SELECT. | `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| Procédures stockées | {{< X >}} | Procédures invoquées avec EXEC. | `EXEC GetUser @id = 123;` | 7.64.0+ |
| Instructions préparées | {{< X >}} | La prise en charge nécessite de configurer la [capture des requêtes terminées][1]. Requêtes paramétrées exécutées via des instructions préparées. Peuvent être créées explicitement ou via des pilotes. | `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### MySQL {#mysql}

| Méthode d'exécution de requête | Prise en charge | Description | Exemple | Version de l'Agent prise en charge |
|------------|---------|-------------|---------|---------------|
| Exécutions directes | {{< X >}} | Instructions SQL ad hoc avec des valeurs littérales dans le texte de la requête. La plupart des pilotes renseignent les valeurs côté client, notamment Connector/J (JDBC) avec les paramètres par défaut, PyMySQL et mysql2. Les échantillons de requêtes et les plans d'exécution affichent ces valeurs. | `SELECT * FROM users WHERE id = 123` | 7.87.0+ |
| Fonctions | {{< X >}} | Fonctions stockées invoquées avec SELECT. | `SELECT get_user_name(123);` | 7.87.0+ |
| Procédures stockées | {{< X >}} | Procédures invoquées avec CALL. | `CALL procname(123)` | 7.87.0+ |
| Instructions préparées (protocole binaire) | {{< X >}} | Instructions préparées côté serveur via le protocole binaire (par exemple, Connector/J avec `useServerPrepStmts=true` ou `go-sql-driver/mysql`). Sur MySQL 8.0 et versions ultérieures, les valeurs apparaissent uniquement dans les échantillons de requêtes issus de l'activité des requêtes. Les plans d'exécution ne sont pas collectés. | `SELECT * FROM users WHERE id = ?` exécuté avec la valeur liée `123` | 7.87.0+ |
| Instructions préparées (SQL) |  | Non prises en charge. Les instructions préparées exécutées avec SQL `PREPARE` et `EXECUTE ... USING @var` n'enregistrent aucune valeur de paramètre. | `PREPARE stmt FROM 'SELECT * FROM users WHERE id = ?'; EXECUTE stmt USING @id;` | |

L'Agent capture les valeurs des paramètres à partir du texte de la requête qu'il lit, avec les limitations suivantes :

- **Valeurs littérales requises** : le texte de la requête sans valeurs littérales (uniquement des espaces réservés `?` ou des variables utilisateur) n'est pas collecté en tant que texte brut.
- **Troncature** : le texte de la requête est limité par [`performance_schema_max_sql_text_length`][4] (`1024` octets par défaut) ; consultez [Les échantillons de requêtes sont tronqués][5]. Le texte des instructions préparées côté serveur provenant de l'activité des requêtes est limité à `1024` octets, quel que soit ce paramètre. Le texte tronqué est toujours collecté, et les valeurs dépassant la limite sont perdues.
- **Azure Database for MySQL Flexible Server** : l'activité des requêtes n'est pas collectée. Les valeurs des paramètres provenant de cette activité ne sont donc pas disponibles. Consultez [L'activité des requêtes est absente][6].

### Pourquoi les valeurs des paramètres des instructions préparées sont limitées {#why-prepared-statement-parameter-values-are-limited}

Datadog utilise l'échantillonnage d'activité pour capturer les requêtes SQL en cours d'exécution. Cependant, pour les instructions préparées, le système de gestion de base de données remplace les valeurs des paramètres par des espaces réservés au moment de l'exécution. Par conséquent, l'échantillonnage d'activité ne peut pas observer les valeurs réelles.

Pour capturer les instructions préparées avec des valeurs de paramètres dans SQL Server, vous devez [configurer votre instance SQL Server et votre intégration pour capturer les requêtes terminées][1], ce qui offre au Datadog Agent une visibilité détaillée sur l'exécution des instructions préparées.

Sur MySQL 8.0 et versions ultérieures, les instructions préparées du protocole binaire incluent les valeurs liées dans le texte de la requête en cours d'exécution, de sorte que l'échantillonnage d'activité peut les capturer. Consultez [MySQL](#mysql) pour connaître les limitations.

La prise en charge de la capture des valeurs de paramètres des instructions préparées PostgreSQL n'est pas disponible pour le moment.

[1]: /fr/database_monitoring/guide/sql_extended_events/
[2]: /fr/account_management/rbac/permissions/
[3]: /fr/account_management/rbac/
[4]: https://dev.mysql.com/doc/refman/8.0/en/performance-schema-system-variables.html#sysvar_performance_schema_max_sql_text_length
[5]: /fr/database_monitoring/setup_mysql/troubleshooting/#query-samples-are-truncated
[6]: /fr/database_monitoring/setup_mysql/troubleshooting/#query-activity-is-missing