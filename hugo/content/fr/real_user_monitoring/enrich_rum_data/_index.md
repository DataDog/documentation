---
description: Ajoutez un contexte et des attributs personnalisés à vos événements RUM
  pour filtrer et regrouper les comportements observés des utilisateurs en fonction
  d'informations au niveau du code.
further_reading:
- link: /real_user_monitoring/setup/data_collected/
  tag: Documentation
  text: Données collectées par les SDK RUM
title: Enrichir les données RUM
---
## Présentation {#overview}

Les SDK RUM collectent automatiquement des événements tels que les vues, les actions, les erreurs et les requêtes réseau. Ajoutez un contexte personnalisé pour filtrer et regrouper ces événements en fonction d'informations propres à votre application, telles que le type de forfait, l'utilisateur ou le service backend.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/add_custom_context/" >}}
    <h3>Add Custom Context</h3>
    Add custom attributes to your RUM events.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_user_ids/" >}}
    <h3>Track Users and Accounts</h3>
    Add user and account information to your RUM sessions.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/" >}}
    <h3>Modify or Drop RUM Events Client-Side</h3>
    Modify attributes on RUM events or drop them entirely before they're sent to Datadog.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/" >}}
    <h3>Track Navigation Across Web Views</h3>
    Track users across web and native components in hybrid mobile applications.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/" >}}
    <h3>Track Frontend-to-Backend Traces</h3>
    Connect frontend RUM data with backend APM traces for end-to-end visibility.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/" >}}
    <h3>Collect Frontend Profiles</h3>
    Use profiling with RUM to understand application performance issues affecting user experience.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_feature_flags/" >}}
    <h3>Track Feature Flags</h3>
    Track feature flag usage and performance impact in RUM to maintain release safety.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/define_view_owners/" >}}
    <h3>Define View Owners</h3>
    Use view-based ownership to filter event data for views your team owns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/enable_geoip_enrichment/" >}}
    <h3>Enable GeoIP Enrichment</h3>
    Control whether Datadog collects client IP and geolocation data for RUM events.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}