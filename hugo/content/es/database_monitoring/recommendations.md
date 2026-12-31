---
description: Vea recomendaciones para abordar de manera proactiva los problemas en
  su sistema
further_reading:
- link: https://www.datadoghq.com/blog/database-monitoring-index-recommendations/
  tag: blog
  text: Un análisis profundo de las recomendaciones de índices de Database Monitoring
- link: https://www.datadoghq.com/blog/database-monitoring-query-regressions/
  tag: Blog
  text: Detecte e investigue regresiones de consultas con Datadog Database Monitoring
- link: https://www.datadoghq.com/blog/detect-inefficient-index-scans-with-dbm/
  tag: Blog
  text: 'No todos los escaneos de índice son iguales: cómo redujimos la latencia de
    las consultas en más de un 99%'
- link: https://www.datadoghq.com/blog/dbm-recommendations-sql-server-cpu/
  tag: Blog
  text: Cómo Datadog Database Monitoring ayuda a solucionar los cuellos de botella
    de CPU en SQL Server
title: Recomendaciones
---
Las recomendaciones de Database Monitoring (DBM) llaman la atención sobre posibles optimizaciones y áreas problemáticas en toda su flota de bases de datos.

{{< img src="database_monitoring/recommendations-page.png" alt="La página de recomendaciones en Datadog" style="width:90%;" >}}

## Cómo funciona {#how-it-works}

Datadog analiza métricas y datos de muestra de DBM para identificar los problemas de mayor prioridad de sus sistemas. Se calcula un indicador de gravedad para cada recomendación, que destaca las áreas de mayor impacto en las que debe centrarse. Las recomendaciones de alta gravedad pueden indicar problemas inmediatos o inminentes, mientras que las recomendaciones de menor gravedad pueden abordarse de forma asíncrona para mantener de manera proactiva la salud de la base de datos.

## Tipos de recomendaciones admitidas {#supported-recommendation-types}

| Tipo de recomendación     | Descripción                                                                                                                                            | MongoDB                     | MySQL                       | Oracle                      | PostgreSQL                  | SQL Server                  |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|
| {{< ui >}}Function in Filter{{< /ui >}}  | La consulta llama a una función en las columnas que se están filtrando, lo que genera costosos escaneos secuenciales que no pueden aprovechar los índices típicos basados en columnas. |                             |                             |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}High Disk Queue Depth{{< /ui >}} | La instancia de base de datos presenta un I/O wait excesivo que puede ralentizar los workloads y afectar el throughput general. <br><br>**Nota**: Solo disponible en Amazon RDS.  |              | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Impact Blocker{{< /ui >}} | La consulta provoca un tiempo de espera considerable para las consultas bloqueadas.                                                                         |                             |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Row Count{{< /ui >}}      | La consulta devuelve una gran cantidad de filas en su conjunto de resultados.                                                                                            |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Long Running Query{{< /ui >}}  | La consulta ha tenido tiempos de ejecución superiores al umbral de 30 segundos.                                                                                  |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Low Disk Space{{< /ui >}}      | La instancia de base de datos tiene poco espacio en disco. <br><br>**Nota**: Solo disponible en Amazon RDS.                                                    |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Missing Index{{< /ui >}}       | El plan de ejecución de la consulta realiza escaneos secuenciales costosos. Cuando se detecta, Datadog recomienda usar un índice para acelerar la consulta.                | <i class='icon-check-bold'> | <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Query Regression{{< /ui >}}       | La consulta ha experimentado un aumento significativo en la duración total.                |                             |  <i class='icon-check-bold'>    |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}Unused Index{{< /ui >}}        | El índice no se ha utilizado en ningún plan de ejecución recientemente.                                                                                           | <i class='icon-check-bold'> |  <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}