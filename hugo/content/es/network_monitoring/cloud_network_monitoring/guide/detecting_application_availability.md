---
description: Use CNM para detectar la disponibilidad de las aplicaciones
further_reading:
- link: https://www.datadoghq.com/blog/apm-cnm-application-debugging/
  tag: Blog
  text: Depure problemas de aplicaciones con APM y Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/cnm-best-practices/
  tag: Blog
  text: Mejores prácticas para comenzar con Datadog Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/monitor-containers-with-cnm/
  tag: Blog
  text: Cómo monitorear la comunicación de red en contenedores y mallas de servicios
    con Datadog CNM
title: Detección de disponibilidad de aplicaciones mediante Network Insights
---
## Descripción general {#overview}

Cuando las aplicaciones dependen unas de otras, una conectividad deficiente o llamadas de servicio lentas pueden causar errores y latencia en la capa de aplicación. Cloud Network Monitoring (CNM) de Datadog ofrece información procesable para resolver problemas de aplicaciones y redes mediante la captura, el análisis y la correlación de métricas de red como latencia, pérdida de paquetes y rendimiento en diversas aplicaciones y servicios.

## Detección de servicios y conectividad {#discovery-of-services-and-connectivity}

CNM está diseñado para rastrear el tráfico entre entidades, determinar qué recursos se están comunicando e informar su estado de salud.

Para examinar el flujo de tráfico básico entre entidades, siga estos pasos:

1. En la [página de Network Analytics][1], configure los filtros desplegables {{< ui >}}View clients as{{< /ui >}} y {{< ui >}}View servers as{{< /ui >}} para agrupar por etiquetas `service` y examinar un flujo de servicio a servicio. Aquí puede observar la unidad básica de tráfico: una IP de origen que se comunica a través de un puerto con una IP de destino en un puerto.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_service.png" alt="Página de análisis de CNM, agrupando de servicio a servicio con IP de cliente y servidor resaltadas">}}

   Cada fila agrega 5 minutos de conexiones. Aunque es posible que reconozca algunas IP como direcciones o servidores específicos, dependiendo de su familiaridad con la red, esto se vuelve un desafío en redes más grandes y complejas. El nivel de agregación más relevante implica correlacionar cada servidor o contenedor asociado con estas IP con etiquetas en Datadog, como `service`, `availability zone`, `pod` y más, como se muestra en el siguiente ejemplo.

2. Reduzca sus resultados de búsqueda usando filtros. Por ejemplo, para ver el tráfico de red de todos sus pods `orders-sqlserver*` por servidor y zona de disponibilidad, use el filtro `client_pod_name:orders-sqlserver*`:

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_host_az.png" alt="Página de análisis de CNM, agrupando por servidor y zona de disponibilidad para un nombre de pod de cliente específico">}}

Este primer paso le permite monitorear sus redes más complejas y comenzar a obtener información sobre las conexiones entre los puntos de conexión en su entorno, como máquinas virtuales, contenedores, servicios, regiones de la nube, centros de datos y más.

### Seguimiento de dependencias de servicio a servicio {#service-to-service-dependency-tracking}

CNM rastrea las dependencias entre servicios, lo cual es esencial para garantizar el rendimiento del sistema. Ayuda a verificar conexiones importantes y destaca los volúmenes de tráfico, asegurando que todas las dependencias críticas estén operativas.

Por ejemplo, una posible causa de la latencia del servicio podría ser que se dirija demasiado tráfico a un punto de conexión de destino, lo que abruma su capacidad para manejar las solicitudes entrantes de manera efectiva.

Para analizar la causa de la latencia del servicio, siga estos pasos:

1. En la página [Network Analytics][1], agregue el tráfico por `service` y filtre por la región de la nube donde pueda estar notando alertas o latencia de servicio. Esta vista muestra todas las rutas de dependencia de servicio a servicio dentro de esa región. 

2. Ordene la tabla de dependencias según las retransmisiones o la latencia para identificar las conexiones con la degradación de rendimiento más significativa. Por ejemplo, si nota un número inusualmente alto de conexiones TCP establecidas junto con picos en las retransmisiones y la latencia, puede indicar que la fuente está abrumando la infraestructura del destino con solicitudes.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_region_retransmits.png" alt="Página de análisis de CNM, agrupada por servicio y región para una región de nube específica">}}

3. Haga clic en una de las rutas de tráfico en esta página para abrir el panel lateral. El panel lateral proporciona telemetría más detallada para ayudarle a depurar aún más sus dependencias de red. 

4. Mientras esté en la vista del panel lateral, revise la pestaña {{< ui >}}Flows{{< /ui >}} para determinar si el protocolo de comunicación es TCP o UDP, y revise métricas como RTT, Jitter y paquetes enviados y recibidos. Si está investigando un recuento alto de retransmisiones, esta información puede ayudarle a identificar la causa.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_flows.png" alt="Panel lateral de un flujo de tráfico, destacando la pestaña Flows">}}

## Información sobre el tráfico de red {#insight-into-network-traffic}

Datadog CNM consolida trazas distribuidas, registros y datos de infraestructura relevantes en una sola vista, lo que le permite identificar y rastrear problemas hasta la solicitud original de una aplicación.

En el ejemplo a continuación, revise la pestaña {{< ui >}}Traces{{< /ui >}} en Network Analytics para ver las trazas distribuidas de las solicitudes entre los puntos de conexión de la fuente y del destino, lo que puede ayudarle a identificar dónde ocurren los errores a nivel de aplicación.

Para identificar si un problema es de la aplicación o de la red, puede seguir estos pasos:

1. Navegue a [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Cloud Network{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1].  
2. En los gráficos {{< ui >}}Summary{{< /ui >}}, haga clic en una línea de comunicación que tenga mucho volumen y un tiempo de RTT alto:

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_isolate_series.png" alt="Página de análisis de CNM, al hacer clic en una ruta con un tiempo de RTT alto">}}

3. Haga clic en {{< ui >}}Isolate this series{{< /ui >}}. Esto abre una página que le permite observar el tráfico de red solo en esta línea de comunicación.
4. Mientras esté en esta página, haga clic en una de las rutas de comunicación de red y, a continuación, haga clic en la pestaña {{< ui >}}Flows{{< /ui >}} para observar el tiempo de RTT:

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_rtt.png" alt="Panel lateral de CNM, resaltando la columna de tiempo de RTT">}}

   En esta página, CNM correlaciona la métrica de red del tiempo de ida y vuelta (RTT) con la latencia de las solicitudes de la aplicación para ayudar a identificar si el problema está en la red o en la aplicación. En este ejemplo en particular, observe que el tiempo de RTT es ligeramente alto, pero ha disminuido con el tiempo y necesita ser investigado más a fondo.  
     
5. En esta misma página, haga clic en la pestaña {{< ui >}}Traces{{< /ui >}} e investigue la columna {{< ui >}}Duration{{< /ui >}}: 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_traces_duration.png" alt="Panel lateral de CNM, resaltando la pestaña Traces y la columna de duración">}}

   Observe que, aunque la latencia de red (RTT) es alta, la latencia de la solicitud de la aplicación (Duration) es normal, por lo que, en este caso, es probable que el problema esté relacionado con la red y no sea necesario investigar el código de la aplicación. 

   Por el contrario, *si la latencia de red es estable pero la latencia de la aplicación (Duration) es alta*, es probable que el problema se origine en la aplicación, y puede explorar las trazas a nivel de código haciendo clic en una de las rutas de servicio en la pestaña {{< ui >}}Traces{{< /ui >}} para encontrar la causa raíz, lo que lo llevará al gráfico de llama de APM correspondiente a este servicio:

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_apm_traces.png" alt="Captura de pantalla del gráfico de llama de APM después de hacer clic en un servicio desde la pestaña Traces del panel lateral de CNM">}}

### Network Map {#network-map}

El [Network Map][2] en Datadog proporciona una representación visual de su topología de red, lo que ayuda a identificar particiones, dependencias y cuellos de botella. Consolida los datos de red en un mapa direccional, lo que facilita el aislamiento de las áreas problemáticas. Además, visualiza el tráfico de red entre cualquier objeto etiquetado en su entorno, desde `services` hasta `pods` y hasta `cloud regions`.

Para redes complejas en entornos de gran tamaño con contenedores, el Network Map de Datadog simplifica la resolución de problemas mediante flechas direccionales, o aristas, que permiten visualizar los flujos de tráfico en tiempo real entre contenedores, pods y despliegues, incluso cuando cambian los contenedores. Esto le permite detectar ineficiencias y configuraciones incorrectas. Por ejemplo, el mapa puede revelar si los pods de Kubernetes dentro del mismo clúster se están comunicando a través de un controlador de ingreso, en lugar de directamente entre sí, lo que indica una configuración incorrecta que puede causar una mayor latencia. 

Para identificar si podría haber un problema de comunicación con sus pods de Kubernetes y sus servicios subyacentes, realice los siguientes pasos:

1. En el [Network Map][2], configure el menú desplegable {{< ui >}}View{{< /ui >}} en `pod_name`, el menú desplegable {{< ui >}}By{{< /ui >}} en {{< ui >}}Client Availability Zone{{< /ui >}} y el menú desplegable {{< ui >}}Metric{{< /ui >}} en {{< ui >}}Volume Sent{{< /ui >}} (esta es la [métrica][6] que desea que representen las aristas):

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map.png" alt="Página del Network Map de CNM que muestra un ejemplo de agrupación">}}

2. Pase el cursor sobre un nodo para observar las aristas (o flechas direccionales) y visualizar el flujo de tráfico entre clústeres y zonas de disponibilidad. En este ejemplo en particular, observe que hay aristas entre todos sus pods. Si no hay aristas, podría indicar un problema de configuración.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_node.png" alt="Página del Network Map de CNM que muestra un ejemplo de agrupación, resaltando un nodo específico">}}

    The edge thickness is associated with the metric chosen from the drop down. In this particular example, a thicker edge is associated with the metric `volume sent`. Optionally, you can also navigate directly back to the [Network Analytics][1] page by clicking on the dotted edge directly to investigate the network connections further.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_thicker_edge.png" alt="Página del Network Map de CNM que muestra un ejemplo de agrupación, resaltando una arista más gruesa">}}

### Malla de servicios {#service-mesh}

Las mallas de servicios como [Istio][4] ayudan a gestionar la comunicación de microservicios, pero añaden complejidad al monitoreo al introducir capas de abstracción. Datadog CNM simplifica esta complejidad al visualizar los flujos de tráfico a través de redes gestionadas por Istio y proporcionar visibilidad completa del entorno de Istio. Datadog monitorea métricas clave como el ancho de banda y el rendimiento de las solicitudes, registra el estado del plano de control y rastrea las solicitudes de la aplicación a través de la malla.

Además, Datadog admite el monitoreo de [Envoy][5], correlacionando los datos de Istio con la malla de proxy de Envoy. Dado que el tráfico se enruta a través de sidecars de Envoy, Datadog los etiqueta como contenedores, lo que permite a los usuarios identificar y diagnosticar problemas de latencia entre pods y determinar si están relacionados con la malla de servicios.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/service_mesh_edit_2.png" alt="Página del Network Map de CNM que muestra un ejemplo de malla de servicios">}}


## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network
[2]: https://app.datadoghq.com/network/map
[3]: https://docs.datadoghq.com/es/network_monitoring/performance/network_map/#map-clusters
[4]: https://istio.io/
[5]: https://istio.io/latest/docs/ops/deployment/architecture/#envoy
[6]: /es/network_monitoring/cloud_network_monitoring/network_map/#usage