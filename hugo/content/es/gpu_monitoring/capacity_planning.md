---
description: Realice un seguimiento del uso de la cuota de GPU entre equipos y colas,
  encuentre tipos de GPU sobresuscritos y comprenda por qué las cargas de trabajo
  están pendientes o fueron desalojadas.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
- link: /gpu_monitoring/explorer
  tag: Documentación
  text: Analice su flota de GPU con GPU Monitoring Explorer
- link: /gpu_monitoring
  tag: Documentación
  text: Obtenga más información sobre lo que ofrece el seguimiento de GPU
title: Planifique la capacidad de GPU con Monitoreo de GPU
---
{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
La Planificación de capacidad en Monitoreo de GPU se encuentra en Vista previa de acceso anticipado. Complete el formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Cuando muchos equipos comparten grupos de GPU costosas, es difícil ver qué equipos están subutilizando sus dispositivos. También es difícil detectar la contención de recursos y saber por qué los trabajos están bloqueados en estado pendiente. La página de Planificación de capacidad en Monitoreo de GPU brinda a los equipos de plataforma y a los propietarios de cargas de trabajo una vista compartida del aprovisionamiento de GPU en todas las colas. No se requiere filtrado ni consultas manuales. Úsela para ejecutar cargas de trabajo de manera confiable y obtener más provecho de su flota de GPU.

Con la página de Planificación de capacidad, puede responder preguntas como:

- **¿Qué equipos o proyectos están usando su cuota en exceso o en defecto?** Encuentre la cuota no utilizada y reasigne la capacidad de cómputo de manera justa en toda su organización.
- **¿Qué tipos de GPU están sobresuscritos?** Identifique dónde la demanda supera la cuota para que pueda agregar capacidad.
- **¿Cuál es el estado actual de una carga de trabajo?** Vea si cada carga de trabajo está admitida, pendiente o desalojada, y cuántas GPU utiliza.
- **¿Por qué se retrasa o está desalojada una carga de trabajo?** Correlacione las cargas de trabajo pendientes y preemptadas con la cuota y la contención en su cola.

{{< img src="gpu_monitoring/capacity-planning-page-3.png" alt="La página Capacity Planning de GPU Monitoring muestra gráficos de cuota de GPU, GPU asignadas inactivas, desalojo preventivo, cobertura de la flota y saturación sobre una lista de cargas de trabajo." style="width:100%;" >}}

## Requisitos previos {#prerequisites}

Para usar la página de Planificación de capacidad, debe cumplir con los siguientes criterios:
- Tiene [GPU Monitoring habilitado][1].
- Está ejecutando la versión 7.84.1 o posterior de Datadog Agent y Cluster Agent. Para actualizar, consulte [Actualizar el Agent con Fleet Automation][2].
- Sus cargas de trabajo de GPU se ejecutan en Kubernetes y son administradas por Kueue.

## Configuración {#setup}

La página Capacity Planning combina dos fuentes de datos:

- **Métricas de Kueue**, como la cuota y el uso de GPU para cada ClusterQueue. La integración de Kueue recopila estas métricas.
- **Métricas de GPU Monitoring etiquetadas con metadatos de Kueue**, como la carga de trabajo de Kueue y el resource flavor al que se asigna cada GPU. El Cluster Agent recopila estos metadatos.

Complete los siguientes pasos para recopilar datos de ambas fuentes.

### Recopilar métricas de Kueue {#collect-kueue-metrics}

1. En la configuración de Kueue, establezca `metrics.enableClusterQueueResources: true` y reinicie el controller manager de Kueue. Kueue informa las métricas de cuota y uso de ClusterQueue, como `kueue.cluster_queue.nominal_quota.gpu` y `kueue.cluster_queue.resource_usage.gpu`, solo cuando esta configuración está habilitada. Los gráficos de Capacity Planning requieren estas métricas.
2. Instale la [integración de Kueue][3] y configure el Kueue check como cluster check. Para obtener instrucciones, consulte la [documentación de la integración de Kueue][4].
3. Confirme que el Kueue check se ejecute correctamente en el Agent asignado y que informe las métricas de cuota y uso antes de continuar. Para conocer los pasos para verificar la detección, el envío y el estado del Agent, consulte [Solución de problemas de comprobaciones de clúster y punto de conexión][7].

### Recopilar metadatos de Kueue en el Cluster Agent {#collect-kueue-metadata-in-the-cluster-agent}

El Cluster Agent lee los recursos ClusterQueue, LocalQueue, ResourceFlavor y Workload de Kueue. Etiqueta las métricas de GPU con la carga de trabajo, la cola y el resource flavor de Kueue correspondientes a la asignación de cada GPU. Para recopilar estos metadatos, otorgue al Cluster Agent acceso de lectura a los recursos de Kueue y, luego, habilite la recopilación de metadatos de Kueue.

#### Otorgue al Cluster Agent acceso a los recursos de Kueue {#grant-the-cluster-agent-access-to-kueue-resources}

1. Busque el nombre de la cuenta de servicio del Cluster Agent. El nombre de la implementación del Cluster Agent termina en `-cluster-agent`:

   ```shell
   kubectl get deployments -n <DATADOG_NAMESPACE> -o custom-columns=NAME:.metadata.name,SERVICE_ACCOUNT:.spec.template.spec.serviceAccountName
   ```

2. Cree un archivo llamado `datadog-cluster-agent-kueue-rbac.yaml` con el siguiente contenido. Reemplace `<CLUSTER_AGENT_SERVICE_ACCOUNT>` con el nombre de la cuenta de servicio del paso anterior y `<DATADOG_NAMESPACE>` con el espacio de nombres donde está instalado el Datadog Agent.

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-cluster-agent-kueue
   rules:
     - apiGroups:
         - kueue.x-k8s.io
       resources:
         - clusterqueues
         - localqueues
         - resourceflavors
         - workloads
       verbs:
         - list
         - watch
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-cluster-agent-kueue
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-cluster-agent-kueue
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

3. Aplique el archivo:

   ```shell
   kubectl apply -f datadog-cluster-agent-kueue-rbac.yaml
   ```

#### Habilite la recopilación de metadatos de Kueue {#enable-kueue-metadata-collection}

Estos ejemplos habilitan `cluster_agent.kueue.enabled` a través de la variable de entorno `DD_CLUSTER_AGENT_KUEUE_ENABLED` equivalente.

Elija la pestaña que coincida con la forma en que administra el Cluster Agent. Combine el ejemplo con su configuración existente y conserve los demás ajustes.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. En su recurso `DatadogAgent`, establezca la variable de entorno `DD_CLUSTER_AGENT_KUEUE_ENABLED` en el Cluster Agent:

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     override:
       clusterAgent:
         env:
           - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
             value: "true"
   ```

2. Aplique sus cambios. El Datadog Operator vuelve a implementar el Cluster Agent con la nueva configuración.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f datadog-agent.yaml
   ```

{{% /tab %}}
{{% tab "Helm" %}}

1. En su archivo `datadog-values.yaml`, establezca la variable de entorno `DD_CLUSTER_AGENT_KUEUE_ENABLED` en el Cluster Agent:

   ```yaml
   clusterAgent:
     env:
       - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
         value: "true"
   ```

2. Actualice su release de Helm. Helm vuelve a implementar el Cluster Agent con la nueva configuración.

   ```shell
   helm upgrade -n <DATADOG_NAMESPACE> -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
   ```

{{% /tab %}}
{{% tab "Manifiestos de Kubernetes" %}}

1. En su manifiesto de Deployment del Cluster Agent existente, agregue la siguiente entrada a la lista `env` del contenedor del Cluster Agent bajo `spec.template.spec.containers`:

   ```yaml
   - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
     value: "true"
   ```

2. Aplique el manifiesto actualizado. Reemplace `cluster-agent-deployment.yaml` con el nombre de archivo de su manifiesto. Kubernetes despliega los pods del Cluster Agent actualizados.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f cluster-agent-deployment.yaml
   ```

{{% /tab %}}
{{< /tabs >}}

### Verifique la configuración {#verify-the-setup}

Después de que las cargas de trabajo gestionadas por Kueue comiencen a ejecutarse en las GPU:

1. En el [Metrics Explorer][6], filtre por `kube_cluster_name` y `kueue_cluster_queue` para el clúster y la ClusterQueue que configuró. Consulte `kueue.cluster_queue.nominal_quota.gpu` y `kueue.cluster_queue.resource_usage.gpu`. Si alguna de las métricas no tiene datos, verifique la configuración del Kueue check y el ajuste `metrics.enableClusterQueueResources`.
2. Usando los mismos filtros, consulte `gpu.gr_engine_active` agrupado por `kueue_workload` y `kueue_resource_flavor`. Confirme que aparezcan su carga de trabajo en ejecución y su resource flavor. Si falta alguno, verifique que la recopilación de metadatos de Kueue esté habilitada. También inspeccione los registros del Cluster Agent en busca de errores de permisos en los recursos `kueue.x-k8s.io`.
3. Abra la [página Capacity Planning][5] y filtre por el mismo clúster y ClusterQueue. Confirme que la cola y la carga de trabajo en ejecución aparezcan.

## Explore la página de Planificación de capacidad {#explore-the-capacity-planning-page}

Para comenzar, navegue a la [página de Planificación de capacidad][5] en GPU Monitoring.

### Filtrar por equipo y cola {#filter-by-team-and-queue}

Utilice los filtros en la parte superior de la página para establecer el contexto de la vista. Puede filtrar por {{< ui >}}Team{{< /ui >}}, {{< ui >}}Cluster Name{{< /ui >}}, {{< ui >}}Cluster Queue{{< /ui >}}, {{< ui >}}Resource Flavor{{< /ui >}}, {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Datacenter{{< /ui >}} y {{< ui >}}Environment{{< /ui >}}. Guarde una vista filtrada para volver a ella más tarde.

### Cuota y utilización {#quota-and-utilization}

Los gráficos en la parte superior de la página muestran cómo se utiliza la cuota de GPU en toda su flota:

| Gráfico | Descripción |
|-------|-------------|
| Cuota de GPU no asignada - Cantidad | Número de GPU en la cuota que no están en uso, agrupadas por ClusterQueue. |
| Cuota de GPU no asignada - Porcentaje | Porcentaje de la cuota de GPU que no está en uso, agrupado por ClusterQueue. |
| GPU asignadas inactivas | Número de GPU asignadas que no están realizando trabajo de motor, agrupadas por ClusterQueue. |
| Tasa de preemption | Cargas de trabajo desalojadas por preemption por cada carga de trabajo admitida, agrupadas por ClusterQueue. |
| Cobertura de GPU de la flota | Cuota de GPU asignada dividida en dispositivos activos, inactivos y no atribuidos en toda la flota. |
| Saturación - GPUs por encima de la cuota | Pares de ClusterQueue y ResourceFlavor clasificados por el número de GPUs utilizadas más allá de su cuota nominal. |

Las colas con una cuota alta sin asignar o muchas GPUs asignadas inactivas son candidatas para la reasignación. Las colas que superan constantemente la cuota, o que tienen una tasa de preemption alta, pueden necesitar más capacidad.

### Colas y cargas de trabajo {#queues-and-workloads}

La tabla en la parte inferior de la página tiene dos pestañas:

- {{< ui >}}Queues{{< /ui >}}: Enumera cada cola con su cuota y uso.
- {{< ui >}}Workloads{{< /ui >}}: Enumera cada carga de trabajo con su equipo, clúster, ClusterQueue, uso de GPU por tipo de recurso y estado más reciente, como {{< ui >}}Admitted{{< /ui >}}.

Utilice la pestaña {{< ui >}}Workloads{{< /ui >}} para verificar el estado actual de una carga de trabajo e investigar aquellas que están pendientes o están desalojadas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/gpu_monitoring/setup
[2]: /es/agent/guide/upgrade_agent_fleet_automation/
[3]: https://app.datadoghq.com/integrations?search=kueue
[4]: /es/integrations/kueue/
[5]: https://app.datadoghq.com/gpu-monitoring?mConfigure=false&mPage=capacity-planning
[6]: /es/metrics/explorer/
[7]: /es/containers/troubleshooting/cluster-and-endpoint-checks/