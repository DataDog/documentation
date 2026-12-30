---
aliases:
- /es/cloudprem/architecture/
- /es/cloudprem/introduction/architecture/
description: Comprenda cómo Observability Pipelines y el motor de BYOC Logs recopilan,
  almacenan, mantienen y consultan registros en su entorno.
further_reading:
- link: /observability_pipelines/
  tag: Documentación
  text: Observability Pipelines
- link: /byoc-logs/install/
  tag: Documentación
  text: Requisitos previos para la instalación de BYOC Logs
- link: /byoc-logs/introduction/network/
  tag: Documentación
  text: Conecte BYOC Logs a Datadog
title: Arquitectura
---
## Descripción general {#overview}

{{< img src="/cloudprem/overview_architecture_v2.png" alt="Arquitectura de BYOC Logs que muestra cómo las fuentes de registro envían datos a través de Observability Pipelines al motor de BYOC Logs. El motor contiene indexadores, compactadores, buscadores, un plano de control, un metastore y un janitor, y utiliza almacenamiento de objetos y PostgreSQL. Los buscadores se conectan a la interfaz de usuario de Datadog." style="width:100%;" >}}

BYOC (Bring Your Own Cloud) Logs consta de dos bloques principales:

- [**Observability Pipelines**][1] recopila, procesa y enruta registros.
- El **motor de BYOC Logs** indexa, almacena y consulta registros. Datadog distribuye el motor como la `datadog/cloudprem` imagen de Docker.

El Observability Pipelines Worker y el motor de BYOC Logs procesan datos de registro en su entorno. Datadog aloja la interfaz de usuario de configuración de canalizaciones y el Log Explorer, y enruta las consultas al motor.

El motor de BYOC Logs separa el cómputo del almacenamiento de objetos. Puede escalar la ingesta, la compactación y la búsqueda de forma independiente según la demanda de la carga de trabajo mientras mantiene los datos de registro en su almacenamiento de objetos.

## Componentes de la arquitectura {#architecture-components}

### Observability Pipelines {#observability-pipelines}

Observability Pipelines es el bloque de ingesta para BYOC Logs. El Observability Pipelines Worker recibe registros de los Datadog Agents y otras fuentes, aplica las reglas de procesamiento definidas en su canalización y enruta los registros procesados al motor de BYOC Logs. Usted configura la canalización en Datadog y el Worker se ejecuta en su entorno.

### Motor de BYOC Logs {#byoc-logs-engine}

El motor de BYOC Logs se ejecuta en su entorno. En implementaciones de Kubernetes, la imagen `datadog/cloudprem` se ejecuta con diferentes roles:

**Indexadores**
: Reciben registros procesados de Observability Pipelines, crean archivos de índice llamados *splits* y escriben los splits en el almacenamiento de objetos.

**Compactadores**
: Leen splits del almacenamiento de objetos, los fusionan y vuelven a escribir los splits fusionados. Los compactadores se ejecutan en nodos dedicados para aislar el trabajo de fusión de la indexación.

**Buscadores**
: Ejecutan consultas de Datadog, leen metadatos de índice a través del metastore y recuperan datos coincidentes del almacenamiento de objetos.

**Metastore**
: Proporciona acceso a los metadatos del índice, incluidas las ubicaciones de los splits en el almacenamiento de objetos. El metastore almacena estos metadatos de forma persistente en PostgreSQL.

**Plano de control**
: Programa trabajos de indexación llamados *canalizaciones de indexación* en los indexadores.

**Janitor**
: Realiza tareas de mantenimiento: aplica políticas de retención, elimina los splits vencidos mediante la recolección de basura y ejecuta trabajos de consultas de eliminación.

### Almacenes de datos {#data-stores}

El motor utiliza dos almacenes de datos en su entorno:

- **Almacenamiento de objetos** almacena datos de registro indexados como splits. Los servicios compatibles incluyen Amazon S3, Azure Blob Storage, Google Cloud Storage y almacenamiento compatible con S3.
- **PostgreSQL** almacena los metadatos de índice utilizados por el metastore.

## Flujo de datos {#data-flow}

### Ruta de ingesta y compactación {#ingestion-and-compaction-path}

Los registros permanecen en su entorno durante toda la ingesta:

1. Las aplicaciones y otras fuentes envían registros a un **Observability Pipelines Worker**.
2. El Worker procesa los registros y los dirige al motor de BYOC Logs.
3. **Los indexadores** crean splits en el almacenamiento de objetos y registran sus metadatos a través del metastore.
4. **Los compactadores** fusionan de forma asíncrona los splits en nodos dedicados y vuelven a escribir los splits fusionados en el almacenamiento de objetos.

**Ningún dato de registro sale de su entorno durante la ingesta.** Los registros se almacenan exclusivamente en su propio almacenamiento de objetos.

### Ruta de consulta {#query-path}

Cuando busca datos de BYOC Logs en Log Explorer, la consulta viaja a través de una conexión segura entre Datadog y el motor de BYOC Logs:

1. La interfaz de usuario de Datadog envía la consulta de búsqueda al backend de Datadog.
2. Datadog reenvía la consulta al motor a través de una conexión inversa o un ingress.
3. **Los buscadores** utilizan metadatos de PostgreSQL para recuperar los datos coincidentes del almacenamiento de objetos.
4. El motor devuelve solo los resultados coincidentes a Datadog para su visualización.

**Solo los resultados de la consulta viajan entre su entorno y Datadog.** El conjunto de datos completo permanece en su almacenamiento de objetos y nunca se transfiere a Datadog.

## Conexión a la interfaz de usuario de Datadog {#connection-to-datadog-ui}

Conecte la interfaz de usuario de Datadog al motor de BYOC Logs de una de las siguientes maneras. Las implementaciones administradas por el [Datadog Operator][4] solo admiten la conexión inversa:

- **[Conexión inversa][2]**: Permita que el motor inicie una conexión segura a Datadog.
- **[Solicitudes externas de Datadog][3]**: Proporcione a Datadog un punto de conexión DNS y configure un ingress público para aceptar solicitudes.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/observability_pipelines/
[2]: /es/byoc-logs/introduction/network/
[3]: /es/byoc-logs/configure/ingress/
[4]: /es/byoc-logs/install/datadog_operator/