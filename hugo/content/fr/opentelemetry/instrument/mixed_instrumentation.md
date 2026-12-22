---
aliases:
- /fr/opentelemetry/guide/otel_api_tracing_interoperability
- /fr/opentelemetry/interoperability/otel_api_tracing_interoperability/
description: Exécutez des services instrumentés avec des SDK OpenTelemetry aux côtés
  de services instrumentés avec des SDK Datadog. Gardez les traces connectées, assurez
  la cohérence de l'identité des services et ne collectez la télémétrie qu'une seule
  fois.
further_reading:
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentation
  text: Propagation du contexte de trace
- link: /opentelemetry/instrument/migrate/
  tag: Documentation
  text: Migrer l'instrumentation existante
- link: /opentelemetry/guide/combining_otel_and_datadog_metrics/
  tag: Documentation
  text: Combiner les métriques OpenTelemetry et Datadog
title: Instrumentation mixte OpenTelemetry et native Datadog
---
## Présentation {#overview}

De nombreux environnements utilisent les deux types d'instrumentation, par exemple lors d'une migration :

- **Instrumentation native Datadog** : SDK Datadog qui utilisent la sémantique Datadog et envoient des données au Datadog Agent via les protocoles Datadog.
- **Instrumentation OpenTelemetry** : SDK DDOT ou SDK OpenTelemetry en amont qui utilisent les conventions sémantiques OpenTelemetry et envoient des données via OTLP à un collecteur OpenTelemetry.

Datadog affiche les deux dans les mêmes traces, la même carte de service et les mêmes pages de service. Utilisez cette page pour garder les traces connectées, assurer la cohérence des services et ne collecter la télémétrie qu'une seule fois.

## Exécuter un seul SDK par processus {#run-one-sdk-per-process}

Choisissez un SDK Datadog ou un SDK OpenTelemetry pour chaque service. Exécutez un seul SDK par processus d'application, jamais les deux.

Sur Kubernetes, lorsque l'opérateur OpenTelemetry injecte le SDK OpenTelemetry, ajoutez l'étiquette `admission.datadoghq.com/enabled: "false"` au modèle de pod. L'étiquette empêche le contrôleur d'admission Datadog d'injecter également un SDK Datadog. Consultez [Injection automatique avec l'opérateur OpenTelemetry][1].

Les SDK Datadog implémentent également l'API OpenTelemetry. Le code instrumenté avec l'API OpenTelemetry fonctionne avec les SDK Datadog, les SDK DDOT et les SDK OpenTelemetry en amont. Il ne change pas lorsqu'un service passe d'un SDK à un autre. Pour les SDK Datadog, consultez [Instrumentation personnalisée basée sur le code][2]. Pour les SDK OpenTelemetry, consultez [Instrumentation basée sur le code avec l'API OpenTelemetry][3].

## Garder les traces connectées {#keep-the-traces-connected}

Les services instrumentés avec les SDK Datadog et avec les SDK OpenTelemetry restent dans les mêmes traces via [W3C Trace Context][4] (`tracecontext`). Faites en sorte que chaque paramètre de propagation inclue `tracecontext` et `baggage` : `DD_TRACE_PROPAGATION_STYLE`, `DD_TRACE_PROPAGATION_STYLE_EXTRACT`, `DD_TRACE_PROPAGATION_STYLE_INJECT` et `OTEL_PROPAGATORS`.

Les SDK propagent ces styles par défaut :

- **SDK Datadog** : les versions récentes de tous les SDK Datadog extraient et injectent `datadog`, `tracecontext` et `baggage`. Le SDK Datadog pour .NET injecte `tracecontext` à partir de la version 2.22.0.
- **SDK OpenTelemetry** : les SDK OpenTelemetry utilisent les propagateurs `tracecontext` et `baggage`, y compris les SDK DDOT configurés par l'opérateur OpenTelemetry. Les SDK OpenTelemetry en amont ne lisent pas les en-têtes Datadog, donc `tracecontext` est leur seul lien avec les SDK Datadog.

Si certains services utilisant des SDK Datadog ne propagent que le style `datadog`, par exemple sur des versions plus anciennes, définissez `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage` sur les services utilisant des SDK DDOT. Ces SDK DDOT lisent et écrivent alors les deux styles.

Les sessions RUM et les tests Synthetic se connectent également aux traces des services instrumentés avec OpenTelemetry via W3C Trace Context. Consultez [Établir une corrélation entre le RUM et les traces][5].

## Conserver une identité de service cohérente {#keep-a-consistent-service-identity}

Donnez à un service le même nom, le même environnement et la même version avec les deux types d'instrumentation, afin qu'il apparaisse comme un seul service dans Datadog. Chaque paramètre de SDK Datadog correspond à un attribut de ressource OpenTelemetry :

| SDK Datadog ([étiquetage unifié des services][6]) | SDK OpenTelemetry (attributs de ressource) |
|---|---|
| `DD_SERVICE` | `service.name`, par exemple à partir de `OTEL_SERVICE_NAME` |
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Les étiquettes Kubernetes `tags.datadoghq.com/service`, `env` et `version` | les annotations de pod Kubernetes telles que `resource.opentelemetry.io/service.name`, conformément aux [conventions relatives aux attributs de ressource Kubernetes][7] d'OpenTelemetry |

Lorsque vous migrez un service vers un SDK OpenTelemetry, reprenez son `service.name` à partir de son `DD_SERVICE` existant. Sinon, il apparaît comme un nouveau service dans Datadog.

## Effectuer des requêtes avec les deux conventions de nommage {#query-both-naming-conventions}

Créez les monitors, les SLO et les dashboards qui couvrent les deux types de services sur les deux noms, par exemple avec une requête par nom de métrique de trace. Les SDK Datadog et les SDK OpenTelemetry peuvent utiliser des noms différents pour les mêmes données :

- **Noms d'opération et métriques de trace Datadog APM** : par exemple, le SDK Datadog pour Python produit `trace.flask.request.hits`, et le SDK DDOT pour Python produit `trace.http.server.request.hits`.
- **Noms de ressource Datadog APM** : les SDK OpenTelemetry suivent les conventions sémantiques OpenTelemetry. Par exemple, les spans de client HTTP utilisent uniquement la méthode, comme `GET`.
- **Attributs de span** : par exemple, les SDK Datadog utilisent `http.status_code`, et les SDK OpenTelemetry utilisent `http.response.status_code`.
- **Métriques d'exécution** : Les SDK Datadog produisent des métriques d'exécution Datadog. Les SDK OpenTelemetry produisent des métriques d'exécution OpenTelemetry, telles que `jvm.memory.used`.

Pour les métriques, consultez [Combiner les métriques OpenTelemetry et Datadog][8]. La section [Ce qui change][9] de la page de migration liste les différences.

## Collecter chaque signal une seule fois {#collect-each-signal-once}

Le Datadog Agent et le collecteur OpenTelemetry peuvent s'exécuter côte à côte sur les mêmes nœuds. Le Datadog Agent prend en charge les services utilisant les SDK Datadog et les fonctionnalités propres à Datadog des SDK DDOT. Le collecteur OpenTelemetry reçoit la télémétrie OTLP. Envoyez la télémétrie de chaque service via l'un d'entre eux :

- **Traces et métriques de trace** : le Datadog Agent calcule les métriques de trace des services utilisant les SDK Datadog. Le connecteur Datadog du collecteur OpenTelemetry calcule celles des services utilisant les SDK OpenTelemetry. N'envoyez pas les mêmes spans via les deux, sinon leurs métriques de trace seront comptées deux fois.
- **Logs** : collectez les logs de chaque conteneur une seule fois, soit avec le Datadog Agent, soit avec le récepteur `file_log` du collecteur OpenTelemetry. Excluez les conteneurs collectés par l'autre outil.
- **Métriques** : collectez les métriques d'infrastructure de chaque nœud une seule fois, avec le Datadog Agent ou avec le collecteur OpenTelemetry.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/automatic_injection/
[2]: /fr/tracing/trace_collection/custom_instrumentation/
[3]: /fr/opentelemetry/instrument/code_based_instrumentation/
[4]: https://www.w3.org/TR/trace-context/
[5]: /fr/opentelemetry/correlate/rum_and_traces/
[6]: /fr/getting_started/tagging/unified_service_tagging/
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /fr/opentelemetry/guide/combining_otel_and_datadog_metrics/
[9]: /fr/opentelemetry/instrument/migrate/#what-changes