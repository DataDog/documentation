---
description: Almacene y consulte tramos de APM en su propia cuenta de AWS mientras
  utiliza la interfaz de usuario de Datadog APM.
further_reading:
- link: /byoc-logs/
  tag: Documentación
  text: BYOC Logs
- link: /tracing/
  tag: Documentación
  text: APM
- link: /opentelemetry/
  tag: Documentación
  text: OpenTelemetry en Datadog
title: BYOC APM
---
{{< callout url="#" btn_hidden="true" header="BYOC APM está en versión preliminar (Preview)" >}}
Para solicitar acceso, comuníquese con su equipo de cuenta de Datadog. La instalación de autoservicio no está disponible para la versión preliminar.
{{< /callout >}}

## Descripción general {#overview}

Bring Your Own Cloud (BYOC) APM ejecuta la ingesta, el procesamiento y el almacenamiento de tramos de APM en su propia cuenta en la nube. Usted investiga esos tramos en la interfaz de usuario de Datadog APM.

Con BYOC APM, usted controla la infraestructura y la ubicación de sus datos de trazas. Usted utiliza Datadog para buscar tramos, explorar servicios y monitorear el rendimiento de las aplicaciones.

BYOC APM amplía la oferta de BYOC para registros. Para obtener más información, consulte [BYOC Logs][1].

## Casos de uso {#use-cases}

BYOC APM admite estos casos de uso:

- **Tracing a escala**: Si el costo limita su cobertura o retención de tracing, ejecute el procesamiento y almacenamiento de tramos en su propia infraestructura en la nube. BYOC APM utiliza almacenamiento de objetos como la capa de datos duradera. Puede aplicar sus compromisos existentes con el proveedor de la nube a esta infraestructura.
- **Residencia y control de datos**: Almacene los datos de trazas en su propia cuenta en la nube o en una ubicación geográfica que usted apruebe. Utilice esta opción cuando las regulaciones, la política de la empresa o la sensibilidad de una aplicación lo requieran.

<div class="alert alert-info">BYOC APM mantiene el almacenamiento de tramos en su cuenta en la nube, pero algunos datos se envían a Datadog. Los resultados de las consultas se envían a Datadog para su visualización, y las métricas de traza, las métricas y los perfiles se almacenan en Datadog. Incluya estos flujos de datos en una revisión de residencia de datos, además del almacenamiento de tramos.</div>

## Cómo funciona {#how-it-works}

BYOC APM tiene dos partes:

- **Plano de datos**: Se ejecuta en su cuenta de nube. Ingiere, procesa y almacena tramos.
- **Plano de control e IU de APM**: Se ejecutan en Datadog. La IU de APM envía consultas al almacenamiento de tramos en su cuenta de nube.

### Componentes {#components}

| Componente | Ubicación | Función |
| --- | --- | --- |
| [Datadog Operator][2] | Su clúster de Kubernetes | Despliega y actualiza el plano de datos. |
| OpenTelemetry Collector | Su entorno | Envía trazas y métricas de traza a través del protocolo OpenTelemetry (OTLP). |
| [Observability Pipelines][3] Worker | Su cuenta de nube | Recibe tramos y los envía al destino de Datadog BYOC Traces. Dentro de este destino, Datadog ejecuta una canalización de ingesta fija que prepara los tramos para el almacenamiento y las consultas. No puede editar esta canalización. |
| Clúster de base de datos de trazas | Su cuenta de nube | Almacena tramos en almacenamiento de objetos. El clúster está dedicado a las trazas y está separado de los clústeres de BYOC Logs. |
| Métricas, métricas de traza y perfiles | Datadog | Recibe métricas de traza sin procesarlas y almacena métricas y perfiles. |
| IU de APM y plano de control | Datadog | Envía consultas al clúster de base de datos de trazas en su cuenta de nube y muestra los resultados en la IU de APM. |

### Flujos de datos {#data-flows}

BYOC APM mueve los datos a lo largo de estas rutas:

- **Tramos**: Su aplicación, instrumentada con un SDK de OpenTelemetry, envía tramos al OpenTelemetry Collector a través de OTLP. El Collector envía los tramos al Observability Pipelines Worker, que los escribe en el clúster de base de datos de trazas en su cuenta de nube.
- **Métricas de traza**: El OpenTelemetry Collector envía [métricas de traza][4], incluidas las métricas RED (tasa de solicitudes, errores y latencia), al Observability Pipelines Worker. El Worker las envía a Datadog sin procesarlas, por lo que las métricas coinciden con los tramos almacenados en su cuenta de nube. Las métricas de traza proporcionan los datos para [páginas de servicio][5], [páginas de recursos][6], entradas de [Catálogo][7] y [monitores de métricas de traza][8].
- **Consultas**: La IU de APM en Datadog consulta el clúster de base de datos de trazas en su cuenta de nube. Los resultados de la consulta se muestran en Datadog.

### Muestreo y atributos de tramo {#sampling-and-span-attributes}

BYOC APM no realiza muestreo de tramos. Para controlar el volumen de tramos, configure el muestreo en su SDK de OpenTelemetry o en el OpenTelemetry Collector.

BYOC APM asigna estos atributos principales de tramo de OpenTelemetry a los campos de tramo de Datadog:

- Servicio
- Nombre de la operación
- Nombre del recurso
- Tipo de tramo
- Estado y error

### Configuración de la organización {#organization-setup}

En una organización de Datadog que utiliza BYOC APM:

- Todas las trazas se almacenan en su cuenta de nube, en un clúster de base de datos de trazas.
- Los registros pueden almacenarse en Datadog o en [BYOC Logs][1].

## Requisitos {#requirements}

Para usar BYOC APM, necesita:

- Una cuenta de AWS y un clúster de Amazon EKS
- Un equipo de plataforma que pueda operar el plano de datos, incluida la instalación y operación del [Datadog Operator][2]
- Un presupuesto para el cómputo y el almacenamiento de objetos que utiliza el plano de datos
- Una organización de Datadog para la interfaz de usuario de APM y las métricas. No puede usar APM alojado en Datadog y BYOC APM en la misma organización.
- Aplicaciones instrumentadas con [OpenTelemetry][9] que envían trazas a través de OTLP mediante el OpenTelemetry Collector

La versión preliminar solo es compatible con Amazon EKS. Otros proveedores de nube y despliegues locales no son compatibles.

La instalación de BYOC APM es similar a la instalación de BYOC Logs. Para conocer los requisitos previos, como las versiones mínimas y los recursos de nube que se deben crear, consulte [Instalar BYOC Logs en Amazon EKS][10].

## Funcionalidades de la versión preliminar {#preview-capabilities}

La siguiente tabla enumera las funcionalidades que BYOC APM admite y no admite en la versión preliminar:

| Área | Admitido | No admitido |
| --- | --- | --- |
| Ingesta | Ingesta de trazas OTLP y almacenamiento de tramos en su cuenta de la nube | Ingesta del Datadog Agent, personalización de canalizaciones |
| Búsqueda y análisis | Consultas históricas de tramos | Trace Queries, Live Search, DDSQL, agrupación por más de un atributo, ordenamiento por un atributo de cadena, campos calculados, selección de clúster en [Trace Explorer][11] |
| Visualizaciones | | Widgets de [Scatter Plot][12] y [Point Plot][13] |
| Métricas | Métricas RED: tasa de solicitudes, errores y latencia | Ordenamiento por tasa de error, percentiles, el widget de distribución, [métricas personalizadas generadas a partir de tramos][14] |
| Servicios | [Páginas de servicio][5], [páginas de recursos][6], entradas de [Catalog][7] | El gráfico de dependencias de servicios, configuración de reasignación de servicios, [Error Tracking][15] |
| Monitores y SLO | [Monitores de métricas de APM][8] (umbral y anomalía), [SLO basados en métricas][16] | Monitores de análisis de trazas |
| Registros | [Correlación de registros y trazas][17], usando el ID de traza en cada registro | |
| Agentes de IA | Herramientas de [Datadog MCP Server][18] que buscan tramos, obtienen una traza y resumen una traza | |
| Datos de tramos | | Vínculos de tramos, eventos de tramos, enriquecimientos |
| Gestión de datos | | Filtros de retención, Sensitive Data Scanner |

Datadog oculta las funciones no compatibles en la interfaz de usuario, como los patrones de trazas, el desglose de latencia, Generate Metrics y las páginas de configuración de APM.

## Responsabilidades {#responsibilities}

Usted y Datadog comparten la responsabilidad de una implementación de APM BYOC. El plano de datos se ejecuta en su cuenta de la nube, por lo que su equipo lo opera y responde primero cuando ocurre un problema allí. Datadog suministra el software que se ejecuta en el plano de datos, y opera el plano de control y la interfaz de usuario de APM.

| Propietario | Responsabilidades |
| --- | --- |
| Usted | Opere el plano de datos: el clúster de Kubernetes, la infraestructura en la nube y el control de versiones. Utilice el Datadog Operator para automatizar la implementación y las actualizaciones. Pague por el cómputo y el almacenamiento de objetos que utiliza el plano de datos. |
| Datadog | Proporciona el Datadog Operator y la canalización de ingesta. Ejecuta el plano de control y la interfaz de usuario de APM. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/byoc-logs/
[2]: /es/containers/datadog_operator/
[3]: /es/observability_pipelines/
[4]: /es/tracing/metrics/
[5]: /es/tracing/services/service_page/
[6]: /es/tracing/services/resource_page/
[7]: /es/internal_developer_portal/catalog/
[8]: /es/monitors/types/apm/
[9]: /es/opentelemetry/
[10]: /es/byoc-logs/install/aws_eks/#prerequisites
[11]: /es/tracing/trace_explorer/
[12]: /es/dashboards/widgets/scatter_plot/
[13]: /es/dashboards/widgets/point_plot/
[14]: /es/tracing/trace_pipeline/generate_metrics/
[15]: /es/tracing/error_tracking/
[16]: /es/service_level_objectives/metric/
[17]: /es/tracing/other_telemetry/connect_logs_and_traces/
[18]: /es/mcp_server/