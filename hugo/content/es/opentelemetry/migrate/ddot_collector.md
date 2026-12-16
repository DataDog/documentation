---
aliases:
- /es/opentelemetry/agent/migration/
- /es/opentelemetry/guide/migrate/ddot_collector
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: Documentación
  text: Agregue componentes al Collector del Agent
- link: /opentelemetry/setup/ddot_collector/install/
  tag: Documentación
  text: Configure el Collector del Agent
title: Migre al Collector del Agent
---
Mueva su canalización desde un Collector de OpenTelemetry (OTel) de origen al Collector del Agent, el Collector de OpenTelemetry que se ejecuta junto al Datadog Agent como un proceso independiente. El Collector del Agent le ofrece funciones del Agent, como integraciones y Live Containers, junto con su canalización de OpenTelemetry. Para mantener al Agent fuera de su canalización, [migre al DDOT Collector][12] en su lugar.

Para migrar, configure el Collector del Agent y configure sus aplicaciones para que envíen su telemetría a este.

<div class="alert alert-info">
El Collector del Agent admite la implementación como un DaemonSet (siguiendo el <a href="https://opentelemetry.io/docs/collector/deployment/agent/">patrón de implementación del Agent</a>). La implementación de <a href="https://opentelemetry.io/docs/collector/deployment/gateway/">gateway</a> está disponible en versión preliminar. Si tiene una arquitectura de gateway, primero migre sus Collectors de DaemonSet con esta guía. Luego, migre su capa de gateway con <a href="https://docs.datadoghq.com/opentelemetry/setup/ddot_collector/install/kubernetes_gateway/?code-lang=kubernetes_gateway">Configurar el Collector del Agent como un Gateway en Kubernetes</a>.
</div>

## Requisitos previos {#prerequisites}

Antes de comenzar el proceso de migración, asegúrese de tener:

- Una cuenta de Datadog válida
- Una aplicación instrumentada con OpenTelemetry lista para enviar datos de telemetría
- Acceso a las configuraciones actuales de su Collector de OpenTelemetry de origen
- Acceso administrativo a su clúster de Kubernetes (se requiere Kubernetes v1.29+)
  - **Nota**: Los entornos de EKS Fargate no son compatibles
- Helm v3+

## Revise la configuración existente {#review-existing-configuration}

Antes de comenzar, revise si su configuración existente es compatible de forma predeterminada:

1. Examine el archivo de configuración existente de su OpenTelemetry Collector de origen (`otel-config.yaml`).
1. Compárelo con la [lista de componentes][1] incluidos en el Datadog Agent de forma predeterminada.
1. Si su configuración utiliza componentes no incluidos en el Agent de forma predeterminada, siga [Agregar componentes al Collector del Agent][4].
1. Si su configuración utiliza `span_name_as_resource_name` o `span_name_remappings`, revise la [guía de nuevas asignaciones de nombres de operación][11]. El Collector del Agent habilita estas nuevas asignaciones de forma predeterminada.

<div class="alert alert-info">El Collector del Agent puede utilizar valores predeterminados de configuración diferentes a los del OpenTelemetry Collector de origen. Esto puede afectar el comportamiento de componentes como el <code>filelogreceiver</code>. Revise la configuración detenidamente al migrar desde el Collector de origen.</div>

### Ejemplo de configuración {#example-configuration}

Aquí hay dos archivos de configuración de Collector de ejemplo:

{{< tabs >}}
{{% tab "Componentes de Collector personalizados" %}}

Este ejemplo utiliza un componente `metricstransform` personalizado:

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  metricstransform:
    transforms:
      - include: system.cpu.usage
        action: insert
        new_name: host.cpu.utilization
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [metricstransform, infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

En este caso, siga [Agregar componentes al Collector del Agent][4].

[4]: /es/opentelemetry/setup/ddot_collector/custom_components
{{% /tab %}}

{{% tab "Componentes del Agent predeterminados" %}}

Este ejemplo solo utiliza componentes incluidos en el Datadog Agent de forma predeterminada:

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

En este caso, puede proceder a instalar el Collector del Agent.

{{% /tab %}}
{{< /tabs >}}

## Instalar el Collector del Agent {#install-the-agent-with-opentelemetry-collector}

Siga estos pasos para instalar el Collector del Agent.

### Agregue el repositorio de Helm de Datadog {#add-the-datadog-helm-repository}

Para agregar el repositorio de Datadog a sus repositorios de Helm:

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

### Configure la clave de API de Datadog {#set-up-datadog-api-key}

1. Obtenga la [clave de API][8] de Datadog.
1. Almacene la clave de API como un secreto de Kubernetes:
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>
   ```
   Reemplace `<DD_API_KEY>` con su clave de API de Datadog real.

### Configure el Datadog Agent {#configure-the-datadog-agent}

Use un archivo YAML para especificar los parámetros del Helm chart para el [Datadog Agent chart][4].

1. Cree un archivo `datadog-values.yaml` vacío:
   ```shell
   touch datadog-values.yaml
   ```
   <div class="alert alert-info">Los parámetros no especificados usan los valores predeterminados de <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml">values.yaml</a>.</div>
1. Configure el secreto de la clave de API de Datadog:
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
   {{< /code-block >}}
   Establezca `<DATADOG_SITE>` en su [sitio de Datadog][10]. De lo contrario, el valor predeterminado es `datadoghq.com`, el sitio US1.

1. Habilite el Collector del Agent y configure los puertos esenciales:
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  otelCollector:
    enabled: true
    ports:
      - containerPort: "4317" # default port for OpenTelemetry gRPC receiver.
        hostPort: "4317"
        name: otel-grpc
      - containerPort: "4318" # default port for OpenTelemetry HTTP receiver
        hostPort: "4318"
        name: otel-http
   {{< /code-block >}}
   Es necesario establecer `hostPort` para que el puerto del contenedor se exponga a la red externa. Esto permite configurar el exportador OTLP para que apunte a la dirección IP del nodo al que está asignado el Datadog Agent.

   Si no desea exponer el puerto, puede utilizar el servicio del Agent en su lugar:
   1. Elimine los <code>hostPort</code> entradas de su <code>datadog-values.yaml</code> archivo.
   1. En el archivo de despliegue de su aplicación (`deployment.yaml`), configure el exportador OTLP para utilizar el servicio del Agent:
      ```sh
      env:
        - name: OTEL_EXPORTER_OTLP_ENDPOINT
          value: 'http://<SERVICE_NAME>.<SERVICE_NAMESPACE>.svc.cluster.local'
        - name: OTEL_EXPORTER_OTLP_PROTOCOL
          value: 'grpc'
      ```

1. (Opcional) Habilite funciones adicionales de Datadog:
   <div class="alert alert-warning">Habilitar estas funciones puede generar cargos adicionales. Revise la <a href="https://www.datadoghq.com/pricing/">página de precios</a> y hable con su Customer Success Manager antes de continuar.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  apm:
    portEnabled: true
    peer_tags_aggregation: true
    compute_stats_by_span_kind: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true
   {{< /code-block >}}
1. (Opcional) Recopile etiquetas de pod y utilícelas como etiquetas para adjuntarlas a métricas, trazas y registros:
   <div class="alert alert-warning">Las métricas personalizadas pueden afectar la facturación. Consulte la <a href="https://docs.datadoghq.com/account_management/billing/custom_metrics">página de facturación de métricas personalizadas</a> para obtener más información.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  podLabelsAsTags:
    app: kube_app
    release: helm_release
{{< /code-block >}}

## Despliegue el Collector del Agent {#deploy-the-agent-with-opentelemetry-collector}

1. Instale o actualice el Datadog Agent y el Collector del Agent en su entorno de Kubernetes:
   ```sh
   helm upgrade -i <RELEASE_NAME> datadog/datadog \
     -f datadog-values.yaml \
     --set-file datadog.otelCollector.config=collector-config.yaml
   ```
1. Navegue a {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Fleet Automation{{< /ui >}}.
1. Seleccione la faceta {{< ui >}}OTel Collector Version{{< /ui >}}.
1. Seleccione un Agent e inspeccione su configuración para verificar que el Collector del Agent se haya instalado correctamente.

## Configure su aplicación {#configure-your-application}

Para enviar telemetría desde su aplicación existente al Datadog Agent en lugar del Collector de origen, establezca el nombre de servidor correcto del punto de conexión OTLP. El Datadog Agent se ejecuta como un DaemonSet, por lo que su aplicación debe apuntar al servidor actual.

1. Vaya al archivo de manifiesto de Deployment de su aplicación (`deployment.yaml`).
1. Agregue las siguientes variables de entorno para configurar el punto de conexión OTLP:
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: HOST_IP
    valueFrom:
     fieldRef:
        fieldPath: status.hostIP
  - name: OTLP_GRPC_PORT
    value: "4317"
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):$(OTLP_GRPC_PORT)'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
{{< /code-block >}}

### Diferencias en las asignaciones de nombres de operación {#operation-name-mapping-differences}

Si anteriormente utilizó configuraciones `span_name_as_resource_name` o `span_name_remappings` en su Collector de origen, necesita adaptar su configuración.

1. Elimine estas configuraciones de los ajustes de su Datadog Exporter y Connector.
2. Habilite el marcador `enable_operation_and_resource_name_logic_v2` en la configuración de su Agent.

Para obtener instrucciones detalladas sobre la migración a las nuevas asignaciones de nombres de operación, consulte [Migrar a las nuevas asignaciones de nombres de operación][11].

## Correlacione los datos de observabilidad {#correlate-observability-data}

[El etiquetado de servicio unificado][3] vincula los datos de observabilidad en Datadog para que pueda navegar entre métricas, trazas y registros con etiquetas consistentes.

Para configurar su aplicación con el etiquetado de servicio unificado, establezca la variable de entorno `OTEL_RESOURCE_ATTRIBUTES`:

1. Vaya al archivo de manifiesto de Deployment de su aplicación.
1. Agregue las siguientes líneas para habilitar la correlación entre las trazas de la aplicación y otros datos de observabilidad:
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: OTEL_SERVICE_NAME
    value: {{ include "calendar.fullname" . }}
  - name: OTEL_K8S_NAMESPACE
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.namespace
  - name: OTEL_K8S_NODE_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: spec.nodeName
  - name: OTEL_K8S_POD_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.name
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: >-
      service.name=$(OTEL_SERVICE_NAME),
      k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
      k8s.node.name=$(OTEL_K8S_NODE_NAME),
      k8s.pod.name=$(OTEL_K8S_POD_NAME),
      k8s.container.name={{ .Chart.Name }},
      host.name=$(OTEL_K8S_NODE_NAME),
      deployment.environment=$(OTEL_K8S_NAMESPACE)
{{< /code-block >}}

## Verifique el flujo de datos {#verify-data-flow}

Después de configurar su aplicación, verifique que los datos fluyan correctamente a Datadog:

1. Aplique los cambios de configuración volviendo a implementar sus aplicaciones.
   ```sh
   kubectl apply -f deployment.yaml
   ```
1. Confirme que los datos de telemetría se estén recibiendo en su cuenta de Datadog. Revise los registros, las trazas y las métricas para asegurar la recopilación y correlación correcta de los datos.

## Desinstale el Collector de origen {#uninstall-the-upstream-collector}

Después de confirmar que todos los datos se están recopilando correctamente en Datadog, puede eliminar el OpenTelemetry Collector de origen:

1. Asegúrese de que todos los datos requeridos se estén recopilando y mostrando en Datadog.
1. Desinstale el OpenTelemetry Collector de origen de su entorno:
   ```sh
   kubectl delete deployment old-otel-collector
   ```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/setup/ddot_collector/#included-components
[2]: /es/opentelemetry/setup/ddot_collector/install/#install-the-datadog-agent-with-opentelemetry-collector
[3]: /es/getting_started/tagging/unified_service_tagging
[4]: /es/opentelemetry/setup/ddot_collector/custom_components
[5]: /es/opentelemetry/setup/ddot_collector/install/?tab=helm#add-the-datadog-helm-repository
[6]: /es/opentelemetry/setup/ddot_collector/install/#set-up-datadog-api-and-application-keys
[7]: /es/opentelemetry/setup/ddot_collector/install/#configure-the-datadog-agent
[8]: https://app.datadoghq.com/organization-settings/api-keys/
[9]: https://app.datadoghq.com/organization-settings/application-keys
[10]: /es/getting_started/site/
[11]: /es/opentelemetry/guide/migrate/migrate_operation_names/
[12]: /es/opentelemetry/migrate/upstream_to_ddot_collector/