---
aliases:
- /es/opentelemetry/setup/ddot_collector/install/eks_fargate/
code_lang: eks_fargate
code_lang_weight: 7
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: Documentación
  text: Agregue componentes al Collector del Agent
title: Configure el Collector del Agent en EKS Fargate
type: multi-code-lang
---
## Descripción general {#overview}

Implemente el Collector del Agent en Amazon EKS Fargate. El Collector del Agent es el OpenTelemetry Collector que se ejecuta junto al Datadog Agent como un proceso independiente. Debido a que EKS Fargate no admite DaemonSets, el Datadog Agent se ejecuta como un contenedor sidecar en cada pod de la aplicación.

<div class="alert alert-info">
  <strong>¿Necesita componentes adicionales de OpenTelemetry?</strong> Si necesita componentes más allá de los incluidos en el paquete predeterminado, siga <a href="/opentelemetry/setup/agent/custom_components">Agregue componentes al Collector del Agent</a> para extender las capacidades del Datadog Agent. Para obtener una lista de los componentes incluidos de forma predeterminada, consulte <a href="/opentelemetry/agent/#opentelemetry-collector-components">Componentes del Collector de OpenTelemetry</a>.
</div>

## Requisitos {#requirements}

Para completar esta guía, necesita lo siguiente:

**Una cuenta de Datadog**:
1. [Cree una cuenta de Datadog][1] si no tiene una.
1. Busque o cree su [clave de API de Datadog][2].

**Software**:
- Un clúster de EKS con un [perfil de Fargate][3] configurado.
- [kubectl][4]

**Red**: {{% otel-network-requirements %}}

## Instale el Datadog Agent con el OpenTelemetry Collector {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">Esta instalación es necesaria tanto para las configuraciones de Datadog SDK + Agent's Collector como para las de upstream OpenTelemetry SDK + Agent's Collector. En esta ruta, el Collector del Agent recibe y reenvía métricas y registros de OTLP.</div>

### Configure la clave de API de Datadog {#set-up-datadog-api-key}

Almacene su clave de API de Datadog como un secreto de Kubernetes:

```shell
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

Reemplace `<DD_API_KEY>` con su clave de API de Datadog real.

### Agregue el sidecar del Datadog Agent a la especificación de su pod {#add-the-datadog-agent-sidecar-to-your-pod-spec}

Agregue el Datadog Agent como un contenedor sidecar en la especificación del pod de su aplicación. Los contenedores del Agent y de la aplicación comparten el mismo espacio de nombres de red del pod, por lo que la aplicación envía datos OTLP a `localhost`.

<div class="alert alert-info">
  La imagen del Datadog Agent debe ser <code>public.ecr.aws/datadog/agent:latest-full</code>. La <code>latest-full</code> imagen incluye el Collector del Agent. La imagen estándar <code>latest</code>  no lo incluye.
</div>

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <SERVICE>
spec:
  selector:
    matchLabels:
      app: <SERVICE>
  template:
    metadata:
      labels:
        app: <SERVICE>
    spec:
      containers:
        - name: <SERVICE>
          image: <APP_IMAGE>
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://localhost:4317"
            - name: OTEL_EXPORTER_OTLP_PROTOCOL
              value: "grpc"
            - name: OTEL_SERVICE_NAME
              value: "<SERVICE>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.version=<VERSION>,deployment.environment.name=<ENV>"
        - name: datadog-agent
          image: public.ecr.aws/datadog/agent:latest-full
          env:
            - name: DD_API_KEY
              valueFrom:
                secretKeyRef:
                  name: datadog-secret
                  key: api-key
            - name: DD_SITE
              value: "<DATADOG_SITE>"
            - name: DD_OTELCOLLECTOR_ENABLED
              value: "true"
            - name: DD_OTELCOLLECTOR_INSTALLATION_METHOD
              value: "eks-fargate"
            - name: DD_EKS_FARGATE
              value: "true"
            - name: DD_LOGS_ENABLED
              value: "true"
            - name: DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL
              value: "true"
{{< /code-block >}}

Reemplace los siguientes marcadores de posición:
- `<SERVICE>`: El nombre de su servicio.
- `<APP_IMAGE>`: La imagen de contenedor de su aplicación.
- `<VERSION>`: La versión de su servicio.
- `<ENV>`: Su entorno de despliegue (por ejemplo, `production`).
- `<DATADOG_SITE>`: Su [sitio de Datadog][5]. Su sitio es {{< region-param key="dd_site" code="true" >}}. (Asegúrese de que el {{< ui >}}DATADOG SITE{{< /ui >}} correcto esté seleccionado a la derecha.)

### Configure la detección de recursos de EKS {#configure-eks-resource-detection}

El procesador `infraattributes` en el Collector del Agent enriquece su telemetría con etiquetas de infraestructura de EKS cuando están presentes los atributos de recursos de Kubernetes. Agregue el detector de recursos de EKS a su SDK de OpenTelemetry o configure el procesador `resourcedetection` en la configuración de su Collector.

**Uso del SDK de OpenTelemetry (recomendado)**: Agregue el detector de recursos de AWS EKS a su aplicación. Esto proporciona atributos como `cloud.provider`, `cloud.platform`, `k8s.cluster.name` y metadatos específicos de Fargate.

**Uso del procesador `resourcedetection` del Collector**: Si controla la configuración del Collector, agregue los detectores `eks` y `env`:

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
processors:
  resourcedetection:
    detectors: [env, eks]
    timeout: 2s
    override: false
{{< /code-block >}}

Agregue `resourcedetection` a los procesadores de su canalización junto con `infraattributes`:

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [resourcedetection, infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog]
{{< /code-block >}}

## Envíe su telemetría a Datadog {#send-your-telemetry-to-datadog}

Para enviar sus datos de telemetría a Datadog:

1. [Instrumente su aplicación](#instrument-the-application)
2. [Correlacione los datos de observabilidad](#correlate-observability-data)
3. [Ejecute su aplicación](#run-the-application)

### Instrumente la aplicación {#instrument-the-application}

Instrumente su aplicación [usando la API de OpenTelemetry][6].

{{% collapse-content title="Ejemplo de aplicación instrumentada con la API de OpenTelemetry" level="p" %}}
Como ejemplo, puede usar la [aplicación de muestra Calendar][7], que ya viene instrumentada. El siguiente código instrumenta el método [CalendarService.getDate()][8] usando las anotaciones y la API de OpenTelemetry:
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### Correlacione los datos de observabilidad {#correlate-observability-data}

[Unified service tagging][9] vincula los datos de observabilidad en Datadog para que pueda navegar entre métricas, trazas y registros con etiquetas consistentes.

En entornos contenerizados, configure `env`, `service` y `version` utilizando variables de entorno de atributos de recursos de OpenTelemetry. El Collector del Agent detecta esta configuración de etiquetado y la aplica a los datos que recopila de los contenedores.

Las variables de entorno `OTEL_SERVICE_NAME` y `OTEL_RESOURCE_ATTRIBUTES` en el manifiesto de implementación anterior configuran el unified service tagging.

### Ejecute la aplicación {#run-the-application}

Aplique el manifiesto de implementación actualizado:

```shell
kubectl apply -f deployment.yaml
```

Una vez que los pods actualizados estén en ejecución, el unified service tagging estará completamente habilitado para sus métricas, trazas y registros.

### Valide la implementación {#validate-the-deployment}

1. Verifique que todos los contenedores en el pod estén en ejecución:

   ```shell
   kubectl get pods -l app=<SERVICE>

Use Datadog to explore the observability data for your application.

### Registros {#logs}

Visualice los registros para monitorear y solucionar problemas de las operaciones del sistema y de la aplicación.

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="Visualice los registros desde el Log Explorer." style="width:100%;" >}}

### Trazas {#traces}

Visualice las trazas y los spans para observar el estado y el rendimiento de las solicitudes procesadas por su aplicación, con métricas de infraestructura correlacionadas en la misma traza.

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="Visualice las trazas desde el Trace Explorer." style="width:100%;" >}}

### Métricas de tiempo de ejecución {#runtime-metrics}

Monitoree las métricas de tiempo de ejecución (JVM) de sus aplicaciones.

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="Visualice las métricas de JVM desde el JVM Metrics dashboard" style="width:100%;" >}}

### Métricas de estado del Collector {#collector-health-metrics}

Consulte las métricas del Collector del Agent para supervisar su estado.

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="Visualice las métricas de estado del Collector desde el OTel dashboard." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/eks/latest/userguide/fargate-profile.html
[4]: https://kubernetes.io/docs/tasks/tools/#kubectl
[5]: /es/getting_started/site
[6]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[7]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[8]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[9]: /es/getting_started/tagging/unified_service_tagging