---
description: Attachez l'agent Java du SDK DDOT ou l'agent Java du SDK OpenTelemetry
  amont à votre JVM, configurez-le avec des variables d'environnement et envoyez des
  traces, des métriques et des logs via OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Créer des spans personnalisés avec l'API OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/java/agent/
  tag: Site externe
  text: Agent Java OpenTelemetry
title: Instrumenter les applications Java avec OpenTelemetry
---
## Présentation {#overview}

Instrumentez une application Java en attachant l'agent Java d'un SDK OpenTelemetry à la JVM avec `-javaagent`. L'agent Java instrumente les frameworks et bibliothèques pris en charge sans modification de code. Il envoie des traces, des métriques et des logs via OTLP à un collecteur OpenTelemetry.

- **SDK DDOT pour Java** (Préversion) : le `dd-java-agent` JAR, avec les variables d'environnement qui activent l'exportation OTLP et les conventions sémantiques OpenTelemetry. Il ajoute des [fonctionnalités spécifiques à Datadog](#enable-datadog-specific-capabilities).
- **SDK OpenTelemetry en amont pour Java** : le `opentelemetry-javaagent` JAR du projet OpenTelemetry.

## Installez et exécutez {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK DDOT" %}}

**Prérequis**

- Un [environnement d'exécution Java pris en charge][30].
- Le SDK DDOT pour Java :
  - **Version minimale** : v1.68.0. La commande de téléchargement dans l'exemple récupère la dernière version.
  - **Protocoles pris en charge** : `http/protobuf` (par défaut), `grpc`, `http/json`
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][31], qui est en préversion. Le [collecteur OpenTelemetry en amont][32] fonctionne également. Vous choisissez le SDK OpenTelemetry et le collecteur OpenTelemetry indépendamment.
- Recommandé : un [Datadog Agent pour les modules complémentaires du SDK DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), tels que Live Debugger et Continuous Profiler.


[30]: /fr/tracing/trace_collection/compatibility/java/
[31]: /fr/opentelemetry/setup/ddot_collector/
[32]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, les espaces réservés `<OTEL_COLLECTOR_HOST>` et `<DATADOG_AGENT_HOST>`, ainsi que `my-app.jar` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: add the trace and span IDs to application logs, for trace-log correlation
   export DD_LOGS_INJECTION=true

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Téléchargez l'agent Java du SDK DDOT :

   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

3. Démarrez l'application avec l'agent Java du SDK DDOT :

   ```shell
   java -javaagent:./dd-java-agent.jar -jar my-app.jar
   ```

Conservez les quatre variables qui activent les SDK DDOT et `DD_LOGS_OTEL_ENABLED=true`.

Avec `DD_LOGS_INJECTION=true`, le SDK DDOT ajoute les ID de trace et de span aux logs écrits par votre application. Les logs collectés à partir de fichiers ou de la sortie standard sont alors corrélés avec les traces. L'attribut de ressource `datadog.log.source` active le [pipeline d'intégration de logs][1] Datadog qui analyse ces logs. Sur Kubernetes, vous pouvez le définir avec l'annotation de pod `resource.opentelemetry.io/datadog.log.source` à la place.

Avec `DD_LOGS_OTEL_ENABLED=true`, le SDK DDOT pour Java utilise OTLP pour exporter les logs que l'application émet avec l'API Logs d'OpenTelemetry. Il n'exporte pas les événements Log4j 2, Logback ou `java.util.logging`. Collectez-les à partir de la sortie standard ou des fichiers, avec injection de logs.

[1]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés au collecteur OpenTelemetry, que vous déployiez ou non le Datadog Agent. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "SDK OpenTelemetry en amont" %}}

**Prérequis**

- Un environnement d'exécution Java pris en charge par l'[agent Java du SDK OpenTelemetry en amont][33].
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][34], qui est en préversion. Le [collecteur OpenTelemetry en amont][35] fonctionne également. Vous choisissez le SDK OpenTelemetry et le collecteur OpenTelemetry indépendamment.


[33]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/supported-libraries.md#jvms-and-operating-systems
[34]: /fr/opentelemetry/setup/ddot_collector/
[35]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, l'espace réservé `<OTEL_COLLECTOR_HOST>` et `my-app.jar` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. Téléchargez l'agent Java du SDK OpenTelemetry en amont :

   ```shell
   curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'
   ```

3. Démarrez l'application avec l'agent Java du SDK OpenTelemetry en amont :

   ```shell
   java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
   ```

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre le SDK DDOT et le SDK OpenTelemetry en amont, modifiez le JAR et les variables du SDK DDOT. La configuration principale et votre instrumentation de l'API OpenTelemetry restent identiques.

### Containers et serveurs d'applications {#containers-and-application-servers}

- **Containers** : définissez les mêmes variables d'environnement avec `ENV` dans le Dockerfile ou dans la spécification du conteneur. Téléchargez le JAR au moment de la compilation et ajoutez `-javaagent` à la commande de démarrage ou à `JAVA_TOOL_OPTIONS`.
- **Serveurs d'applications** : transmettez `-javaagent` de la manière attendue par votre serveur, par exemple `CATALINA_OPTS` pour Tomcat ou `JAVA_OPTS` pour Spring Boot. Pour des instructions spécifiques au serveur, consultez [Ajouter le SDK Java à la JVM][4]. Elles s'appliquent aux deux agents Java.

## Configurez {#configure}

Le SDK DDOT et le SDK OpenTelemetry en amont pour Java lisent tous deux les variables d'environnement OpenTelemetry standard, telles que `OTEL_EXPORTER_OTLP_PROTOCOL` (`http/protobuf` par défaut), `OTEL_PROPAGATORS` et `OTEL_TRACES_SAMPLER`. Vous configurez les SDK DDOT avec des variables d'environnement ou des propriétés système. Consultez la [référence des variables d'environnement][5].

### Métriques runtime {#runtime-metrics}

Le SDK DDOT pour Java exporte les métriques de runtime JVM via OTLP, dans la même exportation que les métriques d'application. Ces métriques portent des noms conformes aux conventions sémantiques OpenTelemetry, tels que `jvm.memory.used` et `jvm.gc.duration`. Elles sont activées par défaut (`DD_RUNTIME_METRICS_ENABLED`). Consultez [Métriques de runtime OpenTelemetry][41].

Les métriques d'intégration JMXFetch, telles que les métriques JMX de Tomcat ou Kafka, passent par DogStatsD vers le Datadog Agent. Maintenez le port UDP 8125 du Datadog Agent accessible depuis la charge de travail.

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Avec le SDK DDOT pour Java, vous pouvez utiliser des fonctionnalités spécifiques à Datadog telles que :

- [Continuous Profiler][6] : profils de CPU, de mémoire et de verrouillage. Nécessite le Datadog Agent.
- [Database Monitoring au niveau des requêtes SQL][7] : relie les requêtes de base de données aux traces qui les exécutent.
- [Data Streams Monitoring][8] : latence et débit de bout en bout de vos files d'attente et flux. Nécessite le Datadog Agent.
- [Live Debugger][9] et [Dynamic Instrumentation][10] : permettent d'inspecter et d'instrumenter le code en cours d'exécution depuis l'interface utilisateur Datadog, sans redéploiement. Ils nécessitent le Datadog Agent pour Remote Configuration.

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

Pour connaître les fonctionnalités, leurs versions minimales et leurs prérequis, consultez [Feature Compatibility][11].

## Vérifier {#verify}

1. Vérifiez la configuration effective du SDK OpenTelemetry. Avec les SDK DDOT, utilisez les [logs de démarrage][12].
2. Générez du trafic, puis recherchez les traces du service dans le [Trace Explorer][13], ses métriques dans le [Metrics Explorer][14] et ses logs dans le [Log Explorer][15].

En cas de télémétrie manquante ou d'autres problèmes, consultez [Résoudre les problèmes d'instrumentation des applications][16].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /fr/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[5]: /fr/opentelemetry/instrument/configuration/
[6]: /fr/profiler/enabling/?prog_lang=java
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