---
description: Détectez les changements risqués de requêtes et de schémas de base de
  données dans les pull requests GitHub, en utilisant les métriques de requête de
  Database Monitoring.
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/database_monitoring_workbench/
  tag: Documentation
  text: Database Monitoring Workbench
- link: /database_monitoring/query_metrics/
  tag: Documentation
  text: Explorer les métriques de requête
- link: /source_code/pr-comments/
  tag: Documentation
  text: Commentaires de pull request de Source Code Integration
title: Database Monitoring PR Reviews
---
{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
Database Monitoring PR Reviews est en préversion. Pour demander l'accès, contactez l'équipe chargée de votre compte Datadog.
{{< /callout >}}

## Présentation {#overview}

Database Monitoring PR Reviews apporte le contexte de production à la revue de code, afin que vous puissiez détecter les problèmes inattendus avant la fusion, plutôt qu'après le déploiement.

Lorsqu'une pull request GitHub modifie une requête ou un schéma de base de données, Datadog vérifie le changement par rapport à ce que [Database Monitoring][1] observe en production. Les auteurs et les relecteurs voient l'impact là où ils travaillent déjà, sans changer d'outil ni se fier à des suppositions.

Avec PR Reviews :

- Voyez quel volume de trafic de production une requête modifiée traite avant de la fusionner
- Détectez les migrations qui suppriment ou renomment un tableau ou une colonne encore référencée par des requêtes actives
- Obtenez des optimisations d'index et de requêtes pour les requêtes Postgres nouvelles et modifiées
- Testez les migrations et les nouvelles requêtes sur une instance [Workbench][2] pour détecter les échecs, les requêtes défaillantes et les changements de plan avant de fusionner

## Prérequis {#requirements}

- Une base de données surveillée par [Database Monitoring][1].
- L'[intégration GitHub][3] installée pour les dépôts que vous souhaitez faire examiner, avec accès aux pull requests. Voir [Gestion du code source][4].
- Database Monitoring PR Reviews est activé pour votre organisation. Pour demander l'accès, utilisez les coordonnées figurant en haut de cette page.
- Pour [l'analyse d'impact](#impact-analysis) : une base de données Postgres avec la [collecte de schémas][5] activée, et un accès à [Workbench][2].

## Fonctionnement {#how-it-works}

Lorsque vous ouvrez ou mettez à jour une pull request, Datadog lit le diff et recherche les changements de base de données :

1. **Trouver les requêtes** Datadog trouve du SQL dans des fichiers `.sql`, dans des littéraux de chaîne et des heredocs, ainsi que dans le code d'ORM et de générateur de requêtes. Pour le code ORM, il utilise l'IA pour reconstruire le SQL généré par le code.
2. **Faire correspondre les requêtes à celles de la production** Datadog normalise chaque requête et la fait correspondre aux requêtes observées par Database Monitoring au cours des dernières 24 heures. Les requêtes correspondantes comportent des preuves de production, telles que le nombre d'exécutions et la part de la charge de la base de données.
3. **Trouver les changements de schéma risqués.** Dans les fichiers SQL et les chaînes SQL, Datadog recherche les instructions qui suppriment ou renomment un tableau ou une colonne, et trouve toutes les requêtes de production qui font encore référence à cet objet.
4. **Signaler les résultats.** Datadog publie un commentaire en ligne pour chaque résultat disposant de preuves en production ou présentant une gravité moyenne ou élevée. Les résultats de faible gravité sans preuve en production ne sont pas publiés.

<div class="alert alert-info">Datadog analyse uniquement la partie qui applique la migration. Le code de restauration, tel qu'une <code>down</code> méthode ou une <code>-- migrate:down</code> section, et les fichiers nommés comme <code>*.down.sql</code> sont ignorés.</div>

## Ce qu'il vérifie {#what-it-checks}

### Modifications des requêtes en production {#production-query-changes}

Datadog signale les pull requests qui modifient ou suppriment une requête exécutée en production. Le commentaire en ligne affiche la requête avant et après la modification, ainsi que l'empreinte de la requête en production :

| Champ | Description |
| ----- | ----------- |
| **Executions/day** | Nombre moyen d'exécutions quotidiennes de la requête. |
| **Avg execution time** | Temps d'exécution moyen de la requête. |
| **Share of query traffic** | Pourcentage des exécutions de requêtes sur la base de données correspondant à cette requête. |
| **Share of DB workload** | Pourcentage du temps total de la base de données consacré à cette requête. |
| **View in Database Monitoring** | Un lien vers la requête dans Database Monitoring. |

La gravité dépend de la part de la requête dans la charge de travail de la base de données :

| Part de la charge de travail de la base de données | Gravité |
| -------------------- | -------- |
| 5 % ou plus | Élevée |
| 0,5 % à 5 % | Moyenne |
| Moins de 0,5 % ou inconnu | Faible |

### Modifications de schéma qui rendent inopérantes les requêtes actives {#schema-changes-that-break-live-queries}

Datadog signale les migrations qui suppriment ou renomment un tableau ou une colonne référencée par une requête de production au cours des dernières 24 heures. Par exemple, si une pull request ajoute cette migration :

{{< code-block lang="sql" >}}
ALTER TABLE orders DROP COLUMN legacy_status;
{{< /code-block >}}

Un autre service exécute toujours cette requête en production :

{{< code-block lang="sql" >}}
SELECT id, total, legacy_status
FROM orders
WHERE customer_id = $1;
{{< /code-block >}}

La requête échoue après l'exécution de la migration, car `orders.legacy_status` n'existe plus. Datadog commente la ligne `DROP COLUMN` et répertorie les requêtes qui lisent encore `orders.legacy_status`, avec le nombre d'exécutions, la date à laquelle chaque requête a été observée pour la dernière fois et des liens vers Database Monitoring. Si plus de quatre requêtes sont affectées, le commentaire répertorie les trois ayant le plus d'impact et résume les autres.

{{< img src="database_monitoring/pr_reviews/schema-change-comment.png" alt="Un commentaire Datadog sur une migration qui supprime la colonne order_item.quantity, répertoriant les requêtes affectées avec le nombre d'exécutions, la date à laquelle chacune a été observée pour la dernière fois et les résultats de Workbench" style="width:100%;" >}}

Datadog détecte les instructions suivantes dans les fichiers SQL et les chaînes SQL de votre code :

- `DROP TABLE`
- `ALTER TABLE ... DROP COLUMN`
- `ALTER TABLE ... RENAME TO`
- `ALTER TABLE ... RENAME COLUMN`


<div class="alert alert-info">Datadog n'examine pas les méthodes de migration ORM, telles que <code>remove_column</code> ou <code>rename_table</code>.</div>

### Optimisations de requêtes {#query-optimizations}

Datadog exécute les requêtes Postgres nouvelles et modifiées via les optimiseurs de requêtes de Database Monitoring, et ajoute un commentaire avec une suggestion de correction pour les problèmes identifiés :

| Suggestion | Ce que signale Datadog |
| ---------- | ------------------ |
| **Index manquant** | La requête ne possède aucun index prenant en charge son filtre ou son tri. Le commentaire inclut l'instruction `CREATE INDEX` à ajouter et le nombre d'autres requêtes que l'index aiderait. |
| **`SELECT *`** | La requête sélectionne toutes les colonnes. Lorsque cela est possible, le commentaire inclut une réécriture qui nomme les colonnes. |

### Analyse de l'impact {#impact-analysis}

Lorsque vous activez le [Database Monitoring Workbench][2], Datadog peut exécuter votre modification sur une instance Postgres éphémère créée à partir du schéma et des statistiques que Database Monitoring collecte pour évaluer les points suivants :

| Modification | Ce que fait Datadog | Ce que montre le commentaire |
| ------ | --------------------- | ---------------------- |
| **Migration** qui supprime ou renomme un objet, en SQL brut | Applique les instructions modifiées à une instance Workbench et rejoue les requêtes de production qui utilisent les tableaux concernés. | Les requêtes dont le plan, l'utilisation des index, le temps d'exécution ou les lectures logiques ont changé. |
| **Migration** qui échoue | Applique les instructions modifiées à une instance Workbench. | L'erreur renvoyée par Postgres. |
| **Migration** qui provoque l'échec d'une requête de production | Applique les instructions modifiées et rejoue les requêtes de production qui utilisent les tableaux affectés. | La requête qui a échoué et pourquoi. |
| **Nouvelle requête** : une instruction Postgres `SELECT`, `INSERT`, `UPDATE` ou `DELETE` | Exécute la requête sur une instance Workbench parallèlement à la charge de travail de production pour les mêmes tableaux. | Temps d'exécution médian et p95, lectures logiques médianes, index utilisés et un aperçu du plan de requête. |

<div class="alert alert-info">
<p>Les échecs causés par des objets ou des données que Workbench ne reproduit pas, tels qu'une fonction manquante ou une violation de contrainte sur des lignes synthétiques, ne sont pas signalés.</p>
<p>Workbench rejoue uniquement <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, et <code>RENAME</code> les instructions, et <code>SET search_path</code>. Il ne rejoue jamais les instructions de modification de données ou procédurales d'une migration.</p>
</div>

## Limitations {#limitations}

| Limitation | Détails |
| ---------- | ------- |
| **Seul GitHub est pris en charge** | Les pull requests sur GitLab, Azure DevOps et Bitbucket ne sont pas examinées. |
| **Les requêtes doivent s'exécuter sur une base de données surveillée pour fournir des preuves** | Les preuves proviennent des données de Database Monitoring des dernières 24 heures. Les requêtes exécutées moins récemment, ou sur des bases de données non surveillées par Database Monitoring, ne sont pas mises en correspondance. |
| **Les optimisations et l'analyse d'impact ne prennent en charge que Postgres** | Les autres moteurs de base de données ne sont pas pris en charge pour ces fonctionnalités. |
| **Les fichiers de test et générés ne sont pas examinés** | Les requêtes dans les fichiers de test ne reflètent pas ce que votre application exécute, et le code généré duplique sa source, donc Datadog ignore les deux. |
| **Seuls certains langages sont pris en charge** | Datadog examine Python, Go, JavaScript et TypeScript, Ruby, Java et Kotlin, Rust, PHP, C#, Elixir et SQL. Les fichiers dans d'autres langages sont ignorés. |
| **L'examen des migrations nécessite du SQL** | Les modifications de schéma incompatibles sont détectées dans les fichiers SQL et les chaînes SQL, mais pas dans les méthodes de migration ORM. Workbench exécute uniquement les migrations à partir de fichiers SQL dans un répertoire de migrations. |
| **Le SQL reconstruit est approximatif** | Le SQL reconstruit à partir du code ORM peut ne pas correspondre exactement à l'instruction envoyée par votre application ; certaines requêtes modifiées ne sont donc pas mises en correspondance avec les requêtes en production. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/database_monitoring/
[2]: /fr/database_monitoring/database_monitoring_workbench/
[3]: /fr/integrations/github/
[4]: /fr/source_code/source-code-management/
[5]: /fr/database_monitoring/schema_explorer/