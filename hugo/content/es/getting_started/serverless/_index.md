---
description: Monitoree aplicaciones serverless con métricas mejoradas de Lambda, trazas
  y registros para solucionar problemas de rendimiento y errores.
further_reading:
- link: agent/
  tag: Documentación
  text: El Datadog Agent
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Únase a una sesión interactiva para obtener más información sobre Serverless
    Monitoring
title: Introducción a Serverless Monitoring de AWS Lambda
---
## Descripción general {#overview}

_Serverless_ es un modelo en el que los desarrolladores crean y ejecutan aplicaciones y servicios utilizando un proveedor de nube, en lugar de administrar la infraestructura ellos mismos. [Serverless Monitoring][1] de Datadog recopila métricas, registros y trazas de su infraestructura serverless, lo que le permite monitorear el estado y el rendimiento de su aplicación.

Esta guía utiliza una [aplicación de muestra][2] serverless que puede iniciar utilizando un lenguaje de programación y una herramienta de infraestructura como código (IaC) con la que esté familiarizado. Esta aplicación tiene Serverless Monitoring preconfigurado. Siga esta guía para ver cómo podría solucionar un problema en su aplicación de muestra y qué tipo de visibilidad puede proporcionar Serverless Monitoring.

### Implemente la aplicación de muestra {#deploy-the-sample-app}

1. Clone el repositorio de la [aplicación de muestra][3] en su máquina local.
2. Elija un entorno de ejecución y una herramienta de IaC de su preferencia y siga el enlace a las instrucciones de implementación específicas
3. Busque su [clave de API de Datadog][4] y su [sitio de Datadog][5] ({{< region-param key="dd_site" code="true" >}}). Los necesitará para el siguiente paso.
4. Siga las instrucciones específicas del entorno de ejecución y de la herramienta de IaC para implementar la aplicación de muestra.
5. Una vez completada la implementación, puede usar la colección de Postman en la raíz del repositorio o ejecutar la [prueba de carga][6].

Puede [ver las funciones de su aplicación de muestra en Serverless View][7].

{{< img src="getting_started/serverless/serverless_view_2024_2.png" alt="Serverless Monitoring: Serverless View, una página de exploración" style="width:80%;">}}

## Serverless View {#serverless-view}

Serverless View muestra telemetría de todos los recursos serverless en su entorno de AWS. Puede usar esta página como punto de partida para monitorear, depurar y optimizar sus aplicaciones.

Serverless View agrupa sus recursos por `SERVICE_NAME`. Si ha invocado sus funciones al menos una vez, verá un grupo de servicio independiente para cada uno de los servicios de backend individuales.

{{< img src="getting_started/serverless/functions_view_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

### Serverless Insights {#serverless-insights}
En Serverless View, la columna más a la derecha se titula {{< ui >}}Insights{{< /ui >}}. Datadog resalta automáticamente posibles problemas en sus aplicaciones serverless, como [muchos errores][8] y [duración elevada][9]; estos problemas aparecen en la columna {{< ui >}}Insights{{< /ui >}}.

Para su aplicación de muestra serverless, es probable que Datadog haya detectado un [arranque en frío][10]. Los arranques en frío ocurren cuando su aplicación serverless recibe un aumento repentino en el tráfico. Esto puede suceder si la función recibía anteriormente un número relativamente constante de solicitudes y comenzó a recibir más de forma abrupta o, como en este caso, si la función estaba inactiva y se invocó por primera vez.

## Investigue errores {#investigate-errors}

La aplicación de muestra genera errores periódicamente y tiene una respuesta lenta. Esto provoca tiempos de espera de Lambda en el servicio de precios de productos.

{{< img src="getting_started/serverless/dd_serverless_view_error_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

Observe que ambos servicios debajo de `product-pricing-service` tienen errores. La sección {{< ui >}}Issues & Insights{{< /ui >}} en la parte superior también identifica que uno de sus servicios tiene problemas con tiempos de espera.

{{< img src="getting_started/serverless/insights_and_issues.png" alt="Vista de información y problemas en Serverless View" style="width:80%;">}}

## Detalles de la función {#function-details}
Haga clic en su función para ver más detalles sobre las invocaciones y las implementaciones recientes.

{{< img src="getting_started/serverless/details_error_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

La vista detallada, como se muestra arriba, contiene tres gráficos. Puede configurarlos para mostrar cualquier métrica disponible; de forma predeterminada, muestran tres [métricas de Lambda mejoradas][11]: invocaciones, errores y duración. 

Datadog genera métricas de Lambda mejoradas de forma inmediata con baja latencia, granularidad de varios segundos y metadatos detallados para arranques en frío y etiquetas personalizadas. También puede ver el [panel de métricas de Lambda mejoradas][12] predeterminado.


### Invocaciones {#invocations}
La pestaña {{< ui >}}Invocations{{< /ui >}} muestra las últimas invocaciones de su función. 

Cada invocación está asociada con una traza. Haga clic en {{< ui >}}Open Trace{{< /ui >}} para ver la traza de cada invocación:

{{< img src="getting_started/serverless/dd_flame_graph_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

La pestaña {{< ui >}}Flame Chart{{< /ui >}} muestra exactamente lo que sucedió durante esta invocación, incluidos los servicios que representaron la mayor proporción del tiempo total de ejecución. El gráfico de llama muestra la solicitud a medida que viaja desde APIGateway, a través de su `create-product-function`. 

Si aleja la imagen, también verá la traza completa de extremo a extremo a través de todos los servicios descendentes.

{{< img src="getting_started/serverless/trace_map_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

La pestaña {{< ui >}}Trace Map{{< /ui >}} visualiza el flujo de sus servicios y cómo se conectan entre sí.

Si está viendo una traza con un error, la mitad inferior de la vista detallada de la traza muestra los detalles:

```
Error: Failure generating prices
  at PricingService.calculate (/var/task/index.js:94382:13)
  at ProductUpdatedEventHandler.handle (/var/task/index.js:95826:51)
  at handler (/var/task/index.js:95854:34)
```

Debajo, también puede examinar las cargas útiles de solicitud y respuesta de Lambda. Datadog recopila cargas útiles de eventos para cada invocación de Lambda.

### Registros {#logs}

La aplicación de muestra serverless tiene los registros habilitados de forma predeterminada. Puede ver los registros de cada función en su pestaña {{< ui >}}Logs{{< /ui >}}. 

{{< img src="getting_started/serverless/dd_logs_view_2.png" alt="Primer plano de dos funciones" style="width:80%;">}}

Puede filtrar estos registros para ver solo los errores o verlos en el [Log Explorer][13].


[1]: /es/serverless
[2]: https://github.com/DataDog/serverless-sample-app
[3]: https://github.com/DataDog/serverless-sample-app?tab=readme-ov-file#implementations
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://docs.datadoghq.com/es/getting_started/site
[6]: https://github.com/DataDog/serverless-sample-app/tree/main?tab=readme-ov-file#load-tests
[7]: https://app.datadoghq.com/functions?cloud=aws&text_search=product
[8]: https://docs.datadoghq.com/es/serverless/guide/insights/#high-errors
[9]: https://docs.datadoghq.com/es/serverless/guide/insights/#high-duration
[10]: https://docs.datadoghq.com/es/serverless/guide/insights/#cold-starts
[11]: https://docs.datadoghq.com/es/serverless/enhanced_lambda_metrics
[12]: https://app.datadoghq.com/screen/integration/30306?_gl=1*19700i3*_ga*OTk0Mjg4Njg4LjE2NDIwOTM2OTY.*_ga_KN80RDFSQK*MTY0OTI3NzAyMC4xNTAuMS4xNjQ5MjgzMjI1LjA.
[13]: https://docs.datadoghq.com/es/logs/explorer/