---
disable_toc: false
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Obtenga información sobre Cloud Cost Management
- link: https://www.datadoghq.com/blog/total-cost-of-service-ownership-ccm/
  tag: Blog
  text: Analice de forma rápida y exhaustiva los costos de la nube y SaaS detrás de
    sus servicios
- link: https://www.datadoghq.com/blog/datadog-costs/
  tag: Blog
  text: Comprenda y gestione su gasto en Datadog con los datos de costos de Datadog
    en Cloud Cost Management
title: Costos de Datadog
---
## Descripción general {#overview}

Los costos diarios de Datadog le brindan visibilidad del gasto diario en Datadog a través de paneles, notebooks, [monitores de costos][1], Cloud Cost Explorer, [informes][12], [presupuestos][11] y [anomalías][13], junto con los costos de proveedores de nube y los [costos de SaaS][2] de toda su organización.

Puede ver los costos diarios de Datadog en [Cloud Cost Management][3](CCM) y acceder a otras funciones relacionadas con los costos de Datadog, como [Cost Summary][5] y [Cost Chargebacks][6], en la [{{< ui >}}Plan & Usage{{< /ui >}} página][7].

No hay **cargos adicionales** por Datadog Costs, que está disponible tanto para clientes de CCM como para clientes que no son de CCM con un contrato directo a través de Datadog o un contrato de deducción de External Marketplace.

## Permisos requeridos {#required-permissions}

Ver los costos de Datadog en Cloud Cost Management requiere los permisos `billing_read` y `usage_read`: `billing_read` otorga acceso a los datos de costos de Datadog y `usage_read` otorga acceso a los datos de uso de Datadog. Este requisito se aplica en todas partes donde aparecen los datos de costos de Datadog, incluidos Cloud Cost Management, los paneles y los notebooks. El permiso `cloud_cost_management_read` otorga acceso a Cloud Cost Management y a los costos de sus proveedores de nube y SaaS, pero no otorga acceso a los datos de costos de Datadog por sí solo.

| Permiso | Descripción | Roles disponibles |
|------------|-------------|-----------------|
| `billing_read` | Acceso de lectura a la información de facturación. **Requerido, junto con `usage_read`, para ver los datos de costos de Datadog.** | • Datadog Admin |
| `usage_read` | Acceso de lectura a los datos de uso. **Requerido, junto con `billing_read`, para ver los datos de costos de Datadog.** | • Datadog Admin |

**Nota**: Un usuario con `cloud_cost_management_read` pero sin `billing_read` y `usage_read` puede usar Cloud Cost Management para sus proveedores de nube y SaaS, pero no puede ver los costos de Datadog. `cloud_cost_management_read` no es necesario para ver los costos de Datadog. Para dar a un usuario acceso a los datos de costos de Datadog, asígnele un rol que incluya los permisos `billing_read` y `usage_read`. Para obtener más información sobre la gestión de roles, consulte [Role Based Access Control][14].

## Disponibilidad de datos para suborganizaciones {#data-availability-to-sub-organizations}

Los datos diarios de costos de Datadog están disponibles para las suborganizaciones con la función [Sub Organization Cost Summary][10] habilitada. Para solicitar acceso, comuníquese con su representante de cuenta o con [Datadog Support][8].

## Visualice y desglose los costos {#visualize-and-break-down-costs}

Los costos en Cloud Cost Management pueden no coincidir con los costos estimados del mes a la fecha (MTD) en la [{{< ui >}}Plan & Usage{{< /ui >}} página][7] porque los costos de Plan & Usage son acumulativos y se prorratean mensualmente. Solo Cloud Cost Management proporciona cálculos de costos diarios.

Los datos de costos de Datadog tienen un retraso de datos esperado de 48 horas y están disponibles durante los últimos 15 meses. Los cargos de Datadog del mes anterior se finalizan alrededor del día 16 de cada mes. Antes de que se finalicen los costos, el interruptor {{< ui >}}Usage Charges Only: Enabled{{< /ui >}} representa solo los cargos estimados basados en el uso. Cuando se finalizan los cargos, el interruptor {{< ui >}}Usage Charges Only: Disabled{{< /ui >}} también incluye cualquier registro de ajuste. Estos ajustes se aplican al mes anterior y reflejan los montos de costos finalizados.

Los datos de costos se pueden usar en paneles y notebooks bajo la fuente de datos {{< ui >}}Cloud Cost{{< /ui >}}. Cree paneles para monitorear los costos diarios, identificar tendencias y optimizar el uso de recursos.

{{< img src="cloud_cost/datadog_costs/dashboard.png" alt="Costos de Datadog como opción para la fuente de datos de Cloud Cost en un panel" style="width:100%;" >}}

Puede usar etiquetas predefinidas para desglosar y asignar sus datos de costos de Datadog.

| Nombre de la etiqueta | Descripción de la etiqueta |
|---|---|
| organization | El nombre de la organización principal o suborganización. |
| dimension_name / dimension | `dimension_name` es el nombre del producto individual que se está facturando (por ejemplo, `Indexed Logs (15 Day Retention)`). </br></br> `dimension` es la versión en snake case del nombre del producto, la cual está optimizada para uso programático y una búsqueda más sencilla (por ejemplo, `logs_indexed_15day`). |
| product_name / datadog_product | `product_name` es el nombre de agrupación de alto nivel para los productos de Datadog (por ejemplo, `Logs`). </br></br> `datadog_product` es la versión en snake case del nombre de la agrupación de productos, la cual está optimizada para uso programático y una búsqueda más sencilla (por ejemplo, `logs`). |
| `<Usage Attribution tags>` | Puede agregar hasta tres claves de etiqueta, configuradas en [Usage Attribution][9], con sus valores asociados (por ejemplo, `team` o `service`). |
| cost_type | El tipo de cargo cubierto por este elemento (por ejemplo, `usage` o `adjustment`). |
| pricing_category | El tipo específico de cargo cubierto por este elemento (por ejemplo, `committed` o `on-demand`). |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/cost_changes/monitors
[2]: /es/cloud_cost_management/setup/saas_costs
[3]: /es/cloud_cost_management/
[4]: /es/account_management/plan_and_usage/cost_details/
[5]: /es/account_management/plan_and_usage/cost_details/#cost-summary
[6]: /es/account_management/plan_and_usage/cost_details/#cost-chargebacks
[7]: https://app.datadoghq.com/billing/usage
[8]: /es/help/
[9]: /es/account_management/billing/usage_attribution/
[10]: /es/account_management/plan_and_usage/cost_details/#cost-summary-sub-organization
[11]: /es/cloud_cost_management/planning/budgets?tab=basic
[12]: /es/cloud_cost_management/reporting
[13]: /es/cloud_cost_management/cost_changes/anomalies/
[14]: /es/account_management/rbac/permissions/