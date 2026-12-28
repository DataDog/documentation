---
aliases:
- /es/agent/kubernetes/apm
description: Habilite la recopilación de trazas de APM para aplicaciones en contenedores
  que se ejecutan en entornos de Kubernetes
further_reading:
- link: /agent/kubernetes/log/
  tag: Documentación
  text: Recopile los registros de su aplicación
- link: /agent/kubernetes/prometheus/
  tag: Documentación
  text: Recopile sus métricas de Prometheus
- link: /agent/kubernetes/integrations/
  tag: Documentación
  text: Recopile automáticamente las métricas y los registros de sus aplicaciones
- link: /agent/guide/autodiscovery-management/
  tag: Documentación
  text: Limitar la recopilación de datos solo a un subconjunto de contenedores
- link: /agent/kubernetes/tag/
  tag: Documentación
  text: Asignar etiquetas a todos los datos emitidos por un contenedor
title: Kubernetes APM - Recopilación de trazas
---
{{< learning-center-callout header="Pruebe la Introducción al monitoreo de Kubernetes en el Centro de aprendizaje" btn_title="Inscríbase ahora" btn_url="https://learn.datadoghq.com/courses/intro-to-monitoring-kubernetes">}}
  Aprenda sin costo en capacidad de cómputo en la nube real y una cuenta de prueba de Datadog. Inicie estos laboratorios prácticos para ponerse al día con las métricas, los registros y las trazas de APM que son específicos de Kubernetes.
{{< /learning-center-callout >}}

Esta página describe cómo preparar y configurar [Application Performance Monitoring (APM)][10] para su aplicación de Kubernetes.

{{< img src="tracing/visualization/troubleshooting_pipeline_kubernetes.png" alt="La canalización de resolución de problemas de APM: el tracer envía datos de trazas y métricas desde el pod de la aplicación al pod del Agent, el cual los envía al backend de Datadog para que se muestren en la interfaz de usuario de Datadog.">}}

Puede enviar trazas a través de Unix Domain Socket (UDS), TCP (`IP:Port`) o el servicio de Kubernetes. Datadog recomienda y utiliza UDS de forma predeterminada, pero es posible utilizar los tres al mismo tiempo si es necesario. En los nodos de Windows, UDS no es compatible. Habilite la comunicación basada en puertos y utilice TCP (`IP:Port`) o el servicio de Kubernetes.

**Nota**: Para la instrumentación automática sin configuración manual, consulte [Single Step Instrumentation for Kubernetes][13].

## Configuración {#setup}
1. Si aún no lo ha hecho, [instale el Datadog Agent][1] en su entorno de Kubernetes.
2. [Configure el Datadog Agent](#configure-the-datadog-agent-to-collect-traces) para recopilar trazas.
3. [Configure los pods de la aplicación](#configure-your-application-pods-to-submit-traces-to-datadog-agent) para enviar trazas al Datadog Agent.

### Configure el Datadog Agent para recopilar trazas {#configure-the-datadog-agent-to-collect-traces}

Las instrucciones en esta sección configuran el Datadog Agent para recibir trazas a través de UDS. Para utilizar TCP, consulte la sección de [configuración adicional](#additional-configuration). Para utilizar el servicio de Kubernetes, consulte [Configuración de APM con el servicio de Kubernetes][9].

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Edite su `datadog-agent.yaml` para establecer `features.apm.enabled` en `true`.

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    apm:
      enabled: true
      unixDomainSocketConfig:
        path: /var/run/datadog/apm.socket # default
```

Cuando APM está habilitado, la configuración predeterminada crea un directorio en el servidor y lo monta dentro del Agent. El Agent crea y escucha en un archivo de socket `/var/run/datadog/apm/apm.socket`. Los pods de aplicación pueden montar este volumen de manera similar y escribir en este mismo socket. Puede modificar la ruta y el socket con el valor de configuración `features.apm.unixDomainSocketConfig.path`.

{{% k8s-operator-redeploy %}}

**Nota**: En minikube, es posible que reciba un error `Unable to detect the kubelet URL automatically`. En este caso, establezca `global.kubelet.tlsVerify` en `false`.

{{% /tab %}}
{{% tab "Helm" %}}

Si [utilizó Helm para instalar el Datadog Agent][1], APM está **habilitado de forma predeterminada** a través de UDS.

Para verificar, asegúrese de que `datadog.apm.socketEnabled` esté establecido en `true` en su `datadog-values.yaml`.

```yaml
datadog:
  apm:
    socketEnabled: true    
```

La configuración predeterminada crea un directorio en el servidor y lo monta dentro del Agent. El Agent crea y escucha en un archivo de socket `/var/run/datadog/apm.socket`. Los pods de aplicación pueden montar este volumen de manera similar y escribir en este mismo socket. Puede modificar la ruta y el socket con los valores de configuración `datadog.apm.hostSocketPath` y `datadog.apm.socketPath`.

```yaml
datadog:
  apm:
    # the following values are default:
    socketEnabled: true
    hostSocketPath: /var/run/datadog/
    socketPath: /var/run/datadog/apm.socket
```

Para deshabilitar APM, establezca `datadog.apm.socketEnabled` en `false`.

{{% k8s-helm-redeploy %}}

**Nota**: En minikube, es posible que reciba un error `Unable to detect the kubelet URL automatically`. En este caso, establezca `datadog.kubelet.tlsVerify` en `false`.

[1]: /es/containers/kubernetes/installation?tab=helm#installation
{{% /tab %}}
{{< /tabs >}}

### Configure sus pods de aplicación para enviar trazas al Datadog Agent {#configure-your-application-pods-to-submit-traces-to-datadog-agent}

{{< tabs >}}

{{% tab "Datadog Admission Controller" %}}
Datadog Admission Controller es un componente del Datadog Cluster Agent que simplifica la configuración de sus pods de aplicación. Obtenga más información leyendo la [documentación de Datadog Admission Controller][1].

Utilice Datadog Admission Controller para inyectar variables de entorno y montar los volúmenes necesarios en los nuevos pods de aplicación, configurando automáticamente la comunicación de trazas entre el pod y el Agent. Aprenda a configurar automáticamente su aplicación para enviar trazas al Datadog Agent leyendo la documentación de [Inyección de bibliotecas mediante Admission Controller][2].

[1]: /es/agent/cluster_agent/admission_controller/
[2]: /es/tracing/trace_collection/library_injection_local/
{{% /tab %}}

{{% tab "Unix Domain Socket (UDS)" %}}
Si envía trazas al Agent mediante UDS, monte el directorio del servidor en el que se encuentra el socket (que creó el Agent) en el contenedor de la aplicación y especifique la ruta al socket con `DD_TRACE_AGENT_URL`:

```yaml
apiVersion: apps/v1
kind: Deployment
#(...)
    spec:
      containers:
      - name: "<CONTAINER_NAME>"
        image: "<CONTAINER_IMAGE>/<TAG>"
        env:
        - name: DD_TRACE_AGENT_URL
          value: 'unix:///var/run/datadog/apm.socket'
        volumeMounts:
        - name: apmsocketpath
          mountPath: /var/run/datadog
        #(...)
      volumes:
        - hostPath:
            path: /var/run/datadog/
          name: apmsocketpath
```

### Configure sus SDK de aplicación para emitir trazas: {#configure-your-application-sdks-to-emit-traces}
Después de configurar su Datadog Agent para recopilar trazas y proporcionar a sus pods de aplicación la configuración sobre *dónde* enviar las trazas, instale el SDK de Datadog en sus aplicaciones para emitir las trazas. Una vez hecho esto, el SDK envía las trazas al punto de conexión `DD_TRACE_AGENT_URL` correspondiente.

{{% /tab %}}


{{% tab TCP %}}
Si envía trazas al Agent mediante TCP (`<IP_ADDRESS>:8126`), proporcione esta dirección IP a sus pods de aplicación, ya sea automáticamente con el [Datadog Admission Controller][1] o manualmente mediante la API descendente para obtener la IP del servidor. El contenedor de la aplicación necesita la variable de entorno `DD_AGENT_HOST` que apunta a `status.hostIP`:

```yaml
apiVersion: apps/v1
kind: Deployment
#(...)
    spec:
      containers:
      - name: "<CONTAINER_NAME>"
        image: "<CONTAINER_IMAGE>/<TAG>"
        env:
          - name: DD_AGENT_HOST
            valueFrom:
              fieldRef:
                fieldPath: status.hostIP
```
**Nota:** Esta configuración requiere que el Agent esté configurado para aceptar trazas a través de TCP

### Configure sus SDK de aplicación para emitir trazas: {#configure-your-application-sdks-to-emit-traces-1}
Después de configurar su Datadog Agent para recopilar trazas y proporcionar a sus pods de aplicación la configuración sobre *dónde* enviar las trazas, instale el SDK de Datadog en sus aplicaciones para emitir las trazas. Una vez hecho esto, el SDK envía automáticamente las trazas al punto de conexión `DD_AGENT_HOST` correspondiente.

[1]: /es/agent/cluster_agent/admission_controller/
{{% /tab %}}

{{< /tabs >}}

Consulte la [documentación de instrumentación de APM específica del lenguaje][2] para ver más ejemplos.

## Configuración adicional {#additional-configuration}

### Configure el Datadog Agent para aceptar trazas a través de TCP {#configure-the-datadog-agent-to-accept-traces-over-tcp}
{{< tabs >}}
{{% tab "Datadog Operator" %}}

Actualice su `datadog-agent.yaml` con lo siguiente:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    apm:
      enabled: true
      hostPortConfig:
        enabled: true
        hostPort: 8126 # default
```

{{% k8s-operator-redeploy %}}

**Advertencia**: El parámetro `hostPort` abre un puerto en su servidor. Asegúrese de que su firewall solo permita el acceso desde sus aplicaciones o fuentes confiables. Si su plugin de red no admite `hostPorts`, agregue `hostNetwork: true` en las especificaciones de su pod del Agent. Esto comparte el espacio de nombres de red de su servidor con el Datadog Agent. Esto también significa que todos los puertos abiertos en el contenedor se abren en el servidor. Si se utiliza un puerto tanto en el servidor como en su contenedor, entrarán en conflicto (ya que comparten el mismo espacio de nombres de red) y el pod no se iniciará. Algunas instalaciones de Kubernetes no permiten esto.
{{% /tab %}}
{{% tab "Helm" %}}

Actualice su archivo `datadog-values.yaml` con la siguiente configuración de APM:

```yaml
datadog:
  apm:
    portEnabled: true
    port: 8126 # default
```

{{% k8s-helm-redeploy %}}

**Advertencia**: El parámetro `datadog.apm.portEnabled` abre un puerto en su servidor. Asegúrese de que su firewall solo permita el acceso desde sus aplicaciones o fuentes confiables. Si su plugin de red no admite `hostPorts`, agregue `hostNetwork: true` en las especificaciones de su pod del Agent. Esto comparte el espacio de nombres de red de su servidor con el Datadog Agent. Esto también significa que todos los puertos abiertos en el contenedor se abren en el servidor. Si se utiliza un puerto tanto en el servidor como en su contenedor, habrá un conflicto (ya que comparten el mismo espacio de nombres de red) y el pod no se iniciará. Algunas instalaciones de Kubernetes no permiten esto.
{{% /tab %}}
{{< /tabs >}}

## Variables de entorno de APM {#apm-environment-variables}

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Establezca variables de entorno de APM adicionales bajo `override.nodeAgent.containers.trace-agent.env`:

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      containers:
        trace-agent:
          env:
            - name: <ENV_VAR_NAME>
              value: <ENV_VAR_VALUE>
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}
Establezca variables de entorno de APM adicionales bajo `agents.containers.traceAgent.env`:
{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
agents:
  containers:
    traceAgent:
      env:
        - name: <ENV_VAR_NAME>
          value: <ENV_VAR_VALUE>
{{< /code-block >}}

{{% /tab %}}
{{% tab "DaemonSet" %}}
Agregue variables de entorno al DaemonSet o Deployment (para Datadog Cluster Agent).

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: datadog
spec:
  template:
    spec:
      containers:
        - name: agent
          ...
          env:
            - name: <ENV_VAR_NAME>
              value: <ENV_VAR_VALUE>
```

{{% /tab %}}
{{< /tabs >}}

Lista de variables de entorno disponibles para configurar APM:

| Variable de entorno | Descripción |
| -------------------- | ----------- |
| `DD_APM_ENABLED`           | Cuando se establece en `true`, el Datadog Agent acepta métricas de traza. <br/>**Predeterminado**: `true` (Agent 7.18+) |
| `DD_APM_ENV`           | Establece la etiqueta `env:` en las trazas recopiladas.  |
| `DD_APM_RECEIVER_SOCKET` | Para el rastreo a través de UDS. Cuando se establece, debe apuntar a un archivo de socket válido. |
| `DD_APM_RECEIVER_PORT`     | Para el rastreo a través de TCP, el puerto en el que escucha el receptor de trazas del Datadog Agent. <br/>**Predeterminado**: `8126` |
| `DD_APM_NON_LOCAL_TRAFFIC` | Permitir tráfico no local al rastrear desde otros contenedores. <br/>**Predeterminado**: `true` (Agent 7.18+) |
| `DD_APM_DD_URL`            | El punto de conexión de Datadog API al que se envían sus trazas: `https://trace.agent.{{< region-param key="dd_site" >}}`. <br/>**Default**:  `https://trace.agent.datadoghq.com` |
| `DD_APM_TARGET_TPS`     | The target traces per second to sample. <br/>**Default**: `10` |
| `DD_APM_ERROR_TPS`     | The target error trace chunks to receive per second. <br/>**Default**: `10` |
| `DD_APM_MAX_EPS`     | Maximum number of APM events per second to sample. <br/>**Default**: `200` |
| `DD_APM_MAX_MEMORY`     | What the Datadog Agent aims to use in terms of memory. If surpassed, the API rate limits incoming requests. <br/>**Default**: `500000000` |
| `DD_APM_MAX_CPU_PERCENT`     | The CPU percentage that the Datadog Agent aims to use. If surpassed, the API rate limits incoming requests. <br/>**Default**: `50` |
| `DD_APM_FILTER_TAGS_REQUIRE`     | Collects only traces that have root spans with an exact match for the specified span tags and values. <br/>See [Ignoring unwanted resources in APM][11]. |
| `DD_APM_FILTER_TAGS_REJECT`     | Rejects traces that have root spans with an exact match for the specified span tags and values. <br/>See [Ignoring unwanted resources in APM][11]. |
| `DD_APM_REPLACE_TAGS` | [Scrub sensitive data from your span's tags][4]. |
| `DD_APM_IGNORE_RESOURCES`  | Configure resources for the Agent to ignore. Format should be comma separated, regular expressions. <br/>For example: `GET /ignore-me,(GET\|POST) /and-also-me` |
| `DD_APM_LOG_FILE`  | Path to file where APM logs are written. |
| `DD_APM_CONNECTION_LIMIT`  | Maximum connection limit for a 30 second time window. <br/>**Default**: 2000 |
| `DD_APM_ADDITONAL_ENDPOINTS`     | Send data to multiple endpoints and/or with multiple API keys. <br/>See [Dual Shipping][12]. |
| `DD_APM_DEBUG_PORT`     | Port for the debug endpoints for the Trace Agent. Set to `0` to disable the server. <br/>**Default**: `5012`. |
| `DD_BIND_HOST`             | Set the StatsD and receiver hostname. |
| `DD_DOGSTATSD_PORT`        | For tracing over TCP, set the DogStatsD port. |
| `DD_ENV`                   | Sets the global `env` for all data emitted by the Agent. If `env` is not present in your trace data, this variable is used. |
| `DD_HOSTNAME`         | Manually set the hostname to use for metrics if autodetection fails, or when running the Datadog Cluster Agent. |
| `DD_LOG_LEVEL`             | Set the logging level. <br/>**Values**: `trace`, `debug`, `info`, `warn`, `error`, `critical`, `off` |
| `DD_PROXY_HTTPS`     | Configure la URL que utilizará el proxy. |


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/containers/kubernetes/installation
[2]: /es/tracing/setup/
[3]: /es/getting_started/tagging/unified_service_tagging
[4]: /es/tracing/configure_data_security/?tab=kubernetes#replace-tags
[5]: /es/tracing/guide/setting_primary_tags_to_scope/#environment
[6]: https://github.com/DataDog/docker-dd-agent#tracing-from-the-host
[7]: https://docs.datadoghq.com/es/agent/docker/?tab=standard#environment-variables
[8]: https://kubernetes.io/docs/concepts/configuration/manage-compute-resources-container/
[9]: /es/tracing/guide/setting_up_apm_with_kubernetes_service/
[10]: /es/tracing
[11]: /es/tracing/guide/ignoring_apm_resources/?tab=kubernetes
[12]: /es/agent/configuration/dual-shipping/
[13]: /es/tracing/trace_collection/single-step-apm/kubernetes/