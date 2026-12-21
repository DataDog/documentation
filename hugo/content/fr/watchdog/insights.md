---
description: Affichez les anomalies et les singularités qui correspondent à votre
  requête de recherche avec Watchdog Insights.
further_reading:
- link: /logs/explorer/watchdog_insights/
  tag: Documentation
  text: Watchdog Insights pour les logs
- link: /real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/
  tag: Documentation
  text: Watchdog Insights pour RUM
- link: https://www.datadoghq.com/blog/datadog-watchdog-insights-log-management/
  tag: Blog
  text: Dépannage augmenté avec Watchdog Insights
- link: https://www.datadoghq.com/blog/watchdog-insights-apm/
  tag: Blog
  text: Détectez automatiquement les modèles d'erreurs et de latence avec Watchdog
    Insights pour APM
title: Watchdog Insights
---
## Présentation {#overview}

L'investigation d'un incident nécessite de procéder par tâtonnements. Forts de leur expérience, les ingénieurs familiers avec un domaine particulier savent où chercher en premier les problèmes potentiels. L'utilisation de Watchdog Insights permet à tous les ingénieurs, y compris les moins expérimentés, de prêter attention aux données les plus importantes et d'accélérer leurs investigations d'incidents.

Dans la majeure partie de Datadog, Watchdog renvoie deux types d'insights :

- **Anomalies** : toutes les [alertes Watchdog][11] précalculées correspondant à la requête de recherche active que Watchdog a trouvées en analysant les données de votre organisation. Accédez à la liste complète dans le [Watchdog Alert explorer][12].
- **Singularités** : tags qui apparaissent trop fréquemment dans certains types d'événements (par exemple, les erreurs) ou qui font augmenter certaines métriques continues (par exemple, la latence).  Les singularités sont calculées dynamiquement sur les données correspondant à la requête active et à la période définie.

{{< img src="logs/explorer/watchdog_insights/insights-for-log-explorer.png" alt="Le Log Explorer affichant la bannière Watchdog Insights avec cinq anomalies de logs" style="width:100%;" >}}

## Explorer les insights {#explore-insights}

Le carrousel Watchdog Insights se trouve près du haut des pages produit suivantes :

- [Log explorer][1]
- Infrastructure :
    - [Processes Explorer][3]
    - [Serverless Explorer][4]
    - [Kubernetes Explorer][5]
- APM :
    - [Service Page][6]
    - [Resource Page][7]
    - [Profile Explorer][8]
- [Database Explorer][9]
- [Real User Monitoring (RUM) Explorer][10]
- [Synthetic Monitoring & Testing Explorer][15]
- [Panneau latéral des problèmes d'Error Tracking][13]

Développez le carrousel pour obtenir une vue d'ensemble. Les insights les plus prioritaires (basés sur `Insight type`, `State`, `Status`, `Start time`, `Anomaly type`) apparaissent sur la gauche.

{{< img src="watchdog/log_explorer_watchdog_insights.png" alt="Le carrousel Watchdog Insights sur le Log Explorer, montrant trois anomalies : de nouveaux logs d'erreur dans le service web-store, un pic de logs d'erreur dans le service product-recommendation et un autre pic de logs d'erreur dans le service product-recommendation" style="width:100%;">}}

Cliquez sur {{< ui >}}View all{{< /ui >}} pour développer le panneau. Un panneau latéral s'ouvre depuis la droite, contenant une liste verticale de Watchdog Insights. Chaque entrée affiche une vue détaillée, avec plus d'informations que la carte récapitulative.

Chaque singularité est accompagnée d'interactions intégrées et d'un panneau latéral avec des informations de dépannage. Les interactions et le panneau latéral de chaque Insight varient en fonction du type de Watchdog Insight.

### Filtrer sur la requête Insight {#filter-on-insight-query}

Pour affiner votre vue actuelle afin qu'elle corresponde à un Watchdog Insight, survolez le coin supérieur droit d'une carte récapitulative d'Insight. Deux icônes apparaissent. Cliquez sur l'icône de triangle inversé avec l'infobulle {{< ui >}}Filter on Insight{{< /ui >}}. La page s'actualise pour afficher une liste d'entrées correspondant à l'insight.
**Remarque** : le filtrage sur Watchdog Insights modifie automatiquement le périmètre que vous examinez. Par conséquent, si vous sélectionnez un insight de singularité, il n'est plus visible, car il est traité comme la référence.

{{< img src="watchdog/filter_on_insight.png" alt="Filtrage de l'explorateur sur le contexte de l'insight" style="width:70%;">}}

### Partager une singularité {#share-an-outlier}

Pour partager une singularité donnée, cliquez dessus dans le panneau d'insight pour ouvrir le panneau latéral des détails. Cliquez sur le bouton {{< ui >}}Copy Link{{< /ui >}} en haut du panneau des détails :

{{< img src="watchdog/share-outlier.png" alt="Panneau latéral de la singularité montrant comment copier le lien" style="width:80%;">}}

Le lien vers la singularité expire à la fin de la durée de conservation des données sous-jacentes. Par exemple, si les logs utilisés pour créer la singularité sont conservés pendant 15 jours, le lien vers la singularité expire en même temps que les logs, au bout de 15 jours.

## Explorer les insights de graphe avec Watchdog Explains {#explore-graph-insights-with-watchdog-explains}
{{< img src="dashboards/graph_insights/watchdog_explains/graph_filter_tag.png" alt="Filtrez le tag incriminé, dans ce cas researcher-query, pour comparer le graphe original à ce à quoi il ressemblerait sans ce tag." style="width:90%;" >}}

Datadog collecte divers types de données pour fournir des informations sur les performances des applications, notamment des métriques, des traces et des logs, qui vous indiquent ce qui se passe, comment et pourquoi. Watchdog Explains analyse les tendances de haut niveau telles que la latence, les taux d'erreur ou l'évolution du nombre de requêtes pour détecter les signaux critiques. Lorsqu'il observe un pic dans ces graphiques, Watchdog Explains vous aide à examiner les questions immédiates :
- Quelle est la source du pic ?
- Cette anomalie affecte-t-elle tout le monde ou s'agit-il d'un incident isolé ?

Pour plus d'informations, consultez la documentation [Watchdog Explains][14].

## Types de singularités {#outlier-types}

{{< tabs >}}
{{% tab "Log Management" %}}

### Singularités d'erreur {#error-outliers}

Les singularités d'erreur affichent des champs tels que [des tags ou attributs à facettes][1] contenant les caractéristiques des erreurs qui correspondent à la requête actuelle. Les paires `key:value` statistiquement surreprésentées parmi les erreurs fournissent des indices sur les causes profondes des problèmes.

Des exemples typiques de singularités d'erreur incluent `env:staging`, `docker_image:acme:3.1` et `http.useragent_details.browser.family:curl`.

Dans la vue de la carte de bannière, vous pouvez voir :

  * Le nom du champ
  * La proportion de l'ensemble des erreurs et des logs à laquelle le champ contribue

{{< img src="logs/explorer/watchdog_insights/error_outlier_s_card.png" alt="La carte des singularités d'erreur affichant une barre rouge avec 73,3 % du total des erreurs et une barre bleue avec 8,31 % du total des erreurs" style="width:50%;" >}}

Dans la vue complète du panneau latéral, vous pouvez voir :

  * La série temporelle des logs d'erreur qui contiennent le champ
  * Les tags qui sont souvent associés aux logs d'erreur
  * Une liste complète de [modèles de log][2]

{{< img src="logs/explorer/watchdog_insights/error_outlier_side_panel.png" alt="Panneau latéral des singularités d'erreur" style="width:100%;" >}}

[1]: /fr/logs/explorer/facets/
[2]: /fr/logs/explorer/analytics/patterns
{{% /tab %}}
{{% tab "APM" %}}

Les singularités APM sont disponibles sur les pages suivantes :
 - [Trace Explorer](/tracing/trace_explorer/?tab=listview)
 - [Service Page](/tracing/services/service_page/)
 - [Resource Page](/tracing/services/resource_page/)

Dans le Trace Explorer, les singularités APM sont intégrées directement via Tag Analysis, ce qui améliore votre workflow d'investigation :

- **Mise en évidence de l'action pertinente** : le bouton Analyze dans les métriques RED est mis en évidence lorsque Watchdog détecte des singularités significatives
- **Suggestions de recherche** : les tags de singularités apparaissent comme suggestions dans la barre de recherche avec des indicateurs de corrélation avec les erreurs ou la latence
- **Priorisation des facettes** : les tags de singularités sont placés dans la section OUTLIERS en haut de la barre latérale des facettes


{{< img src="tracing/trace_explorer/visualize/trace_explorer_outliers.mp4" alt="Analyse des anomalies avec des insights intégrés." video="true" >}}

### Singularités d'erreur {#error-outliers-1}

Les singularités d'erreur affichent des champs tels que des tags contenant des caractéristiques d'erreurs qui correspondent à la requête actuelle. Les paires `key:value` statistiquement surreprésentées parmi les erreurs fournissent des indices sur la cause profonde des problèmes.

Des exemples typiques de singularités d'erreur incluent `env:staging`, `availability_zone:us-east-1a`, `cluster_name:chinook` et `version:v123456`.

Dans la vue de la carte de bannière, vous pouvez voir :

  * Le nom du champ
  * La proportion de l'ensemble des erreurs et des traces à laquelle le champ contribue

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_s_card.png" alt="La carte des singularités d'erreur affichant une barre rouge avec 24,2 % du total des erreurs et une barre bleue avec 12,1 % du total des erreurs" style="width:30%;" >}}

Dans la vue complète du panneau latéral, vous pouvez voir :

  * La série temporelle des traces d'erreur qui contiennent le champ
  * Tags qui sont souvent associés aux traces d'erreur
  * Une liste complète des problèmes Error Tracking associés et des spans en échec

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_side_panel.png" alt="Panneau latéral des singularités d'erreur" style="width:100%;" >}}

### Singularités de latence {#latency-outliers}

Les singularités de latence affichent des champs tels que des tags associés à des goulots d'étranglement des performances qui correspondent à la requête de recherche actuelle. Les paires `key:value` dont les performances sont inférieures à celles de la référence peuvent fournir des indices sur les goulots d'étranglement des performances dans un sous-ensemble de spans APM.

Les singularités de latence sont calculées pour la durée des spans.

Dans la vue de la carte de bannière, vous pouvez voir :

* Le nom du champ
* La distribution de latence pour les spans contenant le tag et la ligne de base pour le reste des données
* Une valeur de latence au percentile considéré pour le tag associé à la singularité et l'écart par rapport à la ligne de base pour le reste des données

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outliers_s_card.png" alt="Carte de bannière de la singularité de latence" style="width:30%;" >}}

Dans le panneau latéral complet, vous pouvez voir un graphique de distribution de latence pour le tag et la ligne de base. L'axe X présente des incréments de `p50`, `p75`, `p99` et `max`, ainsi qu'une liste d'événements APM qui contiennent le champ.

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outlier_side_panel.png" alt="Vue du panneau latéral complet de la singularité de latence" style="width:100%;" >}}

{{% /tab %}}
{{% tab "Profilage" %}}

### Singularité de contention de verrouillage {#lock-contention-outlier}

Dans la vue de la carte de bannière, vous pouvez voir :

  * Le nom du service impacté
  * Le nombre de threads impactés
  * Les économies potentielles de temps CPU (et les économies de coûts estimées)

{{< img src="watchdog/small_card_profiling_lock_pressure.png" alt="Aperçu du profilage sur la contention de verrouillage" style="width:50%;">}}

Dans le panneau latéral complet, vous pouvez voir des instructions sur la façon de résoudre la contention de verrouillage :

{{< img src="watchdog/side_panel_profiling_lock_pressure.png" alt="Panneau latéral contenant toutes les informations sur la façon de traiter la singularité de contention de verrouillage" style="width:100%;">}}

### Singularité de récupération de mémoire {#garbage-collection-outlier}

Dans la vue de la carte de bannière, vous pouvez voir :

  * Le nom du service impacté
  * Le temps CPU consacré à la récupération de mémoire

{{< img src="watchdog/small_card_profiling_garbage_collection.png" alt="Aperçu du profilage sur la récupération de mémoire" style="width:30%;">}}

Dans le panneau latéral complet, vous pouvez voir des instructions sur la façon de mieux configurer la récupération de mémoire pour libérer du temps CPU :

{{< img src="watchdog/side_panel_profiling_garbage_collection.png" alt="Panneau latéral avec toutes les informations sur la façon de traiter la singularité liée à la récupération de mémoire" style="width:100%;">}}

### Singularité de compilation d'expressions régulières {#regex-compilation-outlier}

Dans la vue de la carte de bannière, vous pouvez voir :

  * Le nom du service impacté
  * La quantité de temps CPU consacrée à la compilation d'expressions régulières

{{< img src="watchdog/small_card_profiling_regex_compilation.png" alt="Aperçu du profilage sur la compilation d'expressions régulières" style="width:30%;">}}

Dans le panneau latéral complet, vous pouvez voir des instructions sur la façon d'améliorer le temps de compilation des expressions régulières, ainsi que des exemples de fonctions dans votre code qui pourraient être améliorées :

{{< img src="watchdog/side_panel_profiling_regex_compilation.png" alt="Panneau latéral avec toutes les informations sur la façon de traiter la singularité de compilation d'expressions régulières" style="width:100%;">}}

{{% /tab %}}
{{% tab "Bases de données" %}}

Pour Database Monitoring, Watchdog fait apparaître des informations sur les métriques suivantes :

- `CPU`
- `Commits `
- `IO`
- `Background`
- `Concurrency`
- `Idle`

Identifiez les bases de données impactées par une ou plusieurs singularités à l'aide du carrousel Insight.

{{< img src="watchdog/side_panel_dbm_insights.png" alt="Carrousel pour filtrer les bases de données avec Insights" style="width:100%;">}}

Une superposition est alors appliquée sur les bases de données, avec des pastilles roses mettant en évidence les différents Insights et donnant plus d'informations sur ce qui s'est passé.

{{< img src="watchdog/overlay_database_insight.png" alt="Superposition d'insight Watchdog sur la base de données pour mettre en évidence ce qui se passe" style="width:100%;">}}

{{% /tab %}}
{{% tab "RUM" %}}

### Singularité d'erreur {#error-outlier}

Les singularités d'erreur affichent des champs tels que des [tags ou attributs définis comme facettes][3], qui présentent des caractéristiques des erreurs correspondant à la requête de recherche actuelle. Les paires `key:value` statistiquement surreprésentées parmi les erreurs peuvent fournir des indices sur les causes profondes des problèmes. Des exemples typiques de singularités d'erreur incluent `env:staging`, `version:1234` et `browser.name:Chrome`.

Dans la vue de la carte de bannière, vous pouvez voir :

* Le nom du champ
* La proportion du nombre total d'erreurs et de l'ensemble des événements RUM à laquelle le champ contribue
* Tags associés

Dans le panneau latéral complet, vous pouvez voir un graphique de série temporelle du nombre total d'erreurs RUM avec le champ, ainsi que des graphiques circulaires d'impact et une liste d'événements RUM contenant le champ.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="Panneau latéral complet de la singularité d'erreur" style="width:100%;" >}}

### Singularité de latence {#latency-outlier}

Les singularités de latence affichent des champs tels que des [tags ou attributs définis comme facettes][1], associés aux goulots d'étranglement des performances correspondant à la requête de recherche actuelle. Les paires `key:value` dont les performances sont inférieures à celles de la ligne de base peuvent fournir des indices sur les goulots d'étranglement des performances touchant un sous-ensemble d'utilisateurs réels.

Les singularités de latence sont calculées pour les [Core Web Vitals][2] tels que le First Contentful Paint, le First Input Delay, le Cumulative Layout Shift et le [temps de chargement][3]. Pour plus d'informations, consultez [Monitoring Page Performance][2].

Dans la vue de la carte de bannière, vous pouvez voir :

* Le nom du champ
* La valeur de la métrique de performance pour les données contenant le champ et la ligne de base pour le reste des données

Dans le panneau latéral complet, vous pouvez voir un graphique de série temporelle concernant la métrique de performance. L'axe X présente des incréments de `p50`, `p75`, `p99` et `max`, ainsi qu'une liste d'événements RUM contenant le champ.

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="Vue du panneau latéral complet de la singularité de latence" style="width:100%;" >}}

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[2]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[3]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time
{{% /tab %}}
{{% tab "Synthetic Monitoring" %}}

### Singularités d'erreur {#error-outliers-2}

Les singularités d'erreur dans Synthetic Monitoring mettent en évidence des comportements inattendus et des écarts de performance. Ces anomalies fournissent des informations sur les problèmes de fiabilité de vos [Synthetic Browser Tests][101]. L'identification de ces singularités d'erreur vous aide à résoudre les erreurs dans les exécutions de test ayant échoué, améliorant ainsi le débogage et réduisant le temps moyen de résolution (MTTR).

Lors de l'examen des exécutions de test ayant échoué, vous pouvez voir le nombre de singularités d'erreur sur le test ayant échoué :

{{< img src="watchdog/synthetics_watchdog_outlier.png" alt="Un aperçu d'une exécution de test de navigateur ayant échoué avec les détails de l'étape de test et le message d'erreur identifié comme une singularité d'erreur pour une étape de test défaillante par Watchdog" style="width:100%;" >}}

Pour voir le message de la singularité d'erreur, cliquez sur la singularité. Ensuite, dans le panneau latéral de l'étape de test, cliquez sur l'onglet {{< ui >}}Errors & Warnings{{< /ui >}}.

{{< img src="watchdog/outlier_step_error_2.png" alt="Un message d'erreur identifié comme une singularité d'erreur pour une étape de test défaillante par Watchdog" style="width:100%;" >}}

[101]: /fr/synthetics/browser_tests

{{% /tab %}}
{{% tab "Serverless" %}}

Pour les infrastructures Serverless, Watchdog fait apparaître les insights suivants :

- `Cold Start Ratio Up/Down`
- `Error Invocation Ratio Up/Down`
- `Memory Usage Up/Down`
- `OOM Ratio Up/Down`
- `Estimated Cost Up/Down`
- `Init Duration Up/Down`
- `Runtime Duration Up/Down`

Trouvez les fonctions Serverless touchées par une ou plusieurs singularités à l'aide du carrousel Insights.

{{< img src="watchdog/side_panel_serverless_facet_insights.png" alt="Facette pour filtrer les fonctions Serverless avec des insights" style="width:30%;">}}

Une superposition s'affiche alors sur la fonction, avec des pastilles roses qui mettent en évidence les différents insights et donnent plus d'informations sur ce qui s'est passé.

{{< img src="watchdog/overlay_serverless_insight.png" alt="Superposition d'insight Watchdog sur la fonction pour mettre en évidence ce qui se passe" style="width:100%;">}}

[1]: /fr/serverless/guide/serverless_warnings/#errors
{{% /tab %}}
{{% tab "Processus" %}}

Pour Process Explorer, le carrousel d'insights Watchdog reflète [toutes les anomalies de processus][1] pour le contexte actuel de Process Explorer.

[1]: https://app.datadoghq.com/process
{{% /tab %}}
{{% tab "Kubernetes" %}}

Pour Kubernetes Explorer, le carrousel d'insights Watchdog reflète [toutes les anomalies Kubernetes][1] pour le contexte actuel de Kubernetes Explorer.

[1]: https://app.datadoghq.com/orchestration/overview/pod
{{% /tab %}}
{{< /tabs >}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: https://app.datadoghq.com/apm/traces
[3]: https://app.datadoghq.com/process
[4]: https://app.datadoghq.com/functions
[5]: https://app.datadoghq.com/orchestration/overview/pod
[6]: /fr/tracing/services/service_page/
[7]: /fr/tracing/services/resource_page/
[8]: https://app.datadoghq.com/profiling/explorer
[9]: https://app.datadoghq.com/databases/list
[10]: https://app.datadoghq.com/rum/sessions?query=%40type%3Aview
[11]: /fr/watchdog/#overview
[12]: https://app.datadoghq.com/watchdog
[13]: https://app.datadoghq.com/rum/error-tracking
[14]: /fr/dashboards/graph_insights/watchdog_explains
[15]: https://app.datadoghq.com/synthetics/explorer