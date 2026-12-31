---
description: Compilez votre application Go avec le SDK DDOT pour Go (Orchestrion)
  ou l'instrumentation au moment de la compilation OpenTelemetry Go (otelc), configurez-la
  avec des variables d'environnement et envoyez des traces, des métriques et des logs
  via OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Créer des spans personnalisés avec l'API OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
- link: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation
  tag: Code source
  text: Instrumentation au moment de la compilation OpenTelemetry Go
title: Instrumenter des applications Go avec OpenTelemetry
---
## Présentation {#overview}

Les applications Go incluent le SDK OpenTelemetry et son instrumentation au moment de la compilation. Un outil d'instrumentation au moment de la compilation peut les ajouter au binaire sans aucune modification de votre code source. Le binaire lit sa configuration à partir de variables d'environnement. Il envoie des traces, des métriques et des logs via OTLP à un collecteur OpenTelemetry.

- **SDK DDOT pour Go** (Preview) : `dd-trace-go`, avec les variables d'environnement qui activent l'exportation OTLP et les conventions sémantiques OpenTelemetry. Il ajoute des [fonctionnalités spécifiques à Datadog](#enable-datadog-specific-capabilities). Datadog recommande de l'ajouter au moment de la compilation avec [Orchestrion][1], son outil d'instrumentation au moment de la compilation. Vous pouvez également configurer `dd-trace-go` et ses packages d'intégration dans votre code avec une instrumentation manuelle.
- **SDK OpenTelemetry pour Go en amont** : le SDK OpenTelemetry Go. Ajoutez-le au moment de la compilation avec `otelc`, l'outil d'instrumentation au moment de la compilation OpenTelemetry Go, ou configurez-le dans votre code avec une instrumentation manuelle.

## Compiler et exécuter {#build-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK DDOT" %}}

**Prérequis**

- Une [version de Go prise en charge][30].
- Le SDK DDOT pour Go :
  - **Version minimale** : v2.12.0. `orchestrion pin` ajoute la dernière version à votre `go.mod`.
  - **Protocoles pris en charge** : `http/protobuf`
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][31], actuellement en Preview. L'[OpenTelemetry Collector en amont][32] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.
- Recommandé : un [Datadog Agent pour les modules complémentaires du SDK DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), tels que Live Debugger et Continuous Profiler.

Exécutez les commandes dans le répertoire de votre module Go.


[30]: /fr/tracing/trace_collection/compatibility/go/
[31]: /fr/opentelemetry/setup/ddot_collector/
[32]: /fr/opentelemetry/setup/collector_exporter/

Datadog recommande l'instrumentation au moment de la compilation avec [Orchestrion][38]. Orchestrion instrumente votre code et toutes ses dépendances, y compris la bibliothèque standard Go, sans aucune modification du code source.

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, les espaces réservés `<OTEL_COLLECTOR_HOST>` et `<DATADOG_AGENT_HOST>`, ainsi que `my-app` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Installez Orchestrion, puis enregistrez-le ainsi que le SDK DDOT pour Go dans votre fichier go.mod :

   ```shell
   go install github.com/DataDog/orchestrion@latest
   orchestrion pin
   ```

3. Compilez l'application avec le SDK DDOT, puis démarrez-la :

   ```shell
   orchestrion go build -o my-app .
   ./my-app
   ```

Conservez les quatre variables qui activent les SDK DDOT et `DD_LOGS_OTEL_ENABLED=true`. Validez les modifications `go.mod`, `go.sum` et `orchestrion.tool.go` effectuées par `orchestrion pin`, afin que chaque compilation utilise les mêmes versions.

Pour corréler les logs collectés à partir de fichiers ou de la sortie standard avec les traces, ajoutez les ID de trace et de span à vos logs avec les [intégrations de logs Go][5], par exemple le hook logrus. L'attribut de ressource `datadog.log.source` active le [pipeline d'intégration de logs][4] Datadog qui analyse ces logs. Sur Kubernetes, vous pouvez le définir avec l'annotation de pod `resource.opentelemetry.io/datadog.log.source` à la place.

[4]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /fr/tracing/other_telemetry/connect_logs_and_traces/go/

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés au collecteur OpenTelemetry, que vous déployiez ou non le Datadog Agent. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Instrumentation manuelle sans Orchestrion** : vous pouvez également configurer le SDK DDOT pour Go dans votre code, avec les packages d'intégration des bibliothèques que vous utilisez, par exemple `net/http`. Conservez les variables d'environnement ci-dessus. Ajoutez le SDK DDOT et les packages d'intégration à votre module, et démarrez le traceur au début de `main`. Ensuite, compilez et exécutez l'application comme d'habitude :

```shell
go get github.com/DataDog/dd-trace-go/v2 \
  github.com/DataDog/dd-trace-go/contrib/net/http/v2
go build -o my-app .
./my-app
```

Pour le code qui démarre le traceur, consultez [Configuration de la bibliothèque][2]. Pour les packages d'intégration de chaque bibliothèque, consultez [Exigences de compatibilité Go][3].

[38]: https://github.com/DataDog/orchestrion
[2]: /fr/tracing/trace_collection/library_config/go/
[3]: /fr/tracing/trace_collection/compatibility/go/

{{% /tab %}}
{{% tab "SDK OpenTelemetry en amont" %}}

**Prérequis**

- Une version de Go prise en charge par le [SDK OpenTelemetry en amont pour Go][33]. Pour la version de Go requise par `otelc`, consultez son [README][36].
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][34], actuellement en Preview. L'[OpenTelemetry Collector en amont][35] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.

Exécutez les commandes dans le répertoire de votre module Go.


[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /fr/opentelemetry/setup/ddot_collector/
[35]: /fr/opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, l'espace réservé `<OTEL_COLLECTOR_HOST>` et `my-app` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Ajoutez otelc, l'outil d'instrumentation au moment de la compilation OpenTelemetry Go, en tant que dépendance d'outil de votre module :

   ```shell
   go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc
   ```

3. Compilez l'application avec le SDK OpenTelemetry amont, puis démarrez-la :

   ```shell
   go tool otelc go build -o my-app .
   ./my-app
   ```

Pour fixer les versions des packages d'instrumentation dans votre `go.mod`, exécutez `go tool otelc pin` et validez les fichiers qu'il génère.

**Instrumentation manuelle sans `otelc`** : vous pouvez également configurer le SDK OpenTelemetry amont pour Go dans votre code, avec des bibliothèques d'instrumentation pour les packages que vous utilisez. Conservez la configuration principale ci-dessus, car les exportateurs OTLP du SDK OpenTelemetry lisent les mêmes variables d'environnement. Ajoutez le SDK OpenTelemetry amont et les exportateurs HTTP OTLP à votre module, et initialisez les fournisseurs de traceur, de compteur et de journaliseur au début de `main`. Ensuite, compilez et exécutez l'application comme d'habitude :

```shell
go get go.opentelemetry.io/otel \
  go.opentelemetry.io/otel/sdk \
  go.opentelemetry.io/otel/sdk/metric \
  go.opentelemetry.io/otel/sdk/log \
  go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp \
  go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp \
  go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp
go build -o my-app .
./my-app
```

Pour le code d'initialisation, consultez [OpenTelemetry Go instrumentation][37] dans la documentation OpenTelemetry.

[37]: https://opentelemetry.io/docs/languages/go/instrumentation/

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre le SDK DDOT et le SDK OpenTelemetry amont, modifiez l'outil de compilation et les variables du SDK DDOT, puis recompilez. La configuration principale et votre instrumentation de l'API OpenTelemetry restent identiques.

### Containers {#containers}

Définissez les mêmes variables d'environnement avec `ENV` dans le Dockerfile ou dans la spécification du conteneur. Compilez le binaire dans le Dockerfile avec l'outil de compilation, par exemple `RUN orchestrion go build -o my-app .`. Pour un exemple complet, incluant la mise en cache des compilations, consultez [Orchestrion dans un Dockerfile][6].

Sur Kubernetes, l'opérateur OpenTelemetry n'installe pas le SDK OpenTelemetry dans les applications Go, car les applications Go l'incluent au moment de la compilation.

## Configurez {#configure}

Le SDK DDOT et le SDK OpenTelemetry amont pour Go lisent tous deux les variables d'environnement OpenTelemetry standard, telles que `OTEL_PROPAGATORS` et `OTEL_TRACES_SAMPLER`. Vous configurez les SDK DDOT avec des variables d'environnement. Consultez la [référence des variables d'environnement][7].

### Métriques runtime {#runtime-metrics}

Pour exporter les métriques de runtime Go via OTLP, avec les noms des conventions sémantiques OpenTelemetry, définissez `DD_RUNTIME_METRICS_ENABLED=true`. Consultez [Métriques de runtime OpenTelemetry][41].

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Avec le SDK DDOT pour Go, vous pouvez utiliser des fonctionnalités spécifiques à Datadog telles que :

- [Continuous Profiler][8] : profils de CPU, de mémoire et de verrouillage. Nécessite le Datadog Agent.
- [Database Monitoring au niveau des requêtes SQL][9] : relie les requêtes de base de données aux traces qui les exécutent.
- [Data Streams Monitoring][10] : latence et débit de bout en bout de vos files d'attente et flux. Nécessite le Datadog Agent.
- [Live Debugger][11] et [Dynamic Instrumentation][12] : inspectez et instrumentez le code en cours d'exécution depuis l'interface utilisateur Datadog, sans redéploiement. Ils nécessitent le Datadog Agent pour la Remote Configuration.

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

Pour les fonctionnalités, leurs versions minimales et leurs prérequis, consultez [Compatibilité des fonctionnalités][13].

## Vérifier {#verify}

1. Vérifiez la configuration effective du SDK OpenTelemetry. Avec les SDK DDOT, utilisez les [logs de démarrage][14].
2. Générez du trafic, puis recherchez les traces du service dans [Trace Explorer][15], ses métriques dans [Metrics Explorer][16] et ses logs dans [Log Explorer][17].

Pour les problèmes de télémétrie manquante ou autres, consultez [Dépanner l'instrumentation d'application][18].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/orchestrion
[6]: /fr/tracing/guide/orchestrion_dockerfile/
[7]: /fr/opentelemetry/instrument/configuration/
[8]: /fr/profiler/enabling/?prog_lang=go
[9]: /fr/database_monitoring/connect_dbm_and_apm/
[10]: /fr/data_streams/
[11]: /fr/tracing/live_debugger/
[12]: /fr/tracing/trace_collection/dynamic_instrumentation/
[13]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[14]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[15]: /fr/tracing/trace_explorer/
[16]: /fr/metrics/explorer/
[17]: /fr/logs/explorer/
[18]: /fr/opentelemetry/instrument/troubleshooting/
[41]: /fr/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp