---
description: 'Habilite Data Observability: Jobs Monitoring para las canalizaciones
  de Azure Data Factory con Datadog.'
further_reading:
- link: /data_jobs
  tag: Documentación
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/azure/
  tag: Documentación
  text: Integración de Azure
- link: /data_observability/lineage/
  tag: Documentación
  text: 'Data Observability: Lineage'
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
title: Jobs Monitoring para Azure Data Factory
---
## Descripción general {#overview}

[Data Observability: Jobs Monitoring][1] brinda visibilidad sobre el rendimiento y la confiabilidad de sus canalizaciones de Azure Data Factory. Datadog lee el historial de ejecución de canalizaciones y actividades desde la API de administración de Data Factory. Cada ejecución de canalización aparece como una ejecución de trabajo con sus actividades desglosadas, junto con el mensaje de error para las ejecuciones fallidas.

Datadog también deriva el linaje de conjuntos de datos de las actividades en sus canalizaciones, conectando cada canalización con las tablas y archivos que lee y escribe.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Una suscripción de Azure que contenga las fábricas de datos que desea monitorear.
- La [integración de Datadog con Azure][2] instalada, con una App Registration que tenga acceso a esa suscripción.
- Permiso para crear asignaciones de roles en la suscripción o en fábricas de datos individuales.

{{% site-region region="us3" %}}
**Nota**: Si utiliza el sitio US3 y configura la [integración nativa de Azure][1] a través de un recurso de Datadog en el portal de Azure, también debe [configurar la integración de Azure con una App Registration][2] para utilizar Jobs Monitoring para Azure Data Factory.

[1]: /es/integrations/guide/azure-native-integration/
[2]: /es/integrations/azure/?tab=azurecliv20#setup
{{% /site-region %}}

## Agregar los permisos de Azure necesarios {#add-required-azure-permissions}

La integración de Datadog con Azure asigna el rol **Monitoring Reader**. Ese rol cubre la lectura de metadatos de las fábricas de datos, pero no la lectura del historial de ejecución. Azure registra los puntos de conexión del historial de ejecución como *acciones* en lugar de *lecturas*, y el comodín de Monitoring Reader solo coincide con las lecturas.

Otorgue las siguientes tres acciones a la App Registration que utiliza su integración de Datadog con Azure:

- `Microsoft.DataFactory/factories/querypipelineruns/action`
- `Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action`
- `Microsoft.DataFactory/factories/querytriggerruns/action`

Sin ellos, Datadog puede enumerar sus fábricas y canalizaciones, pero no recopila ninguna ejecución.

{{< tabs >}}
{{% tab "Rol personalizado (recomendado)" %}}

Un rol personalizado otorga solo los permisos que utiliza Datadog. Guarde la siguiente definición como `datadog-adf-reader.json`, reemplazando `<SUBSCRIPTION_ID>` por su ID de suscripción:

```json
{
  "Name": "Datadog Data Observability - ADF Reader",
  "Description": "Read-only access to Azure Data Factory metadata and run history for Datadog Data Observability.",
  "IsCustom": true,
  "Actions": [
    "Microsoft.DataFactory/factories/read",
    "Microsoft.DataFactory/factories/*/read",
    "Microsoft.DataFactory/factories/querypipelineruns/action",
    "Microsoft.DataFactory/factories/querytriggerruns/action",
    "Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/<SUBSCRIPTION_ID>"]
}
```

Cree el rol y luego asígnelo a la App Registration:

```shell
az role definition create --role-definition ./datadog-adf-reader.json

az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Datadog Data Observability - ADF Reader" \
  --scope /subscriptions/<SUBSCRIPTION_ID>
```

Para limitar el acceso a fábricas específicas, repita la asignación con un contexto de fábrica en lugar del contexto de suscripción:

```shell
--scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

Para asignar el rol a través de varias suscripciones, establezca `AssignableScopes` en un grupo de administración, como `/providers/Microsoft.Management/managementGroups/<MANAGEMENT_GROUP_ID>`.

**Nota**: La creación de una definición de rol requiere el rol **Owner** o **User Access Administrator** en el contexto asignable.

{{% /tab %}}
{{% tab "Rol integrado" %}}

Si su organización no permite roles personalizados, asigne el rol integrado **Data Factory Contributor**, que incluye las tres acciones:

```shell
az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Data Factory Contributor" \
  --scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

También puede asignarlo en el portal de Azure en **Data Factory** > **Access control (IAM)** > **Add role assignment**.

Este rol también otorga acceso de escritura y eliminación en fábricas, canalizaciones, conjuntos de datos y servicios vinculados. Datadog utiliza solo los permisos de lectura y consulta. Defina el contexto de la asignación en fábricas individuales, en lugar de en toda la suscripción, para limitar lo que cubre el rol.

{{% /tab %}}
{{< /tabs >}}

## Configure la integración {#configure-the-integration}

1. Navegue a [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][3].
2. Haga clic en {{< ui >}}Configure{{< /ui >}} junto a Azure Data Factory.

   {{< img src="data_observability/azure_data_factory/settings-integrations.png" alt="Entrada de Azure Data Factory en la página Integrations de la configuración de Data Observability, expandida para mostrar una cuenta conectada" style="width:100%;" >}}

3. Seleccione la App Registration que tiene acceso a las suscripciones que alojan sus fábricas de datos.

   {{< img src="data_observability/azure_data_factory/app-registration-selection.png" alt="Paso de selección de App Registration que muestra el ID de cliente, el inquilino y el número de suscripciones disponibles para cada registro" style="width:100%;" >}}

4. Seleccione las suscripciones que desea monitorear y luego haga clic en {{< ui >}}Save{{< /ui >}}.

   {{< img src="data_observability/azure_data_factory/subscription-selection.png" alt="Paso de selección de suscripción con una casilla de verificación para cada suscripción disponible en la App Registration" style="width:100%;" >}}

Datadog monitorea cada fábrica de datos en las suscripciones que seleccione.

## Lo que recopila Datadog {#what-datadog-collects}

Después de la configuración, Datadog recopila nuevas ejecuciones de canalizaciones y actividades cada pocos minutos. Las ejecuciones de una canalización que cree después de la configuración se recopilan con la misma frecuencia.

Para cada ejecución de canalización, Datadog informa:

- La ejecución de la canalización y cada una de sus ejecuciones de actividad, con hora de inicio, hora de finalización y duración.
- El estado de la ejecución y el mensaje de error para las ejecuciones fallidas.
- El activador que inició la ejecución.
- Una etiqueta `env` configurada con el nombre de la fábrica de datos.
- Las anotaciones en la canalización y las propiedades de usuario en cada actividad, como etiquetas. Las etiquetas que configure en Data Factory están disponibles para filtrar y agrupar en Datadog.

## Linaje de conjuntos de datos {#dataset-lineage}

Datadog deriva el linaje de conjuntos de datos de las actividades en cada ejecución de canalización, utilizando los valores de tiempo de ejecución de los conjuntos de datos y los servicios vinculados que la actividad resolvió. Debido a que el linaje proviene de la ejecución y no de la definición de la canalización, los conjuntos de datos parametrizados se resuelven en los activos que cada ejecución tocó.

Para las actividades que mueven datos, como una copia, Datadog informa los conjuntos de datos de fuente y destino. Para las actividades que ejecutan SQL, Datadog informa las tablas que la instrucción leyó y escribió.

Datadog resuelve conjuntos de datos en los principales conectores de almacenes de datos, bases de datos y almacenamiento de objetos, incluidos:

- Snowflake
- Google BigQuery
- Amazon Redshift
- SQL Server y Azure SQL
- Azure Databricks Delta Lake
- Amazon S3
- Azure Blob Storage
- Azure Data Lake Storage

Los activos se resuelven en las mismas entidades que reportan otras integraciones de Data Observability de Datadog, por lo que el linaje se conecta a través de sus plataformas de datos.

Las actividades para las cuales Datadog no puede resolver conjuntos de datos aparecen como ejecuciones de trabajo sin linaje de conjuntos de datos.

Para ver el linaje de una canalización, abra [Lineage][4] y centre el gráfico en la canalización. El gráfico muestra las tablas que la canalización leyó aguas arriba y las tablas en las que escribió aguas abajo.

{{< img src="data_observability/azure_data_factory/adf-lineage-graph.png" alt="El gráfico de Lineage, centrado en una canalización de Azure Data Factory, con la tabla que lee a la izquierda y las tres tablas en las que escribe a la derecha" style="width:100%;" >}}

## Validar {#validate}

Abra [Data Observability: Jobs Monitoring][1] y configure el selector de tipo de trabajo en {{< ui >}}ADF Pipelines{{< /ui >}}. Sus canalizaciones aparecen con sus recuentos de ejecución, tasas de error y duraciones, etiquetadas con el nombre de su fábrica de datos.

{{< img src="data_observability/azure_data_factory/adf-pipelines-jobs-list.png" alt="Descripción general de Data Observability Jobs Monitoring filtrada por ADF Pipelines, que enumera las canalizaciones con sus monitores, último estado, duración y tasa de error" style="width:100%;" >}}

Haga clic en una canalización para ver cómo se desempeñó en las ejecuciones y, luego, haga clic en una ejecución para abrirla. El gráfico de llama muestra la ejecución de la canalización con cada una de sus actividades anidadas debajo, para que pueda ver qué actividad tomó más tiempo. La pestaña {{< ui >}}Overview{{< /ui >}} enumera los metadatos de la ejecución, incluido el activador que la inició y, para las ejecuciones fallidas, el mensaje de error.

{{< img src="data_observability/azure_data_factory/adf-pipeline-run.png" alt="Gráfico de llama de una ejecución individual de una canalización de Azure Data Factory, que muestra el span de pipeline con sus tramos de actividad anidados debajo y la pestaña Overview del tramo, que enumera el activador que inició la ejecución" style="width:100%;" >}}

## Solución de problemas {#troubleshooting}

### No aparecen ejecuciones, pero se enumeran las canalizaciones {#no-runs-appear-but-pipelines-are-listed}

Datadog puede leer los metadatos de su factoría, pero no su historial de ejecución. Confirme que la App Registration tenga los tres `action` permisos descritos en [Agregar los permisos de Azure necesarios](#add-required-azure-permissions). Las asignaciones de roles pueden tardar unos minutos en surtir efecto.

### No aparece nada en absoluto {#nothing-appears-at-all}

Confirme que las suscripciones que alojan sus fábricas de datos estén seleccionadas en la configuración de integración y que el App Registration que seleccionó tenga acceso a ellas. La página Data Observability Settings informa sobre errores de conexión y advertencias en la cuenta.

### Los Pipelines aparecen sin linaje de conjuntos de datos {#pipelines-appear-without-dataset-lineage}

No todas las actividades contienen la información que Datadog necesita para resolver los conjuntos de datos que leyó y escribió. Consulte [Linaje de conjuntos de datos](#dataset-lineage) para saber qué resuelve Datadog. Los Pipelines creados a partir de actividades que Datadog no puede resolver aparecen como ejecuciones de trabajo sin aristas de linaje.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /es/integrations/azure/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /es/data_observability/lineage/