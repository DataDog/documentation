---
aliases:
- /es/infrastructure/containers/amazon_elastic_container_explorer
further_reading:
- link: https://www.datadoghq.com/blog/ecs-default-monitors/
  tag: Blog
  text: Detecte y solucione problemas de ECS más rápido con monitores predeterminados
    y el Explorador de ECS
- link: https://www.datadoghq.com/blog/ecs-managed-instances
  tag: Blog
  text: Haga un seguimiento de las instancias administradas de ECS con Datadog
- link: https://www.datadoghq.com/blog/amazon-ecs-datadog-mcp-server/
  tag: Blog
  text: Solucione problemas de cargas de trabajo de Amazon ECS desde su agente de
    IA con Datadog MCP Server
title: Amazon Elastic Container (ECS) Explorer
---
{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS Explorer mostrando tareas de ECS." style="width:80%;">}}

## Descripción general {#overview}

El Datadog Agent y la integración de Amazon ECS de Datadog pueden recuperar recursos de ECS para el [ECS Explorer][1]. Esta función le permite monitorear el estado de las tareas, servicios y otros componentes de ECS de EC2 y Fargate en todas sus cuentas de AWS. Puede ver las especificaciones de recursos para las tareas dentro de un servicio y correlacionarlas con los registros, las métricas, los perfiles y otros datos relacionados.

**Nota**: El Datadog Agent solo informa sobre tareas de ECS. Habilite AWS Resource Collection para completar todos los recursos de ECS.

### Requisitos previos {#prerequisites}

* **[Recopilación de recursos de AWS][10]**: Requerida para recopilar recursos de ECS.
* **[Integración de ECS en EC2][2]**: Requerida para monitorear clústeres que utilizan el tipo de lanzamiento EC2.
* **[Integración de ECS en Fargate][3]**: Requerida para monitorear clústeres que utilizan el tipo de lanzamiento Fargate.
* **Datadog Agent versión >= 7.58.0**: Recomendada para un intervalo de actualización más corto en la página de ECS Explorer.

## Configuración {#setup}

Asegúrese de haber habilitado la [recopilación de recursos de AWS][10], la [integración de ECS en EC2][2] y la [integración de ECS en Fargate][3].

**Nota**: El intervalo de recopilación para estas integraciones es de aproximadamente 15 minutos. Datadog recomienda instalar el Datadog Agent en su clúster de ECS para lograr un intervalo de recopilación más corto de 15 segundos.

{{< tabs >}}
{{% tab "Definición de tarea" %}}

Si utiliza la [definición de tarea para instalar el Datadog Agent][4], agregue esta variable de entorno al contenedor del Datadog Agent para activar esta función.

Esta función está habilitada de forma predeterminada en la versión 7.64.0 y posteriores del Datadog Agent.

```yaml
{
  "containerDefinitions": [
    {
      "name": "datadog-agent",
      "environment": [
        {
          "name": "DD_ECS_TASK_COLLECTION_ENABLED",
          "value": "true"
        }
        # (...)
      ]
      # (...)
    }
  ],
# (...)
}
```

[4]: /es/containers/amazon_ecs/?tab=awscli#setup

{{% /tab %}}
{{% tab "Archivo de configuración" %}}
Para la configuración manual, incluya la siguiente línea en el archivo de configuración del Datadog Agent.

```yaml
ecs_task_collection_enabled: true
```
{{% /tab %}}
{{< /tabs >}}

### Registros {#logs}

Para ECS en Fargate, se recomienda utilizar la [integración de AWS FireLens][11] basada en el plugin de salida Fluent Bit de Datadog para enviar registros a Datadog. Para asegurarse de que los registros estén correctamente correlacionados entre los recursos de ECS y Log Explorer, establezca `dd_source` en `ecs`:

```
{
  "logConfiguration": {
    "logDriver": "awsfirelens",
    "options": {
      "Name": "datadog",
      "apikey": "<DATADOG_API_KEY>",
      "Host": "http-intake.logs.datadoghq.com",
      "dd_service": "...",
      "dd_source": "ecs",
      "dd_message_key": "log",
      "dd_tags": "...",
      "TLS": "on",
      "provider": "ecs"
    }
  }
}
```

## Uso {#usage}

### Views {#views}

Utilice el menú desplegable {{< ui >}}Select Resources{{< /ui >}} en la esquina superior izquierda de la página para cambiar entre {{< ui >}}Tasks{{< /ui >}}, {{< ui >}}Services{{< /ui >}}, {{< ui >}}Clusters{{< /ui >}} y otros recursos de ECS.

Cada vista incluye una tabla de datos para organizar la información por campos como estado, nombre y etiquetas de AWS, junto con un Cluster Map detallado que ofrece una descripción general de sus tareas y clústeres de ECS.

Consulte [Detalles del filtro de consulta](#query-filter-details) para obtener información sobre cómo filtrar estas vistas.

#### Agrupar por funcionalidad y facetas {#group-by-functionality-and-facets}

Agrupe las tareas por etiquetas para obtener una vista agregada que le ayude a encontrar información de manera más eficiente. Puede agrupar tareas utilizando la barra {{< ui >}}Group by{{< /ui >}} ubicada en la parte superior derecha de la página o haciendo clic en una etiqueta específica y buscando la función de agrupar por en el menú contextual, como se ilustra a continuación.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_groupby.png" alt="Ejemplo de agrupación por tipo de lanzamiento" style="width:80%;">}}

Además, utilice las facetas en el lado izquierdo de la página para filtrar o agrupar recursos según sus intereses, como las tareas con tipo de lanzamiento Fargate.

{{< img src="infrastructure/livecontainers/fargate.mp4" alt="Ejemplo de agrupación de tareas de Fargate" video=true style="width:80%;">}}

### Mapa de clúster {#cluster-map}

El mapa de clúster proporciona una vista integral de sus tareas y clústeres de ECS, lo que le permite ver todos los recursos en una sola pantalla con grupos y filtros personalizables. También puede seleccionar qué métricas utilizar para colorear los nodos.

Para examinar los recursos desde el mapa de clúster, haga clic en cualquier círculo o grupo para mostrar un panel detallado.

{{< img src="infrastructure/livecontainers/ecs-cluster-map.mp4" alt="Mapa de clúster con grupos y filtros personalizados" video=true style="width:80%;">}}

### Panel de información {#information-panel}

Haga clic en cualquier fila de la tabla o en cualquier objeto del Cluster Map para visualizar información detallada sobre un recurso específico en un panel lateral.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_panel.png" alt="Vista de recursos en el panel lateral, que muestra los recursos relacionados." style="width:80%;">}}

La pestaña {{< ui >}}Task Definition{{< /ui >}} en el panel lateral muestra la definición de tarea completa.

Para las definiciones de tarea, también proporciona un historial de siete días, lo que le permite ver todas las revisiones de definición de tarea utilizadas por las tareas en ejecución durante la última semana y comparar los cambios entre ellas.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_manifest_history.png" alt="Vista de los detalles del recurso en el panel lateral, destacando la función de historial de definición de tarea" style="width:80%;">}}

Las otras pestañas proporcionan información adicional para la solución de problemas del recurso seleccionado:

* {{< ui >}}Related Resources{{< /ui >}}: Visualice todos los recursos relacionados en una estructura de árbol.
* [**Registros**][5]: Acceda a los registros de su contenedor o recurso. Haga clic en cualquier entrada de registro para ver los detalles completos del registro en el Log Explorer.
* [**Métricas**][6]: Visualice métricas en tiempo real para su contenedor o recurso. Puede maximizar cualquier gráfico para verlo en pantalla completa, compartir una instantánea o exportarlo desde esta pestaña.
* [**APM**][7]: Acceda a las trazas de su contenedor o recurso, incluyendo detalles como la fecha, el servicio, la duración, el método y el código de estado.
* {{< ui >}}Network{{< /ui >}}: Visualice las métricas de rendimiento de red de un contenedor o recurso, incluyendo la fuente y el destino, el volumen enviado y recibido, y el rendimiento. Utilice el campo {{< ui >}}Destination{{< /ui >}} para filtrar por etiquetas como `DNS` o `ip_type`, o utilice el filtro {{< ui >}}Group by{{< /ui >}} para agrupar datos de red por etiquetas, tales como `task_name` o `service`.
* {{< ui >}}Monitors{{< /ui >}}: Visualice los monitores etiquetados, cuyo alcance incluye este recurso o que están agrupados para este recurso.

## Detalles del filtro de consulta {#query-filter-details}

Puede refinar los recursos mostrados ingresando una consulta en la barra de búsqueda {{< ui >}}Filter by{{< /ui >}} en la parte superior izquierda de la página. El filtrado mediante consultas funciona de manera similar al filtrado en el [Kubernetes Explorer][8].

### Etiquetas de AWS {#aws-tags}

En el ECS Explorer, puede usar `tag#` para buscar tanto en etiquetas de Datadog como en etiquetas de AWS.

### Etiquetas extraídas {#extracted-tags}

Además de las etiquetas que ha [configurado][9] en su Datadog Agent, Datadog genera etiquetas adicionales basadas en atributos de recursos, las cuales pueden ayudarle con sus necesidades de búsqueda y agrupación. Estas etiquetas se agregan condicionalmente a los recursos cuando son relevantes.

#### Todos los recursos {#all-resources}

Todos los recursos incluyen las siguientes etiquetas:

* `aws_account`: ID de cuenta de AWS
* `region`: Región de cuenta de AWS
* `<resource_name>_arn`: Etiquetas de ARN de recurso, tales como `task_arn`, `task_definition_arn`, `service_arn` y más.
* `ecs_<resource_name>`: Etiquetas de nombre de recurso, tales como `ecs_task`, `ecs_task_definition`, `ecs_service` y más.

#### Relaciones {#relationships}

Los recursos relacionados están etiquetados en relación unos con otros. Algunos ejemplos incluyen:

- Una tarea que pertenece al servicio "XYZ", con un ARN de `XYZ-ARN`, puede tener las etiquetas `ecs_service:xyz` y `service_arn:xyz-arn`.
- Un servicio que es parte del clúster "XYZ", identificado por el ARN `XYZ-ARN`, puede tener las etiquetas `ecs_cluster:xyz` y `cluster_arn:xyz-arn`.

> **Consejo:** Utilice la función de autocompletado de consultas de filtro para explorar las etiquetas de recursos relacionados disponibles. Escriba `ecs_` para ver los resultados sugeridos.

#### Etiquetas específicas de recursos {#resource-specific-tags}

Algunos recursos tienen etiquetas específicas. Las siguientes etiquetas están disponibles además de las etiquetas compartidas mencionadas anteriormente.

| Recurso | Etiquetas extraídas |
|---|---|
| **Tarea** | `task_family`<br>`task_version`<br>`task_launch_type` |
| **Definición de tarea** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`task_definition_status` |
| **Servicio** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`service_status` |

## Notas y problemas conocidos {#notes-and-known-issues}

* La configuración del Agent y de la integración de AWS afecta la frecuencia con la que se actualiza ECS Explorer:

| **Recurso**        | **Recopilación de recursos con Datadog Agent** | **Recopilación de recursos sin Datadog Agent** |  **Datadog Agent sin recopilación de recursos** |
|---------------------|------------------------|--------------------------|--------------------------|
| **Cluster**         | ~15 minutos             | ~15 minutos               | Not Collected               |
| **Task**            | ~15 segundos             | ~15 minutos                 | ~15 segundos               |
| **Task Definition** | ~15 segundos             | ~15 minutos                 | Not Collected               |
| **Service**         | ~15 segundos             | ~15 minutos                 | Not Collected               |
| **Container Instance**         | ~15 minutos               | ~15 minutos                 | Not Collected               |

* Un ECS Service recién creado suele recopilarse en aproximadamente 15 segundos. Sin embargo, no se garantiza una actualización en 15 segundos para los cambios de estado de un Service existente.
* Instalar el Datadog Agent en su cluster permite ver los cambios en el ciclo de vida de las tasks. Sin el Datadog Agent, las tasks detenidas pueden aparecer como en ejecución durante un máximo de 15 minutos.
* Instalar el Datadog Agent en su cluster proporciona etiquetas adicionales relevantes a nivel de servidor, como `availability_zone`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[2]: /es/integrations/amazon_ecs
[3]: /es/integrations/ecs_fargate
[5]: /es/logs
[6]: /es/metrics
[7]: /es/tracing
[8]: /es/infrastructure/containers/orchestrator_explorer/?tab=manual#query-filter-details
[9]: /es/getting_started/tagging/assigning_tags/?tab=containerizedenvironments
[10]: /es/integrations/amazon_web_services/#resource-collection
[11]: /es/integrations/aws-fargate/?tab=webui#fluent-bit-and-firelens