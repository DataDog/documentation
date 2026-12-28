---
description: Visualice cómo se conectan los servicios, contenedores, pods, servidores
  y rutas de red, y limite una investigación a un recurso o conexión específica.
further_reading:
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: Documentación
  text: Configure Cloud Network Monitoring
- link: /network_monitoring/network_path/setup/
  tag: Documentación
  text: Configure Network Path
- link: /network_monitoring/devices/
  tag: Documentación
  text: Network Device Monitoring
- link: /network_monitoring/devices/topology/
  tag: Documentación
  text: Mapa de Topología de Dispositivos
- link: /network_monitoring/cloud_network_monitoring/network_map/
  tag: Documentación
  text: Network Map de CNM
- link: https://www.datadoghq.com/blog/datadog-l1-to-l7-map/
  tag: Blog
  text: Mapee las dependencias de los servicios y detecte la degradación con el L1
    to L7 Map de Datadog
site_support_id: network_l1_l7_map
title: L1 to L7 Map
---
{{< callout url="https://www.datadoghq.com/product-preview/l1-to-l7-map/" btn_hidden="false" header="¡Únase a la vista previa!">}}
El L1 to L7 Map está en versión preliminar. Complete el formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

{{< img src="network_performance_monitoring/l1_l7_map/l1-to-l7-map-overview.png" alt="El L1 to L7 Map en la vista de recursos para un servicio, con sus conexiones ascendentes y descendentes, pila de composición y panel de detalles." >}}

El L1 to L7 Map reúne el contexto de la aplicación, la infraestructura y la red en un solo mapa. Úselo para:

- **Investigue un recurso**: vea en qué se ejecuta un servicio, contenedor, pod o servidor y con qué recursos se comunica. Las señales de red, como las retransmisiones y las conexiones fallidas, muestran el estado de cada conexión.
- **Investigue una conexión**: seleccione una fuente y un destino para comparar sus recursos de soporte, el tráfico observado y Network Path {{< tooltip text="hops" tooltip="Un enrutador u otro dispositivo de red por el que pasa el tráfico en el camino hacia el destino." >}}. Vea la latencia de cada segmento a lo largo de la ruta.

El mapa utiliza datos de Cloud Network Monitoring (CNM), APM, Container Monitoring, Kubernetes, Network Path y Network Device Monitoring (NDM).

El L1 to L7 Map difiere de otros mapas de red en Datadog:

- El [CNM Network Map][20] muestra el tráfico entre grupos de recursos en todo su entorno. El L1 to L7 Map muestra un recurso o una conexión en las capas de aplicación, infraestructura y red.
- El [Device Topology Map][13] muestra las conexiones físicas entre dispositivos de red. El L1 to L7 Map muestra los dispositivos de red como saltos en una ruta de red.

Para comenzar a usar el mapa, consulte la sección [Navegar por L1 to L7 Map](#navigate-the-l1-to-l7-map). Para obtener flujos de trabajo paso a paso, consulte la sección [Investigar un problema con L1 to L7 Map](#investigate-an-issue-with-the-l1-to-l7-map).

## Requisitos previos {#prerequisites}

El L1 to L7 Map no tiene requisitos propios de versión de Agent. Utiliza datos que recopilan los siguientes productos de Datadog. Siga los requisitos del Agent y de la plataforma para cada producto que utilice.

| Producto | Requerido | Lo que añade al mapa |
|---|---|---|
| [Cloud Network Monitoring][1] | Sí | El tráfico de red entre recursos y los contenedores, pods y servidores en los que se ejecuta cada recurso (su pila de composición). Sin datos de CNM, el mapa muestra una vista parcial que omite la pila de composición y el tráfico observado. Los datos de Network Path aparecen donde estén disponibles. |
| [APM][2] | No | Servicios en la pila de composición. |
| [Container Monitoring][3] | No | Contenedores en la pila de composición, para cargas de trabajo que se ejecutan en contenedores. |
| [Kubernetes][4] | No | Pods en la pila de composición, para cargas de trabajo que se ejecutan en Kubernetes. |
| [Network Path][5] | No | La ruta de red salto a salto entre una fuente y un destino, con latencia de extremo a extremo, pérdida de sondeo y ejecuciones de prueba sin respuesta. |
| [Network Device Monitoring][6] | No | El panel lateral para dispositivos de red que aparecen como saltos en una ruta de red. |

Antes de usar el mapa, abra [CNM][14] y verifique que aparezca tráfico para los recursos que desea investigar. Si no es así, [configure Cloud Network Monitoring][8] antes de continuar. Si usa Network Path, abra también [Network Path][15] y verifique que tenga una ruta entre la fuente y el destino que desea investigar.

## Cómo funciona L1 to L7 Map {#how-the-l1-to-l7-map-works}

### Diseño del mapa {#map-layout}

El mapa muestra dos tipos de relaciones entre recursos:

- **Composición**: Dónde se ejecuta un recurso. Por ejemplo, un servicio se ejecuta en contenedores, los contenedores se ejecutan en pods y los pods se ejecutan en servidores. La composición no es tráfico de red.
- **Conexiones**: Comunicación de red entre recursos. CNM muestra el tráfico real entre recursos, tal como lo observa el Datadog Agent. Network Path muestra la ruta que toman sus pruebas, salto por salto.

El mapa muestra la composición como una pila vertical, llamada _pila de composición_, en el siguiente orden de arriba hacia abajo: **Servicios**, **Containers**, **Pods** y **Servidores**. El mapa omite las capas que no se aplican a un recurso.

Para mantener la legibilidad del mapa, cada grupo de recursos y cada línea de conexión muestra un número limitado de elementos. El resto se contrae en un elemento **+N more**.

El resto del diseño depende de la vista: Resource View o Connection View.

#### Diseño de Resource View {#resource-view-layout}

En Resource View, el mapa se centra en el recurso seleccionado, llamado _recurso explorado_, y lo resalta. Su pila de composición aparece en el medio del mapa. Cuando explora un servicio, la pila muestra los contenedores, pods y servidores en los que se ejecuta el servicio. Cuando explora un contenedor, pod o servidor, la pila también muestra los servicios que se ejecutan en él.

{{< img src="network_performance_monitoring/l1_l7_map/resource-view-layout.png" alt="Resource View para un servidor, con sus servicios, contenedores y pods encima, y sus conexiones ascendentes y descendentes." style="width:60%;" >}}

Las conexiones del recurso explorado aparecen a ambos lados de la pila:

- Los recursos que envían tráfico al recurso explorado aparecen a la izquierda, bajo **Upstream**.
- Los recursos que reciben tráfico de él aparecen a la derecha, bajo **Downstream**.

Los recursos ascendentes y descendentes son del mismo tipo que el recurso explorado, como servicios para un servicio o pods para un pod. La excepción es {{< tooltip text="external endpoints" tooltip="Un destino identificado por una dirección IP o un nombre de servidor y puerto, en lugar de por un servicio, contenedor, pod o servidor." >}}, el cual puede aparecer aguas abajo de cualquier tipo de recurso. Cuando CNM y Network Path tienen datos para la misma conexión, el mapa combina los datos en una sola línea.

#### Diseño de Connection View {#connection-view-layout}

En Connection View, el mapa muestra la pila de composición de la fuente a la izquierda y la del destino a la derecha. Cuando el destino es un punto de conexión, el mapa muestra solo la pila de la fuente.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-two-stacks-centered.png" alt="Connection View para dos servicios, con la pila de composición de cada servicio debajo y una línea de conexión de CNM entre ellos." style="width:60%;" >}}

La fuente y el destino deben ser del mismo tipo de recurso, como dos servicios o dos pods. La única excepción es un {{< tooltip text="external endpoint" tooltip="Un destino identificado por una dirección IP o un nombre de servidor y un puerto, en lugar de por un servicio, contenedor, pod o servidor." >}}, el cual puede ser el destino de cualquier tipo de fuente.

Entre las dos pilas, el mapa muestra los datos de CNM y Network Path como líneas separadas:

- **Conexiones de red**: Tráfico que CNM observa entre la fuente y el destino.
- **Network Path**: La ruta desde un servidor en el que se ejecuta la fuente hasta un servidor en el que se ejecuta el destino, o hasta un punto de conexión de destino. El mapa muestra cada {{< tooltip text="hop" tooltip="Un enrutador u otro dispositivo de red por el que pasa el tráfico en el camino hacia el destino." >}} a lo largo de la ruta, lo cual se basa en Network Path {{< tooltip text="test results" tooltip="Network Path ejecuta pruebas desde un servidor hasta un destino y registra la ruta que toma cada prueba. El mapa utiliza los resultados de las pruebas del período seleccionado." >}}.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-network-path.png" alt="Una ruta de red desde un servidor hasta un punto de conexión a través de dos grupos de AS, con latencias de segmento y una línea de conexión de CNM encima." >}}

Cuando la fuente y el destino son servicios, contenedores o pods, el mapa muestra una ruta solo cuando el destino de la prueba es un servidor en el que se ejecuta el destino. Las rutas a otros destinos, como un balanceador de carga frente al destino, no aparecen.

Cuando Network Path prueba más de un par de servidores, el mapa muestra la ruta menos saludable. Las otras rutas se colapsan en un elemento **+N más**. La ruta menos saludable no necesariamente pasa entre los servidores menos saludables de las dos pilas.

El mapa agrupa los saltos en el mismo {{< tooltip text="autonomous system (AS)" tooltip="Una red que opera una organización, como un proveedor de servicios de internet o un proveedor de nube." >}}. Cada línea entre dos saltos o grupos de AS es un _segmento de ruta de red_.

### Estado del mapa y señales de red {#map-status-and-network-signals}

Cada recurso y conexión en el mapa tiene un estado: **Saludable**, **Degradado**, **Crítico** o **Desconocido**. El mapa utiliza señales de CNM y Network Path para determinar el estado durante el período seleccionado. CNM evalúa señales de conexión TCP, como intentos fallidos de establecer conexiones, restablecimientos y retransmisiones. Network Path evalúa las ejecuciones de prueba TCP en busca de señales como pérdida de sondeo y ejecuciones sin respuesta. Las pruebas UDP e ICMP no afectan el estado.

#### Estado del recurso {#resource-status}

El mapa calcula el estado de un recurso a partir de las observaciones de red que son relevantes para ese recurso en la vista actual. Por ejemplo, el estado de un recurso ascendente o descendente cubre solo su tráfico con el recurso explorado. En Connection View, los estados cubren solo el tráfico de la fuente al destino. El estado de un recurso puede cambiar cuando usted lo explora.

CNM determina el estado del recurso cuando se conoce el estado de CNM. Si el estado de CNM es Unknown, Network Path determina el estado. Si ninguno de los productos tiene suficientes datos, el estado es Unknown.

#### Estado de la relación {#relationship-status}

Cada línea entre dos recursos representa una relación. Su estado depende del tipo de relación:

- **Conexión CNM**: El estado se basa en las señales de CNM para la conexión.
- **Network Path**: El estado se basa en las señales de Network Path para las pruebas de la ruta.
- **Conexión combinada**: En Resource View, una línea que combina datos de CNM y de Network Path obtiene un estado de cada producto. CNM determina el estado de la línea cuando se conoce el estado de CNM. De lo contrario, Network Path lo determina.
- **Composición**: Sin estado. Una línea de composición representa una relación estructural, como un servicio ejecutándose en un contenedor.

#### Colores de estado {#status-colors}

El color del contorno de un recurso y el color de una línea de conexión muestran su estado:

- **Rojo**: Crítico
- **Naranja**: Degradado
- **Verde**: Una conexión saludable
- **Sin color**: Un recurso saludable, o un recurso o una conexión de estado desconocido. Para distinguir un recurso saludable de uno desconocido, coloque el cursor sobre él o búsquelo en la lista **Related resources** en el panel de detalles.

Dentro de cada grupo, los recursos con el estado más grave aparecen primero.

**Nota**: Los segmentos de ruta de red no se colorean según el estado. Un segmento donde todos {{< tooltip text="probes" tooltip="Paquetes que una prueba de Network Path envía al destino para medir la latencia y la pérdida." >}} fallaron muestra **FAILED** en una línea punteada.

#### Señales de red {#network-signals}

Las siguientes señales aparecen en el mapa. Algunas señales establecen el estado y las demás solo proporcionan contexto:

| Señal | Fuente | Qué mide | Efecto en el estado |
|---|---|---|---|
| Tasa de establecimiento fallido | CNM | El porcentaje de conexiones TCP que no pudieron establecerse, como las conexiones rechazadas o aquellas cuyo tiempo de espera se agotó. | Puede establecer Crítico o Degradado |
| Tasa de restablecimiento | CNM | El porcentaje de conexiones TCP que fueron restablecidas. | Puede establecer Crítico |
| Tasa de retransmisión | CNM | El porcentaje de paquetes TCP que fueron retransmitidos. | Puede establecer Degradado |
| Enviado | CNM | El rendimiento promedio que envía el cliente. | Ninguno |
| Tasa de ejecución sin respuesta | Network Path | El porcentaje de ejecuciones de prueba que no recibieron respuesta. | Puede establecer Crítico |
| Tasa de pérdida de sondeos | Network Path | El porcentaje de sondeos que no llegaron al destino. | Puede establecer Degradado |
| Latencia de extremo a extremo | Network Path | El tiempo promedio de ida y vuelta entre la fuente y el destino. | Ninguno |

## Navegue por el L1 to L7 Map {#navigate-the-l1-to-l7-map}

### Abra el mapa {#open-the-map}

Para abrir el mapa, navegue a [**Network Monitoring > L1 to L7**][7].

{{< img src="network_performance_monitoring/l1_l7_map/landing-page.png" alt="La página L1 to L7 Map, con un interruptor para seleccionar Resource View o Connection View y un campo de búsqueda." style="width:70%;" >}}

En la página L1 to L7 Map, seleccione una vista:

- **Resource View**: Comience con un servicio, contenedor, pod o servidor. En el campo de búsqueda, seleccione un tipo de recurso (**Service**, **Container**, **Pod** o **Host**) y busque el recurso. También puede seleccionar un recurso de la lista **Popular across your network**.
- **Vista de conexión**: Busque y seleccione una **Fuente** y un **Destino**.

#### Abra el mapa desde otro producto {#open-the-map-from-another-product}

También puede abrir el mapa desde otros productos de Datadog, con un recurso o conexión seleccionados. **Explore Relationships** abre el recurso en Resource View, y **Explore connection** abre la conexión en Connection View.

| Desde | Dónde encontrar el enlace |
|---|---|
| Cloud Network Monitoring | En la tabla de análisis de CNM, abra el menú de acciones de una fila o abra el panel lateral de una conexión. Haga clic en **Explore connection**. La acción aparece solo cuando cada lado de la fila es un único servicio, contenedor, pod o servidor, y ambos lados son del mismo tipo. |
| APM | En la pestaña **Network** de un tramo de una traza, haga clic en **Explore Relationships**. |
| Kubernetes Explorer | En la pestaña **Network** del panel lateral de un pod, haga clic en **Explore Relationships**. |
| Containers | En la pestaña **Network** del panel lateral de un contenedor, haga clic en **Explore Relationships**. |
| Infrastructure List | En la pestaña **Network** del panel lateral de un servidor, haga clic en **Explore Relationships**. |

### Utilice el panel de detalles {#use-the-details-pane}

El panel de detalles, a la derecha del mapa, muestra información sobre el recurso explorado, el recurso filtrado o la conexión entre una fuente y un destino.

#### Panel de detalles en Resource View {#details-pane-in-resource-view}

En Resource View, el panel de detalles muestra lo siguiente para el recurso explorado o filtrado:

- El estado del recurso, como **HEALTHY** o **CRITICAL**.
- **View details**, que abre el panel lateral del recurso sobre el mapa para mostrar más datos, como registros y trazas.
- Un enlace para abrir el recurso en su producto, como **View in APM** para un servicio o **View in Kubernetes** para un pod. Utilice el menú desplegable junto al enlace para abrir el recurso en otro producto.
- Contexto de infraestructura, como el entorno, la zona de disponibilidad, la VPC, el centro de datos y los grupos de seguridad.
- Las métricas del recurso de CNM, Network Path y otros productos, como APM e Infrastructure, con gráficos durante el período de tiempo seleccionado.
- **Recursos relacionados**, una lista de recursos del mapa en la que se pueden realizar búsquedas, ordenada por estado.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-resource-view-context.png" alt="El panel de detalles junto al mapa en Resource View, con el estado del servicio, los botones View details y View in APM, etiquetas y un gráfico." >}}

#### Panel de detalles en Connection View {#details-pane-in-connection-view}

En Connection View, el panel de detalles muestra lo siguiente para la conexión entre la fuente y el destino:

- El estado de la fuente y del destino, como **HEALTHY** o **CRITICAL**.
- **View connection in CNM**, que abre la conexión en CNM. Cuando el destino es un punto de conexión, el botón es **View network path**. Utilice el menú desplegable junto al botón para abrir la conexión en otro producto.
- Las métricas de la conexión de CNM y Network Path, con gráficos durante el período de tiempo seleccionado. Los gráficos utilizan los datos propios de cada producto, por lo que sus valores pueden diferir de los valores en los resúmenes al pasar el cursor sobre el mapa.
- **Recursos relacionados**, una lista de los recursos en ambos lados de la conexión en la que se pueden realizar búsquedas, ordenados por estado.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-connection-view-context.png" alt="El panel de detalles junto al mapa en Connection View, con los estados de la fuente y del destino y un botón View connection in CNM." >}}

### Cambiar lo que muestra el mapa {#change-what-the-map-shows}

Después de que el mapa se cargue, puede cambiar lo que muestra:

- Para agregar un destino, haga clic en **Add destination** junto al campo de búsqueda en la parte superior del mapa. El mapa cambia a Connection View.
- Para eliminar la fuente o el destino, haga clic en la **X** en su tarjeta en el panel de detalles. Cuando elimina el destino, el mapa vuelve a Resource View para la fuente. Cuando elimina la fuente, el destino se convierte en el recurso explorado. Si el destino es un punto de conexión, no puede eliminar la fuente.
- Para explorar un recurso o conexión diferente, coloque el cursor sobre él y haga clic en **Explore** o **Explore connection**.
- Para ver los recursos en un grupo contraído, haga clic en **+N more** en la parte inferior del grupo. El panel de detalles enumera los recursos del grupo y el mapa no cambia.

#### Filtrar por grupo {#filter-by-group}

Utilice el panel **Groups**, en la esquina inferior izquierda del mapa, para limitar el mapa a los recursos en grupos de infraestructura específicos. Por ejemplo, muestre solo los recursos en un entorno o zona de disponibilidad. El panel tiene las siguientes facetas:

- **Environment**
- **Availability zone (AZ)**
- **Virtual private clouds (VPC)**
- **Data centers**
- **Security groups**

Para filtrar el mapa:

1. Expanda el panel **Groups**.
1. Busque un valor en una faceta o utilice **Search groups**.
1. Incluya o excluya el valor, o seleccione **only** para mostrar únicamente ese valor. El mapa, el panel de detalles y los conteos de los grupos se actualizan en consecuencia.

Los filtros de grupo permanecen aplicados cuando explora un recurso o conexión diferente, y limitan las sugerencias en el campo de búsqueda. Un conteo de facetas de **≥ N** es aproximado, y **—** significa que el conteo no está disponible. Pase el cursor sobre un conteo para obtener detalles.

### Pase el cursor sobre los recursos y conexiones {#hover-over-resources-and-connections}

Pase el cursor sobre cualquier elemento en el mapa para ver su resumen. Las acciones disponibles desde el resumen dependen del tipo de elemento.

#### Resúmenes de recursos {#resource-summaries}

El resumen de un recurso muestra su tipo, estado y las métricas disponibles. El resumen muestra un estado Healthy como **OK** y un estado Degraded como **WARNING**.

{{< img src="network_performance_monitoring/l1_l7_map/resource-summary-hover.png" alt="El resumen al pasar el cursor sobre un contenedor con un estado WARNING, sus tasas de configuración fallida, restablecimiento y retransmisión, y los botones Filter y Explore." style="width:50%;" >}}

Desde el resumen, usted puede:

- Haga clic en **Filter** para restringir el mapa. El recurso explorado permanece en el centro del mapa.
    - Para un recurso en la pila de composición, el mapa se restringe a ese recurso, llamado _recurso filtrado_, y sus recursos relacionados, como el pod y el servidor en el que se ejecuta. El panel de detalles muestra el recurso filtrado.
    - Para un recurso ascendente o descendente, el mapa se restringe a su conexión con el recurso explorado. El panel de detalles muestra esa conexión.
    - Para borrar el filtro, haga clic en la **X** junto a **Filtered to** en la parte superior del mapa.
- Haga clic en **Explore** para convertir ese recurso en el recurso explorado. El mapa se redibuja alrededor de él.
- Para un recurso ascendente, haga clic en **Add as source**. Para un recurso descendente, haga clic en **Add as destination**. El mapa cambia a Connection View para la conexión entre ese recurso y el recurso explorado.

**Nota**: Los puntos de conexión no tienen la acción **Explore**. Para investigar una conexión a un punto de conexión, haga clic en **Add as destination**.

#### Resúmenes de conexiones de red {#network-connection-summaries}

El resumen de una conexión de red muestra su **Failed setup rate**, **Reset rate**, **Retransmit rate** y el rendimiento de **Sent** de CNM. En Resource View, si Network Path también prueba la conexión, el resumen añade su **End-to-end latency**, **Probe loss rate** y **Unanswered run rate**.

{{< img src="network_performance_monitoring/l1_l7_map/connection-summary-hover.png" alt="Resumen al pasar el cursor sobre una conexión en Resource View, con señales de CNM y Network Path y botones para explorarla o abrirla." >}}

Desde el resumen, haga clic en **Explore connection** para abrir la conexión en Connection View, o haga clic en **View in CNM**. Cuando Network Path prueba la conexión, también puede hacer clic en **View in Network Path**.

#### Resúmenes de segmento de ruta de red {#network-path-segment-summaries}

El resumen de un segmento de ruta de red muestra las señales de toda la ruta: **End-to-end latency**, **Probe loss rate** y **Unanswered run rate**. Cada segmento de la ruta muestra los mismos valores. Para comparar segmentos, utilice la etiqueta de latencia en la línea de cada segmento. Un segmento donde fallaron todos los sondeos muestra **FAILED** en una línea punteada.

{{< img src="network_performance_monitoring/l1_l7_map/path-segment-summary-hover.png" alt="Resumen al pasar el cursor sobre un segmento de ruta de red, con tasa de pérdida de sondeo, tasa de ejecuciones sin respuesta, latencia de extremo a extremo y un botón View in Network Path." >}}

Desde el resumen, haga clic en **View in Network Path** para abrir el explorador de Network Path, filtrado por los servidores en los extremos de la ruta. Cuando la fuente y el destino son servicios, contenedores o pods, también puede hacer clic en **Explore connection** para abrir Connection View para los servidores en los extremos de la ruta.

#### Resúmenes de saltos de ruta de red {#network-path-hop-summaries}

El resumen de un salto muestra su dirección IP, nombre de AS, número de AS, ciudad, país y **Hop RTT Latency** (el tiempo de ida y vuelta a ese salto).

{{< img src="network_performance_monitoring/l1_l7_map/path-hop-summary-hover-wide.png" alt="Resumen al pasar el cursor sobre un salto de ruta de red, con su dirección IP, nombre y número de AS, ubicación, latencia de salto y conteo de recorridos." style="width:70%;" >}}

Para un salto que es un dispositivo de red monitoreado por NDM, el resumen también enlaza a los detalles del dispositivo. Haga clic en el salto para abrir el panel lateral del dispositivo.

### Haga clic en elementos en el mapa {#click-items-on-the-map}

Cuando hace clic en un recurso, su panel lateral se abre sobre el mapa. Por ejemplo, hacer clic en un servidor abre el panel lateral del servidor. Cuando hace clic en un salto que es un dispositivo de red, se abre el panel lateral del dispositivo desde NDM.

{{< img src="network_performance_monitoring/l1_l7_map/resource-side-panel.png" alt="El panel lateral de APM para un servicio, abierto sobre L1 to L7 Map después de hacer clic en el servicio en el mapa." >}}

Cuando hace clic en un elemento **+N more**, el panel de detalles muestra una lista de los recursos, conexiones o rutas de red que representa el elemento, en la que se puede buscar.

Hacer clic en una sola línea de conexión, un segmento de ruta de red o un grupo de AS no cambia el mapa ni el panel de detalles. Para ver los saltos en un grupo de AS, pase el cursor sobre el grupo y haga clic en **Expand**.

## Investigue un problema con L1 to L7 Map {#investigate-an-issue-with-the-l1-to-l7-map}

### Encuentre la causa de un recurso degradado {#find-the-cause-of-a-degraded-resource}

Utilice este flujo de trabajo cuando un recurso, como un servicio, sea lento o presente fallas. Le ayuda a determinar si la causa está en las dependencias, la infraestructura o las conexiones del recurso.

1. En Resource View, seleccione el recurso degradado, como un servicio con alta latencia en APM.
1. Establezca el marco de tiempo en el momento en que comenzó el problema.
1. Revise los recursos ascendentes y descendentes y la pila de composición. Pase el cursor sobre cualquier recurso o conexión de color rojo (Critical) o naranja (Degraded) para ver sus señales.

    **Nota**: Es posible que el recurso desde el que comenzó no esté en rojo, porque el estado del mapa se basa únicamente en las señales de red.
1. Para verificar si el problema proviene de la infraestructura en la que se ejecuta el recurso, pase el cursor sobre un contenedor, pod o servidor degradado y haga clic en **Explore**. El mapa se redibuja a su alrededor y muestra qué otros servicios se ejecutan en él y con qué recursos se comunica.
1. Para verificar si el problema está en una conexión, pase el cursor sobre una conexión degradada y haga clic en **Explore connection**. El mapa cambia a Connection View. Para continuar, siga el flujo de trabajo [Encuentre dónde se degrada una conexión](#find-where-a-connection-degrades).
1. Cuando encuentre una causa probable, continúe desde el panel de detalles. Haga clic en **View details** para abrir el panel lateral del recurso. Para abrir el recurso en su producto, haga clic en el enlace del producto, como **View in APM**.

### Encuentre dónde se degrada una conexión {#find-where-a-connection-degrades}

Utilice este flujo de trabajo cuando dos recursos no puedan comunicarse o se comuniquen lentamente. Le ayuda a verificar las señales de red de la conexión y la latencia de cada segmento a lo largo de la ruta.

1. Abra Connection View para los dos recursos. Selecciónelos en la página de L1 to L7 Map, haga clic en **Add destination** mientras la fuente sea el recurso explorado, o haga clic en **Explore connection** en la conexión entre ellos.
1. Establezca el marco de tiempo en el momento en que comenzó el problema.
1. Pase el cursor sobre las conexiones de red entre las dos pilas para verificar sus tasas de establecimiento fallido, restablecimiento y retransmisión.
1. Verifique la ruta de red entre las dos pilas. La etiqueta en la línea de cada segmento muestra la latencia de ese segmento, y **FAILED** marca un segmento donde fallaron todos los sondeos. Para ver los saltos en un grupo de AS, pase el cursor sobre el grupo y haga clic en **Expand**. Pase el cursor sobre un salto para ver su latencia.
1. Si un salto es un dispositivo de red monitoreado por NDM, haga clic en el salto para abrir el panel lateral del dispositivo.
1. Para examinar el tráfico subyacente en CNM, haga clic en **View connection in CNM** en el panel de detalles.
1. Para examinar las pruebas de Network Path, pase el cursor sobre un segmento de la ruta de red y haga clic en **View in Network Path**. El explorador de Network Path se abre, filtrado por los servidores en los extremos de la ruta.

## Solución de problemas {#troubleshooting}

### El mapa no está disponible {#the-map-is-not-available}

Si L1 to L7 Map no aparece en **Network Monitoring**, verifique que su organización tenga acceso a Preview. Si su organización no utiliza CNM, la página muestra que el mapa no está disponible, con un enlace para configurar CNM. L1 to L7 Map no está disponible en los sitios de Datadog for Government. Si no puede acceder al mapa, comuníquese con [Datadog Support][12].

### El mapa muestra una vista parcial o está vacío {#the-map-shows-a-partial-view-or-is-empty}

Cuando CNM no tiene datos de tráfico para el recurso o la conexión seleccionados durante el período de tiempo seleccionado, el mapa muestra solo una parte de los datos o ningún recurso conectado. Sin datos de CNM, el mapa no puede mostrar la pila de composición ni el tráfico entre recursos. Los datos de Network Path aparecen donde estén disponibles.

La falta de datos puede significar que CNM no está configurado para el recurso o que el recurso no tuvo tráfico. El mapa no distingue entre estos casos.

1. Si CNM no está configurado para las cargas de trabajo, [configure Cloud Network Monitoring][8].
1. Si CNM está configurado, abra el recurso o la conexión en [CNM][14] y busque un período de tiempo con tráfico. Seleccione el mismo período de tiempo en el mapa.
1. Si CNM muestra tráfico pero el mapa muestra una vista parcial, comuníquese con [Datadog Support][12]. Incluya los nombres de los recursos y el período de tiempo.

### Falta un servicio, contenedor o pod {#a-service-container-or-pod-is-missing}

Verifique que la carga de trabajo aparezca en el producto correspondiente, como [APM][2], el [Containers Explorer][18] o el [Kubernetes Explorer][16]. Si faltan servicios, comience la investigación desde el servidor, pod o contenedor. Para los productos que agregan cada capa, consulte la sección [Requisitos previos](#prerequisites).

### Un servidor aparece como una dirección IP {#a-host-appears-as-an-ip-address}

Es posible que el Datadog Agent no esté instalado en el servidor. [Instale el Agent][9] en el servidor para ver su pila de composición.

### Una conexión no tiene una ruta salto a salto {#a-connection-has-no-hop-by-hop-path}

Si Network Path no está configurado para la fuente y el destino, [configure Network Path][10] y cree pruebas entre ellos.

Verifique que Network Path tenga resultados para la fuente y el destino durante el período de tiempo seleccionado. Abra la fuente y el destino en [Network Path][15] para confirmar. El tráfico en CNM no garantiza que exista una prueba de Network Path o una ruta completa para la misma fuente y el mismo destino. Cuando la fuente y el destino son servicios, contenedores o pods, el mapa muestra una ruta solo cuando el destino de la prueba es un servidor en el que se ejecuta el destino. Las rutas a otros destinos, como un balanceador de carga frente al destino, no aparecen.

### Un salto aparece como una dirección IP en lugar de un dispositivo {#a-hop-appears-as-an-ip-address-instead-of-a-device}

Verifique si NDM monitorea el dispositivo. Si no lo hace, el salto aparece como una dirección IP, con cualquier información de AS o ubicación disponible. Para abrir el panel lateral del dispositivo desde el salto, [configure NDM][11] para el dispositivo.

### Un estado o una métrica es diferente en otro producto {#a-status-or-metric-is-different-in-another-product}

Compare el mismo recurso o conexión durante el mismo período de tiempo y verifique qué señal muestra cada producto. El estado del mapa se basa en señales de red, por lo que puede diferir del estado de salud del recurso en [APM][2] o en [Infrastructure List][17]. Para obtener más información, consulte la sección [Estado del mapa y señales de red](#map-status-and-network-signals).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/network_monitoring/cloud_network_monitoring/
[2]: /es/tracing/
[3]: /es/containers/
[4]: /es/containers/kubernetes/
[5]: /es/network_monitoring/network_path/
[6]: /es/network_monitoring/devices/
[7]: https://app.datadoghq.com/network/l1-to-l7-map
[8]: /es/network_monitoring/cloud_network_monitoring/setup/
[9]: /es/agent/
[10]: /es/network_monitoring/network_path/setup/
[11]: /es/network_monitoring/devices/setup/
[12]: /es/help/
[13]: /es/network_monitoring/devices/topology/
[14]: https://app.datadoghq.com/network
[15]: https://app.datadoghq.com/network/path
[16]: /es/containers/monitoring/kubernetes_explorer/
[17]: /es/infrastructure/list/
[18]: /es/containers/monitoring/containers_explorer/
[20]: /es/network_monitoring/cloud_network_monitoring/network_map/