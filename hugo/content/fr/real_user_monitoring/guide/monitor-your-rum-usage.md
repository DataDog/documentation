---
description: Apprenez à surveiller votre utilisation de RUM et à recevoir des alertes
  en cas de pics inattendus ou à l'approche de seuils.
further_reading:
- link: /real_user_monitoring/
  tag: Documentation
  text: En savoir plus sur le Real User Monitoring
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Apprenez à interroger les événements RUM
- link: /monitors/
  tag: Documentation
  text: En savoir plus sur les monitors
title: Surveiller votre utilisation de RUM
---
## Présentation {#overview}

L'objectif de ce guide est d'expliquer comment surveiller votre utilisation de RUM avec :

- La métrique d'utilisation estimée RUM
- Les événements RUM stockés dans votre compte

Ce guide explique comment suivre le nombre de sessions RUM facturées selon un SKU ou une application spécifique, recevoir des alertes en cas de pics de trafic attendus et être alerté lorsque vous approchez d'un seuil de budget pour vos sessions.

## Métriques d'utilisation RUM {#rum-usage-metrics}

Cette métrique est gratuite et disponible pendant 15 mois.

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/estimated-usage-metric-details.png" alt="Panneau latéral des détails des métriques d'utilisation estimées" style="width:90%" >}}

Par défaut, vous pouvez utiliser la `datadog.estimated_usage.rum.sessions` [métrique][1] RUM pour suivre le nombre de sessions utilisateur avec les informations suivantes :

- ID de l'application : Identifie l'application disponible sur la page {{< ui >}}Application Overview{{< /ui >}}
- Service : Périmètre au sein d'une application RUM appartenant à une équipe donnée.
- Source : Langage de programmation ou framework avec lequel elle est construite. 
- SKU : Plan payant selon lequel la session est facturée.

### Suivre le nombre de sessions pour une application {#track-count-of-sessions-for-an-application}

Pour suivre le nombre de sessions générées par une application RUM, accédez à la [Dashboard List][2] et sélectionnez un dashboard pour suivre la tendance de votre utilisation de RUM.

1. Cliquez sur {{< ui >}}\+ Add Widgets{{< /ui >}} pour ouvrir le panneau latéral des widgets et applications.
2. Sélectionnez {{< ui >}}Timeseries{{< /ui >}} sous {{< ui >}}Graphs{{< /ui >}}.
3. Dans la section {{< ui >}}Graph your data{{< /ui >}}, sélectionnez {{< ui >}}Metrics{{< /ui >}} et `datadog.estimated_usage.rum.sessions` dans les menus déroulants.
4. Dans la clause `from`, sélectionnez l'ID de l'application que vous souhaitez suivre. L'ID de l'application RUM est disponible sur sa page {{< ui >}}Application Overview{{< /ui >}}. 
5. Définissez vos préférences d'affichage et saisissez un nom pour votre graphique.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.

### Suivre le nombre de sessions facturées selon un SKU {#track-count-of-sessions-priced-under-a-sku}

Pour suivre le nombre de sessions facturées selon un SKU RUM donné, accédez à la [Dashboard List][2] et sélectionnez un dashboard pour suivre l’évolution de votre utilisation de RUM.

1. Cliquez sur {{< ui >}}\+ Add Widgets{{< /ui >}} pour ouvrir le panneau latéral des widgets et des applications.
2. Sélectionnez {{< ui >}}Timeseries{{< /ui >}} sous {{< ui >}}Graphs{{< /ui >}}.
3. Dans la section {{< ui >}}Graph your data{{< /ui >}}, sélectionnez {{< ui >}}Metrics{{< /ui >}} et `datadog.estimated_usage.rum.sessions` dans les menus déroulants.
4. Dans la clause `sum`, sélectionnez le tag `sku` dans le menu déroulant. 
5. Définissez vos préférences d'affichage et saisissez un nom pour votre graphique.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Alerter en cas de pics inattendus {#alert-on-unexpected-spikes}

Vous pouvez utiliser la métrique RUM dans des [moniteurs de détection d'anomalies][3].

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notification.png" alt="Exemple de message de notification dans le moniteur d'anomalies" style="width:90%" >}}

Pour créer un moniteur de détection d'anomalies afin d'être alerté en cas de pics inattendus du nombre de sessions :

1. Accédez à la page {{< ui >}}Application Overview{{< /ui >}} de votre application RUM et copiez l'ID de l'application.
2. [Créez un moniteur d'anomalies][4].
3. Sélectionnez la métrique `datadog.estimated_usage.rum.sessions` dans le menu déroulant.
4. Dans la clause `from`, saisissez le `application.id` pour être averti si votre application RUM connaît un pic de trafic ou cesse d'envoyer des événements.
5. Définissez la condition d'alerte selon votre cas d'utilisation, par exemple une fenêtre d'évaluation ou le nombre de fois où la valeur sort de la plage attendue.
6. Définissez le message de notification avec des instructions exploitables.

   Cet exemple de message de notification contient des liens contextuels :

   ```
   An unexpected amount of sessions has been captured for application.id {{application.id}}.

   1. [Vérifiez le nombre de sessions dans le RUM Explorer pour cette application](https://app.datadoghq.com/rum/explorer?query=%40type%3Asession%20%40application.id%{{application.id}}&viz=timeseries&from_ts=1649824870521&to_ts=1649828470521&live=true).
   2. [Déterminez si ce nombre de sessions est inattendu dans une zone géographique ou sur un appareil spécifique à l'aide du moteur de requête](https://docs.datadoghq.com/fr/real_user_monitoring/investigate_problems/explore_retained_data/group/).
   ```

7. Set permissions and notification settings for this monitor.
8. Click {{< ui >}}Create{{< /ui >}}.

## Monitor RUM sessions with a fixed threshold 

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notifications-warning-rate.png" alt="Exemple de message de notification avec des taux d'avertissement dans le moniteur d'anomalies" style="width:90%" >}}

Pour créer un moniteur de détection d'anomalies afin d'être alerté lorsque le nombre de sessions augmente de manière inattendue et approche d'un seuil :

1. Accédez à la vue [Datadog RUM Explorer][5].
2. Créez une requête de recherche qui représente le volume à surveiller. Pour surveiller toutes les sessions utilisateur, laissez la requête vide.
3. Cliquez sur {{< ui >}}Export to monitor{{< /ui >}}.
4. Définissez le taux à utiliser comme `warning` ou `error`.
5. Rédigez un message de notification précis.

   Cet exemple de message de notification contient des instructions exploitables :

   ```
   Shopist.io is sending too many user sessions. Go to the application's codebase and decrease the sample rate. Here is the (documentation)[https://docs.datadoghq.com/real_user_monitoring/guide/sampling-browser-plans] for how to do so.

   {{#is_warning}}@slack-Shopist-alerts {{/is_warning}}

   {{#is_alert}}@pagerduty-shopist{{/is_alert}}
   ```

6. Set permissions and notification settings for this monitor.
7. Click {{< ui >}}Create{{< /ui >}}.

You are notified about the amount of sessions captured in any scope (such as the `application.id`, `geography`, `device`, and more) for your application.

## Further Reading 

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/billing/usage_metrics/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /fr/monitors/types/anomaly/
[4]: https://app.datadoghq.com/monitors/create/anomaly
[5]: https://app.datadoghq.com/rum/explorer?query=%40type%3Asession