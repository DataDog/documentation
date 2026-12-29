---
description: Installez le SDK DDOT pour Node.js ou le SDK OpenTelemetry amont pour
  Node.js, chargez-le avec --require, configurez-le avec des variables d'environnement
  et envoyez des traces, des métriques et des logs via OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Créer des spans personnalisés avec l'API OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/js/
  tag: Site externe
  text: Instrumentation sans code OpenTelemetry JavaScript
title: Instrumenter des applications Node.js avec OpenTelemetry
---
## Présentation {#overview}

Instrumentez une application Node.js en installant un SDK OpenTelemetry pour Node.js et en le chargeant avant le code de l'application avec `--require`. Le SDK OpenTelemetry instrumente les frameworks et bibliothèques pris en charge sans modification de code. Il envoie des traces, des métriques et des logs via OTLP à un OpenTelemetry Collector.

- **SDK DDOT pour Node.js** (Preview) : le package `dd-trace`, avec les variables d'environnement qui activent l'exportation OTLP et les conventions sémantiques OpenTelemetry. Il ajoute des [fonctionnalités spécifiques à Datadog](#enable-datadog-specific-capabilities).
- **SDK OpenTelemetry amont pour Node.js** : le package `@opentelemetry/auto-instrumentations-node` du projet OpenTelemetry.

## Installer et exécuter {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK DDOT" %}}

**Prérequis**

- Un [runtime Node.js pris en charge][30] : Node.js 22 ou version ultérieure pour le SDK DDOT pour Node.js v6, ou Node.js 18 ou version ultérieure pour la ligne de version v5. Sur un runtime plus ancien, le SDK DDOT pour Node.js v6 ne se charge pas et ne consigne aucune erreur. Sur Node.js 18 et 20, utilisez la ligne de version v5.
- Le SDK DDOT pour Node.js :
  - **Version minimale** : v6.0.0, ou v5.110.0 sur la ligne de version v5. `npm install dd-trace` obtient la dernière version v6. Sur Node.js 18 ou 20, utilisez `npm install dd-trace@5`.
  - **Protocoles pris en charge** : `http/json`
- Un récepteur OTLP accessible par l'application. Sur Kubernetes, Datadog recommande le [DDOT Collector][31], qui est en Preview. Sur d'autres plateformes, Datadog recommande l'[Agent's Collector][42]. Il s'exécute parallèlement au Datadog Agent, dont certaines fonctionnalités du SDK DDOT ont besoin. L'[OpenTelemetry Collector amont][32] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.
- Recommandé : un [Datadog Agent pour les modules complémentaires du SDK DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), tels que Live Debugger et Continuous Profiler.


[30]: /fr/tracing/trace_collection/compatibility/nodejs/
[31]: /fr/opentelemetry/setup/ddot_collector/
[32]: /fr/opentelemetry/setup/collector_exporter/
[42]: /fr/opentelemetry/setup/agent/collector/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, les espaces réservés `<OTEL_COLLECTOR_HOST>` et `<DATADOG_AGENT_HOST>`, ainsi que `app.js` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would turn off the log injection.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Installez le SDK DDOT pour Node.js :

   ```shell
   npm install dd-trace
   ```

3. Démarrez l'application avec le SDK DDOT :

   ```shell
   node --require dd-trace/init app.js
   ```

Conservez les quatre variables qui activent les SDK DDOT.

Avec `DD_LOGS_INJECTION=true`, le SDK DDOT ajoute les ID de trace et de span aux logs écrits par votre application. Les logs collectés à partir de fichiers ou de la sortie standard sont alors corrélés avec les traces. L'attribut de ressource `datadog.log.source` active le [pipeline d'intégration de logs][2] Datadog qui analyse ces logs. Sur Kubernetes, vous pouvez le définir avec l'annotation de pod `resource.opentelemetry.io/datadog.log.source` à la place.

**Pourquoi `DD_LOGS_OTEL_ENABLED=false`** : Avec `DD_LOGS_OTEL_ENABLED=true`, le SDK DDOT pour Node.js désactive l'injection de logs, même avec `DD_LOGS_INJECTION=true`. Les logs collectés à partir de la sortie standard perdent alors leurs ID de trace et de span. Avec l'exportation des logs OTLP désactivée, ces logs conservent leur corrélation trace-log.

[2]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés à l'OpenTelemetry Collector, que vous déployiez ou non le Datadog Agent. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Spans créés avec l'API OpenTelemetry** : si votre application crée des spans avec l'API OpenTelemetry, enregistrez le `TracerProvider` du SDK DDOT au démarrage de l'application, avant le code qui crée les spans. Le SDK DDOT enregistre lui-même les API de métriques et de logs OpenTelemetry. Pour des exemples complets, consultez [Utiliser l'API OpenTelemetry avec les SDK DDOT][1].

```javascript
const tracer = require('dd-trace')
new tracer.TracerProvider().register()
```

[1]: /fr/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js

{{% /tab %}}
{{% tab "SDK OpenTelemetry amont" %}}

**Prérequis**

- Un runtime Node.js pris en charge par le [SDK OpenTelemetry amont pour JavaScript][33].
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][34], qui est en Preview. L'[OpenTelemetry Collector amont][35] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.


[33]: https://github.com/open-telemetry/opentelemetry-js#supported-runtimes
[34]: /fr/opentelemetry/setup/ddot_collector/
[35]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, l'espace réservé `<OTEL_COLLECTOR_HOST>` et `app.js` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Installez le SDK OpenTelemetry amont pour Node.js :

   ```shell
   npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
   ```

3. Démarrez l'application avec le SDK OpenTelemetry amont :

   ```shell
   node --require @opentelemetry/auto-instrumentations-node/register app.js
   ```

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre le SDK DDOT et le SDK OpenTelemetry amont, modifiez le package installé, le module `--require` et les variables du SDK DDOT. La configuration principale et votre instrumentation de l'API OpenTelemetry restent identiques.

### Containers {#containers}

Définissez les mêmes variables d'environnement avec `ENV` dans le Dockerfile ou dans la spécification du conteneur. Installez le package au moment de la compilation et ajoutez `--require` à la commande de démarrage ou à `NODE_OPTIONS`, par exemple `NODE_OPTIONS="--require dd-trace/init"`.

## Configurez {#configure}

Le SDK DDOT et le SDK OpenTelemetry amont pour Node.js lisent tous deux les variables d'environnement OpenTelemetry standard, telles que `OTEL_PROPAGATORS` et `OTEL_TRACES_SAMPLER`. Vous configurez les SDK DDOT avec des variables d'environnement. Consultez la [référence des variables d'environnement][5].

### Métriques runtime {#runtime-metrics}

Pour exporter les métriques de runtime Node.js via OTLP, avec les noms des conventions sémantiques OpenTelemetry, définissez `DD_RUNTIME_METRICS_ENABLED=true`. Consultez [Métriques de runtime OpenTelemetry][41].

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Avec le SDK DDOT pour Node.js, vous pouvez utiliser des fonctionnalités spécifiques à Datadog telles que :

- [Continuous Profiler][6] : profils de CPU et de mémoire. Nécessite le Datadog Agent.
- [Database Monitoring au niveau des requêtes SQL][7] : relie les requêtes de base de données aux traces qui les exécutent.
- [Data Streams Monitoring][8] : latence et débit de bout en bout de vos files d'attente et flux. Nécessite le Datadog Agent.
- [Live Debugger][9] et [Dynamic Instrumentation][10] : inspectez et instrumentez le code en cours d'exécution depuis l'interface utilisateur Datadog, sans redéploiement. Ils ont besoin du Datadog Agent pour Remote Configuration.

Pour les activer, ajoutez des variables comme celles-ci aux variables d'environnement du SDK DDOT ci-dessus :

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Pour les fonctionnalités, leurs versions minimales et leurs prérequis, consultez [Compatibilité des fonctionnalités][11].

## Vérifier {#verify}

1. Vérifiez la configuration effective du SDK OpenTelemetry. Avec les SDK DDOT, utilisez les [logs de démarrage][12].
2. Générez du trafic, puis recherchez les traces du service dans le [Trace Explorer][13], ses métriques dans le [Metrics Explorer][14] et ses logs dans le [Log Explorer][15].

Pour les données de télémétrie manquantes et autres problèmes, consultez [Dépanner l'instrumentation d'application][16].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /fr/opentelemetry/instrument/configuration/
[6]: /fr/profiler/enabling/?prog_lang=node
[7]: /fr/database_monitoring/connect_dbm_and_apm/
[8]: /fr/data_streams/
[9]: /fr/tracing/live_debugger/
[10]: /fr/tracing/trace_collection/dynamic_instrumentation/
[11]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[12]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[13]: /fr/tracing/trace_explorer/
[14]: /fr/metrics/explorer/
[15]: /fr/logs/explorer/
[16]: /fr/opentelemetry/instrument/troubleshooting/
[41]: /fr/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp