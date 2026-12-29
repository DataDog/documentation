---
aliases:
- /fr/opentelemetry/interoperability/trace_context_propagation/
description: Les SDK OpenTelemetry propagent le contexte de trace à l'aide de W3C
  Trace Context et de Baggage, ce qui relie également leurs traces à celles des services
  instrumentés à l'aide des SDK Datadog.
further_reading:
- link: tracing/glossary/
  tag: Documentation
  text: Comprendre la terminologie APM
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: Blog
  text: Surveiller les apps instrumentées avec OpenTelemetry grâce à la prise en charge
    du contexte des traces W3C
- link: /opentelemetry/instrument/mixed_instrumentation/
  tag: Documentation
  text: Instrumentation mixte OpenTelemetry et native Datadog
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentation
  text: Propagation du contexte de trace avec les SDK Datadog
title: Propagation du contexte de traces
---
## Présentation {#overview}

Les SDK OpenTelemetry, les SDK DDOT et les SDK OpenTelemetry en amont propagent le contexte d'une trace distribuée avec les propagateurs [W3C Trace Context][1] (`tracecontext`) et [W3C Baggage][2] (`baggage`), qui sont les valeurs par défaut d'OpenTelemetry. L'OpenTelemetry Operator les définit également. Vous n'avez pas besoin de configurer la propagation.

Pour modifier les propagateurs, définissez la variable d'environnement standard `OTEL_PROPAGATORS`, par exemple `OTEL_PROPAGATORS=tracecontext,baggage,b3`. Consultez la [spécification des propagateurs OpenTelemetry][3]. Les SDK DDOT mappent `OTEL_PROPAGATORS` vers `DD_TRACE_PROPAGATION_STYLE`. Consultez [Configuration][4] pour les valeurs prises en charge par chaque langage.

## Services instrumentés avec les SDK Datadog {#services-instrumented-with-datadog-sdks}

Les versions récentes de tous les SDK Datadog extraient et injectent `datadog`, `tracecontext` et `baggage` par défaut, ce qui permet de relier leurs traces à celles des SDK OpenTelemetry via W3C Trace Context. Pour connecter des services qui propagent uniquement le style `datadog`, consultez [Instrumentation mixte OpenTelemetry et native Datadog][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.w3.org/TR/trace-context/
[2]: https://www.w3.org/TR/baggage/
[3]: https://opentelemetry.io/docs/specs/otel/context/api-propagators/
[4]: /fr/opentelemetry/instrument/configuration/#general-sdk-configuration
[5]: /fr/opentelemetry/instrument/mixed_instrumentation/#keep-the-traces-connected