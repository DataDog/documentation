---
aliases:
- /fr/guides/eventcorrelation/
- /fr/guides/markdown/
- /fr/service_management/events/
further_reading:
- link: /api/latest/events/
  tag: Documentation
  text: API Événements de Datadog
- link: /events/guides/recommended_event_tags/
  tag: Documentation
  text: Bonnes pratiques pour l'étiquetage des événements
- link: https://www.datadoghq.com/blog/identify-sensitive-data-leakage-in-apm-rum-with-sensitive-data-scanner/
  tag: Blog
  text: Identifier et masquer les données sensibles dans les événements avec le Sensitive
    Data Scanner
- link: https://app.datadoghq.com/event/settings/quick-start
  tag: App
  text: Guide de démarrage rapide
- link: https://www.datadoghq.com/blog/datadog-event-management
  tag: Blog
  text: Agrégez, corrélez et agissez sur les alertes plus rapidement grâce à Event
    Management propulsée par AIOps.
- link: https://www.datadoghq.com/blog/datadog-service-management/
  tag: Blog
  text: Assurez une haute disponibilité des services avec Datadog Service Management
title: Event Management
---
{{< img src="events/correlation/event_management.png" alt="Qu'est-ce que l'Event Management" style="width:100%;" >}}

## Présentation {#overview}

Ingérez, enrichissez, normalisez et corrélez vos événements depuis n'importe quelle source pour obtenir des informations exploitables. Datadog crée automatiquement des événements à partir de divers produits, notamment les monitors, Watchdog et Error Tracking. Vous pouvez également suivre les événements générés par l'Agent et les intégrations installées. Event Management peut également ingérer des événements provenant de n'importe quelle source, y compris les événements d'alerte de tiers, les demandes de changement, les déploiements et les changements de configuration.

Plus de 100 intégrations Datadog prennent en charge la collecte d'événements, notamment [Kubernetes][1], [Docker][2], [Jenkins][3], [Chef][4], [Puppet][5], [Amazon ECS][6] ou [Autoscaling][7], [Sentry][8] et [Nagios][9].

<div class="alert alert-tip">Pour ouvrir la page Event Management depuis la recherche globale de Datadog, appuyez sur <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> et recherchez <code>event explorer</code>.</div>

**Mise à jour des événements de monitor Datadog `aggregation_key` à partir du 1er mars 2025 :** La clé des événements de monitor Datadog `aggregation_key` est propre à chaque Monitor ID. À partir du 1er mars, cette clé inclura également le Monitor Group, ce qui la rendra unique pour chaque combinaison *Monitor ID et Monitor Group*. Si vous utilisez les événements de monitor `aggregation_key` dans des requêtes de dashboards ou dans l'API Events, vous devez migrer vers `@monitor.id`. Contactez le [support][10] si vous avez des questions.

## Composants {#components}

{{< whatsnext desc="Fonctionnalités d'Event Management :">}}
    {{< nextlink href="/events/ingest/" >}}<u>Ingérer des événements</u> - Apprenez à envoyer des événements à Datadog{{< /nextlink >}}
     {{< nextlink href="/events/triage_inbox" >}}<u>Triage Inbox</u> - Triez, enquêtez, collaborez et résolvez des incidents{{< /nextlink >}}
     {{< nextlink href="/events/pipelines_and_processors/">}}<u>Pipelines et processeurs</u> - Enrichissez et normalisez vos événements{{< /nextlink >}}
    {{< nextlink href="/events/explorer/" >}}<u>Events Explorer</u> - Affichez, recherchez et envoyez des notifications à partir des événements arrivant dans Datadog{{< /nextlink >}}
    {{< nextlink href="/events/guides/usage/" >}}<u>Utilisation des événements</u> - Analysez, enquêtez et surveillez les événements {{< /nextlink >}}
    {{< nextlink href="/events/correlation/" >}}<u>Corrélation</u> - réduisez la fatigue liée aux alertes et le nombre de tickets/notifications que vous recevez {{< /nextlink >}}

{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/kubernetes/#event-collection
[2]: /fr/agent/docker/#events
[3]: /fr/integrations/jenkins/#events
[4]: /fr/integrations/chef/#report-handler
[5]: /fr/integrations/puppet/#events
[6]: /fr/integrations/amazon_ecs/#events
[7]: /fr/integrations/amazon_auto_scaling/#events
[8]: /fr/integrations/sentry/
[9]: /fr/integrations/nagios/#events
[10]: /fr/help/