---
algolia:
  tags:
  - apm issues
  - apm faq
  - tracing troubleshooting
  - apm common issues
aliases:
- /es/tracing/faq/my-trace-agent-log-renders-empty-service-error/
- /es/tracing/troubleshooting/faq_apm/
description: Guía integral de solución de problemas para incidencias de APM, incluyendo
  retención de trazas, configuración de servicios y errores de conexión.
further_reading:
- link: /tracing/troubleshooting/connection_errors
  tag: Documentación
  text: Errores de conexión
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: Documentación
  text: Registros de inicio del SDK de Datadog
- link: /tracing/troubleshooting/tracer_debug_logs/
  tag: Documentación
  text: Registros de depuración del SDK de Datadog
- link: /tracing/troubleshooting/agent_apm_metrics/
  tag: Documentación
  text: Métricas de APM enviadas por el Datadog Agent
- link: /tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
  tag: Documentación
  text: Filtro de retención personalizado
- link: /tracing/trace_pipeline/ingestion_mechanisms/?tab=java
  tag: Documentación
  text: Muestreo de ingesta de trazas
- link: /tracing/troubleshooting/#data-volume-guidelines
  tag: Documentación
  text: Directrices de volumen de datos
- link: /integrations/
  tag: Documentación
  text: Lista completa de integraciones de Datadog
- link: /tracing/services/inferred_services
  tag: Documentación
  text: Inferred Service dependencies
- link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
  tag: Centro de aprendizaje
  text: Solución de problemas de instrumentación de APM en un servidor
title: Solución de problemas de APM
---
Si experimenta un comportamiento inesperado al usar Datadog APM, lea la información en esta página para ayudar a resolver el problema. Datadog recomienda actualizar regularmente a la última versión de los SDK de Datadog que utilice, ya que cada versión contiene mejoras y correcciones. Si continúa experimentando problemas, comuníquese con el [soporte de Datadog][1].

Los siguientes componentes están involucrados en el envío de datos de APM a Datadog:

{{< img src="tracing/troubleshooting/troubleshooting_pipeline_info_1.png" alt="Canalización de solución de problemas de APM">}}

Para obtener más información, consulte [Soporte adicional](#additional-support).

## Retención de trazas {#trace-retention}

Esta sección aborda problemas relacionados con la retención y el filtrado de datos de trazas en Datadog.

{{% collapse-content title="Hay más tramos en Trace Explorer que en la página Monitors" level="h3" %}}

Si no ha configurado [filtros de retención personalizados][19], este es el comportamiento esperado. He aquí el motivo:

La página [Trace Explorer][20] le permite buscar todos los tramos ingeridos o indexados usando cualquier etiqueta. Aquí puede consultar cualquiera de sus trazas.

De forma predeterminada, después de ingerirse, los tramos se conservan mediante el [filtro inteligente de Datadog][21]. Datadog también tiene otros [filtros de retención][22] que están habilitados de forma predeterminada para brindarle visibilidad sobre sus servicios, endpoints, errores y trazas de alta latencia.

Sin embargo, para usar estas trazas en sus monitores, debe establecer [filtros de retención personalizados][19].

Los filtros de retención personalizados le permiten decidir qué tramos se indexan y [retienen][23] mediante la creación, modificación y desactivación de filtros adicionales basados en etiquetas. También puede establecer un porcentaje de tramos que coincidan con cada filtro para que sean retenidos. Estas trazas indexadas pueden utilizarse entonces en sus monitores.

| PRODUCTO                                                | FUENTE DEL TRAMO                                                      |
|--------------------------------------------------------|------------------------------------------------------------------|
| Monitors                                               | Tramos de filtros de retención personalizados                              |
| Otros productos <br> <i> (Dashboard, Notebook, etc.)</i> | Tramos de filtros de retención personalizados + filtro inteligente de Datadog |

{{% /collapse-content %}}

## Métricas de traza {#trace-metrics}

Esta sección explica cómo resolver las discrepancias e inconsistencias en las métricas de traza.

{{% collapse-content title="Las métricas de traza y las métricas personalizadas basadas en tramos tienen valores diferentes" level="h3" %}}

Las métricas de traza y las métricas personalizadas basadas en tramos pueden tener valores diferentes porque se calculan en función de conjuntos de datos distintos:

- [Métricas de traza][24] se calculan en función del 100% del tráfico de la aplicación, independientemente de su configuración de [muestreo de ingesta de trazas][25]. El espacio de nombres de las métricas de traza sigue este formato: `trace.<SPAN_NAME>.<METRIC_SUFFIX>`.
- [Métricas personalizadas basadas en tramos][26] se generan en función de sus tramos ingeridos, los cuales dependen de su [muestreo de ingesta de trazas][25]. Por ejemplo, si está ingiriendo el 50% de sus trazas, sus métricas personalizadas basadas en tramos se basan en el 50% de los tramos ingeridos.

Para asegurarse de que sus métricas de traza y sus métricas personalizadas basadas en tramos tengan el mismo valor, configure una tasa de ingesta del 100% para su aplicación o servicio.

<div class="alert alert-info">Los nombres de las métricas deben seguir la <a href="/metrics/custom_metrics/#naming-custom-metrics">convención de nomenclatura de métricas</a>. Los nombres de las métricas que comienzan con <code>trace.*</code> no están permitidos y no se guardan.</div>

{{% /collapse-content %}}

## Servicios {#services}

Esta sección presenta estrategias para solucionar problemas relacionados con los servicios.

{{% collapse-content title="Un servicio aparece como varios servicios en Datadog" level="h3" %}}

Esto puede ocurrir cuando el nombre del servicio no es consistente en todos los tramos.

Por ejemplo, es posible que tenga un solo servicio como `service:test` que aparece como varios servicios en Datadog:
- `service:test`
- `service:test-mongodb`
- `service:test-postgresdb`

Puede utilizar [Inferred Service dependencies (Vista previa)][30]. Las API externas inferidas utilizan el esquema de nombres predeterminado `net.peer.name`. Por ejemplo: `api.stripe.com`, `api.twilio.com` y `us6.api.mailchimp.com`. Las bases de datos inferidas utilizan la nomenclatura predeterminada `scheme db.instance`.

O bien, puede combinar los nombres de servicio utilizando una variable de entorno como `DD_SERVICE_MAPPING` o `DD_TRACE_SERVICE_MAPPING`, dependiendo del lenguaje. 

Para obtener más información, consulte [Configurar el SDK de Datadog][27] o elija su lenguaje aquí:

{{< tabs >}}
{{% tab "Java" %}}

`dd.service.mapping`
: **Variable de entorno**: `DD_SERVICE_MAPPING`<br>
**Predeterminado**: `null`<br>
**Ejemplo**: `mysql:my-mysql-service-name-db, postgresql:my-postgres-service-name-db`<br>
Cambie el nombre de los servicios de forma dinámica con la configuración. Útil para que las bases de datos tengan nombres distintos en diferentes servicios.

{{% /tab %}}

{{% tab "Python" %}}

`DD_SERVICE_MAPPING`
: Defina asignaciones de nombres de servicio para permitir el cambio de nombre de servicios en las trazas, por ejemplo: `postgres:postgresql,defaultdb:postgresql`. Disponible en la versión 0.47+.

{{% /tab %}}
{{% tab "Go" %}}

`DD_SERVICE_MAPPING`
: **Predeterminado**: `null` <br>
Cambie el nombre de los servicios dinámicamente a través de la configuración. Los servicios pueden separarse por comas o espacios, por ejemplo: `mysql:mysql-service-name,postgres:postgres-service-name`, `mysql:mysql-service-name postgres:postgres-service-name`.

{{% /tab %}}
{{% tab "Node.js" %}}

`DD_SERVICE_MAPPING`
: **Configuración**: `serviceMapping`<br>
**Predeterminado**: N/A<br>
**Ejemplo**: `mysql:my-mysql-service-name-db,pg:my-pg-service-name-db`<br>
Proporcione nombres de servicio para cada complemento. Acepta pares `plugin:service-name` separados por comas, con o sin espacios.

{{% /tab %}}
{{% tab ".NET" %}}

`DD_TRACE_SERVICE_MAPPING`
: Cambie el nombre de los servicios mediante la configuración. Acepta una lista de pares clave-valor separados por comas, en la que cada clave es el nombre de servicio que se desea cambiar y cada valor es el nombre que se usará en su lugar, con el formato `[from-key]:[to-name]`. <br>
**Ejemplo**: `mysql:main-mysql-db, mongodb:offsite-mongodb-service`<br>
El valor `from-key` es específico del tipo de integración y debe excluir el prefijo del nombre de la aplicación. Por ejemplo, para cambiar el nombre de `my-application-sql-server` a `main-db`, use `sql-server:main-db`. Agregado en la versión 1.23.0

{{% /tab %}}
{{% tab "PHP" %}}

`DD_SERVICE_MAPPING`
: **INI**: `datadog.service_mapping`<br>
**Predeterminado**: `null`<br>
Cambie el nombre predeterminado de una integración de APM. Cambie el nombre de una o más integraciones a la vez, por ejemplo: `DD_SERVICE_MAPPING=pdo:payments-db,mysqli:orders-db` (consulte [Nombres de integración][1000]).

[1000]: https://docs.datadoghq.com/es/tracing/trace_collection/library_config/php#integration-names

{{% /tab %}}
{{% tab "Ruby" %}}

Ruby no admite `DD_SERVICE_MAPPING` ni `DD_TRACE_SERVICE_MAPPING`. Consulte [Configuración adicional de Ruby][2000] para ver las opciones de código para cambiar el nombre del servicio.

[2000]: https://docs.datadoghq.com/es/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#advanced-configuration

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="Hay un aumento inesperado de tramos ingeridos/indexados en la página Plan and Usage" level="h3" %}}

Los picos de ingesta e indexación de datos pueden deberse a diversos factores. Para investigar la causa de un aumento, utilice las [métricas de uso estimado de trazas de APM][31]:

| TIPO DE USO | MÉTRICA | DESCRIPCIÓN |
| ------- | ------------ |------------ |
| Indexed Spans de APM     | `datadog.estimated_usage.apm.indexed_spans` | Número total de tramos indexados por filtros de retención basados en etiquetas.|
| Ingested Spans de APM     | `datadog.estimated_usage.apm.ingested_spans`| Número total de tramos ingeridos. |

El [panel APM Traces Usage][28] contiene varios grupos de widgets que muestran KPI de alto nivel e información de uso adicional.

{{% /collapse-content %}}

{{% collapse-content title="Falta el mensaje de error y la traza de pila" level="h3" %}}

En algunas trazas con un estado de error, la pestaña {{< ui >}}Errors{{< /ui >}} muestra `Missing error message and stack trace` en lugar de los detalles de la excepción. 

Un tramo puede mostrar este mensaje por dos posibles razones:
- El tramo contiene una excepción no controlada.
- Una respuesta HTTP dentro del tramo devolvió un código de estado HTTP entre 400 y 599.

Cuando una excepción se controla en un bloque try/catch, las etiquetas del tramo `error.message`, `error.type` y `error.stack` no se completan. Para completar las etiquetas detalladas de error del tramo, utilice el código de [Custom Instrumentation][18].

{{% /collapse-content %}}

## Directrices de volumen de datos {#data-volume-guidelines}

Si encuentra alguno de los siguientes problemas, es posible que esté excediendo las [directrices de volumen de Datadog][29]:

- Sus métricas de traza no se muestran como se espera en la plataforma Datadog.
- Le faltan algunos de sus recursos que esperaba ver en la plataforma Datadog.
- Ve trazas de su servicio, pero no encuentra ese servicio en la [página Catalog][32].
- Faltan entidades inferidas (por ejemplo, bases de datos o API externas) en Catalog, o las estadísticas del mapa de servicios parecen incorrectas.

{{% collapse-content title="Directrices de volumen de datos" level="h3" %}}

Su aplicación instrumentada puede enviar tramos con marcas de tiempo de hasta 18 horas antes y dos horas después de la hora actual.

Datadog acepta las siguientes combinaciones para un intervalo dado de 40 minutos:

- 5.000 combinaciones únicas de `environments` y `service`
- 100 `primary tag values` únicos por etiqueta primaria adicional
- 100 `operation names` únicos por entorno y servicio
- 1.000 `resources` únicos por entorno, servicio y nombre de operación
- 30 `versions` únicos por entorno y servicio
- 100 `inferred entities` únicos (combinaciones de etiquetas de par) por entorno, servicio y nombre de operación

Si necesita gestionar volúmenes más grandes, comuníquese con el [soporte de Datadog][1] para explicar su caso de uso.

Datadog trunca las siguientes cadenas si exceden el número de caracteres indicado:

| Nombre            | Caracteres |
|-----------------|------------|
| [servicio][6]    |  100       |
| operación       |  100       |
| tipo            |  100       |
| [recurso][7]   |  5000      |
| [clave de etiqueta][8]    |  200       |
| [valor de etiqueta][8]  |  25000     |

Además, la cantidad de [etiquetas de tramo][8] presentes en cualquier tramo no puede exceder 1.024.

{{% /collapse-content %}}

{{% collapse-content title="La cantidad de servicios excede lo especificado en las directrices de volumen de datos" level="h3" %}}

Si la cantidad de servicios excede lo especificado en las [directrices de volumen de datos](#data-volume-guidelines), intente seguir estas mejores prácticas para las convenciones de nomenclatura de servicios.

### Excluya los valores de la etiqueta de entorno de los nombres de los servicios {#exclude-environment-tag-values-from-service-names}

De forma predeterminada, el entorno (`env`) es la etiqueta principal para [Datadog APM][17].

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-3.png" alt="El entorno es la etiqueta principal predeterminada" style="width:100%;" >}}

Un servicio generalmente se implementa en múltiples entornos, como `prod`, `staging` y `dev`. Las métricas de rendimiento como el conteo de solicitudes, la latencia y la tasa de error difieren entre los diversos entornos. El menú desplegable de entorno en Catalog le permite limitar los datos en la pestaña {{< ui >}}Performance{{< /ui >}} a un entorno específico.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-2.png" alt="Elija un entorno específico mediante el menú desplegable `env` en Catalog" style="width:100%;" >}}

Un patrón que a menudo genera problemas con una cantidad abrumadora de servicios es incluir el valor del entorno en los nombres de los servicios. Por ejemplo, podría tener dos servicios únicos en lugar de uno, ya que operan en dos entornos separados: `prod-web-store` y `dev-web-store`.

Datadog recomienda ajustar su instrumentación cambiando el nombre de sus servicios.

Las métricas de traza no se muestrean, lo que significa que su aplicación instrumentada muestra todos los datos en lugar de subconjuntos de ellos. También se aplican las [directrices de volumen](#data-volume-guidelines).

### Use etiquetas principales adicionales en lugar de incluir particiones de métricas o variables de agrupación en los nombres de los servicios {#use-additional-primary-tags-instead-of-putting-metric-partitions-or-grouping-variables-into-service-names}

Puede usar etiquetas principales adicionales para agrupar y agregar sus métricas de traza. Use el menú desplegable para ver los datos de rendimiento en el contexto de un nombre de clúster o un valor de centro de datos determinado.

{{< img src="/tracing/troubleshooting/troubleshooting-service-naming-convention-issues-1.png" alt="Utilice el menú desplegable para seleccionar un clúster o un valor de centro de datos específico" style="width:100%;" >}}

Incluir particiones de métricas o variables de agrupación en los nombres de los servicios en lugar de aplicar etiquetas principales adicionales infla innecesariamente el número de servicios únicos en una cuenta y puede provocar retrasos o pérdida de datos.

Por ejemplo, en lugar del servicio `web-store`, podría decidir nombrar diferentes instancias de un servicio `web-store-us-1`, `web-store-eu-1` y `web-store-eu-2` para ver las métricas de rendimiento de estas particiones una al lado de la otra. Datadog recomienda implementar el **valor de región** (`us-1`, `eu-1`, `eu-2`) como una etiqueta principal.

{{% /collapse-content %}}

## Errores de conexión {#connection-errors}

Esta sección proporciona orientación sobre cómo diagnosticar y resolver problemas de conexión y comunicación entre sus aplicaciones y el Datadog Agent

{{% collapse-content title="Su aplicación instrumentada no se está comunicando con el Datadog Agent" level="h3" %}}

Lea sobre cómo encontrar y solucionar estos problemas en [Errores de conexión][4].

{{% /collapse-content %}}

## Uso de recursos {#resource-usage}

Esta sección contiene información sobre la resolución de problemas de rendimiento relacionados con la utilización de recursos.

{{% collapse-content title="Errores de falta de memoria" level="h3" %}}

Lea sobre cómo detectar el uso de CPU de la recopilación de trazas y cómo calcular los límites de recursos adecuados para el Agent en [Uso de recursos del Agent][10].

{{% /collapse-content %}}

{{% collapse-content title="Mensajes de error de límite de tasa o de número máximo de eventos" level="h3" %}}

Dentro de los registros del Datadog Agent, si ve mensajes de error sobre límites de tasa o el número máximo de eventos por segundo, puede cambiar estos límites siguiendo [estas instrucciones][9]. Si tiene preguntas, antes de cambiar los límites, consulte con el [equipo de soporte][1] de Datadog.

{{% /collapse-content %}}

## Security {#security}

Esta sección cubre enfoques para abordar las preocupaciones de seguridad en APM, incluida la protección de datos confidenciales y la gestión del tráfico.

{{% collapse-content title="Modificación, descarte u ofuscación de tramos" level="h3" %}}

Existen varias opciones de configuración disponibles para depurar datos confidenciales o descartar trazas correspondientes a comprobaciones de estado u otro tráfico no deseado que pueden configurarse dentro del Datadog Agent o, en algunos lenguajes, en el cliente de rastreo. Para obtener detalles sobre las opciones disponibles, consulte [Security y personalización del Agent][11]. Aunque esto ofrece ejemplos representativos, si necesita ayuda para aplicar estas opciones a su entorno, comuníquese con [Soporte de Datadog][1].

{{% /collapse-content %}}

## Depuración y registro {#debugging-and-logging}

Esta sección explica cómo utilizar los registros de depuración y de inicio para identificar y resolver problemas con su SDK de Datadog.

{{% collapse-content title="Registros de depuración" level="h3" %}}

Para capturar todos los detalles sobre el SDK de Datadog, habilite el modo de depuración en su SDK utilizando la variable de entorno `DD_TRACE_DEBUG`.

Estos registros pueden mostrar errores de instrumentación o errores específicos de la integración. Para obtener detalles sobre cómo habilitar y capturar estos registros de depuración, consulte la [página de solución de problemas del modo de depuración][5].

{{% /collapse-content %}}

{{% collapse-content title="Registros de inicio" level="h3" %}}

Durante el inicio, los SDK de Datadog emiten registros que reflejan las configuraciones aplicadas en un objeto JSON, así como los errores encontrados, incluida la información sobre si es posible conectarse al Agent en los lenguajes que permiten comprobarlo. Algunos lenguajes requieren que estos registros de inicio se habiliten con la variable de entorno `DD_TRACE_STARTUP_LOGS=true`. Para obtener más información, consulte [Registros de inicio][3].

{{% /collapse-content %}}

{{% collapse-content title="Configuraciones de SDK" level="h3" %}}

Los valores de configuración se reportan automáticamente mediante los SDK y pueden consultarse en la interfaz de usuario. Esto puede utilizarse para solucionar problemas de instrumentación causados por una configuración incorrecta. Para obtener más detalles, consulte la [página de configuraciones de SDK][33].

{{% /collapse-content %}}

## Soporte adicional {#additional-support}

Si aún necesita soporte adicional, abra un ticket con el equipo de soporte de Datadog.

{{% collapse-content title="Abrir un ticket de soporte de Datadog" level="h3" %}}

Cuando abre un [ticket de soporte][1], el equipo de soporte de Datadog puede solicitar los siguientes tipos de información:

1. **Enlaces a una traza o capturas de pantalla del problema**: esto ayuda a reproducir sus problemas para solucionarlos.

2. **Registros de inicio del SDK**: los registros de inicio ayudan a identificar errores de configuración del tracer o problemas de comunicación entre el SDK y el Datadog Agent. Al comparar la configuración del SDK con los ajustes de la aplicación o del contenedor, los equipos de soporte pueden identificar ajustes aplicados incorrectamente.

3. **Registros de depuración del SDK**: los registros de depuración del SDK proporcionan información más detallada que los registros de inicio y revelan:
   - Instrumentación adecuada de la integración durante el flujo del tráfico de la aplicación
   - Contenido de los tramos creados por el SDK
   - Errores de conexión al enviar tramos al Agent

4. **Datadog Agent flare**: los [Datadog Agent flares][12] le permiten ver lo que sucede dentro del Datadog Agent, por ejemplo, si las trazas se rechazan o tienen un formato incorrecto. Esto no ayuda si las trazas no llegan al Datadog Agent, pero sí ayuda a identificar la fuente de un problema o cualquier discrepancia en las métricas.

5. **Una descripción de su entorno**: comprender la configuración de despliegue de su aplicación ayuda al equipo de soporte a identificar posibles problemas de comunicación entre el tracer y el Agent, así como configuraciones erróneas. Para problemas complejos, el equipo de soporte puede solicitar manifiestos de Kubernetes, definiciones de tareas de ECS o archivos de configuración de despliegue similares.

6. **Código de rastreo personalizado**: la instrumentación personalizada, la configuración y la adición de etiquetas de tramo pueden afectar significativamente las visualizaciones de trazas en Datadog.

7. **Información de la versión**: conocer qué versiones de lenguaje, framework, Datadog Agent y Datadog SDK está utilizando permite al equipo de soporte verificar los [Requisitos de compatibilidad][15], comprobar si existen problemas conocidos o recomendar una actualización de versión. Por ejemplo:
    
{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/
[2]: /es/tracing/metrics/metrics_namespace/
[3]: /es/tracing/troubleshooting/tracer_startup_logs/
[4]: /es/tracing/troubleshooting/connection_errors/
[5]: /es/tracing/troubleshooting/tracer_debug_logs/
[6]: /es/tracing/glossary/#services
[7]: /es/tracing/glossary/#resources
[8]: /es/glossary/#span-tag
[9]: /es/tracing/troubleshooting/agent_rate_limits
[10]: /es/tracing/troubleshooting/agent_apm_resource_usage/
[11]: /es/tracing/custom_instrumentation/agent_customization
[12]: /es/agent/troubleshooting/send_a_flare/?tab=agentv6v7
[13]: /es/agent/troubleshooting/debug_mode/?tab=agentv6v7
[14]: /es/tracing/custom_instrumentation/
[15]: /es/tracing/compatibility_requirements/
[16]: /es/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[17]: /es/tracing/guide/setting_primary_tags_to_scope/
[18]: /es/tracing/trace_collection/custom_instrumentation/?tab=datadogapi
[19]: /es/tracing/trace_pipeline/trace_retention/#create-your-own-retention-filter
[20]: https://app.datadoghq.com/apm/traces
[21]: /es/tracing/trace_pipeline/trace_retention/#datadog-intelligent-retention-filter
[22]: /es/tracing/trace_pipeline/trace_retention/#retention-filters
[23]: /es/data_security/data_retention_periods/
[24]: /es/tracing/metrics/metrics_namespace/
[25]: /es/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[26]: /es/tracing/trace_pipeline/generate_metrics/
[27]: /es/tracing/trace_collection/library_config/
[28]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[29]: /es/tracing/troubleshooting/#data-volume-guidelines
[30]: /es/tracing/services/inferred_services
[31]: /es/tracing/trace_pipeline/metrics/#apm-traces-estimated-usage-dashboard
[32]: https://app.datadoghq.com/services
[33]: /es/tracing/troubleshooting/sdk_configurations/