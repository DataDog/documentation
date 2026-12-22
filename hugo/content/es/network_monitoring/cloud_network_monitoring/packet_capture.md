---
description: Ejecute capturas de paquetes solo de encabezados en los servidores de
  una conexión de Cloud Network Monitoring, luego revise un resumen de Bits o descargue
  el archivo `.pcapng` sin procesar.
further_reading:
- link: /network_monitoring/cloud_network_monitoring/network_analytics/
  tag: Documentación
  text: Network Analytics
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: Documentación
  text: Configuración de Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/on-demand-packet-capture/
  tag: Blog
  text: Investigue problemas de red con la captura de paquetes bajo demanda
title: On-Demand Packet Capture
---
{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!">}}
On-Demand Packet Capture está en versión preliminar. Comuníquese con su administrador de cuenta para obtener acceso.
{{< /callout >}}

## Descripción general {#overview}

Cloud Network Monitoring (CNM) muestra cuándo una conexión está degradada a través de métricas como el rendimiento, la latencia, las retransmisiones TCP y los restablecimientos. Para averiguar por qué una conexión se degradó a nivel de paquete, puede ejecutar una captura de paquetes (PCAP) bajo demanda en los servidores de esa conexión directamente en Datadog. Después de que se completa la captura, Datadog proporciona un [resumen de Bits](#bits-summary) de lo que observó. También puede descargar un archivo comprimido que contiene el archivo `.pcapng` sin procesar para verificar el resumen o continuar su investigación en herramientas como Wireshark.

### Limitaciones {#limitations}

La captura de paquetes tiene las siguientes limitaciones:

- Cada captura se ejecuta durante 30 segundos. No puede configurar la duración ni filtrar paquetes con expresiones de Berkeley Packet Filter (BPF).
- Cada solicitud de captura puede incluir hasta 25 servidores de la conexión seleccionada.
- Cada servidor está limitado a 100 MB de datos capturados. Si un servidor alcanza este límite, los datos de la captura se truncan.
- Solo se admiten servidores Linux.

## Iniciar una captura de paquetes {#start-a-packet-capture}

Para iniciar una captura de paquetes en una conexión:

1. Navegue a [Network Analytics][1].
1. Filtre, agrupe y ordene las conexiones agregadas para encontrar la conexión que desea investigar.

    Por ejemplo, agrupe por `client_service` y `server_service` y ordene por latencia o tiempo de ida y vuelta (RTT) para ver las conexiones de servicio a servicio con la latencia más alta.
1. Abra el panel de configuración de captura de paquetes usando una de estas opciones:
    - Haga clic en el menú kebab en la fila de conexión agregada y seleccione {{< ui >}}Packet Capture{{< /ui >}}.
    - Haga clic en la conexión agregada para abrir su panel lateral, luego haga clic en {{< ui >}}Configure Packet Capture{{< /ui >}}.
1. Revise los servidores seleccionados. De forma predeterminada, se enumeran y seleccionan hasta 25 servidores. Consulte la sección [Selección de servidores](#host-selection) para saber cómo los elige Datadog.
    - Ordene por nombre de servidor, rol, restablecimientos, fallos o retransmisiones.
    - Desmarque la casilla de cualquier servidor que no desee incluir.
1. Haga clic en {{< ui >}}Start Packet Capture{{< /ui >}}.

Datadog envía un comando remoto a los Agents de los servidores seleccionados, y los Agents ejecutan la captura. Una captura de paquetes suele tardar entre 1 y 2 minutos en completarse, incluyendo los 30 segundos de captura y el tiempo de procesamiento, pero puede tardar hasta 10 minutos antes de que se agote el tiempo de espera. La captura se ejecuta en segundo plano, por lo que puede cerrar el panel. Para revisar los resultados, consulte la sección [Ver resultados de captura de paquetes](#view-packet-capture-results).

### Selección de servidores {#host-selection}

Una conexión de red en CNM es una agregación basada en las etiquetas por las que agrupa, por lo que una sola conexión puede representar a cientos o miles de servidores. Para centrar la captura en los servidores con mayor probabilidad de mostrar el problema, Datadog muestrea hasta 25 servidores de la conexión de red basándose en:

- Mayor cantidad de restablecimientos
- Mayor tasa de fallos
- Más retransmisiones
- Una muestra aleatoria de los servidores restantes

Datadog selecciona los servidores para cada criterio por separado. Por ejemplo, Datadog podría seleccionar los siguientes 25 servidores:
- 6 servidores con más restablecimientos
- 6 servidores con las tasas de fallos más altas
- 6 servidores con más retransmisiones
- 7 servidores seleccionados al azar

Datadog no clasifica los servidores mediante una puntuación combinada de los tres criterios ni muestra servidores duplicados en la lista.

Los servidores se etiquetan según su rol en la conexión: cliente, servidor o ambos, dependiendo de las etiquetas utilizadas para definir la conexión.

## Ver resultados de captura de paquetes {#view-packet-capture-results}

Para ver los resultados de la captura de paquetes:

1. Navegue a [Network Analytics][1].
1. Haga clic en la pestaña {{< ui >}}Packet Capture{{< /ui >}} para ver una lista de solicitudes de captura de paquetes.
1. Haga clic en una solicitud para abrir el panel lateral con los detalles de la captura.
1. (Opcional) Para descargar los datos de paquetes sin procesar solo con encabezados, haga clic en {{< ui >}}Download .pcap{{< /ui >}} en el panel lateral de captura. La descarga es un archivo `.gz` que contiene un único archivo `.pcapng` con los resultados de todos los servidores en la solicitud de captura de paquetes.

### Estado de la solicitud de captura de paquetes {#packet-capture-request-status}

Las solicitudes de captura de paquetes tienen uno de los siguientes estados:

| Estado     | Descripción                                                                                     |
|------------|-------------------------------------------------------------------------------------------------|
| En cola   | La solicitud de captura está esperando para ejecutarse.                                                          |
| En ejecución | Los Agents están capturando paquetes.                                                               |
| Procesando | La captura está completa y los resultados se están procesando.                                    |
| Completo   | La captura se completó correctamente en todos los servidores seleccionados.                                       |
| Parcial    | Uno o más servidores seleccionados no pudieron capturar paquetes.                                           |
| Fallido    | Ninguno de los servidores seleccionados pudo capturar paquetes.                                                   |
| Cancelado  | Un usuario detuvo manualmente la solicitud de captura de paquetes.                                             |
| Expirado   | Los resultados han superado su periodo de retención. Consulte la sección [Retención de datos](#data-retention). |

Una captura puede fallar por varias razones, incluyendo:

- El servidor se apagó después de que CNM lo observara.
- Los permisos en el servidor no permiten la captura de paquetes.

### Detalles del resultado de la captura de paquetes {#packet-capture-result-details}

Los resultados de cada captura incluyen:

- **Metadatos**: Las etiquetas de cliente y servidor de la conexión, el número de servidores, el tiempo de finalización y otros detalles de la captura.
- **Resumen de Bits**: Un análisis en lenguaje sencillo de la captura. Consulte la sección [Resumen de Bits](#bits-summary).
- **Desglose por servidor**: Los detalles de cada servidor en la captura.
- **`.pcapng` archivo**: Un archivo `.zip` del archivo `.pcapng` de todos los servidores de la captura. Utilice los archivos para analizar paquetes sin procesar en una herramienta de terceros como Wireshark, o compártalos con otros usuarios.

#### Resumen de Bits {#bits-summary}

El resumen de Bits describe los resultados de la captura e indica qué hallazgos se observaron directamente y cuáles se infirieron. Cada hallazgo incluye el servidor al que se aplica y la evidencia de respaldo.

A partir de los datos de los encabezados de los paquetes, el resumen puede identificar:

- Intentos de conexión que no reciben respuesta o son rechazados
- Intentos de conexión repetidos (reintentos SYN)
- Conexiones cerradas con FIN o restablecidas con RST, y qué lado envió el paquete
- Tiempo de handshake visto desde el cliente
- Diferencias de TTL que sugieren enrutamiento asimétrico
- Rotación de conexiones (muchas conexiones de corta duración)

## Security y manejo de datos {#security-and-data-handling}

### Datos capturados {#captured-data}

La captura de paquetes solo registra los metadatos del encabezado del paquete, como direcciones IP, puertos, indicadores TCP, números de secuencia y de confirmación, tamaño de ventana y tiempo de vida (TTL). El Agent utiliza una longitud de captura dinámica para leer cada paquete solo hasta el final de sus encabezados. Los datos de carga útil no se capturan y no se incluyen en el `.pcapng`archivo  ni en el resumen.

### Acceso y auditoría {#access-and-auditing}

- Para fines de auditoría, cada solicitud de captura de paquetes registra al usuario que la inició.
- Las capturas de paquetes son visibles para todos en la organización.
- Los usuarios necesitan el permiso `network_connections_read` para acceder a las páginas de CNM, incluida la pestaña {{< ui >}}Packet Capture{{< /ui >}} y el panel lateral de configuración de captura de paquetes.

### Retención de datos {#data-retention}

Datadog conserva los datos de captura de paquetes durante los siguientes periodos:

| Datos                                 | Retención |
|--------------------------------------|-----------|
| `.pcapng` archivo                        | 15 días   |
| Resumen de bits y metadatos de captura    | 90 días   |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network