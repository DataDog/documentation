---
description: Activez l'analyse Data Security sur les magasins de données Snowflake,
  PostgreSQL et Amazon S3.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: Documentation
  text: Présentation de Data Security
- link: /security/data_security/findings/
  tag: Documentation
  text: Examiner les résultats de Data Security
title: Configurer Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en Preview. Pour demander l'accès, remplissez le formulaire.
{{< /callout >}}

## Présentation {#overview}

Data Security analyse les magasins de données déjà surveillés par un autre service Datadog. Avant d'activer l'analyse sur un magasin de données, configurez le service dont il dépend :

| Magasin de données | Service Datadog requis | Guide de configuration |
|---|---|---|
| Snowflake | Data Observability avec l'intégration Snowflake | [Configurer Data Security pour Snowflake][1] |
| PostgreSQL | Database Monitoring avec Datadog Agent 7.86.0 ou version ultérieure | [Configurer Data Security pour PostgreSQL][2] |
| Amazon S3 | Agentless Scanning sur AWS avec des scanners dans votre compte AWS | [Configurer Data Security pour Amazon S3][3] |

## Prérequis {#prerequisites}

- Votre rôle Datadog dispose des [autorisations][6] requises :

| Action | Autorisation |
|---|---|
| Afficher les résultats et la page de configuration | Data Scanner Read |
| Activer ou désactiver l'analyse pour un compte Snowflake ou un host PostgreSQL | Integrations Manage |
| Ajouter ou modifier un compte AWS | Data Scanner Write |

## Page de configuration {#configuration-page}

Gérez l'analyse sur la [page de configuration de Data Security][5]. La page comporte un onglet par magasin de données : {{< ui >}}Snowflake{{< /ui >}}, {{< ui >}}Postgres{{< /ui >}} et {{< ui >}}AWS{{< /ui >}}.

Sur les onglets {{< ui >}}Snowflake{{< /ui >}} et {{< ui >}}Postgres{{< /ui >}}, chaque ligne correspond à un compte Snowflake ou à un host PostgreSQL, avec les colonnes suivantes :

- {{< ui >}}Findings{{< /ui >}} : le nombre de résultats dans le compte ou sur le host.
- {{< ui >}}Issues{{< /ui >}} : le nombre de problèmes de configuration qui empêchent une analyse complète, tels que des autorisations manquantes.
- {{< ui >}}Last scanned{{< /ui >}} : la date de la dernière analyse du compte ou du host par Data Security.
- {{< ui >}}Scanning{{< /ui >}} : un bouton bascule qui active ou désactive l'analyse pour le compte ou le host.

Cliquez sur une ligne pour ouvrir son panneau latéral. Le panneau latéral répertorie les résultats pour chaque base de données et les problèmes de configuration à résoudre.

### Groupes d'analyse {#scanning-groups}

Sur la [page de configuration de Data Security][5], la section {{< ui >}}Scanning Groups{{< /ui >}} est en lecture seule. Data Security applique toutes les [règles de bibliothèque][7] dans chaque groupe d'analyse.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/data_security/setup/snowflake/
[2]: /fr/security/data_security/setup/postgres/
[3]: /fr/security/data_security/setup/amazon_s3/
[4]: https://www.datadoghq.com/product-preview/dspm/
[5]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security
[6]: /fr/account_management/rbac/permissions/
[7]: /fr/security/sensitive_data_scanner/scanning_rules/library_rules/