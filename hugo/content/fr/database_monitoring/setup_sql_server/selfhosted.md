---
description: Installer et configurer Database Monitoring pour SQL Server auto-hébergé
further_reading:
- link: /integrations/sqlserver/
  tag: Documentation
  text: Intégration SQL Server de base
- link: /database_monitoring/troubleshooting/?tab=sqlserver
  tag: Documentation
  text: Dépannage des problèmes courants
- link: /database_monitoring/guide/sql_deadlock/
  tag: Documentation
  text: Configurer la surveillance des interblocages
- link: /database_monitoring/guide/sql_extended_events/
  tag: Documentation
  text: Configurer la collecte des requêtes terminées et des erreurs de requête
- link: /database_monitoring/guide/parameterized_queries/
  tag: Documentation
  text: Capture des valeurs des paramètres de requête SQL
- link: /database_monitoring/guide/sql_real_execution_plans/
  tag: Documentation
  text: Collecte des plans d'exécution réels
- link: https://www.datadoghq.com/blog/migrate-sql-workloads-to-azure-with-datadog/
  tag: Blog
  text: Élaborer une stratégie de migration vers Azure pour vos charges de travail
    SQL avec Datadog
- link: https://www.datadoghq.com/blog/datadog-monitoring-always-on/
  tag: Blog
  text: Surveiller vos groupes de disponibilité AlwaysOn avec Datadog Database Monitoring
title: Configuration de Database Monitoring pour SQL Server auto-hébergé
---
Database Monitoring offre une visibilité approfondie sur vos bases de données Microsoft SQL Server en exposant les métriques de requêtes, les échantillons de requêtes, les plans d'exécution, les états des bases de données, les basculements et les événements.

Effectuez les étapes suivantes pour activer Database Monitoring avec votre base de données :

1. [Accorder l'accès à l'Agent](#grant-the-agent-access)
1. [Installez l'Agent](#install-the-agent)

## Avant de commencer {#before-you-begin}

Versions de SQL Server prises en charge
: 2012, 2014, 2016, 2017, 2019, 2022, 2025 (nécessite l'Agent 7.79+)

{{% dbm-sqlserver-before-you-begin %}}

## Accorder l'accès à l'Agent {#grant-the-agent-access}

Le Datadog Agent requiert un accès en lecture seule au serveur de base de données afin de pouvoir recueillir les statistiques et requêtes.

Créez un identifiant de connexion en lecture seule pour vous connecter à votre serveur et accordez les autorisations requises :

{{< tabs >}}
{{% tab "SQL Server 2014+" %}}

```SQL
CREATE LOGIN datadog WITH PASSWORD = '<PASSWORD>';
CREATE USER datadog FOR LOGIN datadog;
GRANT CONNECT ANY DATABASE to datadog;
GRANT VIEW SERVER STATE to datadog;
GRANT VIEW ANY DEFINITION to datadog;
-- If not using either of Log Shipping Monitoring (available in Agent v7.50+) or
-- SQL Server Agent Monitoring (available in Agent v7.57+), comment out the next three lines:
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```
{{% /tab %}}
{{% tab "SQL Server 2012" %}}

```SQL
CREATE LOGIN datadog WITH PASSWORD = '<PASSWORD>';
CREATE USER datadog FOR LOGIN datadog;
GRANT VIEW SERVER STATE to datadog;
GRANT VIEW ANY DEFINITION to datadog;
-- If not using either of Log Shipping Monitoring (available in Agent v7.50+) or
-- SQL Server Agent Monitoring (available in Agent v7.57+), comment out the next three lines:
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

Créez l'utilisateur `datadog` dans chaque base de données d'application supplémentaire :

```SQL
USE [database_name];
CREATE USER datadog FOR LOGIN datadog;
```
{{% /tab %}}
{{< /tabs >}}

### Stockez votre mot de passe de manière sécurisée {#securely-store-your-password}
{{% dbm-secret %}}

## Installer l'Agent {#install-the-agent}

Il est recommandé d'installer l'Agent directement sur le host SQL Server, car cela permet à l'Agent de collecter diverses données de télémétrie système (CPU, mémoire, disque, réseau) en plus de la télémétrie propre à SQL Server.

{{< tabs >}}
{{% tab "Host Windows" %}}
{{% dbm-alwayson %}}
{{% dbm-sqlserver-agent-setup-windows %}}
{{% /tab %}}
{{% tab "Host Linux" %}}
{{% dbm-alwayson %}}
{{% dbm-sqlserver-agent-setup-linux %}}
{{% /tab %}}
{{< /tabs >}}

## Exemples de configurations d'Agent {#example-agent-configurations}
{{% dbm-sqlserver-agent-config-examples %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}