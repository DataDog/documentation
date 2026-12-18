---
aliases:
- /fr/monitors/monitor_types/real_user_monitoring
- /fr/monitors/create/types/real_user_monitoring/
description: Surveillez les performances et les erreurs des applications web et mobiles
  du point de vue des utilisateurs réels à l'aide des données RUM pour améliorer l'expérience
  client.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Explorer vos données RUM
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications de vos monitors
- link: /monitors/downtimes/
  tag: Documentation
  text: Planifier un downtime pour désactiver un monitor
- link: /monitors/status/
  tag: Documentation
  text: Vérifier le statut de votre monitor
title: Real User Monitoring Monitor
---
## Présentation {#overview}

Le [Real User Monitoring (RUM)][1] de Datadog offre une visibilité en temps réel sur l'activité individuelle des utilisateurs pour les applications web et mobiles. Il répond aux cas d'utilisation liés au suivi des performances, à la gestion des erreurs, à l'analytique et au support. Avec [RUM without Limits™][8], vous pouvez utiliser des monitors basés sur des métriques pour être alerté sur l'intégralité de votre trafic non échantillonné, avec 15 mois de données pour alimenter des conditions d'alerte avancées telles que la détection d'anomalies.

Une fois que vous avez activé RUM pour votre organisation, vous pouvez créer un monitor RUM pour être alerté lorsqu'un type d'événement RUM spécifique dépasse un seuil prédéfini sur une période donnée.

## Créer un monitor RUM {#create-a-rum-monitor}

Pour créer un monitor RUM dans Datadog, accédez d'abord à {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > [{{< ui >}}Real User Monitoring{{< /ui >}}][2].

<div class="alert alert-info">Il existe une limite par défaut de 1 000 monitors RUM par compte. Si vous atteignez cette limite, envisagez d'utiliser des <a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">multi alerts</a> ou de <a href="/help/">Contact Support</a>.</div>

Ensuite, choisissez l'une des méthodes suivantes pour créer votre monitor :

- {{< ui >}}Start with a template{{< /ui >}} : Datadog fournit plusieurs modèles prédéfinis pour les scénarios de monitoring RUM courants tels que les taux d'erreur, les indicateurs clés de performance ou les vérifications de disponibilité. Parcourez la [galerie de modèles complète][9] pour commencer.
- {{< ui >}}Build a custom monitor{{< /ui >}} : Choisissez parmi des métriques prêtes à l'emploi ou des métriques personnalisées, puis définissez le périmètre de surveillance pour votre application, des pages spécifiques ou des vues.

### Définissez la requête de recherche {#define-the-search-query}

À mesure que vous élargissez vos filtres de recherche, le graphique situé au-dessus de la barre de recherche se met à jour.

1. Construisez une requête de recherche en utilisant la même logique qu'une [recherche dans RUM Explorer][3].
2. Choisissez de surveiller sur la base des [métriques sur l'ensemble du trafic ou des événements conservés][10].
3. Choisissez de surveiller sur la base d'un nombre d'événements RUM, d'une [facette][4] ou d'une [mesure][5].
    * {{< ui >}}Monitor over a RUM event count{{< /ui >}} : Utilisez la barre de recherche (facultatif) et ne sélectionnez **pas** de facette ou de mesure. Datadog évalue le nombre d'événements RUM sur une période sélectionnée, puis le compare aux conditions de seuil.
    * {{< ui >}}Monitor over a facet{{< /ui >}} : si vous sélectionnez une [facette][4], le monitor émet une alerte sur le {{< ui >}}Unique value count{{< /ui >}} de la facette.
    * {{< ui >}}Monitor over measure{{< /ui >}} : si vous sélectionnez une [mesure][5], le monitor émet une alerte sur la valeur numérique de la facette RUM (similaire à un monitor de métrique). Sélectionnez un type d'agrégation (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` ou `max`).
4. Groupez les événements RUM par plusieurs dimensions (facultatif) :
  Tous les événements RUM correspondant à la requête sont agrégés en groupes basés sur la valeur d'un maximum de quatre facettes. Lorsque plusieurs dimensions sont présentes, les valeurs principales sont déterminées selon la première dimension, puis selon la deuxième dimension parmi les valeurs principales de la première, et ainsi de suite jusqu'à la dernière dimension. La limite des dimensions dépend du nombre total de dimensions :
   * **1 facette** : 1000 valeurs principales
   * **2 facettes** : 30 valeurs principales par facette (au maximum 900 groupes)
   * **3 facettes** : 10 valeurs principales par facette (1000 groupes au maximum)
   * **4 facettes** : 5 valeurs principales par facette (625 groupes au maximum)

5. Ajoutez plusieurs requêtes et appliquez des formules et des fonctions (facultatif) :

    * **Multiple queries** : cliquez sur {{< ui >}}Add Query{{< /ui >}} pour analyser plusieurs ensembles différents de données RUM les uns par rapport aux autres.
    * **Formulas and functions** : après avoir ajouté les requêtes de votre choix, cliquez sur l'icône {{< ui >}}Add Function{{< /ui >}} pour ajouter un calcul mathématique. L'exemple ci-dessous calcule le taux d'erreur sur une page de panier en utilisant la formule `(a/b)*100`.

   {{< img src="monitors/monitor_types/rum/rum_multiple_queries_3.png" alt="Un monitor configuré pour alerter sur le taux d'erreur d'une page de panier. Ce monitor comporte deux requêtes (a et b) et contient une formule : (a/b)*100." style="width:80%;" >}}

   Vous pouvez éventuellement ajouter un [planning personnalisé][12] pour définir une heure d'évaluation spécifique et contrôler la fréquence d'évaluation de votre monitor.

### Définissez les conditions d'alerte {#set-alert-conditions}

Une alerte est déclenchée lorsqu'une métrique dépasse un seuil.

* Se déclenche lorsque la métrique est `above`, `above or equal to`, `below` ou `below or equal to`.
* Le seuil au cours des `5 minutes`, `15 minutes`, `1 hour` ou `custom` derniers pour définir une valeur comprise entre 5 minutes et 48 heures.
* Seuil d'alerte `<NUMBER>`.
* Seuil d'avertissement `<NUMBER>`.

#### Alertes en cas d'absence de données ou de valeur inférieure au seuil {#no-data-and-below-alerts}

Pour recevoir une notification lorsqu'une application a cessé d'envoyer des événements RUM, définissez la condition sur `below 1`. Ceci notifie lorsqu'aucun événement RUM ne correspond à la requête du monitor dans un laps de temps donné pour tous les groupes agrégés.

Lors de la division du monitor par n'importe quelle dimension (tag ou facette) et de l'utilisation d'une condition `below`, l'alerte est déclenchée **si et seulement si** il existe des événements RUM pour un groupe donné et que leur nombre est inférieur au seuil, ou s'il n'y a aucun événement RUM pour **tous** les groupes.

#### Exemples d'Alerting {#alerting-examples}

Par exemple, ce monitor se déclenche si et seulement si aucune application ne reçoit d'événements RUM :

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_application_id-1.png" alt="La page de configuration du monitor avec la requête de recherche laissée vide, définie sur le nombre total d'événements RUM et regroupée par @application.id sur les 5 dernières minutes. La section Set alert conditions est configurée pour déclencher une alerte lorsque la valeur est inférieure au seuil de 1 et pour considérer la valeur comme nulle si des données sont manquantes pendant plus de 5 minutes" style="width:70%;" >}}

Ce monitor se déclenche s'il n'y a aucun événement RUM pour l'application `Shop.ist` :

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_shopist-1.png" alt="La page de configuration du monitor avec Application Id:Shopist saisie dans la requête de recherche, définie sur le nombre total d'événements RUM correspondant à cette application sur les 5 dernières minutes. La section Set alert conditions est configurée pour déclencher une alerte lorsque la valeur est inférieure au seuil de 1 et pour considérer la valeur comme nulle si des données sont manquantes pendant plus de 5 minutes" style="width:70%;" >}}

#### Conditions d'alerte avancées {#advanced-alert-conditions}

Pour plus d'informations sur les options d'alerte avancées telles que le délai d'évaluation, consultez [Configurer des monitors][6].

### Notifications {#notifications}

Pour plus d'informations sur la section {{< ui >}}Configure notifications and automations{{< /ui >}}, consultez [Notifications][7].

### Autorisations et notifications d'audit {#permissions-and-audit-notifications}

Pour plus d'informations sur la section {{< ui >}}Define permissions and audit notifications{{< /ui >}}, consultez [Autorisations][11].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/
[4]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/?tab=facets#setup-facets-measures
[5]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/?tab=measures#setup-facets-measures
[6]: /fr/monitors/configuration/#advanced-alert-conditions
[7]: /fr/monitors/notify/
[8]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[9]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[10]: /fr/real_user_monitoring/guide/alerting-with-rum/#choosing-between-monitoring-metrics-and-events
[11]: /fr/monitors/configuration/?tab=evaluateddata#permissions
[12]: /fr/monitors/guide/custom_schedules/?tab=day