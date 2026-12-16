---
description: Analysez les tableaux Snowflake à la recherche de données sensibles avec
  Data Security, en utilisant votre intégration Snowflake pour Data Observability.
disable_toc: false
further_reading:
- link: /data_observability/quality_monitoring/data_warehouses/snowflake/
  tag: Documentation
  text: Configurer l'intégration Snowflake pour Data Observability
- link: /security/data_security/findings/
  tag: Documentation
  text: Examiner les résultats de Data Security
title: Configurer Data Security pour Snowflake
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en Preview. Pour demander l'accès, remplissez le formulaire.
{{< /callout >}}

## Présentation {#overview}

Data Security analyse les tableaux Snowflake via l'intégration Snowflake que vous avez configurée pour Data Observability. Un scanner hébergé par Datadog lit un échantillon de lignes de chaque tableau. Il conserve les lignes en mémoire uniquement pendant l'analyse et ne stocke que les métadonnées de correspondance. Chaque tableau est analysé au moins une fois tous les 7 jours.

## Prérequis {#prerequisites}

- L'[intégration Snowflake pour Data Observability][1] est configurée pour le compte Snowflake.
- Votre rôle Datadog dispose de l'autorisation Integrations Manage pour activer l'analyse.
- Le rôle Snowflake que vous avez créé pour Datadog dispose d'un accès en lecture aux bases de données que vous souhaitez analyser. Pour l'accorder, suivez l'étape d'accès en lecture seule des [instructions de configuration de l'intégration Snowflake][1], qui accorde `SELECT` sur les tableaux de chaque base de données que vous listez.

## Coûts {#costs}

Les analyses Data Security s'exécutent en tant que requêtes `SELECT` sur vos tableaux et sont facturées comme une utilisation normale de l'entrepôt. Elles s'exécutent sur l'entrepôt que vous avez configuré pour Data Observability (`DATADOG_WH` par défaut).

## Activer l'analyse {#enable-scanning}

1. Accédez à la [page de configuration de Data Security][2] et cliquez sur l'onglet {{< ui >}}Snowflake{{< /ui >}}. La liste affiche les comptes Snowflake connectés à Data Observability.
1. Dans la ligne du compte à analyser, activez le commutateur {{< ui >}}Scanning{{< /ui >}} et confirmez.

Les résultats apparaissent dans l'[explorateur Data Security][3] quelques minutes après l'activation de l'analyse.

L'analyse s'applique à l'ensemble du compte. Pour analyser une base de données supplémentaire, accordez au rôle `DATADOG_ROLE` un accès en lecture à celle-ci.

## Vérifiez la configuration {#verify-the-setup}

Dans l'onglet {{< ui >}}Snowflake{{< /ui >}}, cliquez sur le compte pour ouvrir son panneau latéral, puis vérifiez les problèmes de configuration :

| Problème de configuration | Cause | Correction |
|---|---|---|
| Bases de données trouvées sans tableau | Le rôle `DATADOG_ROLE` ne peut pas lister les tableaux dans ces bases de données. | Accordez au rôle `DATADOG_ROLE` un accès en lecture aux bases de données, comme décrit dans la [configuration de l'intégration Snowflake][1]. |
| Aucun tableau de base Snowflake trouvé | La base de données ne contient aucun tableau de base, ou le rôle `DATADOG_ROLE` ne peut pas les répertorier. Data Security analyse uniquement les tableaux de base. Les vues, les tableaux externes, les tableaux d'événements et les vues matérialisées apparaissent dans le catalogue mais ne sont pas analysés. | Si la base de données contient des tableaux de base, vérifiez les autorisations du rôle `DATADOG_ROLE`. |

## Afficher les résultats dans Data Observability {#view-findings-in-data-observability}

Les résultats Snowflake apparaissent également dans le catalogue Data Observability. Sur une base de données, un schéma ou un tableau, la ligne {{< ui >}}Sensitive Data{{< /ui >}} affiche le nombre de résultats, {{< ui >}}No findings{{< /ui >}} ou {{< ui >}}Unscanned{{< /ui >}}. Cliquez sur {{< ui >}}View Explorer{{< /ui >}} pour ouvrir le résultat dans Data Security. La liste des colonnes marque les colonnes qui contiennent des données sensibles.

## Désactiver l'analyse {#disable-scanning}

1. Accédez à la [page de configuration de Data Security][2] et cliquez sur l'onglet {{< ui >}}Snowflake{{< /ui >}}.
1. Sur la ligne du compte, désactivez le commutateur {{< ui >}}Scanning{{< /ui >}} et confirmez.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/data_observability/quality_monitoring/data_warehouses/snowflake/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/snowflake
[3]: https://app.datadoghq.com/sensitive-data-scanner/data-security