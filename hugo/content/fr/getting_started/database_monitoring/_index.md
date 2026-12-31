---
description: Surveillez l'état et les performances de vos bases de données, résolvez
  les problèmes liés aux requêtes lentes et créez des dashboards pour analyser et
  optimiser les requêtes.
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/troubleshooting/
  tag: Documentation
  text: Dépannage
- link: https://www.datadoghq.com/blog/database-performance-monitoring-datadog/
  tag: Blog
  text: Surveillance des performances des bases de données avec Datadog
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Prenez part à une session interactive pour améliorer la solution Database
    Monitoring
- link: https://learn.datadoghq.com/courses/database-monitoring
  tag: Centre d'apprentissage
  text: Surveillance d'une base de données Postgres avec Datadog DBM
title: Bien démarrer avec Database Monitoring
---
## Présentation {#overview}

Datadog Database Monitoring vous aide à mieux comprendre l'état et les performances de vos bases de données et à déterminer la cause première des problèmes.

En un seul endroit, vous pouvez visualiser :

* Métriques au niveau du host
* Plans d'exécution
* Métriques historiques de performance des requêtes

Suivez ce guide pour configurer Datadog Database Monitoring sur une base de données PostgreSQL d'exemple. Ensuite, identifiez une requête coûteuse, résolvez les problèmes liés à une requête lente et créez un dashboard pour visualiser les variations du volume de requêtes.

## Configuration {#setup}

### Prérequis {#prerequisites}

Avant de commencer, vous avez besoin d'un [compte Datadog][1].

Pour exécuter l'exemple d'application, vous avez besoin d'une machine avec [GNU Make][2] et [Docker Desktop][3]. Ayez votre [clé d'API][4] Datadog à portée de main.

### Installer l'application d'exemple {#install-the-example-application}

L'exemple d'application exécute trois conteneurs : une base de données PostgreSQL ou MySQL, le Datadog Agent et une application de commandes Go qui génère en continu un trafic de base de données réaliste. Pendant que l'application s'exécute, l'Agent envoie les signaux suivants à Datadog :

| Signal | Description |
|---|---|
| Métriques de requête | Latence par requête, nombre d'exécutions et lignes examinées. |
| Plans d'exécution | Plans d'exécution échantillonnés au moment de l'exécution, mettant en évidence les opérations coûteuses. |
| Analyse complète de table | La requête `SELECT * FROM orders WHERE status = ?` ne possède aucun index sur `status`, ce qui entraîne une analyse séquentielle.
| Conflit de verrouillage | L'application utilise `SELECT ... FOR UPDATE` pour simuler des verrous de ligne simultanés. |
| Corrélation APM ↔ DBM | Les traces du service de commandes sont liées à leurs requêtes de base de données, permettant une visibilité de bout en bout. |

Vous pouvez consulter ces données dans Datadog Database Monitoring.

Suivez ces instructions pour installer l'application exemple sur macOS ou Linux.

1. Clonez le [dépôt][5] contenant l'application exemple :
    ```
    git clone https://github.com/DataDog/dd-database-monitoring-example
    ```

2. Accédez au répertoire `dd-database-monitoring-example` :
    ```
    cd dd-database-monitoring-example
    ```

3. Définissez la variable d'environnement `DD_API_KEY` sur votre clé d'API Datadog :
    ```
    export DD_API_KEY=<API_KEY>
    ```

4. Démarrez l'application. Choisissez la base de données que vous souhaitez surveiller :
   - **PostgreSQL :**
     ```
     make postgres
     ```
   - **MySQL :**
     ```
     make mysql
     ```

   Si votre compte Datadog n'est pas sur le site US1, exportez également `DD_SITE` avant d'exécuter `make` :
   ```
   export DD_SITE=datadoghq.eu   # example: EU site
   ```

   La commande continue de s'exécuter jusqu'à ce que vous l'arrêtiez en appuyant sur Ctrl + C.

## Identifier une requête coûteuse {#identify-an-expensive-query}

Quelle requête mobilise le plus longtemps la base de données ? Pour le savoir, utilisez la vue Query Metrics.

1. Sur la page [Database Monitoring][6], cliquez sur l'onglet {{< ui >}}Query metrics{{< /ui >}} dans l'interface utilisateur.

2. Triez le tableau Normalized Query par {{< ui >}}Percent time{{< /ui >}} pour voir la requête que la base de données met le plus de temps à exécuter.

   La requête à laquelle la base de données consacre le plus de temps apparaît sur la première ligne. Recherchez la requête qui parcourt le tableau `orders` selon `status` — par exemple, `SELECT * FROM orders WHERE status = ?`. Cette requête est coûteuse, car il n'y a pas d'index sur la colonne `status` : la base de données effectue donc une analyse séquentielle complète du tableau à chaque exécution.

   {{< img src="database_monitoring/dbm_qm_sort_time.png" alt="Requêtes normalisées triées par pourcentage du temps" style="width:100%;">}}

## Résoudre les problèmes liés à une requête lente {#troubleshoot-a-slow-query}

En plus d'identifier les requêtes lentes, Datadog Database Monitoring peut vous aider à les diagnostiquer. L'Explain Plan d'une requête décrit les étapes suivies par la base de données pour exécuter cette requête. Affichez un plan d'exécution en cliquant sur un échantillon dans la vue Query Samples.

1. Accédez à la vue Query Samples dans [Database Monitoring][6] en sélectionnant l'onglet {{< ui >}}Samples{{< /ui >}}.

2. Dans la liste déroulante {{< ui >}}In{{< /ui >}}, sélectionnez {{< ui >}}Explain Plans{{< /ui >}}. 

3. Triez le tableau Normalized Query par {{< ui >}}Duration{{< /ui >}}.

   {{< img src="database_monitoring/dbm_qs_explain_plan_duration.png" alt="Échantillons de requêtes normalisées triés par durée">}}

4. Recherchez dans le tableau une requête comportant des données dans la colonne {{< ui >}}Explain Plan{{< /ui >}}, puis cliquez dessus pour ouvrir la page Sample Details. 

5. Sous {{< ui >}}Explain Plan{{< /ui >}}, cliquez sur {{< ui >}}List View{{< /ui >}}. La vue en liste détaille chaque étape effectuée par la base de données pour exécuter la requête (type d'opération, tableau concerné et estimations de coût), ce qui vous donne un point de départ pour comprendre pourquoi une requête est lente.

   {{< img src="database_monitoring/dbm_qs_explain_plan_list_view.png" alt="Plan d'exécution de requête montrant un Seq Scan sur le tableau orders">}}

## Corréler les traces et les requêtes de base de données {#correlate-traces-and-database-queries}

L'application orders émet des traces APM qui sont automatiquement liées aux requêtes de base de données qu'elles génèrent. Utilisez cette corrélation pour passer facilement d'une trace lente à la requête exacte responsable.

1. Accédez à [APM > Traces][7] et recherchez une trace provenant du service orders.

2. Sur le graphique en flamme de la trace, cliquez sur un span de base de données pour ouvrir son panneau de détails.

3. Dans le panneau de détails, cliquez sur {{< ui >}}View in DBM{{< /ui >}} pour accéder directement à cette requête dans Database Monitoring.

Inversement, dans un échantillon de requête dans Database Monitoring, cliquez sur {{< ui >}}View Trace{{< /ui >}} pour ouvrir la trace APM d'origine.

{{< img src="database_monitoring/dbm_apm_correlation.png" alt="Trace APM liée à un échantillon de requête DBM" style="width:100%;">}}

## Visualiser l'état et les performances de la base de données {#visualize-database-health-and-performance}

Pour comprendre l'état et les performances de vos bases de données en un coup d'œil, ajoutez les métriques Datadog Database Monitoring à un dashboard.

### Visualiser les variations du volume de requêtes {#view-changes-in-query-volume}

Par exemple, vous pouvez voir le changement absolu du volume de requêtes au cours de la dernière heure en ajoutant un widget {{< ui >}}Change{{< /ui >}} pour suivre une métrique de nombre de requêtes.

1. Sélectionnez {{< ui >}}Dashboards{{< /ui >}} > {{< ui >}}New Dashboard{{< /ui >}} dans l'interface utilisateur.

2. Saisissez un nom pour votre dashboard. Cliquez sur le bouton {{< ui >}}New Dashboard{{< /ui >}} pour accéder à votre nouveau dashboard.

2. Pour ajouter du contenu à votre dashboard, cliquez sur {{< ui >}}Add Widgets{{< /ui >}}.

3. Dans le carrousel de widgets, sélectionnez le widget {{< ui >}}Change{{< /ui >}}.

4. Sélectionnez `postgresql.queries.count` dans la liste déroulante {{< ui >}}Metric{{< /ui >}}. Cette métrique compte le nombre de requêtes envoyées à une base de données PostgreSQL. Si vous surveillez MySQL, utilisez `mysql.queries` à la place.

5. Sélectionnez `host` dans la liste déroulante {{< ui >}}Break it down by{{< /ui >}} afin que le widget agrège les requêtes par host.

   {{< img src="database_monitoring/dashboard_change_postgres.png" alt="Configurer le widget de changement pour la métrique des requêtes postgres" style="width:100%;">}}

7. Cliquez sur le bouton {{< ui >}}Save{{< /ui >}}. Le dashboard affiche votre nouveau widget.

   {{< img src="database_monitoring/dashboard_change_widget.png" alt="Widget de variation affichant le nombre de requêtes" style="width:100%;">}}

### Afficher les dashboards prêts à l'emploi {#view-out-of-the-box-dashboards}

Observez l'activité actuelle de la base de données, l'utilisation des ressources et plus encore sur les dashboards prêts à l'emploi fournis par Datadog Database Monitoring.

Pour accéder aux dashboards, depuis la page [Database Monitoring][6], sélectionnez l'onglet {{< ui >}}Dashboards{{< /ui >}} et choisissez le dashboard que vous souhaitez voir.

Vous pouvez cloner et modifier les dashboards prêts à l'emploi pour les adapter à vos besoins.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://www.gnu.org/software/make/
[3]: https://www.docker.com/products/docker-desktop/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/DataDog/dd-database-monitoring-example
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/apm/traces