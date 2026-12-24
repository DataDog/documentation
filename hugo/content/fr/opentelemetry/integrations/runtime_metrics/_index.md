---
aliases:
- /fr/opentelemetry/runtime_metrics/
- /fr/opentelemetry/integrations/runtime_metrics/go/
- /fr/opentelemetry/integrations/runtime_metrics/dotnet/
- /fr/opentelemetry/integrations/runtime_metrics/java/
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: Documentation
  text: Métriques d'exécution APM
- link: /opentelemetry/mapping/metrics_mapping/
  tag: Documentation
  text: Mappage des métriques OpenTelemetry
title: Métriques de runtime OpenTelemetry
---
## Présentation {#overview}

Les métriques d'exécution fournissent des informations sur les performances des applications, notamment l'utilisation de la mémoire, le ramasse-miettes et la parallélisation. Les SDK Datadog proposent une [collecte de métriques d'exécution][5] pour chaque langage pris en charge, et OpenTelemetry (OTel) collecte également des métriques d'exécution compatibles qui peuvent être envoyées à Datadog via les SDK OpenTelemetry.

## Compatibilité {#compatibility}

Datadog prend en charge les métriques d'exécution OpenTelemetry pour les langages suivants :
- Java
- .NET
- Go
- Node.js
- Python

Pour plus de détails sur le mappage des métriques de host et de conteneur, consultez le [Mappage des métriques OpenTelemetry][1].

## Instructions de configuration {#setup-instructions}

### 1. Prérequis {#1-prerequisites}

- Vous avez correctement [configuré les métriques OpenTelemetry pour les envoyer à Datadog][2].
- Vous avez installé l'[intégration correspondant à votre langage dans Datadog][3].

### 2. Configurer votre application {#2-configure-your-application}

Sélectionnez votre langage pour voir les instructions de configuration du SDK OpenTelemetry afin d'envoyer les métriques d'exécution :

**Remarque** : les métriques d'exécution ne sont exportées que si un `MeterProvider` et un exportateur de métriques sont configurés. Définissez la variable d'environnement `OTEL_METRICS_EXPORTER` ou configurez par programmation un `metricReader` lors de l'initialisation de votre SDK. Pour Go, Node.js et Python, le MeterProvider doit être configuré manuellement ; Java et .NET le configurent automatiquement via leurs agents d'auto-instrumentation.

{{< tabs >}}
{{% tab "Java" %}}

#### Instrumentation automatique {#automatic-instrumentation}

Si vous utilisez l'[instrumentation automatique OpenTelemetry][3] pour les applications Java, les métriques d'exécution sont activées par défaut.

#### Instrumentation manuelle {#manual-instrumentation}

Si vous utilisez l'[instrumentation manuelle OpenTelemetry][4], suivez les guides correspondant à votre version de Java :
- [Java 8][5]
- [Java 17][6]

#### Télémétrie expérimentale {#experimental-telemetry}

L'activation de la télémétrie d'exécution OpenTelemetry expérimentale peut fournir des mappages de métriques supplémentaires entre Datadog et OpenTelemetry pour Java. Pour l'activer, définissez la variable d'environnement suivante :

```
OTEL_INSTRUMENTATION_RUNTIME_TELEMETRY_EMIT_EXPERIMENTAL_TELEMETRY=true
```

#### Métriques JMX supplémentaires {#additional-jmx-metrics}

Pour collecter des métriques JVM supplémentaires au-delà de l'instrumentation d'exécution par défaut, installez l'[OpenTelemetry JMX Metric Scraper][9]. Le scraper récupère les MBeans via JMX et les émet sous forme de métriques OpenTelemetry, que Datadog associe ensuite aux métriques d'exécution (voir le [tableau JVM Contrib](#jvm-contrib) dans [Données collectées](#data-collected)).

Configurez le scraper avec `otel.jmx.target.source=legacy` pour collecter ces métriques supplémentaires. La source `instrumentation` du scraper émet les mêmes métriques de convention sémantique déjà produites nativement par le SDK Java OpenTelemetry ; elle ne fournit donc pas de couverture supplémentaire.

**Remarque** : la version minimale prise en charge de l'agent Java OpenTelemetry est [2.0.0](https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/tag/v2.0.0).

[3]: https://opentelemetry.io/docs/instrumentation/java/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/java/manual/
[5]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java8/library
[6]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java17/library
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor
[9]: https://github.com/open-telemetry/opentelemetry-java-contrib/tree/main/jmx-scraper

{{% /tab %}}

{{% tab "Go" %}}

#### Instrumentation manuelle {#manual-instrumentation-1}

Les applications OpenTelemetry Go sont [instrumentées manuellement][3]. Pour activer les métriques d'exécution, consultez la documentation du [package runtime][4].

**Remarque** : la version minimale prise en charge de [`go.opentelemetry.io/contrib/instrumentation/runtime`][4] est v0.46.0, qui nécessite également Go 1.20+ et [OpenTelemetry Go SDK v1.21.0+](https://github.com/open-telemetry/opentelemetry-go/releases/tag/v1.21.0).

[3]: https://opentelemetry.io/docs/instrumentation/go/manual/
[4]: https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/cumulativetodeltaprocessor

{{% /tab %}}

{{% tab ".NET" %}}

#### Instrumentation automatique {#automatic-instrumentation-1}

Si vous utilisez l'[instrumentation automatique OpenTelemetry][3] pour les applications .NET, les métriques d'exécution sont activées par défaut.

#### Instrumentation manuelle {#manual-instrumentation-2}

Si vous utilisez l'[instrumentation manuelle OpenTelemetry][4], consultez la documentation de la bibliothèque [OpenTelemetry.Instrumentation.Runtime][5].

#### Intervalle d'exportation des métriques {#metric-export-interval}

L'intervalle d'exportation des métriques par défaut pour le SDK OTel .NET diffère de celui par défaut pour le SDK Datadog .NET. Datadog recommande de définir la variable d'environnement [OTEL_METRIC_EXPORT_INTERVAL][7] sur votre service .NET pour qu'elle corresponde à l'intervalle d'exportation des métriques Datadog par défaut :

```
OTEL_METRIC_EXPORT_INTERVAL=10000
```

**Remarque** : la version minimale prise en charge du SDK OpenTelemetry .NET est [1.5.0](https://github.com/open-telemetry/opentelemetry-dotnet/releases/tag/core-1.5.0).

[3]: https://opentelemetry.io/docs/instrumentation/net/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/net/manual/
[5]: https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime
[7]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#periodic-exporting-metricreader
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor

{{% /tab %}}

{{% tab "Node.js" %}}

#### Instrumentation automatique {#automatic-instrumentation-2}

Si vous utilisez l'[instrumentation automatique OpenTelemetry][3] pour les applications Node.js, les métriques d'exécution sont activées par défaut via le package [`@opentelemetry/instrumentation-runtime-node`][5].

#### Instrumentation manuelle {#manual-instrumentation-3}

Si vous utilisez l'[instrumentation manuelle OpenTelemetry][4], consultez la documentation de la bibliothèque [`@opentelemetry/instrumentation-runtime-node`][5].

#### Métriques du host {#host-metrics}

Les métriques au niveau du host, telles que l'utilisation du processeur système et de la mémoire, ne sont pas incluses dans l'instrumentation automatique OpenTelemetry. Pour collecter ces métriques :

1. Installez et configurez le package [`@opentelemetry/host-metrics`][6] :
   
   ```shell
   npm install @opentelemetry/host-metrics
   ```

2. Initialisez le package avec votre `MeterProvider` existant :

   ```javascript
   const { HostMetrics } = require('@opentelemetry/host-metrics');
   const { metrics } = require('@opentelemetry/api');
   const hostMetrics = new HostMetrics({
     meterProvider: metrics.getMeterProvider(),
   });
   hostMetrics.start();
   ```

Pour obtenir la liste des métriques collectées par ce package, consultez le [tableau Node.js Contrib Host](#nodejs-contrib-host).

**Remarque** : la version minimale prise en charge de [`@opentelemetry/instrumentation-runtime-node`][5] est [0.9.0](https://github.com/open-telemetry/opentelemetry-js-contrib/releases/tag/instrumentation-runtime-node-v0.9.0).

[3]: https://opentelemetry.io/docs/zero-code/js/
[4]: https://opentelemetry.io/docs/languages/js/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/instrumentation-runtime-node
[6]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics

{{% /tab %}}

{{% tab "Python" %}}

#### Installation {#installation}

Les métriques d'exécution ne sont pas activées par défaut pour les applications Python. Installez le package [`opentelemetry-instrumentation-system-metrics`][5] :

```shell
pip install opentelemetry-instrumentation-system-metrics
```

#### Instrumentation automatique {#automatic-instrumentation-3}

Si vous utilisez l'[instrumentation automatique OpenTelemetry][3] pour les applications Python, `opentelemetry-instrument` détecte et active le package après l'installation.

#### Instrumentation manuelle {#manual-instrumentation-4}

Si vous utilisez l'[instrumentation manuelle OpenTelemetry][4], activez le package dans votre application :

```python
from opentelemetry.instrumentation.system_metrics import SystemMetricsInstrumentor

SystemMetricsInstrumentor().instrument()
```

[3]: https://opentelemetry.io/docs/zero-code/python/
[4]: https://opentelemetry.io/docs/languages/python/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics

{{% /tab %}}

{{< /tabs >}}

## Afficher les dashboards des métriques d'exécution {#view-runtime-metric-dashboards}

Une fois la configuration terminée, vous pouvez afficher les métriques d'exécution dans :
- La page de détails du service (voir l'exemple Java ci-dessous)
- L'onglet des métriques du graphique en flamme
- Dashboards d'exécution par défaut ([Exemple Java][7])

{{< img src="opentelemetry/otel_runtime_metrics_service_page.png" alt="Page de service affichant les métriques d'exécution OpenTelemetry dans l'onglet JVM Metrics" style="width:100%;" >}}

## Données collectées {#data-collected}

Les tableaux suivants répertorient les métriques d'exécution OpenTelemetry collectées pour les expériences intégrées prêtes à l'emploi de Datadog, accompagnées d'une description et de toute condition d'attribut (**Filter**) que Datadog utilise pour identifier le point de données correct.

Pour la configuration du processeur du Collector requise pour rendre ces métriques compatibles avec Datadog, consultez les instructions de [configuration du Collector](#2-configure-your-application) ci-dessus.

{{< tabs >}}
{{< tab "Java" >}}

<h3>Instrumentation de la JVM</h3>
<p>Ces métriques sont collectées lors de l'utilisation de la dernière version du SDK Java OpenTelemetry.</p>
{{< mapping-table resource="jvm-instrumentation.csv">}}

<h3>JVM Contrib</h3>
<p>Ces métriques sont collectées lors de l'utilisation d'OpenTelemetry JMX Metric Scraper.</p>
{{< mapping-table resource="jvm-contrib.csv">}}

<h3>Métriques JVM obsolètes</h3>
<p>Ces métriques sont collectées lors de l'utilisation des versions 1.32.0 et antérieures du SDK Java OpenTelemetry.</p>
{{< mapping-table resource="jvm-deprecated.csv">}}

{{< /tab >}}

{{< tab "Go" >}}

<h3>Métriques d'exécution Go</h3>
<p>Ces métriques sont collectées par le <a href="https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime">package d'instrumentation de l'environnement d'exécution</a> d'OpenTelemetry Go.</p>
{{< mapping-table resource="go-contrib-runtime.csv">}}

{{< /tab >}}

{{< tab ".NET" >}}

<h3>.NET System.Runtime</h3>
<p>Ces métriques sont émises par l'instrument de mesure intégré à l'environnement d'exécution .NET <code>System.Runtime</code> à partir de .NET 9.0. Le SDK OpenTelemetry les collecte et les exporte automatiquement.</p>
{{< mapping-table resource="dotnet.csv">}}

<h3>.NET Contrib Runtime</h3>
<p>Ces métriques sont collectées par le package <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime">OpenTelemetry.Instrumentation.Runtime</a>. À partir de .NET 9.0, ces métriques font doublon avec les métriques System.Runtime ci-dessus.</p>
{{< mapping-table resource="dotnet-contrib-runtime.csv">}}

<h3>.NET Contrib Process</h3>
<p>Ces métriques sont collectées par le package <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Process">OpenTelemetry.Instrumentation.Process</a>.</p>
{{< mapping-table resource="dotnet-contrib-process.csv">}}

{{< /tab >}}

{{< tab "Node.js" >}}

<h3>Node.js Contrib Runtime</h3>
<p>Ces métriques sont émises par l'instrumentation automatique avec la dernière version du SDK OpenTelemetry Node.js.</p>
{{< mapping-table resource="node-contrib-runtime.csv">}}

<h3>Node.js Contrib Host</h3>
<p>Ces métriques sont collectées par le package <a href="https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics">@opentelemetry/host-metrics</a>. Ce package n'est pas inclus dans l'instrumentation automatique OpenTelemetry et doit être installé et configuré manuellement.</p>
{{< mapping-table resource="node-contrib-host.csv">}}

{{< /tab >}}

{{% tab "Python" %}}

<h3>Métriques d'exécution Python</h3>
<p>Ces métriques sont collectées par le <a href="https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics"><code>opentelemetry-instrumentation-system-metrics</code></a> package. Le tableau suivant répertorie les équivalences conceptuelles entre les métriques d'exécution Python d'OpenTelemetry et de Datadog. Il n'existe pas de mappage direct des noms de métriques car les types de métriques diffèrent entre les deux systèmes.</p>

| OTEL | Datadog | Description | Filtre |
| --- | --- | --- | --- |
| `process.cpu.time` | `runtime.python.cpu.time.sys` | Nombre de secondes d'exécution dans le noyau. | `type` : `system` |
| `process.cpu.time` | `runtime.python.cpu.time.user` | Nombre de secondes d'exécution en dehors du noyau. | `type` : `user` |
| `process.cpu.utilization` | `runtime.python.cpu.percent` | Pourcentage d'utilisation du CPU. OTel divise la valeur brute par le produit de 100 et du nombre de cœurs CPU. | |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.voluntary` | Nombre de changements de contexte volontaires. | `type` : `voluntary` |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.involuntary` | Nombre de changements de contexte involontaires. | `type` : `involuntary` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen0` | Nombre d'objets de génération 0. | `count` : `0` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen1` | Nombre d'objets de génération 1. | `count` : `1` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen2` | Nombre d'objets de génération 2. | `count` : `2` |
| `process.memory.usage` | `runtime.python.mem.rss` | Mémoire résidente. | |
| `process.thread.count` | `runtime.python.thread_count` | Nombre de threads. | |

{{% /tab %}}

{{< /tabs >}}

## Dépannage {#troubleshooting}

### Mappage des noms de métriques {#metric-name-mapping}

Les métriques d'exécution OpenTelemetry sont mappées à Datadog par nom de métrique. Ne renommez pas les métriques du host pour les métriques d'exécution OpenTelemetry, car cela rompt le mappage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/mapping/metrics_mapping/
[2]: /fr/opentelemetry/setup/
[3]: https://app.datadoghq.com/integrations
[5]: /fr/tracing/metrics/runtime_metrics/
[7]: https://app.datadoghq.com/dash/integration/256/jvm-metrics