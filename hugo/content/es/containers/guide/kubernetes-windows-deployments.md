---
description: Instale y configure el Datadog Agent en clústeres de Kubernetes con nodos
  mixtos de Linux y Windows utilizando el Datadog Operator o Helm.
further_reading:
- link: /containers/kubernetes/installation
  tag: Documentación
  text: Instale el Datadog Agent en Kubernetes
- link: /containers/datadog_operator/datadog_agent_profiles
  tag: Documentación
  text: Perfiles del Datadog Agent
- link: /containers/kubernetes/data_collected
  tag: Documentación
  text: Datos de Kubernetes recopilados
- link: /containers/datadog_operator/config
  tag: Documentación
  text: Opciones de configuración de Datadog Operator
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: Código fuente
  text: Chart de Helm de Datadog - opciones de configuración
title: Instale el Datadog Agent en Kubernetes con nodos de Windows
---
## Descripción general {#overview}

Esta página proporciona instrucciones sobre cómo instalar el Datadog Agent en un entorno de Kubernetes de nodos mixtos (Linux y Windows). Una configuración tradicional utiliza un DaemonSet para implementar el Node Agent una vez por nodo en el clúster. Un clúster de nodos mixtos requiere dos DaemonSets, porque los Node Agents de Linux y Windows necesitan estructuras de pod diferentes.

En esta configuración, aún necesita un único Deployment de Cluster Agent en los nodos de Linux para el monitoreo a nivel de clúster. Tanto los Node Agents de Windows como los de Linux se comunican con este Cluster Agent. La imagen de contenedor del Datadog Agent es una imagen multiarquitectura, por lo que la misma imagen se puede implementar tanto en nodos de Linux como de Windows. Datadog recomienda mantener sus Linux Agents, Windows Agents y Cluster Agents en la misma versión para una compatibilidad óptima.

El Agent en nodos de Windows admite monitoreo de infraestructura, recopilación de registros y APM. Sin embargo, la inyección de bibliotecas de APM con Single Step Instrumentation (SSI) no es compatible en nodos de Windows.

Para la instalación en clústeres solo de Linux, consulte [Instale el Datadog Agent en Kubernetes][1].

## Instalación {#installation}

Elija uno de los siguientes métodos de instalación:

- [Datadog Operator][2] (recomendado): un [operador][3] de Kubernetes que puede utilizar para implementar el Datadog Agent en Kubernetes. En una configuración de nodos mixtos, el Operator utiliza `DatadogAgentProfiles` (DAPs) para administrar los recursos de cada tipo de nodo. Requiere la versión `1.30.0` o posterior del Operator.
- [Helm][4]: el chart de Helm requiere dos releases de Helm independientes que coordinan algunos de sus componentes. Los releases dependen de las configuraciones de Helm `targetSystem` y `existingClusterAgent`.

### Requisitos previos {#prerequisites}

Requiere [Helm][4] y la [CLI de kubectl][5].

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. **Agregue el repositorio de Helm de Datadog**

   Ejecute:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Instale el Datadog Operator**

   Para instalar el Datadog Operator en su namespace actual con `DatadogAgentProfiles` habilitado, ejecute:
   ```shell
   helm install datadog-operator datadog/datadog-operator \
     --set datadogAgentProfile.enabled=true \
     --set datadogCRDs.crds.datadogAgentProfiles=true
   ```

3. **Cree un Secret de Kubernetes**

   Ejecute:
   ```shell
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - Reemplace `<DATADOG_API_KEY>` con su [clave de API de Datadog][1].

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Helm" %}}

1. **Agregue el repositorio de Helm de Datadog**

   Ejecute:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Cree un Secret de Kubernetes**

   Como esta configuración utiliza dos releases de Helm, almacene un token alfanumérico de 32 caracteres en el Secret. Los Agents comparten este token común para comunicarse con el Cluster Agent.

   Ejecute:
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal "api-key=<DATADOG_API_KEY>" \
     --from-literal "token=<32_ALPHANUMERIC_CHARACTERS>"
   ```
   - Reemplace `<DATADOG_API_KEY>` con su [clave de API de Datadog][1].
   - Reemplace `<32_ALPHANUMERIC_CHARACTERS>` con un token alfanumérico de 32 caracteres de su elección.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

### Implemente el Agent {#deploy-the-agent}

Los siguientes ejemplos utilizan el Secret `datadog-secret` creado en la sección anterior para la clave de API. En los ejemplos, reemplace:

- `<CLUSTER_NAME>` con un nombre para su clúster, o omítalo para usar la [detección automática del nombre del clúster de Kubernetes][6].
- `<DATADOG_SITE>` con su [sitio de Datadog][7]. Su sitio es {{< region-param key="dd_site" code="true" >}}. (Asegúrese de que el SITE correcto esté seleccionado a la derecha).

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Con el Datadog Operator, utilice el recurso `DatadogAgentProfile` para administrar varias configuraciones de `DaemonSet` para los distintos nodos. Administre dos archivos: una configuración base de `DatadogAgent` (`datadog-agent.yaml`) para los nodos de Linux y una `DatadogAgentProfile` para los nodos de Windows (`datadog-agent-windows.yaml`).

1. **Configure `datadog-agent.yaml`**

   Cree un archivo, `datadog-agent.yaml`, que contenga:
   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     global:
       clusterName: <CLUSTER_NAME>
       site: <DATADOG_SITE>
       credentials:
         apiSecret:
           secretName: datadog-secret
           keyName: api-key
     override:
       clusterAgent:
         nodeSelector:
           kubernetes.io/os: linux
   ```

2. **Implemente el Agent con `datadog-agent.yaml`**

   Ejecute:
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

   Este comando implementa la configuración `DatadogAgent`, que el Datadog Operator utiliza para implementar su Cluster Agent, el Agent base y todas sus dependencias.

3. **Configure `datadog-agent-windows.yaml`**

   Cree un archivo, `datadog-agent-windows.yaml`, que contenga:
   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: datadog-windows
     annotations:
       agent.datadoghq.com/cluster-provider: windows
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: kubernetes.io/os
           operator: In
           values:
             - windows
     config: {}
   ```

   El perfil refleja configuraciones como la clave de API, el nombre del clúster y otros ajustes globales, características y anulaciones de la `DatadogAgent` base. El perfil también establece el [proveedor de clúster del Datadog Operator][1] en `windows` para implementar los pods desde este perfil con la sintaxis de Windows. Por último, utiliza la afinidad de nodos de Kubernetes para dirigirse a los nodos de Windows basándose en la etiqueta de nodo `kubernetes.io/os: windows`.
   
   Para proporcionar anulaciones específicas para el Agent de Windows, utilice los campos `config.override.nodeAgent.*`. Para obtener la lista de opciones, consulte [ajustes admitidos][2]. De lo contrario, deje `config` como un objeto vacío (`{}`).

4. **Implemente el perfil con `datadog-agent-windows.yaml`**

   Ejecute:
   ```shell
   kubectl apply -f datadog-agent-windows.yaml
   ```

   Este comando implementa la configuración `DatadogAgentProfile`, que el Datadog Operator utiliza para actualizar la afinidad de nodos de los recursos anteriores e implementar el Agent de Windows con su configuración.

Puede modificar el archivo base `DatadogAgent`, por ejemplo, para agregar reglas de etiquetado o habilitar la recopilación de registros. El Operator aplica estos cambios a los pods de Windows automáticamente. Realice cualquier anulación específica para los pods de Windows en el `DatadogAgentProfile`.

[1]: /es/containers/datadog_operator/providers/
[2]: /es/containers/datadog_operator/datadog_agent_profiles/#supported-settings
{{% /tab %}}
{{% tab "Helm" %}}

Con Helm, administra dos archivos de configuración de Helm y dos releases. Los siguientes pasos utilizan los nombres de archivo `datadog-values-linux.yaml` y `datadog-values-windows.yaml`, y los nombres de release `datadog-agent` y `datadog-windows-agent`.

1. **Configure `datadog-values-linux.yaml`**

   Cree un archivo, `datadog-values-linux.yaml`, que contenga:
   ```yaml
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>

   clusterAgent:
     tokenExistingSecret: datadog-secret
   ```

2. **Implemente el Agent de Linux con `datadog-values-linux.yaml`**

   Ejecute:
   ```shell
   helm install datadog-agent -f datadog-values-linux.yaml datadog/datadog
   ```

   Este comando implementa su Agent para los nodos de Linux, el Cluster Agent y cualquier definición de recurso personalizado (CRD) adicional para la configuración de Datadog.

3. **Configure `datadog-values-windows.yaml`**

   Cree un archivo, `datadog-values-windows.yaml`, que contenga:
   ```yaml
   targetSystem: windows
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>
     operator:
       enabled: false
       
   existingClusterAgent:
     join: true
     serviceName: "datadog-agent-cluster-agent"
     tokenSecretName: "datadog-secret"

   datadog-instrumentation-crd:
     crds:
       datadogInstrumentations: false
   ```

   Esta configuración establece `targetSystem: windows` y utiliza los ajustes de `existingClusterAgent` para que coincidan con el mismo token y Service creados por el release de Helm para Linux. Ajuste estos valores si su Secret de token o el nombre del release de Helm son diferentes. También deshabilita el Operator y la CRD `DatadogInstrumentation` en el release de Windows.

4. **Implemente el Agent de Windows con `datadog-values-windows.yaml`**

   Ejecute:
   ```shell
   helm install datadog-windows-agent -f datadog-values-windows.yaml datadog/datadog
   ```

   Este comando implementa su Agent para los nodos de Windows y lo vincula con el release de Helm existente.

Realice cualquier cambio adicional en el archivo de configuración de Helm correspondiente y actualice el release de Helm respectivo.

{{% /tab %}}
{{< /tabs >}}

#### Confirme la instalación del Agent {#confirm-agent-installation}

Verifique que los pods del Agent correctos aparezcan en sus respectivos nodos con el comando `kubectl get pods -o wide` para ver una salida como:

```shell
NAME                                           READY   STATUS    RESTARTS   AGE   IP               NODE
datadog-agent-48fls                            3/3     Running   0          5m    192.168.83.3     example-linux-0001
datadog-agent-9nxzl                            3/3     Running   0          5m    192.168.49.126   example-linux-0002
datadog-agent-cluster-agent-7c65cf7744-vfghx   1/1     Running   0          5m    192.168.91.210   example-linux-0001
datadog-agent-operator-85c6899c5c-mpfhr        1/1     Running   0          5m    192.168.73.108   example-linux-0002
datadog-windows-agent-5pl4c                    2/2     Running   0          4m    192.168.159.24   example-windows-0001
```

Ejecute `kubectl exec <AGENT_POD> -- agent status` para imprimir la información de diagnóstico para sus pods de Linux y Windows. En la salida, confirme lo siguiente:
- Las comprobaciones de Collector de `kubelet` y `orchestrator_pod` muestran `[OK]`.
- La conexión al `Datadog Cluster Agent` es exitosa.
- El Forwarder `API Keys status` es válido.

También puede verificar que los pods del Agent aparezcan en la página [Containers][8] en Datadog.

### Desinstalar {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagentprofile datadog-windows
kubectl delete datadogagent datadog
helm delete datadog-operator
```

Estos comandos eliminan todos los recursos de Kubernetes creados al instalar el Datadog Operator y desplegar el Datadog Agent.
{{% /tab %}}
{{% tab "Helm" %}}
```shell
helm uninstall datadog-agent
helm uninstall datadog-windows-agent
{{% /tab %}}
{{< /tabs >}}

## Opciones de configuración limitadas para implementaciones en Windows {#limited-configuration-options-for-windows-deployments}

La implementación del Agent en nodos de Windows solo con el recurso `DatadogAgent` no es compatible.

Algunas opciones de configuración no están disponibles en Windows. Las siguientes opciones no son compatibles:

| Característica | Razón |
| ------- | ------ |
| PID del servidor en el Node Agent | Los contenedores de Windows no admiten el PID del servidor. |
| Red del servidor en el Node Agent | Los contenedores de Windows no admiten el uso de la red del servidor. |
| Unix Domain Sockets (UDS) para DogStatsD y APM | Windows no admite sockets Unix. Utilice puertos del servidor en su lugar. |
| Recopilación de procesos en vivo | El Agent no puede acceder a los procesos del servidor ni de otros contenedores. |
| Las funciones de System Probe, como la configuración de perfiles seccomp, OOM Kill, Universal Service Monitoring y las comprobaciones basadas en eBPF | System Probe no está disponible para Windows. |
| Admission Controller e inyección de biblioteca (SSI) | Single Step Instrumentation y el APM Admission Controller no son compatibles con pods de Windows. Para pods de Windows con APM habilitado, instale el tracer y [configúrelo manualmente a través de TCP o la IP del servidor][9], o utilice [la comunicación basada en servicios de Kubernetes][10]. |

## Datos recopilados {#data-collected}

En nodos de Windows, el Agent reporta un subconjunto de métricas de Kubernetes y de contenedores. Para obtener la lista completa de métricas de Kubernetes y métricas de contenedor genéricas, consulte [Datos de Kubernetes recopilados][11] y [Métricas de contenedor][12]. El Agent reporta las siguientes métricas para contenedores de Windows.

### Métricas de contenedor {#container-metrics}

- `container.cpu.limit`
- `container.cpu.system`
- `container.cpu.usage`
- `container.cpu.user`
- `container.io.read`
- `container.io.read.operations`
- `container.io.write`
- `container.io.write.operations`
- `container.memory.commit`
- `container.memory.commit.peak`
- `container.memory.limit`
- `container.memory.usage`
- `container.memory.working_set`
- `container.net.rcvd`
- `container.net.sent`
- `container.uptime`

### Métricas de Kubelet {#kubelet-metrics}

- `kubernetes.apiserver.certificate.expiration.count`
- `kubernetes.apiserver.certificate.expiration.sum`
- `kubernetes.containers.restarts`
- `kubernetes.containers.running`
- `kubernetes.cpu.requests`
- `kubernetes.ephemeral_storage.usage`
- `kubernetes.filesystem.usage`
- `kubernetes.filesystem.usage_pct`
- `kubernetes.go_goroutines`
- `kubernetes.go_threads`
- `kubernetes.kubelet.check`
- `kubernetes.kubelet.check.device-plugin`
- `kubernetes.kubelet.check.log`
- `kubernetes.kubelet.check.ping`
- `kubernetes.kubelet.check.syncloop`
- `kubernetes.kubelet.container.log_filesystem.used_bytes`
- `kubernetes.kubelet.containers_per_pod.count`
- `kubernetes.kubelet.containers_per_pod.sum`
- `kubernetes.kubelet.cpu_manager.pinning_errors_total`
- `kubernetes.kubelet.cpu_manager.pinning_requests_total`
- `kubernetes.kubelet.pleg.discard_events`
- `kubernetes.kubelet.pleg.last_seen`
- `kubernetes.kubelet.pleg.relist_duration.count`
- `kubernetes.kubelet.pleg.relist_duration.sum`
- `kubernetes.kubelet.pleg.relist_interval.count`
- `kubernetes.kubelet.pleg.relist_interval.sum`
- `kubernetes.kubelet.pod.start.duration.count`
- `kubernetes.kubelet.pod.start.duration.sum`
- `kubernetes.kubelet.pod.worker.duration.count`
- `kubernetes.kubelet.pod.worker.duration.sum`
- `kubernetes.kubelet.pod.worker.start.duration.count`
- `kubernetes.kubelet.pod.worker.start.duration.sum`
- `kubernetes.kubelet.runtime.errors`
- `kubernetes.kubelet.runtime.operations`
- `kubernetes.kubelet.runtime.operations.duration.count`
- `kubernetes.kubelet.runtime.operations.duration.sum`
- `kubernetes.liveness_probe.failure.total`
- `kubernetes.liveness_probe.success.total`
- `kubernetes.memory.limits`
- `kubernetes.memory.requests`
- `kubernetes.memory.working_set`
- `kubernetes.node.filesystem.usage`
- `kubernetes.node.filesystem.usage_pct`
- `kubernetes.node.image.filesystem.usage`
- `kubernetes.node.image.filesystem.usage_pct`
- `kubernetes.pod.scheduled_time_to_ready`
- `kubernetes.pod.scheduled_time_to_running`
- `kubernetes.pods.expired`
- `kubernetes.pods.running`
- `kubernetes.readiness_probe.failure.total`
- `kubernetes.readiness_probe.success.total`
- `kubernetes.rest.client.latency.count`
- `kubernetes.rest.client.latency.sum`
- `kubernetes.rest.client.requests`
- `kubernetes.slis.kubernetes_healthcheck`
- `kubernetes.slis.kubernetes_healthchecks_total`
- `kubernetes.startup_probe.failure.total`
- `kubernetes.startup_probe.success.total`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/containers/kubernetes/installation
[2]: /es/containers/datadog_operator
[3]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[4]: https://helm.sh
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: /es/containers/guide/kubernetes-cluster-name-detection
[7]: /es/getting_started/site
[8]: https://app.datadoghq.com/containers
[9]: /es/containers/kubernetes/apm/?tab=tcp#configure-your-application-pods-to-submit-traces-to-datadog-agent
[10]: /es/tracing/guide/setting_up_apm_with_kubernetes_service/
[11]: /es/containers/kubernetes/data_collected/
[12]: /es/integrations/container/#data-collected