---
description: Connectez ClickHouse Cloud à Datadog Data Observability pour cataloguer
  vos tableaux, suivre le nombre de lignes et la fraîcheur des données, et exécuter
  des moniteurs de qualité des données.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitors Data Observability
title: ClickHouse Cloud
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability pour ClickHouse Cloud est en version préliminaire. Contactez votre représentant Datadog pour l'activer dans votre organisation.
{{< /callout >}}

## Présentation {#overview}

L'intégration ClickHouse Cloud pour Data Observability connecte votre service [ClickHouse Cloud][1] à Datadog Data Observability. Vous fournissez l'endpoint du service et les identifiants d'un utilisateur en lecture seule. Datadog lit les métadonnées à partir des tableaux système de votre service. Il utilise ces métadonnées pour créer un catalogue de vos bases de données, tableaux et colonnes, et pour suivre le nombre de lignes, la taille et la fraîcheur de chaque tableau. Vous pouvez ensuite créer des moniteurs de qualité des données sur vos tableaux ClickHouse.

Cette page concerne uniquement les services ClickHouse Cloud.

**Remarque** : Cette intégration est différente de l'intégration [ClickHouse Cloud][2] créée par ClickHouse, qui envoie les métriques du service ClickHouse Cloud à Datadog. L'intégration ClickHouse Cloud pour Data Observability couvre le catalogue, les métriques de qualité des données et les moniteurs de qualité des données. Vous pouvez utiliser les deux intégrations en même temps.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Un service ClickHouse Cloud avec un endpoint HTTPS. Exemple : `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`
- Accès administrateur à votre service ClickHouse Cloud pour créer un rôle et un utilisateur.
- Accès à la version Preview activé pour votre organisation par un représentant Datadog.

## Autoriser les adresses IP de Datadog {#allow-datadog-ip-addresses}

Ajoutez les adresses IP de Datadog à la liste d'accès IP de votre service dans ClickHouse Cloud. Utilisez les adresses figurant dans la section `webhooks` de la page [Plages d'adresses IP][3]. Sans ces adresses, Datadog ne peut pas se connecter à votre service.

<div class="alert alert-warning">Les plages d'adresses IP sont différentes pour chaque site Datadog. Sur la {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} page, utilisez le sélecteur de site en haut à droite pour vérifier que vous récupérez les adresses IP à partir de l'URL de l'endpoint correspondant au bon site.</div>

## Créer un utilisateur Datadog dans ClickHouse Cloud {#create-a-datadog-user-in-clickhouse-cloud}

En tant qu'administrateur, exécutez le SQL suivant. Il crée un rôle avec un accès en lecture aux tableaux système qui contiennent les métadonnées de schéma et de fraîcheur, accorde au rôle l'accès aux données que vous souhaitez surveiller et crée un utilisateur avec ce rôle :

```sql
CREATE ROLE OR REPLACE DD_MONITOR;

GRANT SELECT ON system.databases TO DD_MONITOR;
GRANT SELECT ON system.tables TO DD_MONITOR;
GRANT SELECT ON system.columns TO DD_MONITOR;
GRANT SELECT ON system.parts TO DD_MONITOR;
GRANT SELECT ON information_schema.key_column_usage TO DD_MONITOR;


-- Option A: grant access to every table in a database
GRANT SELECT ON <database_name>.* TO DD_MONITOR;

-- Option B: limit access to a single table
GRANT SELECT ON <database_name>.<table_name> TO DD_MONITOR;

CREATE USER OR REPLACE datadog
IDENTIFIED BY '<password>';

GRANT DD_MONITOR TO datadog;

SET DEFAULT ROLE DD_MONITOR TO datadog;
```

Choisissez l'autorisation qui correspond aux données que vous souhaitez surveiller :

- `GRANT SELECT ON <database_name>.*` donne accès à tous les tableaux d'une base de données.
- `GRANT SELECT ON <database_name>.<table_name>` limite l'accès à un seul tableau.

Remplacez `<database_name>`, `<table_name>` et `<password>` par vos propres valeurs. Choisissez un mot de passe fort et stockez-le en toute sécurité. Vous le saisirez dans Datadog à l'étape suivante.

Datadog lit uniquement les métadonnées des tableaux système de ClickHouse. Datadog interroge les données de vos tableaux uniquement pour exécuter les moniteurs de qualité des données que vous créez.

## Connecter votre service à Datadog {#connect-your-service-to-datadog}

1. Dans Datadog, ouvrez la [tuile d'intégration ClickHouse Cloud for Data Observability][4].
2. Saisissez les informations suivantes :

    | Paramètre | Description |
    |---|---|
    | Account name | Un nom pour vous aider à identifier ce service ClickHouse Cloud ultérieurement. |
    | ClickHouse Cloud HTTPS URL | L'URL HTTPS de votre service ClickHouse Cloud, par exemple `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`. |
    | Username | L'utilisateur ClickHouse avec lequel Datadog s'authentifie, par exemple `datadog`. |
    | Password | Le mot de passe de cet utilisateur ClickHouse. |
    | Tags | (Facultatif) Tags personnalisés appliqués aux jeux de données collectés à partir de ce service. |

3. Cliquez sur {{< ui >}}Save{{< /ui >}}.
4. Cliquez sur {{< ui >}}Test connection{{< /ui >}}. Si le test échoue, consultez la section [Dépannage](#troubleshooting).
5. Confirmez que le compte apparaît comme connecté sur la tuile.

## Ce que Datadog collecte {#what-datadog-collects}

### Catalog {#catalog}

Datadog catalogue vos bases de données, tableaux et colonnes, y compris les types de colonnes. ClickHouse n'a pas de niveau de schéma, les tableaux apparaissent donc directement sous leur base de données.

### Métriques de tableau {#table-metrics}

Datadog lit les métriques suivantes pour chaque tableau à partir des tableaux système ClickHouse toutes les heures :

- **Nombre de lignes** : le nombre de lignes dans le tableau.
- **Taille** : la taille du tableau en octets.
- **Fraîcheur** : l'heure de la dernière modification apportée aux parties de données du tableau. Les fusions et mutations en arrière-plan mettent également à jour cette valeur, elle peut donc changer même lorsqu'aucune nouvelle ligne n'est insérée.

Certains tableaux signalent moins de métriques :

- **Les vues** signalent uniquement la fraîcheur, lorsqu'elle est disponible.
- **Les moteurs sans nombre de lignes stocké**, tels que `Distributed`, la famille de moteurs `Log` et les vues matérialisées définies avec `TO` n'ont pas de nombre de lignes provenant des métadonnées. Pour suivre le nombre de lignes de ces tableaux, créez un moniteur qui compte les lignes avec une requête.
- **Les moteurs externes et de streaming**, tels que `Kafka`, `S3Queue`, `S3`, `URL`, `MySQL`, `PostgreSQL` et `Remote`, apparaissent dans le catalogue, mais seuls des moniteurs SQL personnalisés peuvent être exécutés sur eux.

Si votre service est inactif, une lecture de métadonnées le réveille, ce qui peut prendre un moment et consomme des ressources de calcul dans votre service ClickHouse Cloud.

## Créez des monitors de qualité des données {#create-data-quality-monitors}

Les tableaux ClickHouse prennent en charge les [moniteurs Data Observability][5], y compris les moniteurs SQL personnalisés.

- **SQL personnalisé** : Rédigez la requête dans le dialecte SQL de ClickHouse. La requête doit utiliser un alias pour son résultat numérique sous le nom `dd_value`. Les autres colonnes renvoyées par la requête deviennent des groupes.
- **Planning** : Les moniteurs s'exécutent toutes les heures.
- **Coût** : Les requêtes des moniteurs s'exécutent sur votre service ClickHouse Cloud et utilisent ses ressources de calcul. Une requête sur un service inactif réactive le service.
- **Contrôle des coûts** : Vous contrôlez les coûts en choisissant les moniteurs à créer. La suppression d'un moniteur arrête ses requêtes.

## Dépannage {#troubleshooting}

Si {{< ui >}}Test connection{{< /ui >}} échoue, utilisez l'erreur pour trouver la solution :

| Erreur | Cause et solution |
|---|---|
| Host non valide | L'URL n'est pas l'endpoint HTTPS de votre service. Utilisez `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`. |
| Identifiants non valides | Le nom d'utilisateur ou le mot de passe est incorrect. Vérifiez les identifiants et réessayez. |
| Autorisations non valides ou privilèges insuffisants | L'utilisateur ne dispose pas des droits `DD_MONITOR`. Exécutez à nouveau le SQL dans [Créer un utilisateur Datadog dans ClickHouse Cloud](#create-a-datadog-user-in-clickhouse-cloud). |
| Résultat vide | Aucun tableau n'est visible pour l'utilisateur. Accordez `SELECT` sur les bases de données ou les tableaux que vous souhaitez surveiller. |
| Échec de connexion | Datadog ne peut pas atteindre votre service. Ajoutez les plages IP `webhooks` à la liste d'accès IP de votre service, comme décrit dans [Autoriser les adresses IP de Datadog](#allow-datadog-ip-addresses), et vérifiez l'URL. |
| Délai de connexion dépassé | Le service était inactif et est en cours de réactivation. Réessayez dans une minute. |
| Erreur de serveur | ClickHouse a renvoyé une erreur. Réessayez et contactez le [support Datadog][6] si le problème persiste. |

Une fois la connexion établie, vos tableaux ClickHouse apparaîtront dans le [Data Observability Catalog][7] après la première lecture horaire des métadonnées.

Si la vignette d'intégration n'est pas disponible dans votre organisation, vérifiez qu'un représentant Datadog a activé l'accès Preview pour votre organisation.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://clickhouse.com/cloud
[2]: /fr/integrations/clickhouse-cloud/
[3]: /fr/api/latest/ip-ranges/
[4]: https://app.datadoghq.com/integrations/clickhouse-cloud-data-observability
[5]: /fr/monitors/types/data_observability/
[6]: /fr/help/
[7]: https://app.datadoghq.com/data-obs/catalog?platform=clickhouse