---
description: Utilice la superposición de registros en Cloudcraft para ver y buscar
  registros de recursos en la nube en sus diagramas de arquitectura.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentación
  text: Superposición de infraestructura
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentación
  text: Superposición de observabilidad
- link: /datadog_cloudcraft/overlays/apm/
  tag: Documentación
  text: Superposición de APM
- link: /logs/
  tag: Documentación
  text: Log Management
site_support_id: cloudcraft_logs_overlay
title: Registros
---
## Descripción general {#overview}

La superposición de registros muestra los registros de sus recursos en la nube en el contexto de su diagrama de Cloudcraft. Utilícela para investigar los registros de un recurso sin salir de la vista de arquitectura.

Para abrir la superposición, haga clic en la pestaña {{< ui >}}Logs{{< /ui >}} en el selector de superposición en la parte superior de su diagrama.

La superposición añade un pin a cada recurso admitido que tenga registros. El pin muestra el estado de registro más grave para ese recurso y la cantidad de registros con ese estado. También muestra la cantidad total de registros con cualquier otro estado. Por ejemplo, un pin puede mostrar **9 Emergency, 14k other**.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_logs_overlay_diagram.png" alt="Superposición de registros de Cloudcraft que muestra un panel de búsqueda de registros y pines de registro con recuentos de estado en los recursos de un diagrama de AWS." style="width:100%;" >}}

## Requisitos previos {#prerequisites}

Habilite Log Management en su organización de Datadog. Para comenzar a recopilar registros, consulte [Log Collection e Integrations][1].

## Tipos de recursos admitidos {#supported-resource-types}

La superposición de registros admite los siguientes tipos de recursos:

| Proveedor | Hosts | Containers | Serverless | Bases de datos administradas |
|----------|-------|------------|------------|-------------------|
| AWS | Instancias de EC2 | Servicios de ECS | Funciones de Lambda | Instancias de RDS |
| Azure | Instancias de VM | Ninguno | Azure Functions | Azure SQL Server |
| Google Cloud | Instancias de Compute Engine | Ninguno | Servicios de Cloud Run, funciones de Cloud Run (anteriormente Cloud Functions) | Ninguno |

Para Azure SQL Server, la superposición muestra los registros del servidor y sus bases de datos en el recurso del servidor.

La superposición de registros no es compatible con los balanceadores de carga Elastic Load Balancing (ELB).

### Registros de servicios de ECS {#logs-from-ecs-services}

Para un servicio de ECS, la superposición muestra los siguientes registros:

- **Eventos de ECS de la integración de AWS**: Eventos como inicios de tareas, mensajes de estado estable y fallas en la colocación de tareas. Estos registros siempre tienen el estado `info`, incluso cuando el mensaje informa una falla. Como resultado, el pin de un servicio de ECS puede mostrar `info` cuando el servicio no está en buen estado. Lea los mensajes de registro para confirmar el estado del servicio.
- **Registros de contenedores del Datadog Agent**: Registros de aplicaciones de contenedores que se ejecutan en el tipo de lanzamiento EC2. Para recopilar estos registros, consulte [Amazon ECS Log Collection][3].

La superposición no muestra los siguientes registros de ECS:

- Registros de contenedores de tareas que se ejecutan en el tipo de lanzamiento Fargate
- Registros enviados a CloudWatch Logs a través del controlador de registro `awslogs`
- Registros enviados a través de FireLens

## Investigar registros {#investigate-logs}

La superposición de registros muestra una barra de búsqueda, una lista de resultados de registros y los pines en su diagrama.

Para investigar registros:

1. En la barra de búsqueda, ingrese una consulta para filtrar los registros. La barra de búsqueda utiliza la [sintaxis de búsqueda de registros][2] estándar.
1. (Opcional) Para cambiar el rango de tiempo, utilice el selector de tiempo junto al interruptor {{< ui >}}Group Patterns{{< /ui >}}.
1. (Opcional) Active {{< ui >}}Group Patterns{{< /ui >}} para agrupar registros similares. Para obtener más información, consulte [Agrupación de registros en patrones][4].
1. En la lista de resultados, haga clic en un registro para ver sus detalles en el panel lateral de registros.

Para abrir la consulta actual en Log Explorer, haga clic en el icono <i class="icon-external-link"></i> **(View in Explorer)** en la parte superior derecha de la lista de resultados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/logs/log_collection/
[2]: /es/logs/explorer/search_syntax/
[3]: /es/containers/amazon_ecs/logs/
[4]: /es/logs/explorer/analytics/patterns/