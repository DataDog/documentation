---
aliases:
- /es/opentelemetry/setup/ddot_collector/install/kubernetes_standalone/
description: Implemente el DDOT Collector en Kubernetes con el OpenTelemetry Operator
  o el chart de Helm de OpenTelemetry Collector y verifique que sus datos lleguen
  a Datadog.
further_reading:
- link: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
  tag: Documentación
  text: Componentes del OpenTelemetry Collector incluidos en el DDOT
title: Instale el DDOT Collector en Kubernetes
---
{{< callout header="false" btn_hidden="true" >}}
El DDOT Collector está en Preview.
{{< /callout >}}

## Descripción general {#overview}

Implemente el Datadog OpenTelemetry (DDOT) Collector en Kubernetes con el OpenTelemetry Operator o el chart de Helm de OpenTelemetry Collector. Cuando termine, un Collector se ejecutará en cada nodo, recibirá OTLP de sus aplicaciones y enviará su telemetría a Datadog. Datadog recomienda que también [agregue el Datadog Agent](#install-the-core-datadog-agent-alongside-ddot).

Para instalar el Collector e instrumentar una aplicación con el script de instalación de Datadog, consulte el [inicio rápido de Kubernetes][73].

¿Ya ejecuta la versión original de OpenTelemetry Collector? Para cambiar al DDOT Collector modificando su imagen, consulte [Migrar al DDOT Collector][72].

## Requisitos {#requirements}

**Una cuenta de Datadog**:
1. [Cree una cuenta de Datadog][1] si no tiene una.
1. Busque o cree su [clave de API de Datadog][2].

**Software**:
- Un clúster de Kubernetes (v1.29+)
- [Helm (v4+)][54]
- [kubectl][5]

**Política de clúster**: El Collector publica sus puertos OTLP en cada nodo con `hostPort`, y la recolección de registros de contenedores lee los archivos del nodo con volúmenes `hostPath`. El [estándar de seguridad de pods de nivel básico][70] de Kubernetes no permite ninguno de los dos, así que ejecute el Collector en un espacio de nombres que los permita.

**Red**: Los pods de la aplicación acceden al Collector en estos puertos:

| Protocolo | Transporte | Puerto |
|:---------|:----------|-----:|
| gRPC     | TCP       | 4317 |
| HTTP     | TCP       | 4318 |

## Instale el DDOT Collector {#install-the-ddot-collector}

Los comandos en esta guía utilizan su espacio de nombres actual. Cree el Collector y su secreto de clave de API en el mismo espacio de nombres. cert-manager, si lo instala, va en su propio espacio de nombres `cert-manager`.

### Elija un método de instalación {#choose-an-installation-method}

Elija uno de estos métodos de instalación:

- [OpenTelemetry Operator][55]: Administra el Collector como un recurso de Kubernetes y lo mantiene en ejecución tal como lo declaró. El Operator también puede inyectar SDK en sus pods.
- [Chart de Helm][4]: Instala el Collector desde un archivo de valores, sin el Operator.

{{< tabs >}}
{{% tab "Operador" %}}
### Instale el OpenTelemetry Operator {#install-the-opentelemetry-operator}

La instalación predeterminada del OpenTelemetry Operator utiliza [cert-manager][64] para administrar el certificado TLS para el webhook de admisión del Operator. Si cert-manager no está instalado en su clúster, instálelo:

```shell
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager --version v1.21.3 \
     --namespace cert-manager --create-namespace \
     --set crds.enabled=true --wait
```

Instale el OpenTelemetry Operator con el [chart de Helm de OpenTelemetry Operator][1]:

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
helm install opentelemetry-operator open-telemetry/opentelemetry-operator   \
     --version {{< version key="otel_operator_chart_version" >}}                                                      \
     --set "manager.createRbacPermissions=true"                             \
     --set "manager.collectorImage.repository=datadog/ddot-collector"       \
     --set "manager.collectorImage.tag={{< version key="ddot_version" >}}"
```

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">
Para FED, establezca la etiqueta en <code>{{% version key="ddot_version" %}}-fips</code> para usar la imagen DDOT compatible con FIPS.
Consulte <a href="/agent/configuration/fips-compliance/">cumplimiento de FIPS</a>.
</div>
{{% /site-region %}}

Espere a que el Operator esté listo antes de continuar:

```shell
kubectl rollout status deployment/opentelemetry-operator --timeout=5m
```

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-operator/README.md
[64]: https://cert-manager.io/docs/installation/
{{% /tab %}}
{{% tab "Helm" %}}
### Agregue el repositorio de Helm de OpenTelemetry {#add-the-opentelemetry-helm-repository}

Agregue el repositorio de Helm de OpenTelemetry:

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{{% /tab %}}
{{< /tabs >}}

### Almacene su clave de API de Datadog {#store-your-datadog-api-key}

1. Obtenga la [clave de API][2] de Datadog.
1. Confirme que el **DATADOG SITE** seleccionado a la derecha (Valor actual: **{{< region-param key="dd_site_name" >}}**) corresponde a su [DATADOG SITE][52].
1. Almacene la clave de API como un secreto de Kubernetes:
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>        \
     --from-literal site={{< region-param key="dd_site" >}}
   ```
   Replace `<DD_API_KEY>` with your Datadog API key.

### Configure the Collector 

Set `DD_HOSTNAME` so that each node reports a consistent hostname. The Operator example on this page builds it from the `K8S_NODE_NAME` and `K8S_CLUSTER_NAME` variables:

```yaml
- name: K8S_CLUSTER_NAME
  value: <CLUSTER_NAME>
- name: K8S_NODE_NAME
  valueFrom:
    fieldRef:
      fieldPath: spec.nodeName
- name: DD_HOSTNAME
  value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
```

Keep `K8S_CLUSTER_NAME` and `K8S_NODE_NAME` above `DD_HOSTNAME`, because Kubernetes expands variable references only from variables defined earlier in the list. The Collector Helm chart already defines `OTEL_K8S_NODE_NAME` before your `extraEnvs`, so the Helm example sets `DD_HOSTNAME` to `$(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)` without defining a node name variable. Replace `<CLUSTER_NAME>` with your cluster's name. Datadog uses the same `<NODE_NAME>-<CLUSTER_NAME>` name for the node's Kubernetes metrics, so each node appears as one host.

{{< tabs >}}
{{% tab "Operador" %}}
Después de implementar el OTel Operator, cree el recurso `OpenTelemetryCollector` que activa la implementación del Collector.

1. Utilice el archivo `node-collector.yaml` para especificar su configuración de daemonset `OpenTelemetryCollector`.

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  config:
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

Reemplace `<CLUSTER_NAME>` con el nombre de su clúster.

La [Datadog Extension][74] reporta el Collector a Fleet Automation. Su `hostname` coincide con `DD_HOSTNAME`, por lo que el Collector y su telemetría aparecen bajo el mismo servidor.

Esta configuración envía telemetría con el Datadog Exporter, que Datadog recomienda para el DDOT Collector. Para mantener una canalización OTLP HTTP existente, consulte [Migrar al DDOT Collector](/opentelemetry/migrate/upstream_to_ddot_collector/).

2. Agregue un receptor OTLP, el Datadog Connector y el procesador cluster-name, y defina una canalización para cada señal. Publique los puertos OTLP en el nodo con `hostPort` para que los pods de la aplicación puedan llegar a la instancia del Collector que se ejecuta en el mismo nodo.

El Datadog Connector calcula métricas de traza de APM a partir de sus trazas. Datadog necesita estas métricas para mostrar las solicitudes, los errores y la latencia de su servicio. El procesador `resource/add-cluster-name` agrega `k8s.cluster.name` a toda la telemetría, que Datadog asigna a la etiqueta `kube_cluster_name`.

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
# [...]
spec:
  # [...]
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['otlp', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

3. (Opcional) Recopile métricas de servidor y de kubelet, y agregue una verificación de estado:

<div class="alert alert-warning">Las métricas de servidor y de kubelet envían más datos a Datadog y pueden aumentar su factura. Consulte la <a href="https://www.datadoghq.com/pricing/">página de precios</a>.</div>

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
    extensions:
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    # [...]
    service:
      # [...]
      # datadog is declared in step 1
      extensions: ['datadog', 'health_check']
      pipelines:
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          # [...]
  env:
    # [...]
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
    # K8S_NODE_NAME is defined in step 1
{{< /code-block >}}

4. (Opcional) Recopile registros de contenedor del sistema de archivos del nodo:

<div class="alert alert-warning">Los registros de contenedor envían más datos a Datadog y pueden aumentar su factura. Consulte la <a href="https://www.datadoghq.com/pricing/">página de precios</a>.</div>

El receptor `filelog` lee los registros de contenedor del nodo. Debido a que el Operador no monta rutas del servidor automáticamente, agregue los directorios de registro como volúmenes de solo lectura:

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        # Exclude the Collector's own logs to avoid a feedback loop
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          # [...]
  # Mount the node's log directories into the Collector pod (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

{{% collapse-content title="Complete node-collector.yaml, con las métricas de servidor, las métricas de kubelet y los registros de contenedor opcionales" level="p" %}}
Su archivo `node-collector.yaml` debería verse más o menos así:
{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="false" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog', 'health_check']
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
  # Mount the node's log directories for the filelog receiver (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

Reemplace `<CLUSTER_NAME>` con el nombre de su clúster.

{{% /collapse-content %}}

[74]: /es/opentelemetry/integrations/datadog_extension/

{{% /tab %}}
{{% tab "Helm" %}}
Use un archivo YAML para especificar los parámetros del Helm chart para el [Collector chart][1].

1. Cree un archivo `node-collector-values.yaml` vacío:

```shell
touch node-collector-values.yaml
```

<div class="alert alert-info">Los parámetros no especificados usan los valores predeterminados de <a href="https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml">values.yaml</a>.</div>

2. Elija el modo daemonset y use DDOT como el Collector:

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">Para FED, establezca <code>tag: {{% version key="ddot_version" %}}-fips</code> para usar la imagen DDOT compatible con FIPS. Consulte <a href="/agent/configuration/fips-compliance/">cumplimiento de FIPS</a>.</div>
{{% /site-region %}}

<div class="alert alert-info">El Helm chart del Collector publica los puertos OTLP en cada nodo por defecto (<code>hostPort: 4317</code> para gRPC y <code>hostPort: 4318</code> para HTTP), por lo que los pods de la aplicación pueden llegar a la instancia del Collector que se ejecuta en el mismo nodo. Consulte <a href="#instrument-your-application">Instrumente su aplicación</a>.</div>

3. Configure el exportador de Datadog y el secreto de la clave de API:

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  service:
    # Keep the chart's default health_check extension
    extensions: ['health_check', 'datadog']
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

Esta configuración envía telemetría con el Datadog Exporter, que Datadog recomienda para el DDOT Collector. Para mantener una canalización OTLP HTTP existente, consulte [Migrar al DDOT Collector](/opentelemetry/migrate/upstream_to_ddot_collector/).

Reemplace `<CLUSTER_NAME>` con el nombre de su clúster.

4. (Opcional) Recopile métricas del servidor, métricas de kubelet y registros de contenedor con los ajustes preestablecidos del chart:

<div class="alert alert-warning">Las métricas del servidor, las métricas de kubelet y los registros de contenedor envían más datos a Datadog y pueden aumentar su factura. Consulte la <a href="https://www.datadoghq.com/pricing/">página de precios</a>.</div>

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
presets:
  hostMetrics:
    enabled: true
  kubeletMetrics:
    enabled: true
  logsCollection:
    enabled: true
    includeCollectorLogs: false
{{< /code-block >}}

5. Defina las canalizaciones para las señales deseadas, con un receptor OTLP:

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    pipelines:
      logs:
        receivers: ['otlp']
        exporters: ['datadog']
      metrics:
        receivers: ['otlp']
        exporters: ['datadog']
      traces:
        receivers: ['otlp']
        exporters: ['datadog']
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
{{< /code-block >}}

6. Agregue el Datadog Connector y el procesador cluster-name a las canalizaciones.

El Datadog Connector calcula métricas de traza de APM a partir de sus trazas. Datadog necesita estas métricas para mostrar las solicitudes, los errores y la latencia de su servicio. El procesador `resource/add-cluster-name` agrega `k8s.cluster.name` a toda la telemetría, que Datadog asigna a la etiqueta `kube_cluster_name`.

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  service:
    pipelines:
      logs:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
      metrics:
        receivers: ['otlp', 'datadog/connector']
        processors: ['resource/add-cluster-name', 'infraattributes']
        # [...]
      traces:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
        exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

{{% collapse-content title="Complete node-collector-values.yaml, con las métricas del servidor, las métricas de kubelet y los registros de contenedor opcionales" level="p" %}}
Su archivo `node-collector-values.yaml` debería verse más o menos así:
{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="false" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
presets:
  hostMetrics: # Add an hostmetrics receiver to the metrics pipeline
    enabled: true
  kubeletMetrics: # Add a kubeletstats receiver to the metrics pipeline
    enabled: true
  logsCollection: # Add a filelog receiver to the logs pipeline
    enabled: true
    includeCollectorLogs: false
config:
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    extensions:
      - health_check
      - datadog
    pipelines:
      logs:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      metrics:
        receivers:
          - otlp
          - datadog/connector
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      traces:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
          - datadog/connector
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% /collapse-content %}}

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/README.md
{{% /tab %}}
{{< /tabs >}}

### Implemente el Collector {#deploy-the-collector}

{{< tabs >}}
{{% tab "Operador" %}}
Aplique el archivo `node-collector.yaml` para crear el recurso `OpenTelemetryCollector`. El OpenTelemetry Operator implementa el Collector como un DaemonSet, ejecutando una instancia por nodo:

```shell
kubectl apply -f node-collector.yaml
```

Espere a que el Collector se ejecute en cada nodo:

```shell
kubectl rollout status daemonset/node-collector-collector --timeout=5m
```
{{% /tab %}}
{{% tab "Helm" %}}
Instale el Helm chart del OpenTelemetry Collector con su archivo de valores:

```shell
helm install node-collector open-telemetry/opentelemetry-collector --version {{< version key="otel_collector_chart_version" >}} -f node-collector-values.yaml
```

Espere a que el Collector se ejecute en cada nodo:

```shell
kubectl rollout status daemonset/node-collector-opentelemetry-collector-agent --timeout=5m
```

Para aplicar cambios posteriores, ejecute `helm upgrade node-collector open-telemetry/opentelemetry-collector --version {{% version key="otel_collector_chart_version" %}} -f node-collector-values.yaml`.
{{% /tab %}}
{{< /tabs >}}

## Instrumente su aplicación {#instrument-your-application}

Instrumente su aplicación con un SDK de DDOT o un SDK del proyecto original de OpenTelemetry. Cualquiera de los dos envía OTLP al Collector en el nodo de la aplicación, que expone los puertos OTLP en ese nodo.

### DDOT SDK {#ddot-sdk}

Configure el DDOT SDK para su lenguaje, como se describe en [Habilitar la exportación de OTLP y la semántica de OpenTelemetry][66]. Establezca `OTEL_EXPORTER_OTLP_ENDPOINT` en el Collector del nodo, como en el ejemplo del [SDK del proyecto original de OpenTelemetry](#upstream-opentelemetry-sdk). Luego continúe con [Verificar la configuración](#verify-the-setup).

### SDK del proyecto original de OpenTelemetry {#upstream-opentelemetry-sdk}

Instrumente su aplicación con un [SDK del proyecto original de OpenTelemetry][12]. Agregue estas variables a la lista `env` de su contenedor de aplicación. Si su aplicación ya establece `OTEL_EXPORTER_OTLP_ENDPOINT`, actualice su valor para que apunte a este Collector. Las variables envían OTLP a través de HTTP al Collector en el nodo y establecen las etiquetas `service`, `env` y `version` en sus datos:

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
env:
  - name: HOST_IP
    valueFrom:
      fieldRef:
        fieldPath: status.hostIP
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):4318'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'http/protobuf'
  - name: OTEL_SERVICE_NAME
    value: '<SERVICE>'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: 'service.version=<VERSION>,deployment.environment.name=<ENV>'
{{< /code-block >}}

Reemplace `<SERVICE>`, `<VERSION>` y `<ENV>` con el nombre, la versión y el entorno de su servicio. Para enviar OTLP a través de gRPC en su lugar, utilice el puerto `4317` y establezca `OTEL_EXPORTER_OTLP_PROTOCOL` en `grpc`. Vuelva a implementar su aplicación para aplicar los cambios.

Para saber cómo Datadog utiliza estas etiquetas, consulte [Etiquetado de servicio unificado][14].

## Verifique la configuración {#verify-the-setup}

Si los pods del Collector no se están ejecutando, consulte [Solución de problemas](#troubleshooting).

Después de que su aplicación envíe telemetría, verifíquela en Datadog. Los datos pueden tardar hasta cinco minutos en aparecer. Reemplace `<SERVICE>`, `<ENV>` y `<CLUSTER_NAME>` con los valores de su configuración.

| Verifique | Dónde buscar | Qué ve |
|---|---|---|
| Servicios | [Catálogo][58]: configure el entorno en `<ENV>` y busque `<SERVICE>`. | La página de servicio, con solicitudes, errores y latencia. |
| Trazas | [Trace Explorer][59]: busque `service:<SERVICE> env:<ENV>`. | Las trazas de su servicio. |
| Servidores | [Host List][60] | Cada nodo, como `<NODE_NAME>-<CLUSTER_NAME>`. Con `DD_HOSTNAME` configurado como en la configuración de ejemplo y sin Datadog Agent en el nodo, cada nodo aparece una vez. |
| Métricas | [Metrics Explorer][61]: grafique `avg:k8s.pod.cpu.usage{kube_cluster_name:<CLUSTER_NAME>}`. | Si activó las métricas de kubelet (el receptor `kubelet_stats` o el ajuste preestablecido `kubeletMetrics`): uso de CPU de los pods de su clúster. |
| Registros de su aplicación | [Log Explorer][62]: busque `service:<SERVICE> env:<ENV>`. | Si su aplicación envía registros a través de OTLP: los registros de su servicio. |
| Registros de contenedor | [Log Explorer][62]: busque `kube_namespace:<NAMESPACE>`, donde `<NAMESPACE>` es el namespace de su aplicación. | Si activó la recopilación de registros de contenedor (el receptor `filelog` o el ajuste preestablecido `logsCollection`): los registros de los contenedores en ese espacio de nombres. Con las configuraciones de ejemplo, estos registros no tienen las etiquetas `service` y `env`. |

## Agregue el Datadog Agent (recomendado) {#install-the-core-datadog-agent-alongside-ddot}

Datadog recomienda ejecutar el Datadog Agent junto con el DDOT Collector. Algunas funciones de Datadog lo necesitan. Para saber cuáles, consulte [Compatibilidad de funciones][68]. Para agregar el Datadog Agent, instálelo por separado con el [Datadog Operator][57].

El DDOT Collector ya recopila algunos de los datos que el Datadog Agent puede recopilar, y utiliza puertos del servidor en cada nodo. Antes de implementar el Datadog Agent, verifique estas configuraciones en el recurso `DatadogAgent`:

- **Registros de contenedor**: Si el Collector recopila registros de contenedor, como lo hacen las configuraciones de ejemplo, deje desactivada la recopilación de registros de contenedor en el Datadog Agent. Si ambos los recopilan, Datadog recibe cada registro de contenedor dos veces y usted paga por ambas copias. Para recopilar registros de contenedor con el Datadog Agent en su lugar, elimine el receptor `filelog` (OpenTelemetry Operator) o desactive el ajuste preestablecido `logsCollection` (Helm).
- **Puertos OTLP**: No active el punto de conexión OTLP del Datadog Agent ni el Collector del Agent en los puertos del servidor `4317` o `4318`. El DDOT Collector utiliza esos puertos del servidor en cada nodo. Kubernetes no puede programar dos pods que utilicen el mismo puerto del servidor en un nodo, por lo que el pod del Datadog Agent permanece `Pending`.
- **Nombre del clúster**: Establezca `spec.global.clusterName` en el mismo `<CLUSTER_NAME>` que utiliza para el Collector. Cuando se establece un nombre de clúster, el Datadog Agent informa `<NODE_NAME>-<CLUSTER_NAME>` como un alias de servidor para el nodo. Ese es el mismo nombre de servidor que utiliza el Collector.

De forma predeterminada, el chart de Helm del Datadog Operator observa los recursos `DatadogAgent` solo en el namespace donde está instalado el Datadog Operator (`watchNamespaces: []`). Puede crear el recurso `DatadogAgent` en un namespace diferente, por ejemplo, para mantenerlo separado del recurso `OpenTelemetryCollector`. Si lo hace, establezca `watchNamespaces` para enumerar ambos namespaces. La lista reemplaza la predeterminada, así que incluya el propio namespace del Datadog Operator:

```shell
helm upgrade datadog-operator datadog/datadog-operator \
  -n <DATADOG_OPERATOR_NAMESPACE> \
  --reuse-values \
  --set 'watchNamespaces={<DATADOG_OPERATOR_NAMESPACE>,<DATADOG_AGENT_NAMESPACE>}'
```

Si el Datadog Operator no observa el namespace donde crea el recurso `DatadogAgent`, ignora el recurso.

## Solución de problemas {#troubleshooting}

### La instalación del OpenTelemetry Operator falla con `no matches for kind "Certificate"` {#the-opentelemetry-operator-install-fails-with-no-matches-for-kind-certificate}

Verifique que cert-manager y sus definiciones de recursos personalizados estén instalados. Luego, instale el OpenTelemetry Operator nuevamente.

### `kubectl apply -f node-collector.yaml` falla con `failed calling webhook` {#kubectl-apply-f-node-collectoryaml-fails-with-failed-calling-webhook}

Verifique que el OpenTelemetry Operator esté listo con `kubectl rollout status deployment/opentelemetry-operator --timeout=5m` y luego aplique el archivo nuevamente. Si aún falla, verifique el certificado del webhook del OpenTelemetry Operator y la ruta de red hacia el webhook.

### El pod del OpenTelemetry Collector muestra `CreateContainerConfigError` {#the-opentelemetry-collector-pod-shows-createcontainerconfigerror}

Este error generalmente significa que el OpenTelemetry Collector no puede leer su secreto de clave de API. Verifique que `datadog-secret` exista en el mismo namespace que el Collector, con las claves `api-key` y `site`:

```shell
kubectl describe secret datadog-secret
```

### El pod del OpenTelemetry Collector termina con `unable to reliably determine the host name` {#the-opentelemetry-collector-pod-exits-with-unable-to-reliably-determine-the-host-name}

Verifique que `DD_HOSTNAME` esté configurado, como se describe en [Configure el Collector](#configure-the-collector). El Collector termina con este error cuando no puede detectar un nombre de servidor, como en un nodo sin metadatos de proveedor de nube.

### No hay datos en Datadog {#no-data-in-datadog}

Busque errores de exportación en los registros del Collector. Un `403` generalmente significa que la clave de API o el sitio son incorrectos. Reemplace `<DAEMONSET_NAME>` con `node-collector-collector` para el Operator, o `node-collector-opentelemetry-collector-agent` para Helm:

```shell
kubectl logs daemonset/<DAEMONSET_NAME> | grep -iE "403|forbidden|exporting failed"
```

## Desinstalar {#uninstall}

Elimine el Collector y los componentes que instaló para él:

{{< tabs >}}
{{% tab "Operador" %}}

<div class="alert alert-warning">La desinstalación del OpenTelemetry Operator también elimina sus definiciones de recursos personalizados. Eso elimina cada <code>OpenTelemetryCollector</code> y <code>Instrumentation</code> recurso en el clúster, no solo los de esta guía. Si otros equipos utilizan el OpenTelemetry Operator en este clúster, consulte con ellos antes de desinstalarlo.</div>

Elimine el recurso `OpenTelemetryCollector` y, a continuación, desinstale el OpenTelemetry Operator:

```shell
kubectl delete -f node-collector.yaml
helm uninstall opentelemetry-operator
kubectl delete secret opentelemetry-operator-controller-manager-service-cert
```

Si instaló cert-manager para esta guía y nada más en su clúster lo utiliza, desinstálelo también. Las definiciones de recursos personalizados de cert-manager y el namespace `cert-manager` permanecen. Para eliminarlos, consulte la [guía de desinstalación de cert-manager][65].

```shell
helm uninstall cert-manager --namespace cert-manager
```

[65]: https://cert-manager.io/docs/installation/helm/#uninstalling

{{% /tab %}}
{{% tab "Helm" %}}

Desinstale el release del Collector:

```shell
helm uninstall node-collector
```

{{% /tab %}}
{{< /tabs >}}

Luego, elimine el secreto de la clave de API:

```shell
kubectl delete secret datadog-secret
```

Si también instaló el Datadog Agent, elimine el recurso `DatadogAgent` y el Datadog Operator por separado.

## Próximos pasos {#next-steps}

- **Instrumente más aplicaciones**: [SDKs de DDOT][66] o [SDKs de OpenTelemetry upstream][12].
- **Verifique los nombres de servidor y las etiquetas**: [Nombres de servidor y etiquetado][67].
- **Compare configuraciones**: [Compatibilidad de funciones][68].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[12]: /es/opentelemetry/instrument/upstream_otel_sdks/
[14]: /es/getting_started/tagging/unified_service_tagging
[52]: /es/getting_started/site/
[54]: https://helm.sh
[55]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[57]: /es/getting_started/containers/datadog_operator/
[58]: https://app.datadoghq.com/software
[59]: https://app.datadoghq.com/apm/traces
[60]: https://app.datadoghq.com/infrastructure
[61]: https://app.datadoghq.com/metric/explorer
[62]: https://app.datadoghq.com/logs
[66]: /es/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[67]: /es/opentelemetry/config/hostname_tagging/
[68]: /es/opentelemetry/compatibility/
[70]: https://kubernetes.io/docs/concepts/security/pod-security-standards/#baseline
[72]: /es/opentelemetry/migrate/upstream_to_ddot_collector/
[73]: /es/opentelemetry/getting_started/kubernetes/?tab=ddot