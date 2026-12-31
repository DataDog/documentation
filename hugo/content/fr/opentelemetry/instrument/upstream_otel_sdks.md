---
aliases:
- /fr/opentelemetry/instrument/otel_sdks/
description: Déployez les SDK OpenTelemetry amont avec OpenTelemetry Operator, les
  compilations d'applications ou l'automatisation du déploiement, et envoyez la télémétrie
  à Datadog.
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: Site externe
  text: SDK de langage OpenTelemetry
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données OpenTelemetry à Datadog
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité des fonctionnalités OpenTelemetry
title: SDK OpenTelemetry amont
---
## Présentation {#overview}

La communauté OpenTelemetry maintient et prend en charge les SDK OpenTelemetry amont, qui exportent la télémétrie avec OTLP. Utilisez-les si la politique de votre organisation autorise uniquement les composants OpenTelemetry amont, ou pour les langages que les SDK DDOT ne couvrent pas.

<div class="alert alert-info">Les traces, métriques et logs provenant des SDK OpenTelemetry amont fonctionnent dans Datadog. Les fonctionnalités spécifiques à Datadog, telles que Live Debugger, Dynamic Instrumentation et Database Monitoring au niveau des requêtes SQL, nécessitent les <a href="/opentelemetry/instrument/ddot_sdks/">SDK DDOT</a>. Consultez <a href="/opentelemetry/compatibility/">Compatibilité des fonctionnalités</a> pour plus de détails.</div>

## Langages {#languages}

Les SDK OpenTelemetry amont couvrent tous les langages OpenTelemetry. Les pages de configuration couvrent Java, .NET, Node.js, Python et Go. Pour les autres langages, suivez la [documentation OpenTelemetry pour votre langage][4].

## Démarrez {#get-started}

<span id="deployment-methods"></span>
<span id="send-telemetry-to-datadog"></span>
<span id="view-your-telemetry"></span>

Configurez les SDK OpenTelemetry amont depuis la page correspondant à votre configuration, dans son onglet OpenTelemetry amont :

- **Sur Kubernetes** : [Injection automatique avec OpenTelemetry Operator][3].
- **Partout ailleurs** : La [page du SDK géré manuellement pour votre langage][16].
- **Avec un SDK OpenTelemetry amont existant** : conservez-le et ajustez votre configuration pour Datadog. Consultez [Migrer une instrumentation existante][17].

Pour les options d'OpenTelemetry Collector, consultez [Envoyer des données OpenTelemetry à Datadog][7]. Si la politique de votre organisation autorise uniquement les composants OpenTelemetry amont, utilisez [OpenTelemetry Collector amont][15].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: /fr/opentelemetry/instrument/automatic_injection/
[4]: https://opentelemetry.io/docs/languages/
[7]: /fr/opentelemetry/setup/
[15]: /fr/opentelemetry/setup/collector_exporter/
[16]: /fr/opentelemetry/instrument/manually_managed_sdks/
[17]: /fr/opentelemetry/instrument/migrate/