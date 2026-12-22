---
description: Descripción general de la arquitectura del Datadog Agent, incluidos los
  procesos principales, componentes como el Collector y el Forwarder, y las configuraciones
  de puertos.
disable_toc: false
further_reading:
- link: /agent/supported_platforms/
  tag: Documentación
  text: Plataformas compatibles
- link: /agent/configuration/
  tag: Documentación
  text: Configuración del Agent
title: Arquitectura del Agent
---
## Arquitectura del Agent {#agent-architecture}

Agent 6 y Agent 7 constan de un proceso principal que recopila métricas de infraestructura y registros, y recibe [métricas de DogStatsD][1]. Los componentes principales de este proceso son:

* El Collector, que ejecuta comprobaciones y recopila métricas.
* El Forwarder, que envía cargas útiles a Datadog.

Los siguientes procesos opcionales son generados por el Agent si se habilitan en el archivo de configuración `datadog.yaml`:

* El APM Agent es un proceso que recopila [trazas][2]. Está habilitado de forma predeterminada.
* El Process Agent es un proceso que recopila información de procesos en tiempo real. De forma predeterminada, el Process Agent solo recopila los contenedores disponibles; de lo contrario, está deshabilitado.
* El [Agent Data Plane][8] (versión preliminar) es un proceso que recibe, agrega y reenvía [métricas de DogStatsD][1] en lugar del proceso principal. Está habilitado de forma predeterminada para algunas implementaciones de Kubernetes. Consulte [Habilitación predeterminada][9].

En Windows, los servicios se enumeran como:

| Servicio               | Descripción           |
|-----------------------|-----------------------|
| DatadogAgent          | Datadog Agent         |
| datadog-trace-agent   | Datadog Trace Agent   |
| datadog-process-agent | Datadog Process Agent |

De forma predeterminada, el Agent se vincula a tres [puertos][3] en Linux y a cuatro puertos en Windows y macOS:

| Puerto | Descripción                                                                                 |
|------|---------------------------------------------------------------------------------------------|
| 5000 | Expone métricas de tiempo de ejecución sobre el Agent.                                                    |
| 5001 | Utilizado por la CLI y la GUI del Agent para enviar comandos y extraer información del Agent en ejecución. |
| 5002 | Aloja el servidor de la GUI en Windows y macOS.                                                   |
| 8125 | Utilizado por el servidor DogStatsD para recibir métricas externas.                                  |

Cuando Agent Data Plane está habilitado, se enlaza al puerto 8125 en lugar del proceso principal y se enlaza a los siguientes puertos adicionales:

| Puerto | Descripción                                                                                           |
|------|-------------------------------------------------------------------------------------------------------|
| 5100 | Expone métricas de tiempo de ejecución sobre Agent Data Plane.                                                   |
| 5101 | El proceso principal del Agent y la CLI de Agent Data Plane lo utilizan para enviar comandos a Agent Data Plane. |

Para obtener información sobre la configuración de los puertos, consulte [Tráfico de red][4].

### Colector {#collector}

El Collector recopila todas las métricas estándar cada 15 segundos. El Agent 6 incorpora un intérprete de Python 2.7 para ejecutar integraciones y [comprobaciones personalizadas][5].

### Forwarder {#forwarder}

El Forwarder del Agent envía métricas a través de HTTPS a Datadog. El almacenamiento en búfer evita que las particiones de red afecten el reporte de métricas. Las métricas se almacenan en búfer en la memoria hasta que se alcanza un límite de tamaño o de número de solicitudes de envío pendientes. Posteriormente, se descartan las métricas más antiguas para mantener manejable el uso de memoria del Forwarder. Los registros se envían a Datadog a través de una conexión TCP cifrada con SSL.

### DogStatsD {#dogstatsd}

En el Agent 6, DogStatsD es una implementación en Golang del demonio de agregación de métricas [Etsy's StatsD][6]. DogStatsD recibe y consolida métricas arbitrarias a través de UDP o un socket UNIX, lo que permite instrumentar código personalizado sin añadir latencia. Obtenga más información sobre [DogStatsD][7].

Cuando el [Agent Data Plane][8] está habilitado, ejecuta el servidor DogStatsD en lugar del proceso principal del Agent. El proceso principal del Agent sigue procesando las métricas de las comprobaciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/#metrics
[2]: /es/tracing/guide/terminology/
[3]: /es/agent/configuration/network/#open-ports
[4]: /es/agent/configuration/network#configure-ports
[5]: /es/extend/custom_checks/write_agent_check/
[6]: https://github.com/etsy/statsd
[7]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/
[8]: /es/agent/configuration/agent-data-plane/
[9]: /es/agent/configuration/agent-data-plane/#default-enablement