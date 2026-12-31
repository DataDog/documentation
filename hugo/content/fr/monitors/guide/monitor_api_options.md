---
description: Référence complète des options de configuration de l'API des moniteurs,
  notamment les paramètres courants, les autorisations, les alertes d'anomalie et
  les alertes de métrique.
title: Options de l'API des moniteurs
---
Ce guide décrit les options disponibles lors de la configuration des moniteurs via la [Monitors API][7]. Il couvre les options qui: 
- Sont communes à tous les types de moniteurs.
- Contrôlent les autorisations de modification.
- S'appliquent uniquement à des types de moniteurs spécifiques, tels que les moniteurs de métrique, d'anomalie, de logs, de vérification de service et de test Synthetic.

## Options courantes {#common-options}

`silenced`
: **Obsolète**: Reflète uniquement les périodes d'indisponibilité v1. Utilisez plutôt la [Downtimes API][6].<br>
**Par défaut**: `null`<br>
Dictionnaire associant des étendues à des horodatages, ou `null` pour désactiver indéfiniment.

  **Exemple**: `{'*': null}` désactive tout ; `{'role:db': 1412798116}` désactive `role:db` jusqu'à cet horodatage.

`new_host_delay`
: **Obsolète**: Utilisez `new_group_delay` à la place.<br>
**Par défaut**: `300`<br>
Temps (en secondes) accordé à un host pour démarrer avant l'évaluation des résultats du moniteur.

`new_group_delay`
: **Par défaut**: `60`<br>
Délai (en secondes) avant de déclencher une alerte pour les nouveaux groupes, afin que les nouvelles applications ou les nouveaux conteneurs aient le temps de démarrer. Entier non négatif. Empêche les alertes sur les valeurs de regroupement nouvellement créées, comme les conteneurs qui provoquent un pic de CPU au démarrage.

`notify_no_data`
: **Par défaut**: `false`<br>
Booléen indiquant si le moniteur envoie une notification lorsque les données cessent d'être transmises.

`no_data_timeframe`
: **Par défaut**: `null`<br>
Délai en minutes avant que le moniteur envoie une notification après l'arrêt de la transmission des données.<br>
Recommandation : deux fois la période du moniteur pour les alertes de requête, ou 2 minutes pour les vérifications de service.

`timeout_h`
: **Par défaut** : `null`<br>
Nombre d'heures sans données avant que le moniteur ne repasse automatiquement de l'état déclenché à l'état résolu.<br>
Plage : 0-24.

`renotify_interval`
: **Par défaut** : `null`<br>
Nombre de minutes après la dernière notification avant que le moniteur n'en envoie une nouvelle s'il n'est pas résolu.

`renotify_statuses`
: **Par défaut** : `null`<br>
Statuts qui déclenchent une nouvelle notification. La valeur par défaut est `alert` et `no data` lorsque `renotify_interval` est défini.

`renotify_occurrences`
: **Par défaut** : `null`<br>
Nombre de nouvelles notifications à envoyer au `renotify_interval`.<br>
Nécessite `renotify_interval`.

`escalation_message`
: **Par défaut** : `null`<br>
Message à inclure dans une nouvelle notification. Prend en charge `@username`.<br>
Nécessite `renotify_interval`.

`notify_audit`
: **Par défaut** : `false`<br>
Booléen indiquant si les utilisateurs mentionnés sont avertis des modifications apportées au moniteur.

`notify_by`
: **Par défaut** : `null`<br>
Tags qui contrôlent la granularité des alertes pour les moniteurs groupés. Doit être un sous-ensemble des tags de regroupement de la requête. Définissez sur `["*"]` pour notifier en tant qu'alerte simple.

`notification_preset_name`
: **Par défaut** : `show_all`<br>
Contrôle la quantité de contenu supplémentaire, comme la requête ou les identifiants des destinataires des notifications, qui apparaît dans la notification. L'un des éléments suivants : `show_all`, `hide_query`, `hide_handles`, `hide_all`, `hide_query_and_handles`, `show_only_snapshot`, `hide_handles_and_footer`.

`include_tags`
: **Par défaut** : `true`<br>
Un booléen indiquant si les notifications incluent les tags déclencheurs dans le titre.<br>
**Exemple** : `true` donne `[Triggered on {host:h1}] Monitor Title` ; `false` donne `[Triggered] Monitor Title`.

`evaluation_delay`
: **Par défaut** : `null`<br>
Délai (en secondes) avant l'évaluation. Utile pour les sources de données alimentées a posteriori, telles qu'AWS CloudWatch. Disponible sur la plupart des types de moniteurs ; non pris en charge sur les moniteurs SLO en dehors des alertes de taux de consommation.

## Options d'autorisations {#permissions-options}

`restricted_roles`
: Un tableau listant les UUID des rôles autorisés à modifier le moniteur. La modification d'un moniteur inclut les mises à jour de sa configuration, sa suppression et la désactivation de ses notifications pendant la durée souhaitée. Récupérez les UUID des rôles depuis la [Roles API][1].

**Remarque** : Vous pouvez également définir des autorisations pour les moniteurs selon les [Teams][4] et les utilisateurs, en plus des rôles, à l'aide des [Restriction Policies][5]. Pour plus d'informations sur la restriction des autorisations relatives aux moniteurs, consultez le [guide dédié][2].

## Options par type de moniteur {#options-by-monitor-type}

{{% collapse-content title="Options d'anomalie" level="h3" %}}

_Ces options s'appliquent uniquement aux moniteurs d'anomalies et sont ignorées pour les autres types de moniteurs._

`threshold_windows`
: Un dictionnaire contenant `recovery_window` et `trigger_window`.

  - `recovery_window` : durée pendant laquelle une métrique anormale doit redevenir normale avant que l'alerte ne soit rétablie.
  - `trigger_window` : durée pendant laquelle une métrique doit être anormale avant qu'une alerte ne se déclenche.

  **Exemple** : `{'threshold_windows': {'recovery_window': 'last_15m', 'trigger_window': 'last_15m'}}`

{{% /collapse-content %}}

{{% collapse-content title="Options d'alerte de métrique" level="h3" %}}

_Ces options s'appliquent uniquement aux alertes de métrique._

`thresholds`
: Un dictionnaire de seuils par type de seuil. Il existe deux types de seuils pour les alertes de métrique: *critical* et *warning*. Le seuil *critical* est défini dans la requête, mais peut également être spécifié dans cette option. Le seuil *warning* ne peut être spécifié qu'avec l'option thresholds. Si vous souhaitez utiliser des [seuils de rétablissement][3] pour votre moniteur, utilisez les attributs `critical_recovery` et `warning_recovery`.

  **Exemple** : `{'critical': 90, 'warning': 80,  'critical_recovery': 70, 'warning_recovery': 50}`

`require_full_window`
: **Par défaut** : `false`<br>
Un booléen indiquant si ce moniteur nécessite une fenêtre complète de données avant d'être évalué. Datadog recommande de définir ceci sur `false` pour les métriques éparses ; sinon, certaines évaluations sont ignorées.

{{% /collapse-content %}}

{{% collapse-content title="Options de vérification de service" level="h3" %}}

_Ces options s'appliquent uniquement aux vérifications de service et sont ignorées pour les autres types de moniteurs._

`thresholds`
: Un dictionnaire de seuils par statut. Comme les vérifications de service peuvent avoir plusieurs seuils, ils ne sont pas définis directement dans la requête.

  **Exemple** : `{'ok': 1, 'critical': 1, 'warning': 1}`

{{% /collapse-content %}}

{{% collapse-content title="Options d'alerte de logs" level="h3" %}}

_Ces options s'appliquent uniquement aux alertes de logs._

`aggregation`
: Un dictionnaire de `type`, `metric` et `groupBy`.

  **Exemple**: `{"metric": "count","type": "count","groupBy": "core_service"}`

  - `type` : trois types sont pris en charge : `count`, `cardinality` et `avg`.
  - `metric` : pour `cardinality`, utilisez le nom de la facette. Pour `avg`, utilisez le nom de la métrique. Pour `count`, mettez `count` comme métrique.
  - `groupBy` : nom de la facette sur laquelle vous souhaitez effectuer le regroupement.

`enable_logs_sample`
: **Par défaut** : `false`<br>
Un booléen pour ajouter des échantillons ou des valeurs au message de notification.

{{% /collapse-content %}}

{{% collapse-content title="Options de moniteur de test Synthetic" level="h3" %}}

_Ces options s'appliquent uniquement aux moniteurs de test Synthetic._

`min_failure_duration`
: **Par défaut**: `0`<br>
Durée, en secondes, pendant laquelle un test doit être en échec avant d'alerter. Maximum : `7200`.

`min_location_failed`
: **Par défaut** : `1`<br>
Nombre minimal d'emplacements de test devant être en échec simultanément pendant la fenêtre `min_failure_duration` avant l'envoi d'une alerte. Utilisé avec `min_failure_duration` dans le cadre des règles d'alerte avancées.

{{% /collapse-content %}}

{{% collapse-content title="Options pour les moniteurs APM Trace Analytics, Audit Trail, CI, Error Tracking, Event, Logs et RUM" level="h3" %}}

_Ces options s'appliquent uniquement aux types de moniteurs listés dans le titre de cette section._

`thresholds`
: Un dictionnaire de seuils par type de seuil: `critical`, `warning`, `critical_recovery` et `warning_recovery`. *Critical* est défini dans la requête, mais peut également être spécifié dans cette option. Pour utiliser des [seuils de récupération][3] pour votre moniteur, définissez `critical_recovery` et `warning_recovery`.

  **Exemple**: `{'critical': 100, 'warning': 80, 'critical_recovery': 70, 'warning_recovery': 50}`

`group_retention_duration`
: La durée après laquelle les groupes dont les données sont manquantes sont supprimés de l'état du moniteur. Minimum : une heure. Maximum : 72 heures.

  **Exemples de valeurs** : `60m`, `1h`, `2d`.

`on_missing_data`
: Contrôle le comportement des groupes ou des moniteurs lorsqu'une évaluation ne renvoie aucun point de données. Le comportement par défaut dépend du type de requête : les moniteurs utilisant une requête de comptage traitent une évaluation vide comme `0` et la comparent aux conditions de seuil, et les moniteurs utilisant un autre type de requête, tel que jauge, mesure ou taux, affichent le dernier état connu. L'un de `default`, `show_no_data`, `show_and_notify_no_data` ou `resolve`.

`enable_samples`
: Booléen permettant d'envoyer une liste d'échantillons lorsque le moniteur se déclenche. Uniquement disponible pour les moniteurs CI Test et CI Pipeline.

{{% /collapse-content %}}

[1]: /fr/api/latest/roles/
[2]: /fr/monitors/guide/how-to-set-up-rbac-for-monitors/
[3]: /fr/monitors/guide/recovery-thresholds/
[4]: /fr/account_management/teams/
[5]: /fr/api/latest/restriction-policies/
[6]: /fr/api/latest/downtimes/
[7]: /fr/api/latest/monitors/