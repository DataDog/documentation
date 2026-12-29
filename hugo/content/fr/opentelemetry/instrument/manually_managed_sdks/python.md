---
description: Installez le SDK DDOT pour Python ou le SDK OpenTelemetry amont pour
  Python, démarrez votre application avec son lanceur, configurez-la avec des variables
  d'environnement et envoyez des traces, des métriques et des logs via OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Créer des spans personnalisés avec l'API OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/python/
  tag: Site externe
  text: Instrumentation sans code OpenTelemetry pour Python
title: Instrumenter des applications Python avec OpenTelemetry
---
## Présentation {#overview}

Instrumentez une application Python en installant un SDK OpenTelemetry pour Python et en démarrant l'application avec le lanceur du SDK OpenTelemetry. Le SDK OpenTelemetry instrumente les frameworks et bibliothèques pris en charge sans modification de code. Il envoie des traces, des métriques et des logs via OTLP vers un collecteur OpenTelemetry.

- **SDK DDOT pour Python** (préversion) : le paquet `ddtrace`, démarré avec `ddtrace-run`, avec les variables d'environnement qui activent l'exportation OTLP et les conventions sémantiques OpenTelemetry. Il ajoute des [fonctionnalités spécifiques à Datadog](#enable-datadog-specific-capabilities).
- **SDK OpenTelemetry amont pour Python** : le paquet `opentelemetry-distro` du projet OpenTelemetry, démarré avec `opentelemetry-instrument`.

## Installer et exécuter {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK DDOT" %}}

**Prérequis**

- Un [environnement d'exécution Python pris en charge][30].
- Le SDK DDOT pour Python :
  - **Version minimale** : v4.17.0. `pip install` permet d'obtenir la dernière version.
  - **Protocoles pris en charge** : `http/protobuf`, `http/json`, `grpc`. Définissez `OTEL_EXPORTER_OTLP_PROTOCOL` explicitement, comme le fait l'exemple. La valeur par défaut de `ddtrace` est `http/protobuf` pour les traces, mais `grpc` pour les métriques et les logs. L'exportation de métriques et de logs via `grpc` vers un endpoint HTTP, tel que le port 4318, échoue sans afficher de message d'erreur.
  <!-- Update when ddtrace 4.18.0 is generally available (the fix is in v4.18.0rc1, as of 2026-12-08): http/protobuf becomes the default for every signal. Then drop the explanation above and the comment on OTEL_EXPORTER_OTLP_PROTOCOL in the example, and consider 4.18.0 as the minimum version. -->
- Un récepteur OTLP accessible par l'application. Datadog recommande le [collecteur DDOT][31], qui est en préversion. Le [collecteur OpenTelemetry en amont][32] fonctionne également. Vous choisissez le SDK OpenTelemetry et le collecteur OpenTelemetry indépendamment.
- Recommandé : un [Datadog Agent pour les modules complémentaires du SDK DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), tels que Live Debugger et Continuous Profiler.


[30]: /fr/tracing/trace_collection/compatibility/python/
[31]: /fr/opentelemetry/setup/ddot_collector/
[32]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, les espaces réservés `<OTEL_COLLECTOR_HOST>` et `<DATADOG_AGENT_HOST>`, ainsi que `app.py` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   # Required: ddtrace exports metrics and logs over grpc by default
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `logging` module's logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Installez le SDK DDOT pour Python, avec les paquets OpenTelemetry pour les métriques OTLP :

   ```shell
   pip install "ddtrace[opentelemetry]"
   ```

3. Démarrez l'application avec le SDK DDOT :

   ```shell
   ddtrace-run python app.py
   ```

Conservez les quatre variables qui activent les SDK DDOT. L'option supplémentaire `opentelemetry` installe le SDK OpenTelemetry et les paquets d'exportation OTLP que le SDK DDOT pour Python utilise pour les métriques.

Avec `DD_LOGS_INJECTION=true`, le SDK DDOT ajoute les identifiants de trace et de span aux logs que votre application écrit. Les logs collectés à partir de fichiers ou de la sortie standard sont alors corrélés avec les traces. L'attribut de ressource `datadog.log.source` active le [pipeline d'intégration de logs][1] Datadog qui analyse ces logs. Sur Kubernetes, vous pouvez le définir avec l'annotation de pod `resource.opentelemetry.io/datadog.log.source` à la place.

Avant d'exécuter cet exemple, [configurez la collecte à partir de fichiers ou de la sortie standard][90]. Pour une collecte de logs OTLP uniquement, définissez `DD_LOGS_OTEL_ENABLED=true` à la place.

[90]: /fr/opentelemetry/config/log_collection/

[1]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés au collecteur OpenTelemetry, que vous déployiez ou non le Datadog Agent. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Métriques OTLP** : le SDK DDOT pour Python les configure lorsque l'application importe l'API OpenTelemetry pour la première fois. Si votre application n'utilise pas l'API OpenTelemetry, importez-la au démarrage :

```python
import opentelemetry.metrics  # noqa: F401
```


{{% /tab %}}
{{% tab "SDK OpenTelemetry en amont" %}}

**Prérequis**

- Un environnement d'exécution Python pris en charge par le [SDK OpenTelemetry en amont pour Python][33].
- Un récepteur OTLP accessible par l'application. Datadog recommande le [collecteur DDOT][34], qui est en préversion. Le [collecteur OpenTelemetry en amont][35] fonctionne également. Vous choisissez le SDK OpenTelemetry et le collecteur OpenTelemetry indépendamment.


[33]: https://github.com/open-telemetry/opentelemetry-python#python-version-support
[34]: /fr/opentelemetry/setup/ddot_collector/
[35]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, l'espace réservé `<OTEL_COLLECTOR_HOST>` et `app.py` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export the logs of the Python logging module over OTLP
   export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
   ```

2. Installez le SDK OpenTelemetry en amont pour Python et les bibliothèques d'instrumentation de vos dépendances :

   ```shell
   pip install opentelemetry-distro opentelemetry-exporter-otlp
   opentelemetry-bootstrap -a install
   ```

3. Démarrez l'application avec le SDK OpenTelemetry en amont :

   ```shell
   opentelemetry-instrument python app.py
   ```

Le SDK OpenTelemetry en amont pour Python utilise `grpc` par défaut. L'exemple définit `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` pour correspondre au port HTTP OTLP, 4318.

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre le SDK DDOT et le SDK OpenTelemetry amont, modifiez le paquet installé, le lanceur et les variables du SDK DDOT. La configuration principale et votre instrumentation de l'API OpenTelemetry restent identiques.

### Containers {#containers}

Définissez les mêmes variables d'environnement avec `ENV` dans le Dockerfile ou dans la spécification du conteneur. Installez les paquets lors de la construction de l'image et faites précéder la commande de démarrage par le lanceur, par exemple `CMD ["ddtrace-run", "python", "app.py"]`.

## Configurez {#configure}

Le SDK DDOT et le SDK OpenTelemetry amont pour Python lisent tous deux les variables d'environnement OpenTelemetry standard, telles que `OTEL_PROPAGATORS` et `OTEL_TRACES_SAMPLER`. Vous configurez les SDK DDOT avec des variables d'environnement. Consultez la [référence des variables d'environnement][4].

### Métriques runtime {#runtime-metrics}

Le SDK DDOT pour Python envoie ses métriques d'exécution (`DD_RUNTIME_METRICS_ENABLED=true`) via DogStatsD au Datadog Agent, sur le port UDP 8125, et non via OTLP. Consultez [Métriques d'exécution OpenTelemetry][92].

<!-- Update when ddtrace 4.18.0 is generally available (OTLP runtime metrics are in v4.18.0rc1, as of 2026-12-08): with DD_RUNTIME_METRICS_ENABLED=true and DD_METRICS_OTEL_ENABLED=true, runtime metrics go over OTLP with OpenTelemetry names (cpython.gc.*, process.*). Replace this paragraph like the other language pages. -->

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Avec le SDK DDOT pour Python, vous pouvez utiliser des fonctionnalités spécifiques à Datadog telles que :

- [Continuous Profiler][5] : profils de CPU, de mémoire et de verrouillage. Nécessite le Datadog Agent.
- [Database Monitoring au niveau des requêtes SQL][6] : associe les requêtes de base de données aux traces qui les exécutent.
- [Data Streams Monitoring][7] : latence et débit de bout en bout de vos files d'attente et flux. Nécessite le Datadog Agent.
- [Live Debugger][8] et [Dynamic Instrumentation][9] : inspectez et instrumentez le code en cours d'exécution depuis l'interface utilisateur Datadog, sans redéploiement. Ils nécessitent le Datadog Agent pour Remote Configuration.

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

Pour les fonctionnalités, leurs versions minimales et leurs prérequis, consultez [Compatibilité des fonctionnalités][10].

## Vérifier {#verify}

1. Vérifiez la configuration effective du SDK OpenTelemetry. Avec les SDK DDOT, exécutez `ddtrace-run --info` et vérifiez les [logs de démarrage][11].
2. Générez du trafic, puis recherchez les traces du service dans le [Trace Explorer][12], ses métriques dans le [Metrics Explorer][13] et ses logs dans le [Log Explorer][14].

En cas de télémétrie manquante ou d'autres problèmes, consultez [Dépanner l'instrumentation d'application][15].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /fr/opentelemetry/instrument/configuration/
[5]: /fr/profiler/enabling/?prog_lang=python
[6]: /fr/database_monitoring/connect_dbm_and_apm/
[7]: /fr/data_streams/
[8]: /fr/tracing/live_debugger/
[9]: /fr/tracing/trace_collection/dynamic_instrumentation/
[10]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[11]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[12]: /fr/tracing/trace_explorer/
[13]: /fr/metrics/explorer/
[14]: /fr/logs/explorer/
[15]: /fr/opentelemetry/instrument/troubleshooting/
[92]: /fr/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp