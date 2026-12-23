---
description: Monitoree el estado y el rendimiento de la base de datos, solucione problemas
  de consultas lentas y cree paneles para el análisis y la optimización de consultas.
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/troubleshooting/
  tag: Documentación
  text: Solución de problemas
- link: https://www.datadoghq.com/blog/database-performance-monitoring-datadog/
  tag: Blog
  text: Monitoreo del rendimiento de bases de datos con Datadog
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Únase a una sesión interactiva para mejorar su Database Monitoring
- link: https://learn.datadoghq.com/courses/database-monitoring
  tag: Centro de aprendizaje
  text: Hacer un seguimiento de una base de datos Postgres con Datadog DBM
title: Introducción a Database Monitoring
---
## Descripción general {#overview}

Datadog Database Monitoring le ayuda a comprender mejor el estado y el rendimiento de sus bases de datos y a determinar la causa raíz de cualquier problema.

En un solo lugar, puede ver:

* Métricas a nivel de servidor
* Planes de ejecución
* Métricas históricas de rendimiento de consultas

Siga esta guía para configurar Datadog Database Monitoring en una base de datos PostgreSQL de ejemplo. A continuación, identifique una consulta costosa, solucione problemas de una consulta lenta y cree un panel para ver los cambios en el volumen de consultas.

## Configuración {#setup}

### Requisitos previos {#prerequisites}

Antes de comenzar, necesita una [cuenta de Datadog][1].

Para ejecutar la aplicación de ejemplo, necesita una máquina con [GNU Make][2] y [Docker Desktop][3]. Tenga a mano su [clave de API][4] de Datadog.

### Instale la aplicación de ejemplo {#install-the-example-application}

La aplicación de ejemplo ejecuta tres contenedores: una base de datos PostgreSQL o MySQL, el Datadog Agent y una aplicación de pedidos en Go que genera continuamente tráfico de base de datos realista. Mientras la aplicación se ejecuta, el Agent envía las siguientes señales a Datadog:

| Señal | Descripción |
|---|---|
| Métricas de consulta | Latencia por consulta, recuento de ejecuciones y filas examinadas. |
| Planes de ejecución | Planes de ejecución muestreados durante la ejecución que revelan operaciones costosas. |
| Escaneo completo de tabla | La consulta `SELECT * FROM orders WHERE status = ?` no tiene índice en `status`, lo que provoca un escaneo secuencial.
| Contención de bloqueo | La aplicación utiliza `SELECT ... FOR UPDATE` para simular bloqueos de fila concurrentes. |
| Correlación APM ↔ DBM | Las trazas del servicio de pedidos están vinculadas a sus consultas de base de datos, lo que permite una visibilidad de extremo a extremo. |

Puede ver estos datos en Datadog Database Monitoring.

Siga estas instrucciones para instalar la aplicación de ejemplo en macOS o Linux.

1. Clone el [repositorio][5] que contiene la aplicación de ejemplo:
    ```
    git clone https://github.com/DataDog/dd-database-monitoring-example
    ```

2. Cambie al directorio `dd-database-monitoring-example`:
    ```
    cd dd-database-monitoring-example
    ```

3. Establezca la variable de entorno `DD_API_KEY` en su clave de API de Datadog:
    ```
    export DD_API_KEY=<API_KEY>
    ```

4. Inicie la aplicación. Elija la base de datos que desea monitorear:
   - **PostgreSQL:**
     ```
     make postgres
     ```
   - **MySQL:**
     ```
     make mysql
     ```

   Si su cuenta de Datadog no está en el sitio US1, exporte también `DD_SITE` antes de ejecutar `make`:
   ```
   export DD_SITE=datadoghq.eu   # example: EU site
   ```

   El comando continúa ejecutándose hasta que lo detenga presionando Ctrl + C.

## Identificar una consulta costosa {#identify-an-expensive-query}

¿Qué consulta consume la mayor parte del tiempo de la base de datos? Para averiguarlo, utilice la vista Query Metrics.

1. En la página [Database Monitoring][6], haga clic en la pestaña {{< ui >}}Query metrics{{< /ui >}} en la interfaz de usuario.

2. Ordene la tabla Normalized Query por {{< ui >}}Percent time{{< /ui >}} para ver la consulta en la que la base de datos invierte más tiempo de ejecución.

   La consulta que consume la mayor parte del tiempo de la base de datos aparece en la primera línea. Busque la consulta que escanea la tabla `orders` por `status`—por ejemplo, `SELECT * FROM orders WHERE status = ?`. Esta consulta es costosa porque no hay un índice en la columna `status`, por lo que la base de datos realiza un escaneo secuencial completo de la tabla en cada ejecución.

   {{< img src="database_monitoring/dbm_qm_sort_time.png" alt="Consultas normalizadas ordenadas por porcentaje de tiempo" style="width:100%;">}}

## Solucionar problemas de una consulta lenta {#troubleshoot-a-slow-query}

Además de identificar consultas lentas, Datadog Database Monitoring puede ayudarle a diagnosticarlas. El Explain Plan de una consulta describe los pasos que sigue la base de datos para resolverla. Consulte un Explain Plan haciendo clic en una muestra en la vista Query Samples.

1. Vaya a la vista Query Samples de [Database Monitoring][6] seleccionando la pestaña {{< ui >}}Samples{{< /ui >}}.

2. En el menú desplegable {{< ui >}}In{{< /ui >}}, seleccione {{< ui >}}Explain Plans{{< /ui >}}. 

3. Ordene la tabla Normalized Query por {{< ui >}}Duration{{< /ui >}}.

   {{< img src="database_monitoring/dbm_qs_explain_plan_duration.png" alt="Muestras de consultas normalizadas ordenadas por duración">}}

4. Busque una consulta en la tabla con datos en la columna {{< ui >}}Explain Plan{{< /ui >}} y haga clic en ella para abrir la página Sample Details. 

5. En {{< ui >}}Explain Plan{{< /ui >}}, haga clic en {{< ui >}}List View{{< /ui >}}. La vista de lista desglosa cada paso que realiza la base de datos para ejecutar la consulta (el tipo de operación, la tabla sobre la que se ejecuta y las estimaciones de costo), lo que le brinda un punto de partida para comprender por qué una consulta es lenta.

   {{< img src="database_monitoring/dbm_qs_explain_plan_list_view.png" alt="Plan de ejecución de una consulta que muestra Seq Scan en la tabla orders">}}

## Correlacionar trazas y consultas de base de datos {#correlate-traces-and-database-queries}

La aplicación orders emite trazas de APM que se vinculan automáticamente a las consultas de base de datos que generan. Utilice esta correlación para moverse sin problemas entre una traza lenta y la consulta exacta responsable.

1. Navegue a [APM > Traces][7] y busque una traza del servicio orders.

2. En el gráfico de llama de la traza, haga clic en un tramo de base de datos para abrir su panel de detalles.

3. En el panel de detalles, haga clic en {{< ui >}}View in DBM{{< /ui >}} para saltar directamente a esa consulta en Database Monitoring.

A la inversa, en una muestra de consulta en Database Monitoring, haga clic en {{< ui >}}View Trace{{< /ui >}} para abrir la traza de APM original.

{{< img src="database_monitoring/dbm_apm_correlation.png" alt="Traza de APM vinculada a una muestra de consulta de DBM" style="width:100%;">}}

## Visualizar el estado y el rendimiento de la base de datos {#visualize-database-health-and-performance}

Para comprender el estado y el rendimiento de sus bases de datos de un vistazo, agregue métricas de Datadog Database Monitoring a un panel.

### Ver los cambios en el volumen de consultas {#view-changes-in-query-volume}

Por ejemplo, puede ver el cambio absoluto en el volumen de consultas en la última hora agregando un widget {{< ui >}}Change{{< /ui >}} para realizar un seguimiento de una métrica de recuento de consultas.

1. Seleccione {{< ui >}}Dashboards{{< /ui >}} > {{< ui >}}New Dashboard{{< /ui >}} en la interfaz de usuario.

2. Ingrese un nombre para su panel. Haga clic en el botón {{< ui >}}New Dashboard{{< /ui >}} para ir a su nuevo panel.

2. Para agregar contenido a su panel, haga clic en {{< ui >}}Add Widgets{{< /ui >}}.

3. En el carrusel de widgets, seleccione el widget {{< ui >}}Change{{< /ui >}}.

4. Seleccione `postgresql.queries.count` en el menú desplegable {{< ui >}}Metric{{< /ui >}}. Esta métrica cuenta el número de consultas enviadas a una base de datos PostgreSQL. Si está monitoreando MySQL, utilice `mysql.queries` en su lugar.

5. Seleccione `host` en el menú desplegable {{< ui >}}Break it down by{{< /ui >}} para que el widget agregue las consultas por servidor.

   {{< img src="database_monitoring/dashboard_change_postgres.png" alt="Configurar el widget de cambio para la métrica de consultas de PostgreSQL" style="width:100%;">}}

7. Haga clic en el botón {{< ui >}}Save{{< /ui >}}. El panel muestra su nuevo widget.

   {{< img src="database_monitoring/dashboard_change_widget.png" alt="Widget de cambio que muestra el número de consultas" style="width:100%;">}}

### Ver paneles preconfigurados {#view-out-of-the-box-dashboards}

Observe la actividad actual de la base de datos, la utilización de recursos y más en los paneles preconfigurados proporcionados por Datadog Database Monitoring.

Para acceder a los paneles, desde la página [Database Monitoring][6], seleccione la pestaña {{< ui >}}Dashboards{{< /ui >}} y elija el panel que desea ver.

Puede clonar y modificar paneles preconfigurados para adaptarlos a sus necesidades.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://www.gnu.org/software/make/
[3]: https://www.docker.com/products/docker-desktop/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/DataDog/dd-database-monitoring-example
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/apm/traces