---
disable_toc: false
further_reading:
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: Documentation
  text: Connecter RUM et APM
- link: /standard-attributes/
  tag: Documentation
  text: Attributs standard
- link: /product_analytics/profiles/
  tag: Documentation
  text: Profils utilisateur et compte
title: Définition et interrogation des informations utilisateur et compte dans les
  traces
---
## Présentation {#overview}

La visibilité sur les utilisateurs et les comptes dans l'APM vous permet de déterminer quels utilisateurs sont touchés par des problèmes de performance ou des erreurs. Les informations utilisateur et compte sont affichées dans les [problèmes d'Error Tracking][9].

En taguant les traces avec des identifiants utilisateur et compte, vous pouvez :
- Suivre les utilisateurs touchés par des erreurs backend ou des problèmes de latence.
- Analyser les performances par segments utilisateur ou compte.
- Surveiller les comportements spécifiques aux utilisateurs dans vos systèmes distribués.

## Taguer les informations utilisateur et compte dans les spans {#tag-user-and-account-information-in-spans}

### Depuis RUM {#from-rum}

Si vous collectez déjà des données Real User Monitoring, vous pouvez propager les informations utilisateur et compte depuis vos applications pour navigateur ou vos applications mobiles vers vos traces backend :

1. Définissez les informations utilisateur et compte à l'aide des API [`datadogRum.setUser()`][1] et [`datadogRum.setAccount()`][2] dans votre application Web.

2. Activez la propagation des traces en configurant `allowedTracingUrls` lors de l'initialisation de votre SDK RUM. Consultez [Connecter RUM et les traces][3] pour obtenir des instructions de configuration détaillées. De plus, définissez `propagateTraceBaggage` sur `true` pour propager automatiquement le contexte utilisateur et compte dans le [baggage][10] vers les traces backend, parallèlement au contexte de trace.

Les informations utilisateur et compte sont automatiquement remappées dans le backend vers les [attributs standard `usr.id` et `account.id`][4], ce qui les rend cohérentes sur toutes vos traces. Les attributs standard vous permettent de filtrer et de rechercher vos données de trace de manière cohérente sur tous vos services.

### Depuis les SDK Datadog {#from-datadog-sdks}

Pour les services backend ou les applications sans RUM, vous pouvez taguer directement les spans à l'aide des SDK Datadog :

1. Utilisez l'[API de tags des spans][5] (`set_tag`, `SetTag` ou `setTag` selon votre langage) pour ajouter les attributs `usr.id` et `account.id` à vos spans.

2. Pour propager les informations utilisateur et compte au-delà des limites de service, utilisez la [propagation du contexte de trace avec baggage][6].

**Exemple (Python) :**

```python
from ddtrace import tracer

# Tag the span with user and account information
span = tracer.current_root_span()
span.set_tag("usr.id", "user_123")
span.set_tag("account.id", "account_456")

# Set baggage to propagate across service boundaries
span.context.set_baggage_item("user.id", "user_123")
span.context.set_baggage_item("account.id", "account_456")
```

**Remarque** : lors de la propagation des informations utilisateur et compte via baggage, ces informations ne sont taguées que sur les [spans d'entrée de service][11]. Cela signifie que les attributs `usr.id` et `account.id` apparaissent sur le premier span de chaque service dans votre trace distribuée.

## Interroger les données de trace avec les informations utilisateur et compte {#query-trace-data-with-user-and-account-information}

Taguer les spans avec des identifiants utilisateur et compte permet d'analyser les effets des erreurs backend et de la latence sur les utilisateurs finaux.

<div class="alert alert-info">
Enrichissez votre analyse des traces en interrogeant les données de span à l'aide des attributs des <a href="/product_analytics/profiles/">profils utilisateur et compte de Product Analytics</a>. Pour exprimer votre intérêt pour cette fonctionnalité à venir, <a href="/help/">contactez le support</a>.
</div>

#### Filtrer les traces par utilisateur ou compte dans le Trace Explorer APM {#filter-traces-by-user-or-account-in-the-apm-trace-explorer}

Interrogez les traces en utilisant les attributs `usr.id` ou `account.id` :

- Recherchez toutes les traces d'un utilisateur ou d'un compte spécifique : `@usr.id:user_123` ou `@account.id:account_456`.
- Combinez avec d'autres filtres : `@usr.id:user_123 service:checkout status:error`.

Cela vous permet d'enquêter sur les problèmes affectant des utilisateurs ou des comptes spécifiques et de comprendre leur expérience de bout en bout dans votre système distribué.

#### Identifier les utilisateurs ou les comptes les plus touchés par les erreurs ou la latence {#identify-which-users-or-accounts-are-most-affected-by-errors-or-latency}

Analysez les modèles d'erreurs et les problèmes de latence au sein de votre base d'utilisateurs pour hiérarchiser les correctifs en fonction de leur impact sur l'activité :

- Utilisez [Tag Analysis][17] pour identifier les utilisateurs ou les comptes affectés de manière disproportionnée par des erreurs ou une latence élevée sur les services backend.
- [Groupez les requêtes][18] par `usr.id` ou `account.id` pour analyser les taux d'erreur ou les percentiles de latence par utilisateur ou compte.
- Consultez directement l'impact sur les utilisateurs et les comptes dans les [problèmes d'Error Tracking][9] pour comprendre le périmètre des problèmes en production.

Cela vous aide à hiérarchiser la réponse aux incidents en fonction du nombre d'utilisateurs affectés ou de l'importance des comptes concernés.

#### Créer des moniteurs et des alertes basés sur des segments d'utilisateurs ou de comptes {#create-monitors-and-alerts-based-on-user-or-account-segments}

Configurez des [moniteurs APM][19] qui vous alertent lorsque des segments d'utilisateurs spécifiques subissent une dégradation des performances :

- Créez des moniteurs de taux d'erreur filtrés par niveaux de compte premium : `@account.id:premium_* status:error`.
- Faites-vous alerter en cas de pics de latence pour les utilisateurs critiques : `@usr.id:vip_user_* @duration:>5s`.
- Surveillez la conformité aux SLA pour les comptes entreprise en configurant des moniteurs sur des ID de compte spécifiques.

Cela permet une surveillance proactive et garantit une intervention rapide lorsque des utilisateurs ou des comptes de grande valeur rencontrent des problèmes.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[2]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-account-information
[3]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /fr/standard-attributes/?search=usr.id
[5]: /fr/tracing/trace_collection/custom_instrumentation/
[6]: /fr/tracing/trace_collection/trace_context_propagation/#baggage
[7]: /fr/product_analytics/profiles/
[9]: /fr/error_tracking/explorer/
[10]: /fr/tracing/glossary/#baggage
[11]: /fr/glossary/#service-entry-span
[12]: /fr/help/
[13]: /fr/tracing/services/service_page/
[14]: /fr/tracing/services/resource_page/
[15]: /fr/tracing/trace_explorer/trace_view/
[16]: /fr/tracing/trace_explorer/
[17]: /fr/tracing/trace_explorer/tag_analysis/
[18]: /fr/tracing/trace_explorer/query_syntax/#trace-groups
[19]: /fr/monitors/types/apm/