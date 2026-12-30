---
aliases:
- /es/cloudprem/operate/monitoring/
description: Aprenda a monitorear métricas específicas para su implementación de BYOC
  for Logs
title: Monitorear BYOC for Logs
---
## Dashboards {#dashboards}

BYOC (Bring Your Own Cloud) for Logs proporciona un panel listo para usar que monitorea métricas clave de BYOC.

### Configuración {#setup}

Estas métricas se exportan mediante [DogStatsD][1]. Puede optar por:

- Ejecutar DogStatsD como un servicio independiente o
- Ejecutar el Datadog Agent (que incluye DogStatsD de forma predeterminada)

Configure cualquiera de las opciones con la clave de API de su organización para exportar estas métricas. Tan pronto como su clúster BYOC esté conectado a Datadog, el panel listo para usar se crea automáticamente y puede acceder a él desde su [lista de Dashboards][2].

<div class="alert alert-info">Para mostrar métricas de distribución en su panel, debe <a href="/metrics/distributions/#enabling-advanced-query-functionality">habilitar la funcionalidad de consulta avanzada</a>.</div>

### Datos recopilados {#data-collected}

| Métrica | Descripción |
|---|---|
| **indexed_events.count**<br/>(Contador) | Número de eventos indexados |
| **indexed_events_bytes.count**<br/>(Contador) | Número de bytes indexados |
| **ingest_requests.count**<br/>(Contador) | Número de solicitudes de ingesta |
| **ingest_requests.duration_seconds**<br/>(Histograma) | Latencia de la solicitud de ingesta |
| **object_storage_delete_requests.count**<br/>(Contador) | Número de solicitudes de eliminación en el almacenamiento de objetos |
| **object_storage_get_requests.count**<br/>(Contador) | Número de solicitudes de obtención en el almacenamiento de objetos |
| **object_storage_get_requests_bytes.count**<br/>(Contador) | Total de bytes leídos del almacenamiento de objetos mediante solicitudes GET |
| **object_storage_put_requests.count**<br/>(Contador) | Número de solicitudes PUT en el almacenamiento de objetos |
| **object_storage_put_requests_bytes.count**<br/>(Contador) | Total de bytes escritos en el almacenamiento de objetos mediante solicitudes PUT |
| **pending_merge_ops.gauge**<br/>(gauge) | Número de operaciones de combinación pendientes |
| **search_requests.count**<br/>(Contador) | Número de solicitudes de búsqueda |
| **search_requests.duration_seconds**<br/>(Histograma) | Latencia de la solicitud de búsqueda |
| **metastore_requests.count**<br/>(Contador) | Número de solicitudes al metastore |
| **metastore_requests.duration_seconds**<br/>(Histograma) | Latencia de la solicitud al metastore |
| **cpu.usage.gauge**<br/>(gauge) | Porcentaje de uso de CPU |
| **uptime.gauge**<br/>(gauge) | Tiempo de actividad del servicio en segundos |
| **memory.allocated_bytes.gauge**<br/>(gauge) | Memoria asignada en bytes |
| **disk.bytes_read.counter**<br/>(Contador) | Total de bytes leídos del disco |
| **disk.bytes_written.counter**<br/>(Contador) | Total de bytes escritos en el disco |
| **disk.available_space.gauge**<br/>(gauge) | Espacio disponible en disco en bytes |
| **disk.total_space.gauge**<br/>(gauge) | Capacidad total del disco en bytes |
| **network.bytes_recv.counter**<br/>(Contador) | Total de bytes recibidos a través de la red |
| **network.bytes_sent.counter**<br/>(Contador) | Total de bytes enviados a través de la red |

<!-- ## Alerts, autoscaling, upgrades

Coming soon. -->

[1]: https://docs.datadoghq.com/es/extend/dogstatsd/?tab=hostagent
[2]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1