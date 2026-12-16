---
description: Monitoree el flujo de tráfico de red hacia un destino y alerte sobre
  el tiempo de ida y vuelta, la pérdida de paquetes y el jitter mediante datos de
  Network Path.
further_reading:
- link: /monitors/notify/
  tag: Documentación
  text: Configure las notificaciones de seguimiento
- link: /monitors/downtimes/
  tag: Documentación
  text: Programe un tiempo de inactividad para silenciar un seguimiento
- link: /monitors/status/
  tag: Documentación
  text: Verifique el estado de su seguimiento.
- link: /network_monitoring/network_path/
  tag: Documentación
  text: Descripción general de Network Path
title: Monitor de Network Path
---
## Descripción general {#overview}

[Network Path][1] proporciona una representación visual del flujo de tráfico de red desde su origen hasta su destino. Después de habilitar Network Path para su organización, puede crear un monitor de Network Path para que le avise cuando una métrica de Network Path supere un umbral establecido. Por ejemplo, puede monitorear el porcentaje de pérdida de paquetes entre una fuente y un destino específicos y recibir una alerta cuando este porcentaje supere un umbral configurado.

## Creación de un seguimiento {#monitor-creation}

Para crear un monitor de Network Path en Datadog, utilice la navegación principal: [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Network Path{{< /ui >}}][2]

### Defina la consulta de búsqueda {#define-search-query}

1. Construya una consulta de búsqueda utilizando la misma lógica que los widgets de series temporales de Network Path en sus paneles.
2. Seleccione el tipo de datos que desea monitorear: {{< ui >}}Test Runs{{< /ui >}} o {{< ui >}}Hops{{< /ui >}}.
   * {{< ui >}}Test Runs{{< /ui >}} representan resultados de traceroute de extremo a extremo, incluyendo metadatos a nivel de ruta (como fuente y destino) e información resumida de saltos. Este conjunto de datos es suficiente para la mayoría de los casos de uso de monitoreo.
   * {{< ui >}}Hops{{< /ui >}} representan datos detallados a nivel de salto, como la latencia entre saltos consecutivos y atributos adicionales específicos de cada salto. Este conjunto de datos está destinado a un análisis más profundo, salto por salto, y debe utilizarse con menos frecuencia.
3. Elija monitorear el recuento de eventos, una faceta o una medida.
   * **Monitorear el recuento de eventos de Network Path:** Utilice la barra de búsqueda (opcional) y no seleccione una faceta ni una medida. Datadog evalúa la cantidad de eventos de Network Path durante un período de tiempo seleccionado para el tipo de datos elegido, y luego la compara con las condiciones de umbral.
   {{< img src="monitors/monitor_types/network_path/event_count_network_path_query.png" alt="Ejemplo de configuración para monitorear el recuento de eventos de Network Path" style="width:100%;" >}}

   * **Monitorear una faceta:** Si selecciona una faceta, el monitor enviará alertas según el `Unique value count` de la faceta.
   {{< img src="monitors/monitor_types/network_path/facet_network_path_query.png" alt="Ejemplo de configuración para monitorear una faceta" style="width:100%;" >}}
   * **Monitorear una medida:** Si selecciona una medida, el monitor enviará alertas según el valor numérico de la faceta de Network Path (similar a un monitor de métricas). Seleccione un tipo de agregación (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` o `max`).
   {{< img src="monitors/monitor_types/network_path/measure_network_path_query.png" alt="Ejemplo de configuración para monitorear una medida" style="width:100%;" >}}
4. (Opcional) Agrupe eventos de Network Path por varias dimensiones:

   Todos los eventos de Network Path que coinciden con la consulta se agregan en grupos según los valores de hasta cuatro facetas. Al agrupar por varias dimensiones, Datadog determina los valores principales para la primera dimensión, luego los valores principales para la segunda dimensión dentro de esos valores principales de la primera dimensión, y así sucesivamente. El límite por faceta depende del número de dimensiones:
   * **1 faceta**: 1000 valores principales
   * **2 facetas**: 30 valores principales por faceta (como máximo 900 grupos)
   * **3 facetas**: 10 valores principales por faceta (como máximo 1000 grupos)
   * **4 facetas**: 5 valores principales por faceta (como máximo 625 grupos)

   Cuando un monitor de Network Path utiliza varias consultas o fórmulas, puede personalizar el número de valores principales o inferiores para cada dimensión.

   El límite total es de 1000 combinaciones, independientemente del número de facetas. Si aumentar el límite de una dimensión eleva el total por encima de 1000, Datadog ajusta las otras dimensiones para mantener las combinaciones dentro de 1000. De forma predeterminada, cada una de las tres primeras dimensiones utiliza 10 valores principales, y la cuarta utiliza 5 valores principales.

   Por ejemplo, un monitor de Network Path con cuatro agrupaciones en la consulta de búsqueda podría tener:
   * **Primera faceta**: 10 valores principales
   * **Segunda faceta**: 10 valores principales
   * **Tercera faceta**: 5 valores principales
   * **Cuarta faceta**: 2 valores principales
5. (Opcional) Agregue varias consultas y aplique fórmulas y funciones:
   * **Consultas múltiples**: Haga clic en {{< ui >}}Add Query{{< /ui >}} para analizar varios conjuntos diferentes de datos de Network Path en relación entre sí.
   * **Fórmulas y funciones**: Después de agregar las consultas deseadas, haga clic en el icono {{< ui >}}Add Function{{< /ui >}} para agregar un cálculo matemático.

### Definiciones de métricas {#metric-definitions}

La siguiente tabla enumera las diferentes métricas de Network Path sobre las que puede crear monitores.

| Métrica | Metric Name | Definición |
| ---| ---| ---|
| E2E Probe RTT Latency (Average) | `e2e_probe.rtt.avg` | Tiempo de ida y vuelta (RTT) de extremo a extremo medido para el sondeo, que representa el tiempo promedio transcurrido hasta recibir una respuesta del destino entre todos los paquetes de sondeo. |
| E2E Probe Packets Sent | `e2e_probe.packets_sent` | Número de paquetes enviados. |
| E2E Probe Packets Received | `e2e_probe.packets_received` | Número de paquetes para los que se recibió una respuesta. |
| E2E Probe Packet Loss | `e2e_probe.packet_loss_percentage` | Proporción de paquetes enviados que no recibieron respuesta. |
| E2E Probe Jitter | `e2e_probe.jitter` | Variación en el tiempo de ida y vuelta (RTT) entre paquetes consecutivos. |

## Establezca condiciones de alerta {#set-alert-conditions}

Configure los monitores para que se activen si el valor de la consulta supera un umbral y personalice las opciones de alerta avanzadas para los umbrales de recuperación y los retrasos en la evaluación. Para obtener más información, consulte [Configurar monitores][3].

## Notifications {#notifications}

Para obtener instrucciones detalladas sobre la sección {{< ui >}}Configure notifications and automations{{< /ui >}}, consulte la página [Notifications][4].

## Monitores comunes {#common-monitors}

Puede crear los siguientes monitores comunes en Network Path. Estos proporcionan un buen punto de partida para recibir alertas si su tráfico de red experimenta problemas o un comportamiento irregular.

### Tiempo de ida y vuelta (RTT) {#round-trip-time-rtt}

El monitor de RTT le alerta si el tiempo de ida y vuelta promedio de una ruta de red desde una fuente hasta un destino supera un umbral. Monitorear esto puede ayudar a abordar de manera proactiva los problemas de rendimiento y los cuellos de botella dentro de su red antes de que escalen a un estado más grave.

{{< img src="monitors/monitor_types/network_path/common_monitors_round_trip_time_rtt.png" alt="Consulta del monitor de Network Path configurada para mostrar el promedio de E2E Probe RTT en Test Runs, agrupada por Source Display Name y Destination Hostname" style="width:80%;" >}}

### Pérdida de paquetes {#packet-loss}

El monitor de pérdida de paquetes le alerta si hay un aumento en el número de paquetes que no llegan a su destino desde una fuente. Monitorear la pérdida de paquetes ayuda a garantizar una conectividad confiable y a detectar problemas que puedan afectar la disponibilidad o el rendimiento de las aplicaciones.

{{< img src="monitors/monitor_types/network_path/common_monitors_packet_loss.png" alt="Consulta del monitor de Network Path configurada para mostrar el promedio de E2E Probe Packets Loss en Test Runs, agrupada por Source Display Name y Destination Hostname" style="width:80%;" >}}

### Jitter {#jitter}
El monitor de jitter le alerta si hay un cambio en la varianza de RTT para sus rutas de red. Utilice este monitor para garantizar la consistencia de la red y ayudar a rastrear problemas como la congestión de la red, las limitaciones de ancho de banda o los equipos defectuosos.

{{< img src="monitors/monitor_types/network_path/common_monitors_jitter.png" alt="Consulta del monitor de Network Path configurada para mostrar el promedio de E2E Probe Jitter en Test Runs, agrupada por Source Display Name y Destination Hostname" style="width:80%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/network_monitoring/network_path/
[2]: https://app.datadoghq.com/monitors/create/network-path
[3]: /es/monitors/configuration/
[4]: /es/monitors/notify/