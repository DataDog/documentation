---
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3 min
  text: Alertar sobre la latencia p99 anómala de un servicio de base de datos
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2 min
  text: Comparar la latencia de un servicio con la semana anterior
- link: /tracing/guide/apm_dashboard/
  tag: 4 min
  text: Crear un Dashboard para realizar un seguimiento y correlacionar métricas de
    APM
- link: /tracing/guide/
  tag: ''
  text: Todas las guías
title: Depurar la traza más lenta en el punto de conexión más lento de un servicio
  web
---
_3 minutos para completar_

{{< img src="tracing/guide/slowest_request_daily/slowest_trace_1_cropped.mp4" video="true" alt="Identificar la traza más lenta y encontrar las métricas del servidor correspondientes" style="width:90%;">}}

Con Datadog APM, puede investigar el rendimiento de sus puntos de conexión, identificar solicitudes lentas e investigar la causa raíz de los problemas de latencia. Este ejemplo muestra la [traza][1] más lenta del día para un punto de conexión de pago de comercio electrónico y cómo se ralentiza debido al alto uso de CPU.

1. **Abra el [Catalog][2]**.

    Esta página contiene una lista de todos los servicios que envían datos a Datadog. Tenga en cuenta que puede buscar palabras clave, filtrar por `env-tag` y establecer el intervalo de tiempo.

2. **Busque un servicio web relevante y activo y abra la Service Page**.

    El servicio `web-store` se utiliza en este ejemplo porque es el servidor principal en la pila tecnológica y controla la mayoría de las llamadas a servicios de terceros.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_2_cropped.png" alt="Identificar la traza más lenta y encontrar el cuello de botella que la causa" style="width:90%;">}}

    In addition to throughput, latency, and error rate information, the service details page contains a list of Resources (major operations like API endpoints, SQL queries, and web requests) identified for the service.

3. **Ordene la tabla Resource por latencia p99** y haga clic en el recurso más lento.
    **Nota**: Si no puede ver una columna de latencia p99, puede hacer clic en el icono de engranaje {{< ui >}}Change Columns{{< /ui >}} y activar el interruptor para `p99`.

    La página [Resource][4] contiene métricas de alto nivel sobre este recurso, como el rendimiento, la latencia, la tasa de errores y un desglose del tiempo dedicado a cada servicio descendente desde el recurso. Además, contiene las [trazas][1] específicas que pasan por el recurso y una vista agregada de los [tramos][5] que conforman estas trazas.

     {{< img src="tracing/guide/slowest_request_daily/slowest_trace_3_cropped.png" alt="Identificar la traza más lenta y encontrar el cuello de botella que la causa" style="width:90%;">}}

4. Establezca el filtro de tiempo en `1d One Day`. Desplácese hacia abajo hasta la tabla de Traces y **ordénela por duración**, pase el cursor sobre la traza que aparece primero en la tabla y haga clic en {{< ui >}}View Trace{{< /ui >}}

    Este es el gráfico de llama y la información asociada. Aquí puede ver la duración de cada paso de la traza y si presenta errores. Esto es útil para identificar componentes lentos y propensos a errores. El gráfico de llama se puede ampliar, desplazar y explorar de forma natural. Debajo del gráfico de llama puede ver los metadatos asociados, los registros y la información del servidor.

    El gráfico de llama es una excelente manera de identificar la parte precisa de su pila tecnológica que presenta errores o latencia. Los errores se marcan con resaltados rojos y la duración se representa mediante la longitud horizontal del tramo, lo que significa que los tramos largos son los más lentos. Obtenga más información sobre el uso del gráfico de llama en la [guía de Trace View][6].

    Debajo del gráfico de llama puede ver todas las etiquetas (incluidas las [personalizadas][7]). Desde aquí también puede ver los registros asociados (si [conectó los registros a sus trazas][8]) y ver información a nivel del servidor, como el uso de CPU y memoria.

    {{< img src="tracing/guide/slowest_request_daily/slowest_trace_4_cropped.png" alt="Identificar la traza más lenta y encontrar el cuello de botella que la causa" style="width:90%;">}}

5. Haga clic en la pestaña {{< ui >}}Host{{< /ui >}} y observe el rendimiento de CPU y memoria del servidor subyacente mientras este recibía la solicitud.
6. Haga clic en {{< ui >}}Open Host Dashboard{{< /ui >}} para ver todos los datos relevantes sobre el servidor

Datadog APM se integra perfectamente con las otras métricas e información de Datadog, como las métricas de infraestructura y los registros. Al usar el gráfico de llama, esta información está disponible para usted, al igual que todos los [metadatos personalizados][7] que envíe con sus trazas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/glossary/#trace
[2]: https://app.datadoghq.com/services
[3]: /es/tracing/glossary/#services
[4]: /es/tracing/glossary/#resources
[5]: /es/tracing/glossary/#spans
[6]: /es/tracing/trace_explorer/trace_view/?tab=spanmetadata
[7]: /es/tracing/guide/adding_metadata_to_spans/
[8]: /es/tracing/other_telemetry/connect_logs_and_traces/