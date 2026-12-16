---
aliases:
- /es/logs/log_configuration/archive_search/
description: Busque y analice al instante registros de archivos a largo plazo sin
  necesidad de reindexarlos.
further_reading:
- link: /logs/explorer/
  tag: Documentación
  text: Explore registros en Datadog
- link: /logs/log_configuration/archives/
  tag: Documentación
  text: Configure Log Archives
- link: /logs/indexes/
  tag: Documentación
  text: Administre la retención y la indexación de registros
title: Archive Search
---
## Descripción general {#overview}

Archive Search le permite consultar registros directamente desde archivos de almacenamiento de objetos a largo plazo, sin necesidad de rehidratarlos de antemano. Utilice Archive Search para **acceder inmediatamente a los registros archivados**, para investigaciones, auditorías o resolución de problemas más allá de su período de retención de indexación.

Archive Search difiere de la rehidratación al transmitir los resultados en tiempo real a medida que se escanean los datos, en lugar de ejecutarse como un trabajo por lotes en segundo plano. Es más rentable y más rápido: solo se cobra por el escaneo, y los primeros 100 000 registros se conservan temporalmente sin costo.

Cuando inicia una búsqueda:

* Los registros se transmiten a una página de resultados dedicada.
* Se conservan hasta **100 000 registros** durante **24 horas**.
* Opcionalmente, puede **rehidratar los resultados** antes o después de la búsqueda para conservarlos durante más tiempo y hacer que estén disponibles en todo Datadog.

Esta función admite registros archivados a través de:

- [Archivos de Datadog Log Management][1]
- [Archivos de Observability Pipelines][2]

### Casos de uso típicos {#typical-use-cases}

Archive Search es ideal cuando necesita consultar registros almacenados en un archivo externo.
Los casos de uso comunes incluyen:

- **Investigaciones de incidentes:** Recupere registros vinculados a un `transaction_id`, `user_id` o `session_id` que queden fuera de su retención de indexación.<br>
  *Ejemplo: Consulte registros de hace tres semanas utilizando un `user_id` específico, incluso si su retención indexada es de solo 15 días.*

- **Análisis de seguridad:** Examine los registros archivados para investigar intentos de inicio de sesión u otra actividad por IP o usuario.<br>
  *Ejemplo: Recupere todos los intentos de inicio de sesión desde una dirección IP específica durante los últimos 12 meses.*

- **Apoyo para el cumplimiento normativo y las auditorías:** Acceda a registros archivados de clientes o de facturación para auditorías sin volver a indexar permanentemente grandes volúmenes de datos.<br>
  *Ejemplo: Consulte los registros relacionados con facturas (`customer_id:12345`, `service:billing`) de los últimos 18 meses para una auditoría fiscal.*

## Requisitos previos {#prerequisites}

Antes de usar Archive Search:

1. Configure un archivo externo (Amazon S3, Azure Storage o Google Cloud Storage). Consulte [Log Archives][3]. Para Observability Pipelines, consulte [Archivos de Observability Pipelines][11] en su lugar.
1. Asegúrese de que Datadog tenga permiso para leer desde el archivo, consulte [Permisos específicos de la nube](#cloud-specific-permissions).
   * **Amazon S3:** Delegación de roles de IAM
   * **Azure Storage:** Azure AD con el rol *Storage Blob Data Contributor*
   * **Google Cloud Storage:** Cuenta de servicio con el rol *Storage Object Viewer*

### Permisos {#permissions}

Dos permisos controlan el acceso a Archive Search. Ambos son globales, y los usuarios también necesitan el permiso **`logs_read_archives`** para cada archivo que busquen.

| Permiso | Search mode | Search & Rehydration mode |
|---|---|---|
| **`logs_archive_search`** | ✅ | ❌ |
| **`logs_write_historical_view`** | ✅ | ✅ |

- **`logs_archive_search`**: Permite ejecutar Archive Search solo en **Search mode**. Los resultados se transmiten en tiempo real y se conservan durante 24 horas. La opción **Rehydrate** no está disponible con este permiso.
- **`logs_write_historical_view`**: Permite ejecutar Archive Search tanto en el modo **Search** como en el modo **Search & Rehydration**.

Los resultados de Archive Search son visibles para todos los usuarios de su organización que tengan acceso a la función Archive Search. Sin embargo, las **consultas de restricción**, como los filtros de seguridad de registros y las restricciones de datos configuradas en Datadog, siguen aplicándose en la página de resultados y afectan a todos los usuarios. Esto significa que cada usuario solo puede ver los registros que está autorizado a ver según los permisos y filtros de toda la organización.

Para obtener más información sobre los controles de acceso y la seguridad de los registros, consulte [Cómo configurar RBAC para registros][6].

## Iniciar una búsqueda {#launching-a-search}

1. Vaya a [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Archive Search{{< /ui >}} > {{< ui >}}New Search{{< /ui >}}][4].
2. Seleccione un archivo y un rango de tiempo.
3. Ingrese una consulta, como `user_id:abc123`.
4. (Opcional) Cambie el nombre de la búsqueda.
5. En {{< ui >}}Mode{{< /ui >}}, elija el tipo de búsqueda que desea realizar.
   - Elija {{< ui >}}Search{{< /ui >}} para recuperar resultados en tiempo real, con hasta 100 000 registros retenidos durante 24 horas.
   - Elija {{< ui >}}Search & Rehydration{{< /ui >}} para rehidratar los resultados y obtener acceso completo a la plataforma y una retención personalizada.
6. Haga clic en {{< ui >}}Search{{< /ui >}}.

Los registros se transmiten a la página de resultados en tiempo real. Una barra de progreso muestra el estado del escaneo y puede cancelar la búsqueda en cualquier momento.

## Vista previa de la consulta {#query-preview}

Cuando realiza una búsqueda, Datadog descarga una pequeña muestra (hasta 1 000 registros) del archivo y el rango de tiempo seleccionados.
Utilice esta vista previa para verificar la sintaxis de la consulta, inspeccionar la estructura de los registros y ajustar los filtros.

**Nota**: Es posible que la muestra de vista previa no incluya registros que coincidan con su consulta. Es solo para validación y exploración.

## Ver y retener resultados {#view-and-retain-results}

De forma predeterminada, solo se le cobra por el escaneo. Los primeros 100 000 registros se almacenan temporalmente (24 horas) sin costo y se puede acceder a ellos directamente desde la página de resultados de Archive Search, donde puede hacer clic en cualquier registro para ver todos sus detalles y su contexto. Después de 24 horas, los resultados caducan automáticamente.

Para retener más datos o acceder a registros en otros productos de Datadog, elija una de las siguientes opciones:

- **Rehidratar antes de iniciar**:
  Retenga más de 100 000 registros, establezca un periodo de retención personalizado (por ejemplo, 7, 15 o 30 días) y acceda a los resultados en toda la plataforma de inmediato.
- **Rehidratar después de finalizar**:
  Durante el periodo de 24 horas, puede rehidratar los resultados para extender la retención y hacer que estén disponibles en Log Explorer, Dashboards y Notebooks.

Cuando rehidrata los resultados, puede almacenarlos en Standard Indexing o, si su organización utiliza [Flex Logs][10], en el almacenamiento Flex.

## Analizar resultados {#analyze-results}

Después de iniciar una búsqueda, los registros se transmiten a la página {{< ui >}}Archive Search Results{{< /ui >}}. Desde esta página, puede usar filtros para limitar los resultados y abrir detalles de registros específicos para investigar problemas.

### Limitaciones {#limitations}

Aunque Archive Search proporciona acceso a registros archivados, tiene capacidades analíticas limitadas en comparación con los registros indexados:

- **Sin agregaciones ni análisis**: No puede ejecutar agregaciones, crear visualizaciones ni realizar análisis avanzados directamente en los resultados de Archive Search.
- **Solo en la página de resultados**: Los resultados de Archive Search solo están disponibles en la página de resultados dedicada y no se pueden consultar desde otras partes de la plataforma Datadog (como Dashboards, Notebooks o Log Explorer).

Para habilitar el análisis completo y la visibilidad en toda la plataforma, debe rehidratar los resultados de la búsqueda (ya sea antes de iniciarla o dentro de las 24 horas posteriores a su finalización). Una vez rehidratados, sus registros estarán disponibles en todos los productos de Datadog con capacidades completas de agregación, visualización y análisis.

## Administrar búsquedas {#manage-searches}

<!-- {{< img src="path/to/your/image-name-here.png" alt="Descripción de su imagen" style="width:100%;" >}} -->

Desde [{{< ui >}}Archive Search list view{{< /ui >}}][5], usted puede:

- **Cancelar** una búsqueda en ejecución: conserva los registros ya recuperados.
- **Duplicar** una búsqueda: abre el formulario de creación de Archive Search con los mismos parámetros para repetir búsquedas de manera eficiente.

## Rendimiento y optimización de la búsqueda {#search-performance-and-optimization}

Archive Search escanea los archivos de registro archivados dentro del intervalo de tiempo seleccionado. **Volumen de escaneo** se refiere al tamaño total de los archivos leídos durante una consulta. Los grandes volúmenes de escaneo pueden aumentar tanto el tiempo de búsqueda como los costos de salida de la nube.

Para optimizar el rendimiento y reducir los costos:
* **Reduzca el intervalo de tiempo:** Limite su búsqueda a la ventana más pequeña posible.
* **Establezca límites de escaneo:** Los administradores con permisos `Logs Write Archives` pueden establecer un tamaño máximo de escaneo por archivo en {{< ui >}}Settings{{< /ui >}}.
* **Utilice atributos de partición:** La forma más eficaz de acelerar las búsquedas en datos de baja cardinalidad como `service`, `env` o `status`. Datadog omite particiones completas que no coinciden con su consulta. Hasta 2 por archivo.
* **Utilice atributos de búsqueda:** La forma más eficaz de acelerar las búsquedas en datos de alta cardinalidad como `trace_id` o `user_id`. Hasta 2 por archivo.
* **Utilice la compresión zstd:** Los archivos utilizan compresión zstd de forma predeterminada, lo que reduce el volumen de escaneo y los costos de salida de la nube en comparación con gzip. Si su archivo utiliza gzip, consulte [Log Archives][9] para cambiar a zstd.

**Nota**: Solo los registros archivados después de configurar los atributos de partición o búsqueda se benefician de las búsquedas aceleradas. Los registros archivados antes de esta configuración no se ven afectados.


### Acelere las búsquedas con atributos de partición {#accelerate-searches-with-partition-attributes}

Puede configurar **atributos de partición** en sus archivos para agrupar registros por valores de campo de baja cardinalidad en el momento de la escritura. Utilice atributos como `service`, `source`, `env` o `status`.

Los registros que comparten los mismos valores de partición se ubican conjuntamente en el almacenamiento. Cuando realiza una búsqueda, Datadog evalúa su consulta con respecto a los metadatos de la partición y omite las particiones que no coinciden, lo que reduce el total de datos escaneados.

Para configurar esto, consulte la documentación de [Log Archives][8].

### Acelere las búsquedas con atributos de búsqueda {#accelerate-searches-with-lookup-attributes}

Puede configurar **atributos de búsqueda** en sus archivos para omitir bloques de datos irrelevantes en su bucket de almacenamiento. Por ejemplo, si configura `trace_id` o `user_id`, reduce significativamente el volumen de datos escaneados y disminuye los cargos por transferencia de salida de su proveedor de nube.

Para configurar esto, consulte la documentación de [Log Archives][7].

### Atributos de partición frente a atributos de búsqueda {#partition-vs-lookup-attributes}

| | Partición | Búsqueda |
|---|---|---|
| Cardinalidad | Baja (decenas a cientos) | Alta (millones de valores) |
| Atributos típicos | `service`, `source`, `env`, `status` | `trace_id`, `container_id`, `user_id`, `transaction_id` |
| Cómo ayuda | Excluye particiones completas del escaneo | Identifica entradas de registro individuales |
| Ideal para | Filtrado amplio por entorno/servicio | Investigaciones ad hoc sobre identificadores específicos |

Para obtener el máximo rendimiento de búsqueda, combine ambos: los atributos de partición reducen el contexto de búsqueda a los segmentos de datos relevantes, mientras que los atributos de búsqueda le permiten encontrar registros específicos dentro de esos segmentos al instante.

### Límite predeterminado para la rehidratación de resultados {#default-limit-for-rehydration-of-results}

Los administradores con el permiso `Logs Write Archives` pueden configurar controles predeterminados para garantizar un uso eficiente de {{< ui >}}Archive Search{{< /ui >}} en todos los equipos. Haga clic en {{< ui >}}Settings{{< /ui >}} para configurar:

- {{< ui >}}Default Rehydration volume limit{{< /ui >}}: Defina el número predeterminado de registros (en millones) que se pueden rehidratar por Archive Search en modo {{< ui >}}Search & Rehydration{{< /ui >}}. Si se alcanza el límite, Archive Search se detiene automáticamente, pero los registros ya rehidratados permanecen accesibles. Los administradores también pueden permitir que este límite se anule durante la creación de Archive Search.

- {{< ui >}}Rehydration retention periods{{< /ui >}}: Elija qué períodos de retención están disponibles al rehidratar resultados. Solo las duraciones seleccionadas (por ejemplo, 3, 7, 15, 30, 45, 60, 90 o 180 días) aparecen en el menú desplegable al seleccionar cuánto tiempo deben permanecer los registros buscables en Datadog.

Cuando Archive Search en modo {{< ui >}}Search & Rehydration{{< /ui >}} alcanza el límite de volumen, su estado cambia a {{< ui >}}Limit reached{{< /ui >}}, lo que indica que no se rehidrataron todos los registros que coinciden con su consulta y rango de tiempo. Para rehidratar los registros restantes, ejecute una nueva Archive Search con un límite de volumen más alto o con una consulta o un rango de tiempo más restringidos.

## Permisos específicos de la nube {#cloud-specific-permissions}

Datadog requiere el permiso para leer sus archivos para buscar contenido en ellos. Este permiso puede cambiarse en cualquier momento.

{{< tabs >}}
{{% tab "Amazon S3" %}}

Para rehidratar eventos de registro de sus archivos, Datadog utiliza el rol de IAM en su cuenta de AWS que configuró para [su integración de AWS][1]. Si aún no ha creado ese rol, [siga estos pasos para hacerlo][2]. Para permitir que ese rol rehidrate eventos de registro desde sus archivos, agregue la siguiente declaración de permiso a sus políticas de IAM. Asegúrese de editar los nombres de los buckets y, si lo desea, especifique las rutas que contienen sus archivos de registro.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DatadogUploadAndRehydrateLogArchives",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1_/_MY_OPTIONAL_BUCKET_PATH_1>/*",
        "arn:aws:s3:::<MY_BUCKET_NAME_2_/_MY_OPTIONAL_BUCKET_PATH_2>/*"
      ]
    },
    {
      "Sid": "DatadogRehydrateLogArchivesListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1>",
        "arn:aws:s3:::<MY_BUCKET_NAME_2>"
      ]
    }
  ]
}
```

### Agregue la delegación de roles a los archivos S3 {#adding-role-delegation-to-s3-archives}

Datadog solo admite la búsqueda desde archivos que se han configurado para usar la delegación de roles para otorgar acceso. Después de haber modificado su rol de IAM de Datadog para incluir la política de IAM anterior, asegúrese de que cada archivo en su [página de configuración de archivos][3] tenga la combinación correcta de cuenta de AWS + rol.

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: /es/integrations/amazon-web-services/#aws-iam-permissions
[3]: https://app.datadoghq.com/logs/pipelines/archives
{{% /tab %}}

{{% tab "Almacenamiento de Azure" %}}

Datadog utiliza un grupo de Azure AD con el rol Storage Blob Data Contributor, cuyo alcance se limita a la cuenta de almacenamiento de sus archivos, para buscar eventos de registro. Puede otorgar este rol a su cuenta de servicio de Datadog desde la página de Access Control (IAM) de su cuenta de almacenamiento [asignando el rol de Colaborador de datos de blobs de almacenamiento a su aplicación de integración de Datadog][1].

[1]: /es/logs/archives/?tab=azurestorage#create-and-configure-a-storage-bucket
{{% /tab %}}

{{% tab "Almacenamiento de Google Cloud" %}}

Para buscar eventos de registro en sus archivos, Datadog utiliza una cuenta de servicio con el rol Storage Object Viewer. Puede otorgar este rol a su cuenta de servicio de Datadog desde la [página de administración de IAM de Google Cloud][1] editando los permisos de la cuenta de servicio, agregando otro rol y luego seleccionando {{< ui >}}Storage{{< /ui >}} > {{< ui >}}Storage Object Viewer{{< /ui >}}.

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/logs/log_configuration/archives/?tab=awss3
[2]: /es/observability_pipelines/destinations/datadog_archives/?tab=docker
[3]: /es/logs/log_configuration/archives/?tab=awss3
[4]: https://app.datadoghq.com/logs/archive-search/new
[5]: https://app.datadoghq.com/logs/archive-search/
[6]: /es/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[7]: /es/logs/log_configuration/archives/?tab=awss3#archive-lookup-attribute
[8]: /es/logs/log_configuration/archives/?tab=awss3#archive-partition-attribute
[9]: /es/logs/log_configuration/archives/?tab=awss3#compression
[10]: /es/logs/log_configuration/flex_logs/
[11]: /es/logs/log_configuration/archives/#observability-pipelines-archives