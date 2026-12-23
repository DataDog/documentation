---
aliases:
- /es/cloud_cost_management/oracle/
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: Documentación
  text: Obtenga información sobre su factura de AWS
- link: /cloud_cost_management/azure
  tag: Documentación
  text: Obtenga información sobre su factura de Azure
- link: /cloud_cost_management/setup/google_cloud
  tag: Documentación
  text: Obtenga información sobre su factura de Google Cloud
- link: https://www.datadoghq.com/blog/monitor-oracle-ai-database-across-clouds/
  tag: Blog
  text: Monitoree Oracle AI Database en todas las nubes con Datadog
title: Oracle
---
## Descripción general {#overview}

Para configurar Cloud Cost Management para Oracle Cloud Infrastructure (OCI) en Datadog, debe:
1. Tener una tenencia de OCI
2. Tener la [integración de OCI][1] instalada en Datadog

## Configuración {#setup}

### Configurar la integración de OCI {#configure-the-oci-integration}
Navegue a [Setup & Configuration][2], añada una cuenta de OCI y siga los pasos para configurar la integración de OCI para su tenencia principal.

**Nota**: Si la integración de OCI se creó sin el método QuickStart, entonces debe seguir la [documentación][3] para la migración a QuickStart.

### Habilitar Cloud Cost Management {#enable-cloud-cost-management}
Una vez creada la integración, habilite el interruptor para Cloud Cost Management.

{{< img src="cloud_cost/oci/oci_ccm_enablement.png" alt="Interruptor para habilitar Cloud Cost Management" style="width:100%;" >}}

### Obtención de datos históricos {#getting-historical-data}

Oracle Cloud Infrastructure conserva los informes de costos durante 1 año. Cuando habilita Cloud Cost Management, Datadog ingiere automáticamente hasta 15 meses de datos históricos de costos disponibles de estos informes conservados (hasta 1 año según la retención de Oracle).

Oracle no proporciona un proceso para incorporar datos históricos adicionales más allá de los que ya se conservan en los informes de costos.

## Tipos de costo {#cost-types}
Puede visualizar sus datos ingeridos utilizando los siguientes tipos de costo:

| Tipo de costo                                       | Descripción |
|-------------------------------------------------| ----------------------------------|
| `oci.cost.amortized`                            | Costo total de los recursos asignados en el momento del uso durante un intervalo. Los costos incluyen todos los descuentos aplicables. |
| `oci.cost.ondemand`                             | Costo total de los recursos a precios públicos bajo demanda antes de aplicar los descuentos públicos y privados durante un intervalo. |

### Etiquetas predeterminadas {#out-of-the-box-tags}
Datadog añade etiquetas predeterminadas a los datos de costos ingeridos y le ayuda a desglosar y asignar mejor sus costos. Estas etiquetas se derivan de su [exportación de costos de FOCUS][4] y facilitan el descubrimiento y la comprensión de los datos de costos.

Las siguientes etiquetas predeterminadas están disponibles para filtrar y agrupar datos:

| Nombre de la etiqueta                         | Descripción de la etiqueta       |
| ---------------------------- | ----------------- |
| `availabilityzone`             | Un identificador asignado por el proveedor para un área físicamente separada y aislada dentro de una región que proporciona alta disponibilidad y tolerancia a fallas.|
| `billingaccountid`           | El identificador asignado a una cuenta de facturación por parte del proveedor.|
| `billingaccountname`          | El nombre para mostrar asignado a una cuenta de facturación.|
| `billingcurrency`            | Un identificador que representa la moneda en la que se facturó un cargo por recursos o servicios.|
| `chargecategory`              | El tipo de cargo de nivel superior en una fila de facturación.|
| `chargedescription`                | Un resumen autónomo que explica el propósito y el precio de un cargo.|
| `chargefrequency`  | Una indicación de la frecuencia con la que ocurre un cargo, lo que ayuda a identificar si es recurrente y a pronosticar cargos futuros.|
| `chargesubcategory`| Representa la clasificación de un cargo en un subnivel según la forma en que se factura.|
| `commitmentdiscountcategory`| Si el uso fue reservado pero no utilizado.|
| `commitmentdiscountid`| El identificador asignado a un descuento por compromiso por parte del proveedor.|
| `commitmentdiscountname`| El nombre para mostrar asignado a un descuento por compromiso.|
| `commitmentdiscounttype`| Un nombre asignado por el proveedor para identificar el tipo de descuento por compromiso aplicado.|
| `invoiceissuer` | La entidad responsable de facturar los recursos o servicios consumidos.|
| `pricingcategory` | Describe el modelo de precios utilizado para un cargo en el momento del uso o la compra.|
| `pricingunit` | Unidad de medida especificada por el proveedor para determinar los precios unitarios, que indica cómo el proveedor calcula el precio del uso medido y de las cantidades compradas después de aplicar reglas de precios, como los precios por bloque.|
| `providername` | El nombre de la entidad que puso los recursos o servicios a disposición para su compra.|
| `publishername` | El nombre de la entidad que produce los recursos o servicios que se compraron.|
| `region` | Un nombre para mostrar asignado por el proveedor para un área geográfica aislada donde se aprovisiona un recurso o se presta un servicio.|
| `resourceid` | Un identificador asignado a un recurso por el proveedor.|
| `resourcename` | Un nombre para mostrar asignado a un recurso.|
| `resourcetype` | Describe el tipo de recurso al que se aplica el cargo.|
| `servicecategory` | La clasificación de nivel más alto de un servicio basada en la función principal del servicio.|
| `servicename` | Una oferta que se puede comprar a un proveedor (por ejemplo, máquina virtual en la nube, base de datos SaaS, servicios profesionales de un integrador de sistemas).|
| `skuid` | Un identificador único especificado por el proveedor que representa un SKU específico.|
| `skupriceid` | Un identificador único especificado por el proveedor que representa un precio de SKU específico asociado con un recurso o servicio utilizado o comprado.|
| `subaccountid` | Un ID asignado a una agrupación de recursos o servicios, a menudo utilizado para gestionar el acceso y/o el costo.|
| `subaccountname` | Un nombre asignado a una agrupación de recursos o servicios, a menudo utilizado para gestionar el acceso y/o el costo.|
| `usageunit` | Una unidad de medida especificada por el proveedor que indica cómo este calcula los cargos por el uso medido y las cantidades adquiridas.|


#### Correlación de costos y observabilidad {#cost-and-observability-correlation}

Ver los costos en el contexto de los datos de observabilidad es importante para entender cómo los cambios en la infraestructura afectan los costos, identificar por qué cambian y optimizar la infraestructura tanto en términos de costos como de rendimiento.

Datadog actualiza las etiquetas de identificación de recursos en los datos de costos para los principales productos de OCI a fin de simplificar la correlación de las métricas de observabilidad y costos. Por ejemplo, para ver el costo y la utilización de cada instancia de Compute, puede crear una tabla con `oci.cost.amortized`, `oci.computeagent.cpu_utilization` y `oci.computeagent.memory_utilization` (o cualquier otra métrica de Compute) y agrupar por `host`. Para ver el uso y los costos de Object Storage lado a lado, puede graficar `oci.objectstorage.stored_bytes` y `oci.cost.amortized` agrupados por `name`.

Las siguientes etiquetas predeterminadas están disponibles:
| Producto de OCI        | Etiqueta(s)                        |
| -------------------| ----------------------------- |
| Compute            | `host`                        |
| Object Storage     | `name`                        |

Además, Datadog proporciona las siguientes etiquetas que se pueden usar con muchas métricas de observabilidad. Por ejemplo, para ver el costo y la duración de ejecución de OCI Functions para cada compartimento, puede crear una tabla con `oci.cost.amortized` y `oci.faas.function_execution_duration`, y agrupar los datos por `compartment_id`.
| Nombre de la etiqueta                         | Descripción de la etiqueta       |
| ---------------------------- | ----------------- |
| `compartment_id`             | El identificador (OCID) del compartimento.|
| `compartment_name`           | El nombre del compartimento.|
| `tenancy_ocid`          | El identificador (OCID) de la tenencia de OCI.|
| `tenancy_name`            | El nombre de la tenencia de OCI.|
| `resource_id`              | Un identificador asignado a un recurso por el proveedor.|
| `resource_type`                | Describe el tipo de recurso al que se aplica el cargo.|
| `dd_resource_key`  | El Canonical Cloud Resource Identifier (CCRID) del recurso. Igual que el OCID para OCI.|

### Asignación de costos de contenedores {#container-cost-allocation}
La asignación de costos de contenedores no está disponible para OCI. Consulte [Asignación de costos de contenedores][5] para obtener más detalles.

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/cost/setup
[3]: /es/integrations/oracle-cloud-infrastructure/?tab=createvcnrecommended#oci-integration-manual-to-quickstart-migration
[4]: https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/costusagereportsoverview.htm
[5]: /es/cloud_cost_management/allocation/container_cost_allocation/