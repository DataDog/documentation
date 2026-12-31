---
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: Documentación
  text: Obtenga información sobre su factura de AWS
- link: /cloud_cost_management/setup/azure
  tag: Documentación
  text: Obtenga información sobre su factura de Azure
- link: /cloud_cost_management/setup/google_cloud
  tag: Documentación
  text: Obtenga información sobre su factura de Google Cloud
- link: /cloud_cost_management/setup/oracle
  tag: Documentación
  text: Obtenga información sobre su factura de Oracle
title: Nebius Cloud
---
## Requisitos previos {#prerequisites}

Antes de configurar Cloud Cost Management para Nebius Cloud, asegúrese de tener:

- Una cuenta de Nebius Cloud

## Configuración {#setup}

### Configure la integración de Nebius Cloud {#configure-the-nebius-cloud-integration}
Vaya a [Configuración del proveedor en la página de costos de la nube][1], agregue una cuenta de Nebius Cloud y siga los pasos para configurar la integración de Nebius Cloud.

### Configure una exportación de costos {#configure-a-cost-export}
En la consola de Nebius, navegue a **Billing > Export > Periodic Export** y cree una exportación en formato FinOps Open Cost and Usage Specification (FOCUS) a un bucket de Nebius Object Storage. Datadog lee los informes de costos exportados directamente desde este bucket.

### Habilite Cloud Cost Management {#enable-cloud-cost-management}
En el mosaico de integración de Nebius Cloud, active el interruptor para Cloud Cost Management y proporcione:
- El nombre del bucket de Object Storage, la región y la ruta de prefijo donde se exportan los informes de costos
- El par de claves de acceso para una cuenta de servicio con acceso de lectura al bucket

### Datos históricos {#historical-data}

Datadog ingiere automáticamente hasta 12 meses de datos de costos históricos disponibles de su exportación de costos de Nebius.

## Tipos de costo {#cost-types}
Puede visualizar sus datos ingeridos utilizando los siguientes tipos de costo:

| Tipo de costo                                       | Descripción |
|-------------------------------------------------| ----------------------------------|
| `nebius.cost.amortized`                            | Costo total de los recursos asignados en el momento del uso durante un intervalo. Los costos incluyen todos los descuentos aplicables. |
| `nebius.cost.ondemand`                             | Costo total de los recursos a tarifa pública bajo demanda durante un intervalo, antes de aplicar los descuentos públicos y privados. |
| `nebius.usage`                                    | Cantidad de uso de recursos durante un intervalo. |

### Etiquetas predeterminadas {#out-of-the-box-tags}
Datadog añade etiquetas predeterminadas a los datos de costos ingeridos para ayudarle a desglosar y asignar mejor sus costos. Estas etiquetas se derivan de su exportación de costos FOCUS y le ayudan a descubrir y comprender los datos de costos.

Las siguientes etiquetas predeterminadas están disponibles para filtrar y agrupar datos:

| Nombre de la etiqueta                         | Descripción de la etiqueta       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | El identificador asignado a una cuenta de facturación por el proveedor.|
| `billingaccountname`          | El nombre para mostrar asignado a una cuenta de facturación.|
| `billingcurrency`            | Un identificador que representa la moneda en la que se facturó un cargo por recursos o servicios.|
| `chargecategory`              | El tipo de cargo de nivel superior en una fila de facturación.|
| `chargedescription`                | Un resumen autónomo que explica el propósito y el precio de un cargo.|
| `chargefrequency`  | Una indicación de la frecuencia con la que se produce un cargo, lo que ayuda a identificar si es recurrente y a pronosticar cargos futuros.|
| `chargesubcategory`| Representa la clasificación de nivel inferior de un cargo según la forma en que se factura.|
| `commitmentdiscountcategory`| Indica si el descuento por compromiso se basa en la cantidad de uso o en el costo (gasto).|
| `commitmentdiscountid`| El identificador que el proveedor asigna a un descuento por compromiso.|
| `commitmentdiscountname`| El nombre para mostrar asignado a un descuento por compromiso.|
| `commitmentdiscounttype`| Un nombre asignado por el proveedor para identificar el tipo de descuento por compromiso aplicado.|
| `invoiceissuer` | La entidad responsable de facturar los recursos o servicios consumidos.|
| `pricingcategory` | Describe el modelo de precios utilizado para un cargo en el momento del uso o la compra.|
| `pricingunit` | Unidad de medida especificada por el proveedor para determinar los precios unitarios, que indica cómo el proveedor calcula el precio del uso medido y de las cantidades adquiridas después de aplicar reglas de precios, como los precios por bloque.|
| `providername` | El nombre de la entidad que puso los recursos o servicios a disposición para su compra.|
| `publishername` | El nombre de la entidad que produce los recursos o servicios que se compraron.|
| `region` | Un nombre para mostrar asignado por el proveedor para un área geográfica aislada donde se aprovisiona un recurso o se presta un servicio.|
| `resourceid` | Un identificador asignado a un recurso por el proveedor.|
| `resourcename` | Un nombre para mostrar asignado a un recurso.|
| `resourcetype` | Describe el tipo de recurso al que se aplica el cargo.|
| `servicecategory` | La clasificación de nivel más alto de un servicio según su función principal.|
| `servicename` | Una oferta que se puede comprar a un proveedor (por ejemplo, máquina virtual en la nube, base de datos SaaS o servicios profesionales de un integrador de sistemas).|
| `skuid` | Un identificador único especificado por el proveedor que representa un SKU específico.|
| `subaccountid` | Un ID asignado a una agrupación de recursos o servicios, utilizado a menudo para administrar el acceso, el costo o ambos.|
| `subaccountname` | Un nombre asignado a una agrupación de recursos o servicios para administrar el acceso, el costo o ambos.|
| `usageunit` | Una unidad de medida especificada por el proveedor, que indica cómo el proveedor calcula el precio del uso medido y de las cantidades adquiridas.|

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup