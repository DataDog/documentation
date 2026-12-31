---
description: Solución de problemas relacionados con contenedores
further_reading:
- link: /containers/troubleshooting/duplicate_hosts
  tag: Documentación
  text: Servidores duplicados con Kubernetes en AWS (EC2 o EKS)
title: Solución de problemas de contenedores
---
Esta página proporciona información para solucionar problemas de monitoreo de contenedores.


Existen tres métodos para implementar el Agent:
1. Como un [**contenedor en un entorno de ejecución**][1] 

2. En un **entorno de nube**, como [Amazon ECS][2], [Fargate en un entorno de Amazon ECS][3] o [Amazon EKS][4]

3. En un [entorno de Kubernetes][16]

Estos diferentes métodos presentan desafíos de implementación únicos. Utilice esta página como punto de partida para resolver problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][6] para obtener más ayuda. 

Para obtener detalles sobre las actualizaciones o cambios de la versión del Agent, consulte las [notas de la versión][7] de Datadog.

## Problemas generales {#general-issues}

### Las variables de entorno no se están configurando y las etiquetas no se inyectan {#environment-variables-are-not-being-set-and-tags-are-not-injected}

Una forma útil de inyectar [variables de entorno][8] o de configurar una biblioteca de DogStatsD es implementar la función [Admission Controller][9] en el Cluster Agent. **Nota**: El Cluster Agent debe estar implementado y en ejecución _antes_ de que se implemente la aplicación.

### Las métricas no aparecen en la plataforma web de Datadog {#metrics-are-not-appearing-on-the-datadog-web-platform}

Verifique que lo siguiente sea cierto:

- El punto de conexión de métricas está expuesto y abierto para que el Agent pueda acceder a él.

- No hay proxies ni firewalls que puedan impedir que el Agent acceda al punto de conexión. 

- El Agent tiene [Autodiscovery][10] habilitado.


### Los registros no se recopilan {#logs-are-not-collected}

Hay dos [variables de entorno][8] que pueden afectar si se recopilan registros y de qué contenedores:

- Establezca `DD_LOGS_ENABLED` en `true` para recopilar registros. 
- Además, establezca `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` en `true` para recopilar todos los registros de todos los contenedores.

Para excluir registros (y otras funciones) de la recopilación, consulte la [guía de administración de descubrimiento de contenedores][11].

### No se puede conectar al Kubelet {#cannot-connect-to-the-kubelet}

El error más común que impide la conexión a la API de Kubelet es la verificación del certificado TLS de Kubelet.

La verificación TLS está habilitada de forma predeterminada y puede impedir que el Agent se conecte a la API de Kubelet a través de HTTPS. Puede deshabilitar la verificación TLS usando parámetros dedicados o estableciendo la variable `DD_KUBELET_TLS_VERIFY` para todos los contenedores en el manifiesto del Agent:

 - Establezca `TLS_VERIFY` en `false`.

### Las métricas de HPA no aparecen o no se alinean con el valor esperado {#hpa-metrics-are-not-appearing-or-are-not-aligning-with-the-expected-value}

Primero, asegúrese de que el Cluster Agent esté implementado y pueda enviar datos al Agent del nodo.

Luego, revise la consulta utilizada para escalar las métricas externas en Metrics Catalog. Solo las consultas válidas realizan el escalado automático. Si hay varias consultas, **todas** las consultas se ignoran si **alguna** de las consultas no es válida.

Cuando solicite más ayuda para las métricas de HPA, proporcione lo siguiente al [soporte de Datadog][6]:
  - Una salida de `describe` del manifiesto de HPA:
      ```
      $ kubectl describe hpa > hpa.log
      ```
  - Una salida de `describe` de la Custom Resource Definition de DatadogMetric:
      ```
      $ kubectl describe DatadogMetric > DatadogMetric.log
      ```


## Tiempo de ejecución {#runtime}

 Para los registros, asegúrese de que el comando de despliegue del Agent tenga habilitados `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` y `DD_LOGS_ENABLED`.

## Nube {#cloud}

Asegúrese de que su política de IAM esté actualizada.

### Los registros no se recopilan en Fargate {#logs-are-not-collected-in-fargate}

  - [ECS][12]: Asegúrese de que el enrutador de registros esté conectado al contenedor del cual desea recopilar registros.

  - [EKS][13]: Existen dos formas comunes para que el Agent recopile registros en un entorno EKS Fargate: reenvío de registros con registros de CloudWatch y reenvío de registros a través de [Amazon Data Firehose][14]. El uso de Amazon Data Firehose para recopilar registros requiere la implementación exitosa del flujo de entrega de Amazon Data Firehose, así como algunas herramientas de línea de comandos. 
 

## Kubernetes {#kubernetes}

### El contenedor no se despliega o no recopila métricas {#container-not-deploying-or-collecting-metrics}

Primero, asegúrese de que su clave de API sea válida.

Luego, en el pod del Node Agent, ejecute el comando `agent status` y revise los resultados.

### No se obtienen métricas de `kubeapi_server`, `kube_controller_manager` o `etcd` {#not-getting-kubeapi-server-kube-controller-manager-or-etcd-metrics}

En servicios administrados como Azure Kubernetes Service (AKS) y Google Kubernetes Engine (GKE), el usuario no puede acceder a los componentes del plano de control. Como resultado, no es posible ejecutar las comprobaciones `kube_apiserver`, `kube_controller_manager`, `kube_scheduler` o `etcd` en estos entornos.

### A las trazas les faltan etiquetas de contenedor {#traces-are-missing-container-tags}

Si las trazas de sus pods de aplicación tienen etiquetas de servidor y de tramo, pero no etiquetas de contenedor o de pod, como `container_id` o `pod_name`, el Agent no puede identificar qué contenedor envió las trazas. Esto puede ocurrir en nodos que utilizan cgroup v2. En estos nodos, `/proc/self/cgroup` dentro del contenedor puede no incluir el ID del contenedor, por lo que el SDK no puede enviarlo al Agent.

Configure sus pods de aplicación para enviar trazas al Agent a través de un socket de dominio Unix (UDS). Con UDS, el Agent identifica el proceso que envió las trazas y determina a qué contenedor pertenece, incluso en nodos con cgroup v2. Esto requiere:

- Agent v7.49.1 o posterior.
- El Agent debe ejecutarse en el espacio de nombres PID del servidor para poder identificar el proceso emisor. El chart de Helm de Datadog hace esto de forma predeterminada (`datadog.useHostPID: true`). Con Datadog Operator, configure `spec.override.nodeAgent.hostPID: true` en su recurso `DatadogAgent`.

Para conocer los pasos de configuración, consulte [Kubernetes APM - Recopilación de trazas][17].

## ECS Fargate {#ecs-fargate}

### El Agent de Windows agota el tiempo de espera al iniciar el servicio {#windows-agent-times-out-while-starting-service}

```text
[ENTRYPOINT][ERROR] Could not start the service: The service did not respond to the start or control request in a timely fashion.
. Error: [1053 (0x41d)]
```

Para evitar este error, asegúrese de haber configurado una reserva de **unidades de CPU** de al menos `512` para el Datadog Agent.

# Información de solución de problemas solicitada por el soporte de Datadog {#troubleshooting-data-requested-by-datadog-support}

Después de abrir un ticket de soporte, es posible que se le soliciten los siguientes tipos de información:

### Agent Flare {#agent-flare}

Puede usar el comando [`flare`][15] para enviar información de solución de problemas al soporte de Datadog.

**Node Agent flare**

```
$ kubectl exec <AGENT_POD_NAME> -it agent flare <CASE_ID> 
```

**Cluster Agent flare**

```
$ kubectl exec <CLUSTER_AGENT_POD_NAME> -it agent flare <CASE_ID>
```
 

### Salida de Describe Pod {#describe-pod-output}

Esto proporciona al equipo información sobre cómo se implementó el Node Agent o el Cluster Agent, cuáles fueron los eventos más recientes del pod y si se incorporaron y aplicaron algunas características (como etiquetas personalizadas) a las métricas del servidor. La sección `> <FILENAME>.yaml` del comando crea una salida de archivo que puede enviarse al soporte de Datadog como archivo adjunto: 

```
$ kubectl describe pod <POD_NAME> > <FILENAME>.yaml
```

### Manifiesto/implementación {#manifestdeployment}

Este es el archivo utilizado para implementar el Agent en su entorno. Informa a Datadog sobre las etiquetas configuradas, si se habilitaron los registros y si se configuraron determinados contenedores para que se ignoren. 

En caso de implementar el Agent en un entorno de ejecución, envíe al soporte de Datadog la línea de comandos utilizada para implementar el Agent.

Los tres métodos de implementación más comunes son: Helm chart, DaemonSet y Operator.

### Salida de cURL {#curl-output}

Si faltan métricas o estas son inexactas, el soporte de Datadog puede solicitar la salida de cURL del Agent del nodo que intenta acceder al punto de conexión de métricas. Para ello, se ejecuta el comando dentro del contenedor del Agent, lo que permite al equipo de soporte saber si el Agent tiene acceso a las métricas. **Nota**: Esto no es posible en Fargate o servicios administrados: 

```
$ kubectl exec -it <AGENT_POD_NAME> curl -k -v ""<METRIC_ENDPOINT>""
```

```
$ docker exec -it <AGENT_CONTAINER_ID> curl -k -v "<METRIC_ENDPOINT>"
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/es/containers/docker/?tab=standard
[2]: https://docs.datadoghq.com/es/containers/amazon_ecs/?tab=awscli
[3]: https://docs.datadoghq.com/es/integrations/ecs_fargate/?tab=webui#
[4]: https://docs.datadoghq.com/es/integrations/eks_fargate
[5]: https://docs.datadoghq.com/es/containers/kubernetes/
[6]: https://docs.datadoghq.com/es/help/
[7]: https://app.datadoghq.com/release-notes
[8]: https://docs.datadoghq.com/es/agent/guide/environment-variables/#overview
[9]: https://docs.datadoghq.com/es/containers/cluster_agent/admission_controller/?tab=operator
[10]: https://docs.datadoghq.com/es/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[11]: https://docs.datadoghq.com/es/agent/guide/autodiscovery-management/?tab=containerizedagent
[12]: https://docs.datadoghq.com/es/integrations/ecs_fargate/?tab=webui#log-collection
[13]: https://docs.datadoghq.com/es/integrations/eks_fargate/#log-collection
[14]: https://docs.datadoghq.com/es/logs/guide/aws-eks-fargate-logs-with-kinesis-data-firehose/#overview
[15]: https://docs.datadoghq.com/es/agent/troubleshooting/send_a_flare
[16]: https://docs.datadoghq.com/es/containers/kubernetes/installation/?tab=operator
[17]: /es/containers/kubernetes/apm/#configure-your-application-pods-to-submit-traces-to-datadog-agent