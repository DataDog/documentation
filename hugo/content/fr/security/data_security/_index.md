---
description: Trouvez des données sensibles telles que des PII, des données financières
  et des secrets au repos dans Snowflake, PostgreSQL et Amazon S3 avec Datadog Data
  Security.
disable_toc: false
further_reading:
- link: /security/data_security/setup/
  tag: Documentation
  text: Configurer Data Security
- link: /security/data_security/findings/
  tag: Documentation
  text: Étudier les résultats de Data Security
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: Documentation
  text: Règles de la bibliothèque Sensitive Data Scanner
title: Sécurité des données
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en version Preview. Pour demander l'accès, remplissez ce formulaire.
{{< /callout >}}

## Présentation {#overview}

Data Security est le produit de gestion de la posture de sécurité des données (DSPM) de Datadog. Il analyse vos magasins de données au repos, trouve des données sensibles telles que des informations personnelles identifiables (PII), des données financières et des secrets, et vous indique quelles bases de données, quels tableaux, quelles colonnes et quels buckets les contiennent. Utilisez-le pour suivre les données sensibles lorsqu'elles sont copiées entre des magasins de données, y compris les données personnelles couvertes par des réglementations telles que le RGPD et le CCPA.

Data Security s'appuie sur les services Datadog que vous utilisez déjà. Si vous utilisez Data Observability sur Snowflake, Database Monitoring sur PostgreSQL ou Agentless Scanning sur AWS, les intégrations nécessaires à Data Security sont déjà en place.

## Magasins de données pris en charge {#supported-data-stores}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **Service Datadog requis** | [Data Observability][1] avec l'intégration Snowflake | [Database Monitoring][2] sur PostgreSQL | [Agentless Scanning][3] sur AWS |
| **Où l'analyse s'exécute** | Scanner hébergé par Datadog | Datadog Agent dans votre environnement | Scanner Agentless dans votre compte AWS |
| **Unité analysée** | Tableau | Tableau | Fichier |
| **Guide de configuration** | [Snowflake][4] | [PostgreSQL][5] | [Amazon S3][6] |

## Fonctionnement {#how-it-works}

Data Security analyse un échantillon de chaque ressource avec les [règles de la bibliothèque Sensitive Data Scanner][7]. Les règles de la bibliothèque couvrent des catégories telles que les PII, les données financières, les informations réseau et les secrets.

Lorsqu'une règle détecte une correspondance, Data Security crée un résultat. Un résultat associe une règle à une ressource : un tableau pour Snowflake et PostgreSQL, ou un fichier pour Amazon S3. Chaque résultat enregistre l'emplacement de la correspondance (tel que la colonne), le nombre de correspondances et le nombre de lignes analysées. Data Security ne stocke pas les valeurs correspondantes.

### Traitement des données {#data-handling}

Le diagramme suivant montre où chaque analyse s'exécute et ce que Datadog reçoit.

{{< img src="security/data_security/how_data_security_scans.png" alt="Diagramme des trois chemins d'analyse. Un scanner hébergé par Datadog lit des lignes Snowflake échantillonnées et les analyse en mémoire. Le Datadog Agent analyse les lignes PostgreSQL et les scanners Agentless analysent les fichiers Amazon S3 dans l'environnement client. Seuls les résultats sont envoyés à Data Security." style="width:100%;" >}}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **Les données analysées quittent votre environnement** | Oui. Un scanner hébergé par Datadog lit des lignes échantillonnées et les conserve en mémoire uniquement pendant l'analyse. Datadog stocke uniquement les métadonnées de correspondance. | Non. L'Agent analyse les données dans votre environnement et envoie uniquement les métadonnées de correspondance à Datadog. | Non. Le scanner lit les fichiers dans votre compte AWS et envoie uniquement les métadonnées de correspondance à Datadog. |
| **Taille de l'échantillon** | Un échantillon de lignes par tableau | Un échantillon de lignes par tableau | Jusqu'à 1 000 fichiers par bucket |
| **Fréquence d'analyse** | Chaque tableau au moins une fois tous les 7 jours | En continu, quelques tableaux à la fois | Chaque bucket au plus une fois tous les 7 jours |

Comme Data Security analyse un échantillon, une ressource sans résultat n'est pas garantie d'être exempte de données sensibles.

## Limitations de la version préliminaire {#preview-limitations}

Pendant la phase Preview, Data Security présente les limitations suivantes :

- L'analyse utilise les règles de la bibliothèque Sensitive Data Scanner. Les règles personnalisées ne sont pas prises en charge, et les groupes d'analyse ainsi que les règles sont en lecture seule.
- Data Security détecte les données sensibles, mais ne prend pas de mesures correctives. Il ne modifie pas les autorisations d'accès, ne masque pas les données et ne caviarde pas les valeurs.
- Data Security ne conserve aucun historique d'analyse. Lorsqu'une analyse ultérieure ne trouve plus de données sensibles dans une ressource, le résultat correspondant disparaît.
- L'analyse Snowflake ne couvre que les tableaux de base. Les vues, les tableaux externes, les tableaux d'événements et les vues matérialisées ne sont pas analysés.
- L'analyse Amazon S3 prend en charge les fichiers CSV, JSON, Parquet, texte brut, Microsoft Office (comme les fichiers DOCX, XLSX et PPTX), OpenDocument (comme les fichiers ODT) et ZIP. Les images, les fichiers binaires et les autres formats sont ignorés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/data_observability/
[2]: /fr/database_monitoring/setup_postgres/
[3]: /fr/security/cloud_security_management/setup/agentless_scanning/enable/
[4]: /fr/security/data_security/setup/snowflake/
[5]: /fr/security/data_security/setup/postgres/
[6]: /fr/security/data_security/setup/amazon_s3/
[7]: /fr/security/sensitive_data_scanner/scanning_rules/library_rules/