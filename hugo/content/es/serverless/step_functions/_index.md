---
further_reading:
- link: /serverless/step_functions/installation
  tag: Documentación
  text: Instale Serverless Monitoring para AWS Step Functions
- link: /serverless/step_functions/merge-step-functions-lambda
  tag: Documentación
  text: Combinar trazas de Step Functions y Lambda
- link: /serverless/step_functions/enhanced-metrics
  tag: Documentación
  text: Métricas mejoradas para AWS Step Functions
- link: /serverless/step_functions/redrive
  tag: Documentación
  text: Reintentar ejecuciones
- link: /serverless/step_functions/distributed-maps
  tag: Documentación
  text: Rastreo de estados de Distributed Map
- link: /serverless/step_functions/troubleshooting
  tag: Documentación
  text: Solucione problemas de Serverless Monitoring para AWS Step Functions
- link: /serverless/guide/disable_serverless
  tag: Documentación
  text: Deshabilitar Serverless Monitoring
title: Serverless Monitoring para AWS Step Functions
---
AWS Step Functions es un servicio de orquestación sin servidor que permite a los desarrolladores crear y gestionar flujos de trabajo de aplicaciones de varios pasos. Además de obtener métricas de CloudWatch de la [integración de AWS Step Functions][2] de Datadog, Datadog también proporciona rastreo, registros y [métricas mejoradas][3] de AWS Step Function a través de la recopilación de registros de CloudWatch.

{{< img src="serverless/step_functions/overview_725.png" alt="Una pestaña de descripción general de AWS Step Function." style="width:100%;" >}}

### Cómo funciona {#how-it-works}
El monitoreo de AWS Step Functions de Datadog utiliza métricas de CloudWatch de la [integración de AWS Step Functions][2] y registros de CloudWatch enviados a través de Datadog Forwarder o Amazon Data Firehose. Tanto Forwarder como Firehose se ejecutan en su entorno. El envío de registros de CloudWatch proporciona rastreo y [métricas mejoradas][3].

<!-- {{< img src="serverless/step_functions/how_it_works.png" alt="Diagrama que muestra dos componentes del monitoreo de AWS Step Function de Datadog: métricas de CloudWatch enviadas a través de la integración de AWS Step Functions, y registros, trazas y métricas mejoradas enviadas a través de Datadog Lambda Forwarder o Amazon Data Firehose." style="width:100%;" >}} -->

### Monitoree el estado general de Step Functions en la vista Serverless {#monitor-the-overall-health-of-step-functions-in-the-serverless-view}
La vista {{< ui >}}Serverless{{< /ui >}} muestra métricas clave para sus Step Functions en un solo lugar para proporcionar fácilmente una instantánea del estado de sus Step Functions. Puede acceder a una vista detallada de cada Step Function para ver todas las métricas, registros y trazas asociados dentro de un marco de tiempo determinado y configurar monitores para ejecuciones problemáticas. 

{{< img src="serverless/step_functions/overview_trace_725.png" alt="Una visualización de AWS Step Function con etiquetas de tramo." style="width:100%;" >}}


###  Visualice trazas de AWS Step Function en un mapa de máquina de estados {#visualize-aws-step-function-traces-on-a-state-machine-map}
Cuando [el rastreo de Step Function está habilitado][1], puede usar una representación visual de una ejecución de AWS Step Function a través de un mapa de máquina de estados. Obtenga una vista rápida de si una ejecución exitosa o fallida siguió la ruta esperada a través de la máquina de estados. Profundice en cualquier ejecución anómala para identificar qué estados son problemáticos o tienen una latencia alta.

{{< img src="serverless/step_functions/traceview_725.png" alt="Un tramo de AWS Step Function mostrado en una visualización de gráfico de llama." style="width:100%;" >}}


### Reduzca el tiempo de depuración de Step Function con trazas de ejecución detalladas {#reduce-step-function-debugging-time-with-detailed-execution-traces}
Puede ver trazas de extremo a extremo de una sola ejecución de Step Function, junto con sus registros, errores y métricas asociados, lo que le permite identificar problemas en la lógica de su Step Function. Los tramos de Step Function también contienen metadatos detallados sobre las entradas y salidas de los pasos, las trazas de Lambda asociadas y la duración de los pasos, que le ayudan a reproducir errores y resolver cuellos de botella.

Para comenzar, siga las [instrucciones de instalación][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/serverless/step_functions/installation
[2]: /es/integrations/amazon_step_functions/
[3]: /es/serverless/step_functions/enhanced-metrics