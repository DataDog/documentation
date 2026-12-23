---
algolia:
  tags:
  - otel custom instrumentation
aliases:
- /fr/opentelemetry/instrument/dd_sdks/
- /fr/opentelemetry/instrument/dd_otel_sdks/
- /fr/opentelemetry/instrument/ddot_sdks/otlp_trace_export/
- /fr/opentelemetry/instrument/dd_sdks/otlp_trace_export/
- /fr/opentelemetry/instrument/dd_otel_sdks/otlp_trace_export/
description: Utilisez les SDK DDOT, la version Datadog des SDK OpenTelemetry, avec
  la prise en charge des API OpenTelemetry, d'OTLP et de fonctionnalités supplémentaires
  spécifiques à Datadog.
further_reading:
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité des fonctionnalités OpenTelemetry
- link: /opentelemetry/setup/ddot_collector/
  tag: Documentation
  text: DDOT Collector
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Passer à OpenTelemetry à votre rythme avec Datadog OpenTelemetry (DDOT)
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Site externe
  text: Instrumentation automatique de l'opérateur OpenTelemetry
title: Utilisation des SDK DDOT
---
{{< callout header="faux" btn_hidden="true" >}}
Les SDK DDOT sont en Preview.
{{< /callout >}}

Les SDK DDOT sont la version Datadog des SDK OpenTelemetry. Ils émettent des traces, des métriques et des logs qui suivent les conventions sémantiques OpenTelemetry via OTLP. Ils utilisent la configuration et les outils de déploiement OpenTelemetry standard, et ajoutent des fonctionnalités spécifiques à Datadog. Les SDK DDOT sont disponibles pour Java, .NET, Node.js, Python et Go.

Les SDK DDOT ajoutent des fonctionnalités telles que Live Debugger, Dynamic Instrumentation, Database Monitoring au niveau des requêtes SQL, Data Streams Monitoring et Continuous Profiler. Certaines fonctionnalités nécessitent le Datadog Agent. Consultez [la compatibilité des fonctionnalités][8] pour connaître les fonctionnalités et exigences supplémentaires.

## Prérequis {#prerequisites}

Installez et attachez un SDK DDOT à votre service, et fournissez un récepteur compatible OTLP accessible qui transfère la télémétrie vers Datadog. Datadog recommande le [DDOT Collector][export-2]. Les SDK DDOT fonctionnent également bien avec l'[OpenTelemetry Collector en amont][export-3].

## Méthodes de déploiement {#deployment-methods}

Installez les SDK DDOT de la même manière que les SDK OpenTelemetry en amont. Toutes les méthodes d'installation disponibles pour les SDK OpenTelemetry en amont fonctionnent pour les SDK DDOT, y compris l'injection par l'opérateur OpenTelemetry et l'installation lors de la compilation ou du déploiement de l'application.

| Environnement | Méthode | Ce qu'elle fait |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][9] | Injecte l'image d'auto-instrumentation configurée dans une ressource `Instrumentation`. |
| Kubernetes, autres conteneurs, hôtes ou environnements sans serveur | [Installation du package SDK][5] | Installe le SDK lors de la compilation ou du déploiement de l'application. |

### Déploiement Kubernetes {#kubernetes-deployment}

La ressource `Instrumentation` de l'opérateur OpenTelemetry sélectionne les images SDK injectées dans les charges de travail. Les images SDK DDOT remplacent les images amont par défaut pour Java, Python, Node.js et .NET.

Le [guide d'installation Kubernetes DDOT][14] inclut des images d'instrumentation SDK OpenTelemetry, une ressource `Instrumentation` et des annotations de charge de travail. Pour un déploiement d'opérateur ou de collecteur existant, consultez [Adapter une configuration existante pour DDOT][15]. Pour les concepts et les options de configuration de l'opérateur OpenTelemetry, consultez [Instrumentation automatique de l'opérateur OpenTelemetry][9].

Les applications Go incluent le SDK et l'instrumentation au moment de la compilation, généralement dans le Dockerfile. Pour DDOT Go, utilisez [Orchestrion][16]. Le SDK OpenTelemetry Go amont utilise plutôt l'instrumentation au moment de la compilation OpenTelemetry Go (`otelc`). L'annotation `instrumentation.opentelemetry.io/inject-sdk` de l'opérateur OpenTelemetry fournit la configuration à l'application, mais elle n'installe pas de SDK.

### Installation de l'application {#application-installation}

Pour une installation sans l'opérateur OpenTelemetry, suivez les [instructions d'installation pour votre langage][5], puis appliquez la [configuration OpenTelemetry ci-dessous](#configure-opentelemetry-mode-and-export) pour envoyer la télémétrie OTLP à votre collecteur. Certaines fonctionnalités nécessitent le Datadog Agent ; consultez la [compatibilité des fonctionnalités][8].

## Configurer l'exportation OTLP {#configure-opentelemetry-mode-and-export}

Les SDK DDOT envoient des traces, des métriques et des logs via OTLP à un collecteur OpenTelemetry. Le collecteur peut regrouper, enrichir et acheminer la télémétrie avant de l'exporter vers Datadog ou un autre backend compatible OTLP. Ces signaux ne passent pas par le Datadog Agent. Datadog recommande d'exécuter un Datadog Agent parallèlement au collecteur pour bénéficier des fonctionnalités spécifiques à Datadog des SDK DDOT, telles que Live Debugger, Dynamic Instrumentation, Data Streams Monitoring et Continuous Profiler. Le Datadog Agent relaie Remote Configuration et transporte les données de ces fonctionnalités, telles que les snapshots Live Debugger, les statistiques de chemin Data Streams Monitoring et les profils. Il ne collecte aucune télémétrie OpenTelemetry principale : les traces, les métriques et les logs continuent de transiter via OTLP vers le collecteur. Consultez la [compatibilité des fonctionnalités][8] pour connaître la prise en charge des langages et les exigences en matière de fonctionnalités.

### Prise en charge des langages {#language-support}

Sélectionnez votre langage pour voir la version minimale du SDK et les protocoles pris en charge pour l'exportation de traces OTLP.

{{< programming-lang-wrapper langs="java,python,nodejs,go,.net" >}}

{{< programming-lang lang="java" >}}
- **Version minimale** : v1.62.0
- **Protocoles pris en charge** : `http/protobuf` (par défaut), `grpc`, `http/json` (v1.65.0+)
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}
- **Version minimale** : v4.8.0
- **Protocoles pris en charge** : `http/protobuf` (v4.14.0+, par défaut), `http/json` (par défaut avant v4.14.0), `grpc` (v4.17.0+)
{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}
- **Version minimale** : v5.98.0
- **Protocoles pris en charge** : `http/json`
{{< /programming-lang >}}

{{< programming-lang lang="go" >}}
- **Version minimale** : v2.8.0
- **Protocoles pris en charge** : `http/protobuf`
{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}
- **Version minimale** : v3.41.0
- **Protocoles pris en charge** : `http/protobuf` (v3.45.0+, par défaut à partir de v3.58.0), `http/json` (par défaut avant v3.58.0)
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### Activer l'exportation OTLP et la sémantique OpenTelemetry {#enable-otlp-trace-export}

Définissez les variables d'environnement suivantes pour transformer un SDK Datadog en SDK DDOT : exportation OTLP des traces, des métriques et des logs, les API OpenTelemetry et les conventions sémantiques de trace OpenTelemetry :

```text
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
DD_LOGS_OTEL_ENABLED=true
```

Pour envoyer des traces vers un récepteur à une autre adresse, définissez `OTEL_EXPORTER_OTLP_ENDPOINT` ou, pour les traces, `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`. Les versions 2.8.0 à 2.11.2 de DDOT Go ignorent `OTEL_EXPORTER_OTLP_ENDPOINT` ; avec ces versions, définissez `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` (par exemple, `http://<collector>:4318/v1/traces`), ou effectuez une mise à niveau vers la version 2.12.0 ou ultérieure. Consultez la documentation sur la [configuration de l'exportateur OTLP][export-4] pour plus de détails. Consultez [la prise en charge de l'API OpenTelemetry][1] et la [référence des variables d'environnement][7] pour la configuration spécifique aux signaux.

Pour que les pipelines d'intégration de logs Datadog analysent vos logs, définissez l'attribut de ressource `datadog.log.source`. Sur Kubernetes, utilisez l'annotation de pod `resource.opentelemetry.io/datadog.log.source`. Consultez [Activer les pipelines d'intégration de logs][22].

### Sémantique de trace OpenTelemetry {#opentelemetry-trace-semantics}

Définissez `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` pour activer les conventions de trace OpenTelemetry. Pour l'instrumentation client et serveur HTTP, utilisez les versions ci-dessous ou ultérieures :

| SDK | Version |
|---|---|
| Java | [1.68.0][export-15] |
| Python | [4.17.0][export-16] |
| Node.js | [5.110.0][export-17] |
| Go | [2.12.0][export-18] |
| .NET | [3.55.0][export-14] |

Ces versions constituent une base pour l'instrumentation HTTP. Les versions et protocoles d'exportation OTLP sont répertoriés dans [Prise en charge des langages](#language-support). La couverture des conventions sémantiques varie selon l'instrumentation ; consultez les notes de version du SDK accessibles via les liens pour plus de détails.

### Échantillonnage et métriques de trace {#sampling-and-trace-metrics}

Les SDK DDOT appliquent l'échantillonnage avant l'exportation OTLP et enregistrent la probabilité d'échantillonnage dans l'attribut `tracestate` des spans. Utilisez les versions ci-dessous et un [récepteur compatible][export-8] pour extrapoler les métriques de trace à partir de cette probabilité.

| SDK DDOT | Version minimale pour la probabilité d'échantillonnage dans les spans OTLP |
| --- | --- |
| Java | [1.67.0][export-9] |
| Python | [4.15.0][export-10] |
| Node.js | [6.20.0][export-11] ou [5.131.0][export-12] |
| Go | [2.11.0][export-13] |
| .NET | [3.55.0][export-14] |

## Changer d'instrumentation {#switch-instrumentation}

- **À partir d'un SDK Datadog utilisant la sémantique et les protocoles Datadog :** Appliquez les [paramètres OpenTelemetry ci-dessus](#configure-opentelemetry-mode-and-export) au SDK installé. Conservez la méthode d'installation existante et les paramètres d'instrumentation définis intentionnellement. Si l'instrumentation en une étape (SSI) gère l'installation, consultez [Adapter une configuration existante pour DDOT][15] avant de modifier les paramètres d'injection ou d'exportation.
- **À partir d'un SDK OpenTelemetry amont :** Remplacez le package SDK, l'image d'auto-instrumentation ou l'instrumentation au moment de la compilation. Conservez l'instrumentation de l'API OpenTelemetry et la configuration standard, et examinez la configuration du fournisseur, du processeur et de l'exportateur spécifiques au SDK.
- **Vers un SDK OpenTelemetry amont :** Modifiez le package SDK ou l'image d'auto-instrumentation, ou, pour Go, l'instrumentation au moment de la compilation. L'instrumentation de l'API OpenTelemetry et la configuration standard restent disponibles. Les fonctionnalités spécifiques à Datadog ne sont plus disponibles, et le code utilisant des API spécifiques à Datadog peut nécessiter des modifications.

Le [guide sur la configuration existante][15] couvre ces chemins de migration.

<span id="current-limitations"></span>

**Remarque** : Conservez `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`, qui fait partie de la [configuration du SDK DDOT](#enable-otlp-trace-export). Sans ce paramètre, le SDK n'est pas un SDK DDOT et les traces utilisent la sémantique Datadog, telle que `http.status_code` au lieu de `http.response.status_code`.

## Configurer les fonctionnalités {#configure-capabilities}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/api_support/" >}}
    <h3>Use the OpenTelemetry API</h3>
    Create custom traces, metrics, and logs with OpenTelemetry APIs. Review support for your language and signal.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/" >}}
    <h3>Use OpenTelemetry instrumentation libraries</h3>
    Review which OpenTelemetry instrumentation libraries work with DDOT SDKs and how to avoid duplicate spans.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/config/environment_variable_support/" >}}
    <h3>Configure environment variables</h3>
    Review the OpenTelemetry SDK and OTLP exporter environment variables supported by DDOT SDKs.
    {{< /nextlink >}}
{{< /whatsnext >}}

### Activer le Continuous Profiler {#enable-continuous-profiler}

Les SDK DDOT prennent en charge le [Continuous Profiler][18] pour le profilage du CPU, de la mémoire et des verrous au sein du processus, avec les mêmes fonctionnalités et la même configuration que les SDK Datadog. Le profilage nécessite un Datadog Agent accessible par l'application. La prise en charge dépend du langage, de l'environnement d'exécution et de la version du SDK. Suivez les [instructions de configuration du profileur pour votre langage][19].

Conservez les paramètres décrits dans [Configurer l'exportation OTLP](#configure-opentelemetry-mode-and-export), activez le profilage et pointez le SDK vers le récepteur APM du Datadog Agent (port `8126` par défaut) :

```text
DD_PROFILING_ENABLED=true
DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

Vous pouvez utiliser `DD_TRACE_AGENT_URL` au lieu de `DD_AGENT_HOST`. Le Datadog Agent ne nécessite aucune configuration spécifique au profilage.

Tant que le [format de profils OpenTelemetry][20] n'est pas stable, les SDK DDOT envoient les profils du Continuous Profiler au format de profil Datadog via le Datadog Agent. Les traces, les métriques et les logs continuent d'être envoyés via OTLP vers le Collector. Sans Datadog Agent, le profileur est désactivé et vos traces, métriques et logs restent inchangés.

La navigation entre les traces et les profils fonctionne avec les spans que les SDK DDOT exportent via OTLP.

Pour le profilage CPU à l'échelle du host de tous les processus d'un nœud Kubernetes, y compris ceux que vous ne pouvez pas instrumenter, sans modifier le code, consultez le [Full-Host Profiler][21] (disponibilité limitée). Il exporte les profils via OTLP et ne collecte pas les profils de mémoire ou de verrouillage.

## Afficher vos données de télémétrie {#view-your-telemetry}

<span id="verify"></span>

Utilisez les [logs de démarrage du SDK][17] pour vérifier la configuration OpenTelemetry effective lors du dépannage de données de télémétrie manquantes ou d'un comportement inattendu. Les paramètres rapportés dépendent du langage et de la version du SDK.

Affichez les traces de votre application dans [Trace Explorer][10], les métriques dans [Metrics Explorer][11] et les logs dans [Log Explorer][12]. Pour les données de télémétrie manquantes, consultez le [dépannage d'OpenTelemetry][13].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/ddot_sdks/api_support/
[5]: /fr/tracing/trace_collection/dd_libraries/#instrument-your-application
[7]: /fr/opentelemetry/config/environment_variable_support/
[8]: /fr/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[9]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[10]: /fr/tracing/trace_explorer/
[11]: /fr/metrics/explorer/
[12]: /fr/logs/explorer/
[13]: /fr/opentelemetry/troubleshooting/
[14]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot#instrument-kubernetes-workloads-with-ddot-sdks
[15]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[16]: /fr/tracing/guide/orchestrion_dockerfile/
[17]: /fr/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[18]: /fr/profiler/
[19]: /fr/profiler/enabling/
[20]: https://opentelemetry.io/docs/concepts/signals/profiles/
[21]: /fr/profiler/enabling/full_host/
[22]: /fr/opentelemetry/config/log_collection/#activate-log-integration-pipelines

[export-2]: /opentelemetry/setup/ddot_collector/
[export-3]: /opentelemetry/setup/collector_exporter/
[export-4]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[export-8]: /opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[export-9]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[export-10]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[export-11]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[export-12]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[export-13]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[export-14]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0
[export-15]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.68.0
[export-16]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.17.0
[export-17]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.110.0
[export-18]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.12.0