---
description: Obtenga información sobre las consultas que se están ejecutando actualmente
  y encuentre valores anómalos problemáticos
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/data_collected/
  tag: Documentación
  text: Datos recopilados
- link: /database_monitoring/troubleshooting/
  tag: Documentación
  text: Solución de problemas
title: Exploración de muestras de consultas
---
La [página Samples][1] le ayuda a entender qué consultas se estaban ejecutando en un momento determinado. Compare cada ejecución con el rendimiento promedio de la consulta y las consultas relacionadas.

La página Samples muestra una instantánea de las consultas en ejecución y las finalizadas recientemente. Debido a que es una instantánea en el tiempo, no necesariamente muestra una representación de _todas_ las consultas, pero puede indicar proporciones.

## Buscar y filtrar {#search-and-filter}

La página Samples muestra juntas las consultas de todos los productos de base de datos compatibles (a diferencia de la página Query Metrics, donde selecciona la base de datos en la que desea profundizar). Filtre por la faceta `source` para ver datos de una base de datos en particular (Postgres o MySQL).

Ingrese etiquetas en el campo Search para filtrar la lista de muestras de consultas, o utilice las facetas enumeradas a la izquierda. Las facetas incluyen:

- {{< ui >}}Core{{< /ui >}}: Servicios, fuentes de productos de base de datos (Postgres o MySQL), servidor y duración.
- {{< ui >}}Network{{< /ui >}}: Dirección IP del cliente y puertos para aplicaciones o proxies que se conectan a la base de datos.
- {{< ui >}}Database{{< /ui >}}: Nombres de bases de datos, un control deslizante del costo del plan de ejecución, índices, un control deslizante de recuento de filas para la cantidad de filas devueltas o afectadas por las consultas, declaraciones de consulta y usuarios.
- {{< ui >}}Postgres and MySQL specific facets{{< /ui >}}

Haga clic en {{< ui >}}Options{{< /ui >}} para agregar columnas a la tabla. Haga clic en los encabezados de columna para ordenar por una métrica en particular.

### Costo del plan de ejecución {#explain-plan-cost}

El costo del plan de ejecución es una medida sin unidades que la base de datos utiliza para comparar dos planes entre sí. Corresponde aproximadamente a la cantidad de _elementos_ en la base de datos---bloques o páginas---, pero es principalmente útil para comparaciones relativas de dos planes, no en términos absolutos para un solo plan. El cálculo del costo del plan de ejecución ayuda a la base de datos a elegir qué plan va a utilizar.

La página Query Samples le permite filtrar, ordenar y comparar los costos de los planes de ejecución de varias consultas. En este contexto, el costo del plan de ejecución no debe tomarse de forma absoluta. Una consulta con un costo de plan de ejecución de 8.5 no necesariamente tiene un mejor rendimiento que una con un costo de 8.7. Pero si dos consultas tienen costos muy diferentes cuando se esperaría que fueran similares, puede ser beneficioso investigar por qué. Además, puede ordenar sus consultas por costo para ver cuáles son sus consultas costosas, separadas de factores externos como la latencia de red.

### Índices {#indexes}

Puede filtrar las consultas que tienen planes de ejecución por índice de base de datos para que pueda ver qué consultas están utilizando un índice específico. Alternativamente, puede encontrar índices utilizados con poca frecuencia seleccionando un período de tiempo largo, como una semana (para obtener una buena representación de las muestras de consulta a lo largo del tiempo), y observando los índices menos utilizados (el número más bajo en la lista de facetas de índice). Luego puede considerar si el rendimiento obtenido al tener ese índice vale el costo de mantenerlo en la base de datos.

### Recuento de filas {#row-count}

Filtre u ordene para encontrar consultas que devuelvan o afecten a una gran cantidad de filas, durante el período de tiempo seleccionado.

### Duración {#duration}

Filtre u ordene para encontrar las consultas que tardan más en ejecutarse durante el período de tiempo seleccionado. Si busca optimizar su rendimiento general, puede localizar al propietario de estas consultas lentas y analizar cómo mejorarlas.

### Detalles de la muestra {#sample-details}

Haga clic en una consulta en la tabla para abrir su página Sample Details. Utilice los mosaicos {{< ui >}}Source{{< /ui >}}, {{< ui >}}Host{{< /ui >}} y {{< ui >}}Client IP{{< /ui >}} en la parte superior para filtrar la página Sample Queries por los valores de esta muestra, o para navegar a otra información de Datadog, como el panel del servidor o las métricas de tráfico de red para la IP del cliente.

{{< img src="database_monitoring/dbm_sd_actions.png" alt="Mosaicos de acción de detalles de la muestra" style="width:100%;">}}

Por ejemplo, al abrir la página Network traffic y agrupar por servicio, puede ver qué servicio está ejecutando la consulta desde esa IP.

Los gráficos muestran las métricas de rendimiento de la consulta---número de ejecuciones, duración y filas por consulta---durante el período de tiempo especificado _si es una [consulta principal][2]_, con una línea que indica el rendimiento de la instantánea de muestra que está viendo. Si las métricas no están disponibles porque no es una consulta principal, los gráficos aparecen en blanco.

{{< img src="database_monitoring/dbm_sd_graphs.png" alt="Gráficos de métricas de rendimiento de consultas con el indicador This Query" style="width:100%;">}}

La sección Explain Plan muestra estadísticas de Duration y Cost para la muestra actual _y_ los promedios y p90 para todas las instantáneas recopiladas durante el período de tiempo.

El plan de ejecución también muestra medidas para cada nodo (paso) en el plan: costo de inicio, costo total, filas del plan y ancho del plan. Pase el cursor sobre el encabezado de la columna para ver una descripción de cada medida.

{{< img src="database_monitoring/dbm_sd_explain_plan.png" alt="Estadísticas de muestras de planes de ejecución y métricas de pasos" style="width:100%;">}}

Para SQL Server, los planes de ejecución son planes estimados de forma predeterminada. Para recopilar también los planes de ejecución reales de las ejecuciones de sentencias lentas, con sus valores de parámetros de tiempo de ejecución, consulte [Recopilación de planes de ejecución reales en SQL Server][3].

## Explore otras visualizaciones {#explore-other-visualizations}

Además de la vista de lista predeterminada, puede ver los datos de muestras de consultas como series temporales, listas principales o tablas haciendo clic en uno de los botones {{< ui >}}Visualize as{{< /ui >}}. Esto puede revelar otras formas útiles de analizar los datos. Por ejemplo, para ver las consultas más lentas que se ejecutan en un centro de datos, seleccione {{< ui >}}Timeseries{{< /ui >}}, agrupe por `Statement` y grafique la duración promedio:

{{< img src="database_monitoring/dbm_qs_timeseries_viz.png" alt="Búsqueda de las consultas más lentas" style="width:100%;">}}

O encuentre un valor anómalo, como una consulta que _usualmente_ se ejecuta rápidamente, pero que ocasionalmente se ejecuta lentamente, graficando su duración p90 o p99.

Utilice visualizaciones de tabla para generar resúmenes tipo informe para compartir con otros. Por ejemplo, cree una tabla de las consultas con peor rendimiento (p75 Duration) e incluya los valores de costo promedio del plan para cada consulta:

{{< img src="database_monitoring/dbm_qs_p75_duration_table.png" alt="Tabla de consultas por duración p75" style="width:100%;">}}

Utilice el botón {{< ui >}}Export{{< /ui >}} para compartir los datos con su equipo de ingeniería para iniciar una discusión sobre dónde enfocar los esfuerzos de mejora.

## Paneles de Database Monitoring {#database-monitoring-dashboards}

Para acceder rápidamente a los paneles que muestran visualizaciones de infraestructura relacionada con la base de datos y métricas de consultas, haga clic en el enlace {{< ui >}}Dashboards{{< /ui >}} en la parte superior de la página. Utilice los paneles listos para usar o clónelos y personalícelos según sus necesidades.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/databases/samples
[2]: /es/database_monitoring/data_collected/#which-queries-are-tracked
[3]: /es/database_monitoring/guide/sql_real_execution_plans/