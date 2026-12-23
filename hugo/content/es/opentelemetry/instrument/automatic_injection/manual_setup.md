---
description: Configure la inyección automática en Kubernetes con un OpenTelemetry
  Operator y OpenTelemetry Collectors que usted mismo instale y administre, en lugar
  de usar el instalador de OpenTelemetry Kube Stack.
further_reading:
- link: /opentelemetry/instrument/automatic_injection/
  tag: Documentación
  text: Inyección automática con el OpenTelemetry Operator
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: Documentación
  text: Instale el DDOT Collector en Kubernetes
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Sitio externo
  text: Instrumentación automática del OpenTelemetry Operator
title: Use su propio OpenTelemetry Operator
---
## Descripción general {#overview}

Use esta página si ya ejecuta un OpenTelemetry Operator y OpenTelemetry Collectors en su clúster, o si los instala usted mismo en lugar de usar el [instalador de OpenTelemetry Kube Stack][1]. Usted configura:

1. El OpenTelemetry Operator.
2. Un OpenTelemetry Collector ejecutándose como un DaemonSet.
3. Con los SDK de DDOT, un Datadog Agent implementado junto con la configuración de OpenTelemetry, solo para los complementos del SDK de DDOT.
4. Un recurso personalizado `Instrumentation`, un tipo de recurso de Kubernetes que define el OpenTelemetry Operator. Proporciona las imágenes del SDK de OpenTelemetry y su configuración.

Omita los pasos para los componentes que ya estén instalados. Luego, [agregue anotaciones a sus cargas de trabajo][2].

## Instale el OpenTelemetry Operator {#install-the-opentelemetry-operator}

Instale el [OpenTelemetry Operator][3] y cert-manager. El webhook de admisión del OpenTelemetry Operator necesita cert-manager. Para los comandos, consulte [Instale el OpenTelemetry Operator][4].

## Implemente el OpenTelemetry Collector como un DaemonSet {#deploy-the-opentelemetry-collector-as-a-daemonset}

Datadog recomienda ejecutar el OpenTelemetry Collector como un DaemonSet. El OpenTelemetry Collector de cada nodo recibe entonces la telemetría de los pods en ese nodo. Su procesador `k8s_attributes` enriquece la telemetría con los metadatos de Kubernetes y del servidor de los pods, tales como el pod, la carga de trabajo y el nombre del servidor.

{{< tabs >}}
{{% tab "DDOT Collector (recomendado)" %}}

Implemente el [DDOT Collector][11], que se encuentra en versión preliminar, como un DaemonSet con el OpenTelemetry Operator. Consulte [Instale el DDOT Collector en Kubernetes][12].

[11]: /es/opentelemetry/setup/ddot_collector/
[12]: /es/opentelemetry/setup/ddot_collector/kubernetes/

{{% /tab %}}
{{% tab "OpenTelemetry Collector upstream" %}}

Implemente el OpenTelemetry Collector upstream como un DaemonSet, con los componentes de Datadog del OpenTelemetry Collector Contrib. Consulte [Implemente el OpenTelemetry Collector][13].

[13]: /es/opentelemetry/setup/collector_exporter/deploy/

{{% /tab %}}
{{< /tabs >}}

Tome nota del punto de conexión que utilizan los pods para llegar al OpenTelemetry Collector. Lo utiliza como `<OTEL_COLLECTOR_HOST>` en el recurso `Instrumentation`.

## Implemente el Datadog Agent para los complementos de los SDK de DDOT {#deploy-the-datadog-agent-for-the-ddot-sdk-add-ons}

Esta sección se aplica solo a los SDK de DDOT. Datadog recomienda un [Datadog Agent para los complementos de los SDK de DDOT][6], como Live Debugger, Dynamic Instrumentation y Continuous Profiler.

1. Implemente el Datadog Agent. Consulte [Agregue el Datadog Agent][5].
2. Tome nota del servidor del Datadog Agent. Lo utiliza como `<DATADOG_AGENT_HOST>` en el recurso `Instrumentation`.

## Cree el recurso Instrumentation {#create-the-instrumentation-resource}

1. Elija la pestaña para su SDK de OpenTelemetry.
2. Reemplace `<OTEL_COLLECTOR_HOST>` y el entorno de implementación con sus valores. Con los SDK de DDOT, reemplace también `<DATADOG_AGENT_HOST>` para los complementos que necesitan el Datadog Agent.
3. Ejecute el comando para crear el recurso `Instrumentation` en el espacio de nombres de sus cargas de trabajo.

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: ddot-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
    # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
    - name: OTEL_TRACES_EXPORTER
      value: otlp
    - name: DD_TRACE_OTEL_ENABLED
      value: "true"
    - name: DD_TRACE_OTEL_SEMANTICS_ENABLED
      value: "true"
    - name: DD_METRICS_OTEL_ENABLED
      value: "true"
    # OTLP logs export: on for Java, and for Go through inject-sdk. The dotnet, nodejs, and python sections turn it off
    - name: DD_LOGS_OTEL_ENABLED
      value: "true"
    # Let the OpenTelemetry Collector compute the RED metrics
    - name: OTEL_TRACES_SPAN_METRICS_ENABLED
      value: "false"
    # Recommended: add the trace and span IDs to application logs, for trace-log correlation
    - name: DD_LOGS_INJECTION
      value: "true"
    # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
    - name: DD_AGENT_HOST
      value: <DATADOG_AGENT_HOST>
  # DDOT SDK images. The env of a language section takes precedence over the env list above
  java:
    image: datadog/dd-otel-autoinstrumentation-java:1.69.1-preview
  dotnet:
    image: datadog/dd-otel-autoinstrumentation-dotnet:3.59.0-preview
    env:
      # Load the DDOT SDK for .NET instead of the upstream OpenTelemetry SDK
      - name: CORECLR_PROFILER
        value: "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}"
      - name: CORECLR_PROFILER_PATH
        value: /otel-auto-instrumentation-dotnet/linux/Datadog.Trace.ClrProfiler.Native.so
      - name: DD_DOTNET_TRACER_HOME
        value: /otel-auto-instrumentation-dotnet
      # Logs are collected from the standard output: OTLP export of the ILogger logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  nodejs:
    image: datadog/dd-otel-autoinstrumentation-js:6.27-preview
    env:
      # Logs are collected from the standard output: OTLP logs export would turn off the log injection
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  python:
    image: datadog/dd-otel-autoinstrumentation-python:4.17.2-preview
    env:
      # Logs are collected from the standard output: OTLP export of the logging module's logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
EOF
```

Conserve las cuatro variables que activan los SDK de DDOT.

El valor de `DD_LOGS_OTEL_ENABLED` depende del lenguaje. Cada [página de lenguaje][10] ofrece las razones:

- **`true`**: en la lista compartida `env`, para Java y para cargas de trabajo de Go anotadas con `inject-sdk`.
- **`false`**: en las secciones `dotnet`, `nodejs` y `python`, cuyo `env` tiene prioridad.

Los registros de .NET, Node.js y Python se recopilan de la salida estándar. Incluyen los ID de traza y de tramo que `DD_LOGS_INJECTION=true` añade.

Para aplicaciones .NET en imágenes basadas en musl como Alpine, apunte `CORECLR_PROFILER_PATH` al directorio `linux-musl` en su lugar.

El Datadog Agent solo sirve para las capacidades específicas de Datadog. Sus trazas, métricas y registros van al OpenTelemetry Collector con o sin él. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

[10]: /es/opentelemetry/instrument/manually_managed_sdks/

{{% /tab %}}
{{% tab "SDK de OpenTelemetry de origen" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: upstream-otel-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
EOF
```

El OpenTelemetry Operator utiliza de forma predeterminada las imágenes de los SDK de OpenTelemetry de origen correspondientes a su versión. Para fijarlas, establezca `image` en las secciones `java`, `dotnet`, `nodejs` y `python`.

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre ambos, modifique las imágenes y las variables de los SDK de DDOT. La configuración principal permanece igual.

## Próximos pasos {#next-steps}

1. [Agregue anotaciones a sus cargas de trabajo][2]. En las anotaciones, utilice el espacio de nombres y el nombre de su recurso `Instrumentation`, por ejemplo `my-namespace/ddot-instrumentation` o `my-namespace/upstream-otel-instrumentation`. También puede utilizar `"true"` cuando sea el único recurso `Instrumentation` en el espacio de nombres de la carga de trabajo.
2. [Verifique la configuración][7].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer
[2]: /es/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /es/opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /es/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /es/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[7]: /es/opentelemetry/instrument/automatic_injection/#verify