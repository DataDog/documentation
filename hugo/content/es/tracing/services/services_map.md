---
aliases:
- /es/tracing/servicemap
- /es/tracing/visualization/services_map/
description: El Service Map visualiza los datos que Datadog APM está recopilando.
further_reading:
- link: /tracing/trace_collection/
  tag: Documentación
  text: Aprenda a configurar el trazado de APM con su aplicación
- link: https://www.datadoghq.com/blog/service-map/
  tag: Blog
  text: Introducción al Service Map en Datadog
- link: https://www.datadoghq.com/videos/dash-keynote-creating-context-with-service-maps/
  tag: Blog
  text: Creación de contexto con mapas de servicios (Datadog + Airbnb)
title: Service Map
---
El Service Map descompone su aplicación en todos sus [servicios][1] componentes y dibuja las dependencias observadas entre estos servicios en tiempo real, para que pueda identificar cuellos de botella y comprender cómo fluyen los datos a través de su arquitectura.

{{< img src="tracing/visualization/services_map/service_map_overview_3.png" alt="Descripción general del Service Map" >}}

## Configuración {#setup}

El Service Map visualiza los datos recopilados por Datadog APM y RUM. No se requiere configuración para ver los [servicios][1].

## Formas de usarlo {#ways-to-use-it}

El Service Map proporciona una descripción general de sus servicios y su estado de salud. Esto elimina el ruido y aísla las áreas problemáticas. Además, puede acceder a otra telemetría recopilada por Datadog directamente desde esta vista.

## Identificación de las dependencias de un servicio {#identifying-a-services-dependencies}

El Service Map proporciona una imagen completa de las dependencias de un servicio, incluidas las que se encuentran en diferentes entornos. Por ejemplo, incluso si su servicio solo está implementado en el entorno `prod`, el mapa revela sus conexiones con servicios en `staging` (y otros entornos). 

## Agrupación por equipo o aplicación {#grouping-by-team-or-application}

El Service Map se puede agrupar por equipo o aplicación para crear una imagen clara de la propiedad de los servicios y las dependencias de las aplicaciones. Esto es especialmente útil porque permite visualizar una arquitectura de microservicios compleja con más detalle y ayuda a las organizaciones a encontrar rápidamente la información que necesitan. 

## Filtrado frente a cambio de contexto {#filtering-versus-changing-scopes}

El Service Map se puede filtrar mediante facetas o una coincidencia de cadena aproximada en los nombres de los servicios. Las facetas son etiquetas que Datadog aplica automáticamente a los datos de servicio e incluyen el tipo de servicio (por ejemplo, servidor web, base de datos, caché), la hora de la última implementación o el estado del monitor. El filtrado es particularmente útil en un entorno de microservicios con cientos o miles de nodos. Los servicios también pueden filtrarse por estado de incidente para identificar aquellos involucrados en un incidente en curso o resuelto y extraer información clave de la Service Page asociada, incluyendo datos de incidentes, recursos e información de Datadog Teams. Además, puede establecer el contexto del Service Map para un intervalo de tiempo específico, lo que ayuda a realizar un seguimiento de la evolución de su arquitectura.

El contexto de los servicios también se define mediante `env` y, opcionalmente, mediante una [Second Primary Tag][3]. El uso de los menús desplegables para seleccionar un contexto diferente dibuja un mapa completamente distinto que consiste en los servicios dentro de ese contexto. Estos servicios no pueden llamar ni ser llamados por servicios en otros entornos.

## Inspección {#inspection}

Pasar el mouse sobre un servicio lo resalta y muestra su tráfico de solicitudes como líneas animadas para enfatizar mejor la direccionalidad.

{{< img src="tracing/visualization/services_map/servicemap-anim.mp4" alt="Service Map" video="true" width="90%" >}}

Hacer clic en un servicio le ofrece la opción de inspeccionar ese servicio. Esto aísla el servicio, muestra la fuente de las solicitudes de otros servicios y las solicitudes de datos enviadas por este servicio a otros servicios. Generalmente, los servicios a la izquierda están más cerca de sus clientes, y los que están a la derecha tienen más probabilidades de ser causas raíz.

En la página de inspección, puede inspeccionar cada nodo para explorar el Service Map una dependencia a la vez.

{{< img src="tracing/visualization/services_map/servicemap.png" alt="Service Map" style="width:90%;">}}

Un nodo se contrae cuando hay dos servicios en el filtro (aplicado a través de la barra de búsqueda o facetas) que están conectados por uno o más servicios que no están en el filtro.

{{< img src="tracing/visualization/services_map/service_map_collapsed.png" alt="Nodo contraído del Service Map" style="width:50%;">}}

## La etiqueta "service" {#the-service-tag}

Al hacer clic en un servicio se revelan más opciones de filtrado:

{{< img src="tracing/visualization/services_map/service_map_inspect_menu_2.png" alt="Etiqueta del Service Map" style="width:40%;">}}

La etiqueta service tiene un significado especial en Datadog y se utiliza tanto para identificar servicios de APM como para vincularlos a otras partes del producto.

La siguiente captura de pantalla muestra una consulta del panel para `service:fse-auto-process`. APM lo etiqueta automáticamente.

{{< img src="tracing/visualization/services_map/servicedash.png" alt="Panel del Service Map" style="width:90%;">}}

El uso de esta etiqueta en su mapa de servidores o en sus registros con la misma clave permite a Datadog unir aplicaciones con registros, infraestructura o métricas comerciales personalizadas. En el menú de visualización que se muestra arriba, cada opción cambia a la vista adecuada de los datos recopilados en el contexto de su `service`.

{{< img src="tracing/visualization/services_map/servicemaptags.png" alt="Etiquetas del Service Map" style="width:80%;">}}

Además, los monitores pueden etiquetarse por servicio en la sección {{< ui >}}Say what's happening{{< /ui >}}. Esto le permite asociar monitores para cualquier métrica, incluidas las métricas comerciales personalizadas, con sus servicios. El estado de los monitores se expone directamente en el Service Map.

{{< img src="tracing/visualization/services_map/servicemon.png" alt="Monitor del Service Map" style="width:90%;">}}

## Actualidad y significado de los datos {#data-freshness-and-meaning}

### Nodos y aristas {#nodes-and-edges}

Los nodos representan los servicios exactamente como están instrumentados en APM y coinciden con los de su [Catalog][4]. Las aristas representan llamadas agregadas de un servicio a otro. Estas interacciones se muestran en el gráfico de llama para cada [trace][5] individual.

Los nuevos servicios o conexiones aparecen momentos después de ser instrumentados y caducan automáticamente si no se observan traces correspondientes durante 30 días. Puede consultar cualquier Service Map para ver los nodos que tienen datos de los últimos 30 días. Los nodos solo aparecen en el gráfico si tienen datos del intervalo de tiempo seleccionado.

{{< img src="tracing/visualization/services_map/servicenodes.mp4" alt="Nodos del Service Map" video="true" width="90%">}}

### Color {#color}

Los bordes de los nodos de servicio son rojos o amarillos según el estado de Service Health de cada servicio. [Service Health][7] consolida las señales de las anomalías de Watchdog, los monitores de alerta y los incidentes en un único estado de salud para cada servicio. Utilice Service Health para identificar rápidamente los servicios que requieren atención inmediata.

### Disponibilidad {#availability}

El Service Map se representa basándose en trazas completas que incluyen los spans raíz. Cuando faltan algunos spans durante la ventana de consulta que especifique, es posible que la vista de mapa no esté disponible para ese período de tiempo. Esto puede suceder cuando ocurren [errores de conexión de APM][6] y se descartan los spans.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/glossary/#services
[3]: /es/tracing/guide/setting_primary_tags_to_scope/#add-a-second-primary-tag-in-datadog
[4]: https://app.datadoghq.com/services
[5]: /es/tracing/glossary/#trace
[6]: /es/tracing/troubleshooting/connection_errors
[7]: /es/tracing/services/service_page/#service-health