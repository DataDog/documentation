---
description: Utilice la página Kubernetes Explorer de Datadog para monitorear las
  cargas de trabajo de inferencia de IA que se ejecutan en Kubernetes.
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-k8s
  tag: Centro de aprendizaje
  text: Introducción a la observabilidad de Kubernetes
- link: https://www.datadoghq.com/blog/kubernetes-inference-workload-monitoring/
  tag: Blog
  text: Solucione problemas de cargas de trabajo de inferencia de Kubernetes con Datadog
title: Monitoree cargas de trabajo de inferencia en Kubernetes
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-inference/"
 btn_hidden="false" header="¡Únase a la vista previa!">}}
Inference Workloads está en versión preliminar. Para registrarse, haga clic en <strong>Solicitar acceso</strong> y complete el formulario.
{{< /callout >}}

Utilice la [vista Inference Workloads][1] en Kubernetes Explorer para monitorear las cargas de trabajo de inferencia de IA que se ejecutan en Kubernetes. La vista de inferencia de IA proporciona información desde el punto de conexión hasta los recursos de cómputo, lo que simplifica la resolución de problemas, la investigación y la depuración. Utilícela para monitorear pods, despliegues y otros recursos de Kubernetes relevantes. También puede ver las especificaciones de recursos de los pods con errores dentro de un despliegue y correlacionar la actividad del nodo con métricas, registros y trazas relacionados.

La vista Inference Workloads está disponible para cargas de trabajo desplegadas con:
- Dynamo
- KubeAI
- KServe
- Ray

Inference Workloads se incluye con Infrastructure Monitoring.

## Requisitos previos {#prerequisites}

- Datadog Agent v7.86.0 o posterior con la [función orchestratorExplorer][2] habilitada
- Cluster Agent v7.86.0 o posterior
- Tanto el Datadog Agent como el Cluster Agent deben estar ejecutándose para recopilar recursos de Kubernetes

## Ver cargas de trabajo de inferencia {#view-inference-workloads}

En Kubernetes Explorer, seleccione {{< ui >}}AI{{< /ui >}} > {{< ui >}}Inference Workloads{{< /ui >}}.

La vista de lista de cargas de trabajo muestra las cargas de trabajo de inferencia en ejecución, con la siguiente información de recursos para cada una:

- {{< ui >}}Cluster{{< /ui >}}
- {{< ui >}}Namespace{{< /ui >}}
- {{< ui >}}Model{{< /ui >}}
- {{< ui >}}GPU Device Types{{< /ui >}}

Haga clic en un valor en cualquiera de estas columnas para acceder a las opciones de filtro, ver información relacionada o ver el panel de detalles del recurso.

La lista también muestra métricas de estado y rendimiento para cada carga de trabajo:

- {{< ui >}}Ready{{< /ui >}}: El número de pods listos para servir tráfico y el número total de pods
- {{< ui >}}Latency{{< /ui >}}: Latencia promedio de extremo a extremo dentro de los motores vLLM, excluyendo los procesos de frontend
- {{< ui >}}Requests{{< /ui >}}: El número de solicitudes en ejecución y el número total de solicitudes en ejecución y en espera
- {{< ui >}}Error Rate{{< /ui >}}: Porcentaje de solicitudes de frontend de Dynamo con un estado de error (solo disponible para Dynamo)

Los valores anómalos en estas columnas se resaltan para mostrar áreas potenciales de investigación. Las anomalías detectadas incluyen:

- Pods que no están listos para servir tráfico
- Solicitudes que están en espera, lo que indica saturación del motor
- Tasas de error superiores al 1% (amarillo) y superiores al 5% (rojo)

### Detalles de la carga de trabajo {#workload-details}

Seleccione una carga de trabajo de la lista para ver su panel de detalles. El panel de detalles muestra más información sobre la carga de trabajo, incluidos los recursos relacionados en una vista de lista o mapa y los componentes de la carga de trabajo. También muestra métricas, registros y trazas relacionados. Si tiene habilitado GPU Monitoring, haga clic en {{< ui >}}View in GPU Monitoring{{< /ui >}} para ver más métricas de rendimiento y estado sobre la carga de trabajo. Para configurar GPU Monitoring para cargas de trabajo de inferencia, consulte [Monitorear cargas de trabajo de inferencia][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/inferenceWorkload
[2]: /es/containers/monitoring/kubernetes_explorer_configuration/?tab=datadogoperator
[3]: /es/gpu_monitoring/inference/?tab=standalonevllm