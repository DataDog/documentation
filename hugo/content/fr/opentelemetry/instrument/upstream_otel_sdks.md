---
aliases:
- /fr/opentelemetry/instrument/otel_sdks/
description: Déployez les SDK OpenTelemetry amont avec OpenTelemetry Operator, lors
  de la compilation des applications ou à l'aide de l'automatisation du déploiement,
  et envoyez la télémétrie à Datadog.
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: Site externe
  text: SDK OpenTelemetry par langage
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données OpenTelemetry à Datadog
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité des fonctionnalités OpenTelemetry
title: Utilisation des SDK OpenTelemetry amont
---
Les SDK OpenTelemetry amont sont maintenus et pris en charge par la communauté OpenTelemetry, et exportent la télémétrie avec OTLP. Datadog prend en charge les traces, les métriques et les logs produits par ces SDK. Utilisez les SDK OpenTelemetry amont si la politique de votre organisation n'autorise que les composants OpenTelemetry amont, ou pour les langages non encore couverts par les SDK DDOT.

<div class="alert alert-info">Les traces, métriques et logs provenant des SDK OpenTelemetry amont fonctionnent dans Datadog. Les fonctionnalités spécifiques à Datadog, telles que Live Debugger, Dynamic Instrumentation et Database Monitoring au niveau des requêtes SQL, nécessitent des <a href="/opentelemetry/instrument/ddot_sdks/">SDK DDOT</a>. Consultez <a href="/opentelemetry/compatibility/">Compatibilité des fonctionnalités</a> pour plus de détails.</div>

## Méthodes de déploiement {#deployment-methods}

Un SDK OpenTelemetry amont existant peut envoyer de la télémétrie à Datadog sans être remplacé. Pour une nouvelle installation, suivez la documentation OpenTelemetry correspondant à votre environnement et à votre langage.

Pour ajouter ultérieurement des fonctionnalités spécifiques à Datadog, remplacez le SDK amont par son équivalent [SDK DDOT][14]. Votre instrumentation et votre configuration de l'API OpenTelemetry restent inchangées.

| Environnement | Méthode | Idéal pour |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][3] | Auto-instrumentation et configuration gérées de manière centralisée via des ressources Kubernetes et des annotations de charge de travail. |
| Kubernetes, autres conteneurs, hôtes ou serverless | [Installation du SDK spécifique au langage][4] | Installation du SDK ou auto-instrumentation dans le build ou le déploiement de l'application. |

## Envoyer des données de télémétrie à Datadog {#send-telemetry-to-datadog}

Pour obtenir des instructions sur le routage et la configuration de la télémétrie, consultez [Envoyer des données OpenTelemetry à Datadog][7]. L'installation du SDK et le routage de la télémétrie sont des choix distincts. Si la politique de votre organisation n'autorise que les composants OpenTelemetry amont, utilisez l'[OpenTelemetry Collector amont][15].

## Afficher votre télémétrie {#view-your-telemetry}

Affichez les traces de votre application dans [Trace Explorer][10], les métriques dans [Metrics Explorer][11] et les logs dans [Log Explorer][12]. En cas de télémétrie manquante, consultez [Résolution des problèmes liés à OpenTelemetry][13].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/languages/
[7]: /fr/opentelemetry/setup/
[10]: /fr/tracing/trace_explorer/
[11]: /fr/metrics/explorer/
[12]: /fr/logs/explorer/
[13]: /fr/opentelemetry/troubleshooting/
[14]: /fr/opentelemetry/instrument/ddot_sdks/
[15]: /fr/opentelemetry/setup/collector_exporter/