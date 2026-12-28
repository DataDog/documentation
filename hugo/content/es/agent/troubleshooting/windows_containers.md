---
further_reading:
- link: /containers/docker/?tab=windows
  tag: Documentación
  text: Docker Agent
- link: /containers/kubernetes/
  tag: Documentación
  text: Kubernetes Agent
- link: /agent/troubleshooting/
  tag: Documentación
  text: Agent Troubleshooting
- link: /containers/guide/kubernetes-windows-deployments
  tag: Documentación
  text: Instale el Datadog Agent en Kubernetes con nodos de Windows
title: Problemas de Containers de Windows
---
Esta página describe los problemas conocidos y abiertos para la supervisión de aplicaciones de Windows en contenedores. Para la configuración inicial en clústeres de Kubernetes con nodos mixtos, consulte [Instale el Datadog Agent en Kubernetes con nodos de Windows][1].

## Problemas comunes {#common-issues}

Containerized Windows Applications Monitoring requires Datadog Agent 7.19+.

Las versiones de SO compatibles son:
- Windows Server 2019 (LTSC / 1809)
- Windows Server 2019 1909 (hasta el Agent 7.39, ya no es compatible con Microsoft)
- Windows Server 2019 2004 o 20H1 (hasta el Agent 7.39, ya no es compatible con Microsoft)
- Windows Server 2019 20H2 (Agent 7.33 a 7.39, ya no es compatible con Microsoft)
- Windows Server 2022 LTSC (Agent >=7.34)

El modo de aislamiento de Hyper-V no es compatible.

Las métricas del servidor para disco, E/S y red están deshabilitadas. No son compatibles con Windows Server, por lo que las Agent Checks están deshabilitadas de forma predeterminada.

## Problemas de Docker {#docker-issues}

Live processes do not appear in containers (except for the Datadog Agent).

## Problemas de Kubernetes {#kubernetes-issues}

Live processes do not appear in containers (except for the Datadog Agent).

### Clústeres mixtos (Linux + Windows) {#mixed-clusters-linux-windows}

Para conocer la forma recomendada de implementar el Datadog Agent en clústeres con nodos mixtos, consulte [Instale el Datadog Agent en Kubernetes con nodos de Windows][1]. Esta configuración implementa un Deployment de Cluster Agent para el monitoreo a nivel de clúster y dos DaemonSets: uno para nodos de Linux y otro para nodos de Windows. Cada pod del Agent monitorea su propio nodo. Los DaemonSets utilizan las reglas `nodeSelector` y `nodeAffinity` para programar pods en los nodos correctos.

Si sus nodos no tienen las etiquetas predeterminadas `kubernetes.io/os: linux` y `kubernetes.io/os: windows`, la configuración predeterminada del DaemonSet fallará. Agregue la etiqueta correspondiente a cada nodo.

### Opciones de configuración limitadas para implementaciones en Windows {#limited-configuration-options-for-windows-deployments}

<div class="alert alert-info">Implementar el Agent en nodos de Windows con el <code>DatadogAgent</code> recurso por sí solo no es compatible.</div>

Algunas funciones no están disponibles en los nodos de Kubernetes con Windows. Para ver la lista, consulte [Opciones de configuración limitadas para implementaciones en Windows][2].

### Métricas limitadas para implementaciones de Windows {#limited-metrics-for-windows-deployments}

Debido a las limitaciones de la plataforma, los pods del Agent en nodos de Windows reportan un subconjunto de las métricas estándar. Para ver la lista, consulte [Datos recopilados][3].

### HostPort para APM o DogStatsD {#hostport-for-apm-or-dogstatsd}

`HostPort` es parcialmente compatible con Kubernetes, dependiendo de la versión del sistema operativo subyacente y del complemento CNI.
Los requisitos para que `HostPort` funcione son los siguientes:

* La versión de Windows Server debe ser >= 1909
* El complemento CNI debe admitir la capacidad `portMappings`

Los siguientes complementos de CNI admiten esta capacidad:

* Complemento `win-bridge` oficial (versión >= 0.8.6) - utilizado por GKE
* Complemento de Azure CNI - utilizado por AKS
Complemento * `vpc-bridge` (Kubernetes 1.27.1 y versiones posteriores) - utilizado por EKS

Si su configuración no cumple con estos requisitos, APM y DogStatsD solo funcionarán cuando la red pod-to-pod esté configurada entre el Tracer y el Agent. Para configurar la red de pod a pod, utilice [Comunicación basada en servicios de Kubernetes][4].

### Kubelet check {#kubelet-check}

Depending on your Kubernetes version, some Kubelet metrics might not be available (or that the Kubelet check times out).
Para una experiencia óptima, utilice cualquiera de los siguientes con Datadog Agent v7.19.2+:

* Kubelet v1.16.13+ (v1.16.11+ en GKE)
* Kubelet v1.17.9+ (v1.17.6+ en GKE)
* Kubelet v1.18.6+
* Kubelet v1.19+

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/containers/guide/kubernetes-windows-deployments
[2]: /es/containers/guide/kubernetes-windows-deployments#limited-configuration-options-for-windows-deployments
[3]: /es/containers/guide/kubernetes-windows-deployments#data-collected
[4]: /es/tracing/guide/setting_up_apm_with_kubernetes_service