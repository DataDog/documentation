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
title: Alibaba Cloud
---
## Requisitos previos {#prerequisites}

Antes de configurar Cloud Cost Management para Alibaba Cloud, asegúrese de tener:

- Una cuenta de Alibaba Cloud en el sitio internacional

## Configuración {#setup}

### Configurar la integración de Alibaba Cloud {#configure-the-alibaba-cloud-integration}
Navegue a [Configuración del proveedor en la página de costos de la nube][1], agregue una cuenta de Alibaba Cloud y siga los pasos para configurar la integración de Alibaba Cloud.

### Suscribirse a las facturas FOCUS en Alibaba Cloud {#subscribe-to-focus-bills-in-alibaba-cloud}
Suscríbase a los informes de costos en formato FinOps Open Cost and Usage Specification (FOCUS), entregados en un bucket de Object Storage Service (OSS):

1. Cree un bucket de OSS para recibir los informes de costos, o utilice uno existente.
2. En la consola **Expenses and Costs**, vaya a **Bills > Bill Subscription** y haga clic en **Create Bill Subscription**.
3. Seleccione el formato FOCUS y todos los campos de suscripción disponibles, y seleccione su bucket de OSS como destino.
4. Si esta es su primera suscripción a OSS, haga clic en **Authorize** para otorgar acceso al servicio.

Alibaba Cloud regenera diariamente el informe de costos del mes actual y lo finaliza el día 3 del mes siguiente a las 12:00. Los costos se facturan en USD en el sitio internacional.

### Habilitar Cloud Cost Management {#enable-cloud-cost-management}
En el mosaico de integración de Alibaba Cloud, habilite el interruptor para Cloud Cost Management y proporcione:
- El nombre del bucket de OSS, la región y la ruta de prefijo donde se entregan los informes de costos FOCUS
- El par de AccessKey de un usuario de Resource Access Management (RAM) con la política `ReadOnlyAccess` adjunta

### Datos históricos {#historical-data}

Datadog ingiere automáticamente hasta 12 meses de datos de costos históricos disponibles de sus informes de costos FOCUS.

## Tipos de costo {#cost-types}
Puede visualizar sus datos ingeridos utilizando los siguientes tipos de costo:

| Tipo de costo                                       | Descripción |
|-------------------------------------------------| ----------------------------------|
| `alibaba_cloud.cost.amortized`                            | Costo total de los recursos asignados en el momento del uso durante un intervalo. Los costos incluyen todos los descuentos aplicables. |
| `alibaba_cloud.cost.ondemand`                             | Costo público total bajo demanda de los recursos durante un intervalo, antes de que se apliquen los descuentos públicos y privados. |
| `alibaba_cloud.usage`                                    | Cantidad de uso de los recursos durante un intervalo. |

### Etiquetas predeterminadas {#out-of-the-box-tags}
Datadog añade etiquetas predeterminadas a los datos de costos ingeridos para ayudarle a desglosar y asignar mejor sus costos. Estas etiquetas se derivan de sus informes de costos FOCUS y le ayudan a descubrir y comprender los datos de costos.

Las siguientes etiquetas predeterminadas están disponibles para filtrar y agrupar datos:

| Nombre de la etiqueta                         | Descripción de la etiqueta       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | El identificador asignado a una cuenta de facturación por el proveedor.|
| `billingaccountname`          | El nombre para mostrar asignado a una cuenta de facturación.|
| `billingcurrency`            | Un identificador que representa la moneda en la que se facturó un cargo por recursos o servicios.|
| `chargecategory`              | El tipo de cargo de nivel superior en una fila de facturación.|
| `chargedescription`                | Un resumen autónomo que explica el propósito y el precio de un cargo.|
| `chargefrequency`  | Una indicación de la frecuencia con la que se produce un cargo, lo que ayuda a identificar si es recurrente y a pronosticar cargos futuros.|
| `chargesubcategory`| Representa la clasificación de nivel inferior de un cargo según cómo se factura.|
| `commitmentdiscountcategory`| Indica si el descuento por compromiso se basa en la cantidad de uso o en el costo (gasto).|
| `commitmentdiscountid`| El identificador que el proveedor asigna a un descuento por compromiso.|
| `commitmentdiscountname`| El nombre para mostrar asignado a un descuento por compromiso.|
| `commitmentdiscounttype`| Un nombre asignado por el proveedor para identificar el tipo de descuento por compromiso aplicado.|
| `invoiceissuer` | La entidad responsable de facturar los recursos o servicios consumidos.|
| `pricingcategory` | Describe el modelo de precios utilizado para un cargo en el momento del uso o la compra.|
| `pricingunit` | Unidad de medida especificada por el proveedor para determinar los precios unitarios, que indica cómo aplica tarifas al uso medido y a las cantidades compradas después de aplicar reglas de precios como los precios por bloques.|
| `providername` | El nombre de la entidad que puso los recursos o servicios a disposición para su compra.|
| `publishername` | El nombre de la entidad que produce los recursos o servicios que se compraron.|
| `region` | Un nombre para mostrar asignado por el proveedor para un área geográfica aislada donde se aprovisiona un recurso o se presta un servicio.|
| `resourceid` | Un identificador asignado a un recurso por el proveedor.|
| `resourcename` | Un nombre para mostrar asignado a un recurso.|
| `resourcetype` | Describe el tipo de recurso al que se aplica el cargo.|
| `servicecategory` | La clasificación de nivel más alto de un servicio según su función principal.|
| `servicename` | Una oferta que se puede comprar a un proveedor (por ejemplo, máquina virtual en la nube, base de datos SaaS o servicios profesionales de un integrador de sistemas).|
| `skuid` | Un identificador único especificado por el proveedor que representa un SKU específico.|
| `subaccountid` | Un identificador asignado a una agrupación de recursos o servicios, utilizado a menudo para gestionar el acceso, el costo o ambos.|
| `subaccountname` | Un nombre asignado a una agrupación de recursos o servicios para gestionar el acceso, el costo o ambos.|
| `usageunit` | Una unidad de medida especificada por el proveedor que indica cómo aplica tarifas al uso medido y a las cantidades compradas.|
| `x_instanceid` | El identificador de instancia para el recurso asociado con el cargo.|

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup