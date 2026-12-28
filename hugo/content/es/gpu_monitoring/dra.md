---
description: Configure el Datadog Agent y el Cluster Agent para monitorear las GPU
  asignadas mediante Dynamic Resource Allocation (DRA) de Kubernetes.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
- link: /integrations/kubernetes_state_core/
  tag: Documentación
  text: Kubernetes State Metrics Core
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: Blog
  text: Cómo la DRA de Kubernetes puede mejorar la utilización de GPU y reducir costos
title: Configurar el monitoreo de GPU con Dynamic Resource Allocation
---
## Descripción general {#overview}

[Dynamic Resource Allocation][1] (DRA) permite que Kubernetes asigne GPU a las cargas de trabajo a través de ResourceClaims, en lugar de los recursos `nvidia.com/gpu` contabilizados del complemento de dispositivos de NVIDIA. Si sus GPU son asignadas por el [controlador NVIDIA DRA][2], complete los pasos en esta página además de la [configuración del monitoreo de GPU][3].

Después de la configuración, Datadog:

- Atribuye las métricas de GPU a los pods que contienen cada dispositivo, por lo que la utilización por pod, el costo y el costo de inactividad funcionan en los nodos DRA. Esto incluye instancias MIG asignadas a través de DRA.
- Recopila objetos DRA de la API de Kubernetes (ResourceClaims, ResourceSlices y DeviceTaintRules), para que pueda realizar un seguimiento de las reclamaciones pendientes, los dispositivos asignados y los dispositivos que se anuncian al programador.

## Requisitos previos {#prerequisites}

| Componente | Versión mínima |
|---|---|
| Datadog Agent | 7.85.4 |
| Datadog Cluster Agent y Cluster Checks Runner | 7.85.4 |
| [Datadog Operator][4] | 1.33.0 |
| [chart de Helm de Datadog][5] | 3.266.0 |
| Kubernetes | 1.34 |

- El monitoreo de GPU está [configurado][3] en sus nodos de GPU.
- El controlador NVIDIA DRA está instalado y asigna las GPU en estos nodos.
- El [Cluster Agent][9] está habilitado, con [Cluster Checks Runners][8], para recopilar métricas de recursos DRA (paso 2). El Cluster Agent está habilitado de forma predeterminada en Datadog Operator y en el chart de Helm.

En Kubernetes 1.34 y versiones posteriores, el kubelet informa las asignaciones de DRA a través de la API de PodResources de forma predeterminada (`KubeletPodResourcesDynamicResources` feature gate). No se requieren cambios en el kubelet.

## Paso 1: Atribuir GPU a los pods {#step-1-attribute-gpus-to-pods}

El Agent hace coincidir cada dispositivo DRA con una GPU física leyendo las especificaciones [CDI][6] que el controlador DRA escribe en `/var/run/cdi` en el servidor.

Con Datadog Operator 1.33.0 o posterior, o el chart de Helm de Datadog 3.266.0 o posterior, habilitar el monitoreo de GPU monta este directorio en el contenedor del Agent. No se requiere configuración adicional. En GKE Autopilot, Datadog Operator no lo monta porque la ruta no está en la lista de cargas de trabajo permitidas de Autopilot.

Si implementa el Agent con sus propios manifiestos, o utiliza una versión anterior de Datadog Operator o del chart de Helm, agregue un volumen `hostPath` de solo lectura para `/var/run/cdi` y móntelo en `/host/var/run/cdi` en el contenedor `agent`.

Agent DaemonSet:

```yaml
spec:
  template:
    spec:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        - name: agent
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

Datadog Operator (anulación de `DatadogAgent`, donde `containers` es un mapa indexado por nombre de contenedor):

```yaml
spec:
  override:
    nodeAgent:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        agent:
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

<div class="alert alert-info">Sin acceso a <code>/var/run/cdi</code>, el Agent recurre a la coincidencia de GPU completas por el nombre del dispositivo DRA (<code>gpu-0</code>, <code>gpu-1</code>, ...). En ese modo, las instancias de MIG asignadas a través de DRA no se atribuyen a los pods.</div>

## Paso 2: Recopilar métricas de recursos de DRA {#step-2-collect-dra-resource-metrics}

La comprobación [`kubernetes_state_core`][7] puede recopilar ResourceClaims, ResourceSlices y DeviceTaintRules. Estos recopiladores no están habilitados de forma predeterminada.

Para habilitar la recopilación de DRA, agregue los recopiladores de DRA además de los recopiladores existentes, como una segunda instancia de comprobación. Ejecute la comprobación en [Cluster Checks Runners][8].

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Habilite Cluster Checks Runners y agregue la configuración con `features.kubeStateMetricsCore.conf.configData`. Datadog Operator no agrega la configuración de las comprobaciones de clúster a un `configData` personalizado, por lo que se requieren `cluster_check: true` y `skip_leader_election: true`:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    clusterChecks:
      enabled: true
      useClusterChecksRunners: true
    kubeStateMetricsCore:
      enabled: true
      conf:
        configData: |-
          cluster_check: true
          init_config:
          instances:
            - skip_leader_election: true  # Existing collectors
            - skip_leader_election: true
              collectors:
                - resourceclaims
                - resourceslices
                - devicetaintrules
              # Optional: only count claims that request these DeviceClasses.
              # dra_device_classes:
              #   - gpu.nvidia.com
```

Con Datadog Operator 1.33.0 o posterior, Datadog Operator otorga al Cluster Checks Runner permisos de `list` y `watch` en `resourceclaims`, `resourceslices` y `devicetaintrules` cuando el Cluster Checks Runner es 7.85.0 o posterior.

{{% /tab %}}
{{% tab "Helm" %}}

Habilite los Cluster Checks Runners y agregue un archivo `kubernetes_state_core.yaml` en `clusterAgent.confd`. Este archivo tiene prioridad sobre la configuración `kubernetes_state_core` predeterminada del chart, por lo que se requieren `cluster_check: true` y `skip_leader_election: true`:

```yaml
datadog:
  kubeStateMetricsCore:
    useClusterCheckRunners: true
clusterChecksRunner:
  enabled: true
  image:
    tag: 7.85.4
clusterAgent:
  confd:
    kubernetes_state_core.yaml: |-
      cluster_check: true
      init_config:
      instances:
        - skip_leader_election: true  # Existing collectors
        - skip_leader_election: true
          collectors:
            - resourceclaims
            - resourceslices
            - devicetaintrules
          # Optional: only count claims that request these DeviceClasses.
          # dra_device_classes:
          #   - gpu.nvidia.com
```

Con el chart de Helm de Datadog 3.266.0 o posterior, el chart otorga al Cluster Checks Runner permisos de `list` y `watch` en `resourceclaims`, `resourceslices` y `devicetaintrules` cuando el Cluster Checks Runner es 7.85.0 o posterior. El chart no agrega los recopiladores. Establezca `clusterChecksRunner.image.tag` explícitamente: la imagen predeterminada del runner del chart puede ser anterior a 7.85.0, y entonces la segunda instancia falla con `resource devicetaintrules does not exist`.

{{% /tab %}}
{{% tab "Manual (RBAC)" %}}

Si administra el RBAC usted mismo, otorgue permisos de `list` y `watch` en los recursos DRA a la cuenta de servicio del Cluster Checks Runner, luego agregue los recopiladores a su configuración `kubernetes_state_core` como se muestra en las otras pestañas.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: datadog-cluster-checks-runner-dra
rules:
  - apiGroups: ["resource.k8s.io"]
    resources: ["resourceclaims", "resourceslices", "devicetaintrules"]
    verbs: ["list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: datadog-cluster-checks-runner-dra
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: datadog-cluster-checks-runner-dra
subjects:
  - kind: ServiceAccount
    name: <CLUSTER_CHECKS_RUNNER_SERVICE_ACCOUNT>
    namespace: <DATADOG_NAMESPACE>
```

{{% /tab %}}
{{< /tabs >}}

La comprobación detecta qué versión de la API de DRA ofrece el clúster y omite los recopiladores cuyos recursos no ofrece el clúster. DeviceTaintRules son estables en Kubernetes 1.37. En versiones anteriores, solo se recopilan si están habilitados el feature gate `DRADeviceTaints` y la API alfa.

Establezca `dra_device_classes` para contar solo las reclamaciones que solicitan las DeviceClasses enumeradas, por ejemplo `gpu.nvidia.com`. Si no se establece, se cuentan las reclamaciones de todos los controladores DRA en el clúster.

## Paso 3: Verificar la configuración {#step-3-verify-the-setup}

1. Confirme que el Agent pueda leer las especificaciones de CDI. La salida debe enumerar los archivos CDI del controlador DRA:

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <AGENT_POD_ON_A_GPU_NODE> -c agent -- ls /host/var/run/cdi
   ```

2. Confirme que ambas instancias de `kubernetes_state_core` se ejecuten sin errores. Las dos instancias pueden enviarse a diferentes Cluster Checks Runners. Encuentre el ejecutor que aloja cada instancia:

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_AGENT_POD> -- datadog-cluster-agent clusterchecks
   ```

   Luego, en cada ejecutor que aloja una instancia, verifique su estado:

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_CHECKS_RUNNER_POD> -- agent status
   ```

   En la sección `kubernetes_state_core`, cada instancia reporta `[OK]` sin errores.

3. En Datadog, confirme que los datos lleguen:

   - **Atribución a pods**: Grafique `avg:gpu.gr_engine_active{kube_cluster_name:<CLUSTER>} by {pod_name}`. Los pods que contienen GPU asignadas por DRA aparecen con sus nombres.
   - **Métricas de DRA**: Grafique `sum:kubernetes_state.resourceclaim.count{kube_cluster_name:<CLUSTER>} by {state}`. Las reclamaciones aparecen como `pending`, `allocated` o `in_use`.

## DRA con MIG {#dra-with-mig}

Las instancias MIG asignadas a través de DRA se atribuyen a los pods una vez completado el paso 1. Cada instancia MIG reporta su perfil en la etiqueta `gpu_mig_profile`, por ejemplo `1g.18gb` o `3g.71gb`. Las GPU completas reportan `none`.

Para verificar que las instancias MIG estén atribuidas, grafique `avg:gpu.gr_engine_active{gpu_mig_profile:*,!gpu_mig_profile:none} by {pod_name,gpu_mig_profile}`.

## Métricas de DRA recopiladas {#collected-dra-metrics}

| Métrica | Descripción | Etiquetas |
|---|---|---|
| `kubernetes_state.resourceclaim.count` | Número de ResourceClaims, por estado. | `kube_namespace`, `resourceclaim`, `state` (`pending`, `allocated`, `in_use`) |
| `kubernetes_state.resourceclaim.pending.age` | Tiempo transcurrido desde que se creó una ResourceClaim pendiente, en segundos. | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceclaim.devices.allocated` | Número de dispositivos asignados a una ResourceClaim. | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceslice.devices` | Número de dispositivos anunciados en un ResourceSlice. | `resourceslice`, `driver`, `pool`, `node` |
| `kubernetes_state.resourceslice.capacity` | Capacidad anunciada en un ResourceSlice, por nombre de capacidad. | `resourceslice`, `driver`, `pool`, `node`, `capacity` |
| `kubernetes_state.dra.device_taint_rule` | DeviceTaintRules aplicadas a dispositivos DRA. | `devicetaintrule`, `driver`, `taint_key`, `taint_effect` |

<div class="alert alert-info"><code>kubernetes_state.resourceslice.devices</code> cuenta los dispositivos anunciados al scheduler, no las GPU físicas. Cuando un controlador anuncia varias particiones alternativas de la misma GPU, como una GPU completa y sus perfiles MIG, cada alternativa se cuenta.</div>

## Solución de problemas {#troubleshooting}

Las métricas de GPU en nodos DRA no tienen etiquetas de pod
: Confirme que `/var/run/cdi` esté montado (Paso 1) y que el Agent tenga la versión 7.85.4 o posterior.

La comprobación de `kubernetes_state_core` falla después de agregar los colectores DRA
: El Cluster Checks Runner es anterior a 7.85.0. Actualícelo o elimine los colectores DRA.

No hay métricas de `kubernetes_state.resourceclaim.*` o `kubernetes_state.resourceslice.*`
: Verifique que el clúster ejecute Kubernetes 1.34 o posterior, y que el Cluster Checks Runner tenga permisos de `list` y `watch` en los recursos DRA. El ejecutor registra un error de permiso si faltan.

Otras métricas de Kubernetes State desaparecieron
: Una lista personalizada de `collectors` reemplaza la lista predeterminada. Vuelva a agregar los colectores predeterminados faltantes a la lista.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/
[2]: https://github.com/NVIDIA/k8s-dra-driver-gpu
[3]: /es/gpu_monitoring/setup/
[4]: https://github.com/DataDog/datadog-operator
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[6]: https://github.com/cncf-tags/container-device-interface
[7]: /es/integrations/kubernetes_state_core/
[8]: /es/containers/cluster_agent/clusterchecks/#cluster-check-runners
[9]: /es/containers/cluster_agent/