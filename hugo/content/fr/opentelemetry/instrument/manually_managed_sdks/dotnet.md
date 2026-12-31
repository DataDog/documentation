---
description: Installez le SDK DDOT pour .NET ou le SDK OpenTelemetry amont pour .NET,
  chargez-le dans le runtime .NET, configurez-le avec des variables d'environnement
  et envoyez des traces, des métriques et des logs via OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: Créer des spans personnalisés avec l'API OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: Prise en charge des variables d'environnement OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/dotnet/
  tag: Site externe
  text: Instrumentation sans code OpenTelemetry .NET
title: Instrumenter des applications .NET avec OpenTelemetry
---
## Présentation {#overview}

Instrumentez une application .NET en installant un SDK OpenTelemetry pour .NET et en le chargeant dans le runtime .NET en tant que profileur CLR, avec des variables d'environnement. Le SDK OpenTelemetry instrumente les frameworks et bibliothèques pris en charge sans modification de code. Il envoie des traces, des métriques et des logs via OTLP à un OpenTelemetry Collector.

- **SDK DDOT pour .NET** (Preview) : le package `datadog-dotnet-apm`, avec les variables d'environnement qui activent l'exportation OTLP et les conventions sémantiques OpenTelemetry. Il ajoute des [fonctionnalités spécifiques à Datadog](#enable-datadog-specific-capabilities).
- **SDK OpenTelemetry amont pour .NET** : l'instrumentation automatique OpenTelemetry .NET issue du projet OpenTelemetry.

Cette page couvre les applications .NET (Core) et .NET 5+ sur Linux. Pour Windows, consultez [Windows](#windows).

## Installer et exécuter {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK DDOT" %}}

**Prérequis**

- Un [runtime .NET pris en charge][30].
- Le SDK DDOT pour .NET :
  - **Version minimale** : v3.55.0. L'exemple utilise la v3.59.0.
  - **Protocoles pris en charge** : `http/protobuf` (par défaut à partir de la v3.58.0), `http/json` (par défaut de la v3.55.0 à la v3.57.x)
- Un récepteur OTLP que l'application peut atteindre. Datadog recommande le [DDOT Collector][31], qui est en Preview. L'[OpenTelemetry Collector en amont][32] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.
- Recommandé : un [Datadog Agent pour les modules complémentaires du SDK DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), tels que Live Debugger et Continuous Profiler.

L'exemple installe le package Linux x64.


[30]: /fr/tracing/trace_collection/compatibility/dotnet-core/
[31]: /fr/opentelemetry/setup/ddot_collector/
[32]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, les espaces réservés `<OTEL_COLLECTOR_HOST>` et `<DATADOG_AGENT_HOST>`, ainsi que `MyApp.dll` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Téléchargez et installez le SDK DDOT pour .NET :

   ```shell
   DDOT_SDK_VERSION=3.59.0
   curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
   sudo mkdir -p /opt/datadog
   sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
   sudo /opt/datadog/createLogPath.sh
   ```

3. Chargez le SDK DDOT dans le runtime .NET :

   ```shell
   export CORECLR_ENABLE_PROFILING=1
   export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
   export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
   export DD_DOTNET_TRACER_HOME=/opt/datadog
   ```

4. Démarrez l'application :

   ```shell
   dotnet MyApp.dll
   ```

Conservez les quatre variables qui activent les SDK DDOT. Pour les autres architectures et distributions (`.deb`, `.rpm`, musl, arm64), récupérez le package du SDK DDOT sur la [page des versions](https://github.com/DataDog/dd-trace-dotnet/releases). Sur les distributions basées sur musl telles qu'Alpine, `CORECLR_PROFILER_PATH` pointe vers le répertoire `linux-musl-x64`.

Avec `DD_LOGS_INJECTION=true`, le SDK DDOT ajoute les ID de trace et de span aux logs que votre application écrit. Les logs collectés à partir de fichiers ou de la sortie standard sont ensuite corrélés avec les traces. L'attribut de ressource `datadog.log.source` active le [pipeline d'intégration de logs][1] Datadog qui analyse ces logs. Sur Kubernetes, vous pouvez le définir avec l'annotation de pod `resource.opentelemetry.io/datadog.log.source` à la place.

**Pourquoi `DD_LOGS_OTEL_ENABLED=false`** : Avec `DD_LOGS_OTEL_ENABLED=true`, le SDK DDOT pour .NET exporte également les logs `ILogger` via OTLP, en plus de leur sortie habituelle. Si vous collectez également la sortie standard, les mêmes logs atteignent Datadog deux fois. Avec l'exportation des logs OTLP désactivée, chaque ligne de log atteint Datadog une seule fois, via la sortie standard. Elle contient les ID de trace et de span que `DD_LOGS_INJECTION=true` ajoute.

[1]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés à l'OpenTelemetry Collector, que vous déployiez ou non le Datadog Agent. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "SDK OpenTelemetry en amont" %}}

**Prérequis**

- Un runtime .NET pris en charge par l'[instrumentation automatique OpenTelemetry .NET en amont][33].
- Un récepteur OTLP accessible par l'application. Datadog recommande le [DDOT Collector][34], qui est en Preview. L'[OpenTelemetry Collector en amont][35] fonctionne également. Vous choisissez le SDK OpenTelemetry et l'OpenTelemetry Collector indépendamment.


[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /fr/opentelemetry/setup/ddot_collector/
[35]: /fr/opentelemetry/setup/collector_exporter/

1. Définissez les variables d'environnement. Remplacez `my-service`, les attributs de ressource, l'espace réservé `<OTEL_COLLECTOR_HOST>` et `MyApp.dll` par vos valeurs.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. Téléchargez et installez le SDK OpenTelemetry en amont pour .NET (instrumentation automatique) :

   ```shell
   OTEL_DOTNET_AUTO_VERSION=v1.20.0
   curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
   VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh
   ```

3. Chargez le SDK OpenTelemetry en amont dans le runtime .NET :

   ```shell
   chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
   . "$HOME/.otel-dotnet-auto/instrument.sh"
   ```

4. Démarrez l'application :

   ```shell
   dotnet MyApp.dll
   ```

Pour vérifier l'installateur avant de l'exécuter, consultez la [documentation OpenTelemetry](https://opentelemetry.io/docs/zero-code/dotnet/).

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre le SDK DDOT et le SDK OpenTelemetry en amont, modifiez le SDK OpenTelemetry installé, les variables qui le chargent dans le runtime .NET et les variables du SDK DDOT. La configuration principale et votre instrumentation de l'API OpenTelemetry restent les mêmes.

### Containers {#containers}

Définissez les mêmes variables d'environnement avec `ENV` dans le Dockerfile ou dans la spécification du conteneur. Installez le SDK OpenTelemetry au moment de la compilation. Conservez les variables qui chargent le SDK OpenTelemetry dans le runtime .NET dans l'environnement du conteneur. Pour le SDK OpenTelemetry en amont, définissez les variables que `instrument.sh` définit, lesquelles sont listées dans la [documentation OpenTelemetry .NET][6].

### Windows {#windows}

Sur Windows, installez le SDK DDOT pour .NET avec son package MSI, en suivant les étapes d'installation du [SDK Datadog pour .NET][7]. Ensuite, définissez la configuration principale et les variables qui activent les SDK DDOT ci-dessus. Pour le SDK OpenTelemetry en amont pour .NET, utilisez son module PowerShell, `OpenTelemetry.DotNet.Auto.psm1`. Consultez la [documentation OpenTelemetry .NET][6].

## Configurez {#configure}

Le SDK DDOT et le SDK OpenTelemetry en amont pour .NET lisent tous deux les variables d'environnement OpenTelemetry standard, telles que `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS` et `OTEL_TRACES_SAMPLER`. Vous configurez les SDK DDOT avec des variables d'environnement. Consultez la [référence des variables d'environnement][8].

### Métriques runtime {#runtime-metrics}

Pour exporter les métriques de runtime .NET via OTLP, avec les noms des conventions sémantiques OpenTelemetry, définissez `DD_RUNTIME_METRICS_ENABLED=true`. Cela fonctionne sur .NET 6 et versions ultérieures. Consultez [Métriques de runtime OpenTelemetry][41].

## Activer les fonctionnalités spécifiques à Datadog {#enable-datadog-specific-capabilities}

Avec le SDK DDOT pour .NET, vous pouvez utiliser des fonctionnalités spécifiques à Datadog telles que :

- [Continuous Profiler][9] : profils de CPU, de mémoire et de verrouillage. Nécessite le Datadog Agent.
- [Database Monitoring au niveau de la requête SQL][10] : connecte les requêtes de base de données aux traces qui les exécutent.
- [Data Streams Monitoring][11] : latence et débit de bout en bout de vos files d'attente et flux. Nécessite le Datadog Agent.
- [Live Debugger][12] et [Dynamic Instrumentation][13] : inspectez et instrumentez le code en cours d'exécution depuis l'interface Datadog, sans redéploiement. Ils nécessitent le Datadog Agent pour Remote Configuration.

Pour les activer, ajoutez des variables comme celles-ci aux variables d'environnement du SDK DDOT ci-dessus :

```shell
# Continuous Profiler (Linux x64)
export LD_PRELOAD="/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so${LD_PRELOAD:+:$LD_PRELOAD}"
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Pour les fonctionnalités, leurs versions minimales et leurs prérequis, consultez [Compatibilité des fonctionnalités][14].

## Vérifier {#verify}

1. Vérifiez la configuration effective du SDK OpenTelemetry. Avec les SDK DDOT, utilisez les [logs de démarrage][15].
2. Générez du trafic, puis recherchez les traces du service dans [Trace Explorer][16], ses métriques dans [Metrics Explorer][17] et ses logs dans [Log Explorer][18].

En cas de télémétrie manquante ou d'autres problèmes, consultez [Dépannage de l'instrumentation d'application][19].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /fr/tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /fr/opentelemetry/instrument/configuration/
[9]: /fr/profiler/enabling/?prog_lang=dot_net
[10]: /fr/database_monitoring/connect_dbm_and_apm/
[11]: /fr/data_streams/
[12]: /fr/tracing/live_debugger/
[13]: /fr/tracing/trace_collection/dynamic_instrumentation/
[14]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[15]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[16]: /fr/tracing/trace_explorer/
[17]: /fr/metrics/explorer/
[18]: /fr/logs/explorer/
[19]: /fr/opentelemetry/instrument/troubleshooting/
[41]: /fr/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp