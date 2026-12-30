---
algolia:
  tags:
  - opentelemetry
  - open telemetry
  - otel
aliases:
- /fr/tracing/setup_overview/open_standards/
- /fr/opentelemetry/interoperability/
cascade:
  algolia:
    rank: 70
description: Envoyez des traces, des métriques et des logs OpenTelemetry à Datadog.
  Utilisez la configuration DDOT recommandée, la configuration OpenTelemetry en amont
  si vous utilisez uniquement des composants du projet OpenTelemetry, ou une autre
  méthode pour envoyer vos données.
further_reading:
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité des fonctionnalités
- link: /opentelemetry/instrument/
  tag: Documentation
  text: Instrumenter vos applications
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données à Datadog
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  tag: Blog
  text: Partenariat de Datadog avec OpenTelemetry
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: Blog
  text: Surveiller les apps instrumentées avec OpenTelemetry grâce à la prise en charge
    du contexte des traces W3C
- link: https://www.datadoghq.com/blog/aws-opentelemetry-lambda-layer-datadog/
  tag: Blog
  text: En savoir plus sur la couche Lambda gérée AWS pour OpenTelemetry
- link: https://www.datadoghq.com/blog/correlate-traces-datadog-rum-otel/
  tag: Blog
  text: Mettre en corrélation les événements Datadog RUM avec les traces de vos applications
    instrumentées via OpenTelemetry
- link: https://www.datadoghq.com/blog/opentelemetry-runtime-metrics-datadog/
  tag: Blog
  text: Surveillez les métriques d'exécution des applications instrumentées avec OTel
    via Datadog APM
- link: https://www.datadoghq.com/blog/otel-deployments/
  tag: Blog
  text: Comment choisir votre déploiement OpenTelemetry
- link: https://learn.datadoghq.com/courses/otel-with-datadog
  tag: Centre d'apprentissage
  text: Introduction à OpenTelemetry avec Datadog
- link: https://learn.datadoghq.com/courses/understanding-opentelemetry
  tag: Centre d'apprentissage
  text: Comprendre OpenTelemetry
- link: https://www.datadoghq.com/blog/control-trace-volume-with-opentelemetry-tail-based-sampling/
  tag: Blog
  text: Contrôlez le volume de traces avec l'échantillonnage basé sur la fin (tail-based
    sampling) d'OpenTelemetry
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Passez à OpenTelemetry à votre rythme avec Datadog OpenTelemetry (DDOT)
title: OpenTelemetry dans Datadog
---
{{< learning-center-callout hide_image="true" header="Essayez « Introduction à OTel avec Datadog » dans le Learning Center" btn_title="Inscrivez-vous maintenant" btn_url="https://learn.datadoghq.com/courses/otel-with-datadog">}}
  Apprenez à configurer OpenTelemetry pour exporter des métriques, des traces et des logs vers Datadog, et explorez les données collectées sur la plateforme.
{{< /learning-center-callout >}}

## Présentation {#overview}

Utilisez Datadog pour surveiller la santé de vos services et enquêter sur les problèmes à partir de vos données [OpenTelemetry][1] (OTel). Regroupez les traces, les métriques, les logs et les données d'infrastructure pour comprendre où un problème survient et ce qui pourrait en être la cause.

- **Surveillez vos services** : suivez les taux de requêtes, les erreurs et la latence, et créez des dashboards et des alertes à partir de vos données OpenTelemetry.
- **Enquêtez sur tous les signaux** : suivez une requête lente à travers les services, examinez les logs associés et vérifiez l'utilisation des ressources sur les hosts et les conteneurs concernés.
- **Conservez votre instrumentation OpenTelemetry** : adoptez les composants Datadog OpenTelemetry (DDOT) un par un, ou envoyez des données via le protocole OpenTelemetry (OTLP) à partir de SDK et de collecteurs OpenTelemetry en amont. Les composants DDOT fonctionnent à la place de leurs équivalents en amont, vous pouvez donc basculer de l'un à l'autre.

Datadog mappe les attributs de ressource `service.name`, `deployment.environment.name` et `service.version` aux [tags de service unifiés][2], afin que vous puissiez filtrer la télémétrie par service, environnement et version. Pour les exigences de corrélation et la configuration, consultez [Corréler des données OpenTelemetry][3].

## Choisir une configuration {#choose-a-setup}

Chaque configuration comporte deux parties : un SDK dans votre application et une route qui envoie vos données à Datadog. Datadog recommande la configuration DDOT. Si vous utilisez uniquement des composants du projet OpenTelemetry, utilisez la configuration OpenTelemetry en amont. Vous pouvez également combiner des composants des deux configurations : par exemple, un SDK DDOT peut envoyer des données vers un collecteur en amont. Consultez [Envoyer des données OpenTelemetry à Datadog][13]. Pour choisir votre SDK en premier, consultez [Instrumenter vos applications][15].

### DDOT (recommandé) {#ddot-recommended}

Datadog OpenTelemetry (DDOT) est un ensemble de composants OpenTelemetry que Datadog développe et prend en charge. Chacun remplace un composant en amont, vous pouvez donc les adopter un par un. Les composants DDOT envoient des données OTLP standard, vous pouvez donc également envoyer vos données vers d'autres backends compatibles OTLP.

{{< img src="/opentelemetry/setup/otel-path-ddot.png" alt="Le SDK DDOT envoie des données OTLP au collecteur DDOT, qui envoie la télémétrie à Datadog. Un Datadog Agent recommandé fournit Remote Configuration." style="width:100%;" >}}

| Composant | Ce qu’il fait |
|---|---|
| [SDK DDOT][4] (Preview) | Instrumentez votre application. Un SDK DDOT est la version Datadog du SDK OpenTelemetry pour votre langage, avec le support de Datadog et des fonctionnalités spécifiques à Datadog, telles que Live Debugger, Dynamic Instrumentation, Database Monitoring et Continuous Profiler. |
| [Collecteur DDOT][5] (Preview) | Reçoit votre télémétrie, la traite et l'envoie à Datadog. Il s'agit d'un collecteur OpenTelemetry construit par Datadog. |
| [Full-Host Profiler][6] (Limited Availability) | Établit le profil de chaque processus sur un host. |

Déployez les composants DDOT avec des outils OpenTelemetry standard, tels que l'opérateur OpenTelemetry et les charts Helm. Datadog recommande [d'exécuter le Datadog Agent à leurs côtés][7] pour bénéficier des fonctionnalités DDOT spécifiques à Datadog, telles que Live Debugger, Dynamic Instrumentation et Continuous Profiler. Les traces, les métriques et les logs sont toujours envoyés via OTLP au collecteur. Consultez [Compatibilité des fonctionnalités][14].

**Idéal pour** : les Teams qui souhaitent que Datadog crée et prenne en charge leurs composants OpenTelemetry.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/?tab=ddot" >}}Installer DDOT avec le guide de démarrage rapide Kubernetes{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/" >}}En savoir plus sur le collecteur DDOT{{< /nextlink >}}
{{< /whatsnext >}}

### OpenTelemetry en amont {#upstream-opentelemetry}

Utilisez le [SDK OpenTelemetry en amont][8] et le [collecteur OpenTelemetry en amont][9], et envoyez des données OTLP vers l'ingestion OTLP de Datadog. Chaque composant provient du projet OpenTelemetry.

{{< img src="/opentelemetry/setup/otel-path-upstream.png" alt="Le SDK OpenTelemetry en amont envoie des données OTLP au collecteur OpenTelemetry en amont, qui les envoie via HTTP à Datadog." style="width:100%;" >}}

**Idéal pour** : les Teams dont la politique autorise uniquement les composants OpenTelemetry amont, ou les applications dans des langages non pris en charge par les SDK DDOT.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/?tab=upstream" >}}Installer OpenTelemetry en amont avec le guide de démarrage rapide Kubernetes{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/collector_exporter/" >}}Configurer le collecteur OpenTelemetry en amont{{< /nextlink >}}
{{< /whatsnext >}}

## Autres configurations {#other-setups}

| Si vous | Utilisez |
|---|---|
| Vous ne pouvez pas exécuter de Collector, par exemple sur des fonctions serverless ou des plateformes gérées | [Ingestion OTLP directe][10] : vos applications envoient des données via OTLP directement à Datadog. |
| Vous exécutez déjà le Datadog Agent | [Le Datadog Agent][11] : le Datadog Agent reçoit les données OTLP sur son endpoint OTLP ou exécute le [Collector de l'Agent][16], un Collector OpenTelemetry qui s'exécute aux côtés du Datadog Agent. |
| Exécutez un collecteur qui utilise Datadog Exporter | [Datadog Exporter][12] : conservez votre configuration existante. |

Pour comparer chaque configuration, consultez [Envoyer des données OpenTelemetry à Datadog][13]. Pour vérifier quelles fonctionnalités Datadog chaque configuration prend en charge, consultez [Compatibilité des fonctionnalités][14].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/
[2]: /fr/getting_started/tagging/unified_service_tagging/
[3]: /fr/opentelemetry/correlate/
[4]: /fr/opentelemetry/instrument/ddot_sdks/
[5]: /fr/opentelemetry/setup/ddot_collector/
[6]: /fr/profiler/enabling/full_host/
[7]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[8]: /fr/opentelemetry/instrument/upstream_otel_sdks/
[9]: /fr/opentelemetry/setup/collector_exporter/
[10]: /fr/opentelemetry/setup/otlp_ingest/
[11]: /fr/opentelemetry/setup/agent/
[12]: /fr/opentelemetry/setup/collector_exporter/datadog_exporter/
[13]: /fr/opentelemetry/setup/
[14]: /fr/opentelemetry/compatibility/
[15]: /fr/opentelemetry/instrument/
[16]: /fr/opentelemetry/setup/agent/#agents-collector