---
description: Una descripción general de las capacidades de la interfaz de usuario
  de Container Monitoring de Datadog.
title: Container Monitoring
---
Después de [instalar el Datadog Agent][1], puede utilizar Datadog Container Monitoring para visualizar sus recursos de contenedor. Para entornos de Kubernetes, también puede realizar un seguimiento de la utilización de recursos, escalar cargas de trabajo automáticamente e investigar y solucionar problemas.

## Explorar contenedores {#explore-containers}

{{< img src="infrastructure/livecontainers/live-containers-overview_2.png" alt="Contenedores en vivo con resúmenes" width="80%" >}}

En Datadog, [**Containers Explorer**][2] proporciona visibilidad en tiempo real de todos sus contenedores. Para configurar esta página, lea la [documentación de Containers Explorer][3].

## Explorar imágenes de contenedor {#explore-container-images}

{{< img src="security/vulnerabilities/container_images.png" alt="La vista de imágenes de contenedor que destaca las vulnerabilidades y la función para ordenar por la columna de contenedores" width="80%">}}

[**Container Images Explorer**][4] proporciona información sobre cada imagen utilizada en su entorno para ayudarle a evaluar la huella de despliegue de sus imágenes, incluidas las vulnerabilidades de [Cloud Security][5]. Para configurar esta página, lea la [documentación de Container Images Explorer][6]. 

## Explorar recursos de Kubernetes {#explore-kubernetes-resources}

{{< img src="infrastructure/livecontainers/orch_ex.png" alt="Orchestrator Explorer, que muestra pods de Kubernetes." style="width:80%;">}}

[**Kubernetes Explorer**][7] le permite monitorear pods, clústeres, cargas de trabajo y otros recursos de Kubernetes. Para configurar esta página, lea la [documentación de Kubernetes Explorer][8].

### Utilización de recursos de Kubernetes {#kubernetes-resource-utilization}

Seleccione la pestaña [**Resource Utilization**][9] en la sección de Kubernetes para obtener información sobre cómo se utilizan los recursos de cómputo en toda su infraestructura. Para obtener más información, lea la [documentación de Utilización de recursos de Kubernetes][10].

### Kubernetes Autoscaling {#kubernetes-autoscaling}

Seleccione la pestaña [**Autoscaling**][11] en la sección de Kubernetes para ver recomendaciones de escalado e implementar el escalado automático. Para obtener más información, lea la [documentación de Autoscaling][12].

### Remediación de Kubernetes {#kubernetes-remediation}

Seleccione la pestaña [**Remediation**][13] en la sección de Kubernetes para investigar y corregir errores con [Bits Code][14]. Para obtener más información, lea la [documentación de Bits Remediation][15].

{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-remediation/"
 btn_hidden="false" header="¡Únase a la vista previa!">}}
Las correcciones automatizadas de Bits Remediation están en Preview. Para registrarse, haga clic en <strong>Solicitar acceso</strong> y complete el formulario.
{{< /callout >}}

## Explorar los recursos de Amazon Elastic Container Service (ECS) {#explore-amazon-elastic-container-service-ecs-resources}

{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS Explorer muestra las tareas de ECS." style="width:80%;">}}

[**ECS Explorer**][16] le permite monitorear tareas, servicios y otros componentes de Amazon ECS en sus cuentas de AWS. Para configurar esta página, lea la [documentación de ECS Explorer][17].


[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=overview
[2]: https://app.datadoghq.com/containers
[3]: /es/containers/monitoring/containers_explorer/
[4]: https://app.datadoghq.com/container-images
[5]: /es/security/cloud_security_management
[6]: /es/infrastructure/containers/container_images/
[7]: https://app.datadoghq.com/orchestration/explorer
[8]: /es/containers/monitoring/kubernetes_explorer
[9]: https://app.datadoghq.com/orchestration/resource/pod
[10]: /es/infrastructure/containers/kubernetes_resource_utilization
[11]: https://app.datadoghq.com/orchestration/scaling/summary
[12]: /es/containers/monitoring/autoscaling
[13]: https://app.datadoghq.com/orchestration/remediation
[14]: /es/bits_ai/bits_code
[15]: /es/containers/bits_ai_kubernetes_remediation/
[16]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[17]: /es/infrastructure/containers/amazon_elastic_container_explorer