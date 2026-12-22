---
further_reading:
- link: /integrations/servicenow/
  tag: Documentación
  text: Integración de ServiceNow
- link: https://www.datadoghq.com/blog/servicenow-cmdb-it-management-datadog
  tag: Blog
  text: Administre su infraestructura con ServiceNow CMDB y Datadog
title: Configurar el enriquecimiento de CMDB de ServiceNow
---
## Descripción general {#overview}

La **ServiceNow Integration** utiliza la base de datos de gestión de la configuración (CMDB) de ServiceNow para enriquecer y contextualizar sus datos en Datadog. Esta integración proporciona las siguientes capacidades clave:

- [**Host Tagging**](#host-tagging): Enriquece los servidores de Datadog con metadatos de la CMDB de ServiceNow, lo que permite organizar y filtrar mejor los datos.
- [**Service Tagging**](#service-tagging): Incorpora servicios y sus metadatos asociados de la CMDB de ServiceNow a Datadog Service Catalog.
- [**Network Device Tagging**](#network-device-tagging): Agrega etiquetas a los dispositivos de red monitoreados por Datadog mediante metadatos de la CMDB de ServiceNow.
- [**Reference Tables**](#reference-tables): Enriquece automáticamente los registros y eventos de Datadog con campos adicionales de los CI de ServiceNow mediante la asignación de campos de valor a una clave principal.

## Configuración {#setup}

Antes de configurar la integración, asegúrese de tener el [mosaico de ServiceNow configurado][10] con su instancia de ServiceNow en Datadog.

## Etiquetado de servidores {#host-tagging}

Enriquezca sus servidores de Datadog con metadatos de ServiceNow CMDB mediante el etiquetado de servidores.
Para habilitar la ingesta de etiquetas de servidor:

1. En ServiceNow, configure una consulta de [Query Builder][1] que devuelva todos los servidores que desea etiquetar en Datadog. Programe la consulta para que se ejecute en el intervalo de actualización deseado y guárdela.
1. Navegue al mosaico de integración de ServiceNow de Datadog. En la sección **Configure**, en la pestaña **CMDB Enrichment**, seleccione **Host Tagging**.
1. En **Query Configuration**, haga clic en **Add New Query**.
1. Seleccione **ServiceNow Instance** y **Query** en los menús desplegables.
1. Seleccione un valor para **Hostname Column** que asigne el campo de nombre de servidor del CI raíz de su consulta al campo de nombre de servidor de Datadog. Las opciones del menú desplegable provienen del nodo inicial de su consulta de Query Builder.
1. Seleccione cualquier reasignación opcional de nombres de campos mediante **Column Name Maps**. De forma predeterminada, las etiquetas se aplican al servidor en el formato `tagName:columnValue`, donde `tagName` es una combinación del nombre de la tabla y el nombre de la columna.
1. Haga clic en **Guardar**.

Las etiquetas de los servidores aparecerán en Datadog poco después de las ejecuciones programadas de sus consultas. Puede monitorear el proceso de ingesta en el [Events Explorer][2] de Datadog buscando `source:servicenow`.

### Etiquetado de campos adicionales que no son de CMDB {#additional-non-cmdb-field-tagging}

Algunas tablas de ServiceNow no son de CMDB y no se pueden seleccionar en Query Builder. Para enriquecer los servidores de Datadog con etiquetas de estas tablas, haga clic en **Additional Fields** en el mosaico de configuración y configure una consulta de etiquetado de servidores como se describe anteriormente, proporcionando una ruta completa de dot-walk. Las rutas deben comenzar desde el primer nombre de atributo en la tabla raíz configurada para la consulta. Por ejemplo, si ingresa `vendor.manufacturer.name` para una consulta con CI raíz `cmdb_ci_server`, se agrega la etiqueta `cmdb_ci_server_manufacturer_name` a los servidores.

**Nota**: Solo se pueden usar en Additional Fields las rutas de dot-walk compatibles con la API de tablas de ServiceNow. Las relaciones de muchos a muchos podrían no funcionar de forma inmediata y podrían requerir configuración adicional.

## Etiquetado de servicios {#service-tagging}

Enriquezca su Datadog Service Catalog con metadatos de CMDB de ServiceNow mediante el etiquetado de servicios.
Con el etiquetado de servicios, puede completar su [Service Catalog][3] de Datadog con servicios de su CMDB de ServiceNow.

Para habilitar la ingesta de datos de servicio:

1. En ServiceNow, configure una consulta de [Query Builder][1] que devuelva todos los servicios con los que desea enriquecer el Service Catalog. Programe la consulta para que se ejecute en el intervalo de actualización deseado y guárdela.
1. Navegue al mosaico de integración de ServiceNow de Datadog. En la sección **Configure**, en la pestaña **CMDB Enrichment**, seleccione **Service Tagging**.
1. En **Query Configuration**, haga clic en **Add New Query**.
1. Seleccione **ServiceNow Instance** y **Query** en los menús desplegables.
1. Seleccione un valor del menú desplegable **Service Name Column**. El valor coincide con el nombre de la columna en el CI de servicio raíz de su consulta y completa el nombre del servicio en el catálogo de servicios.
1. Configure asignaciones de esquema para extraer metadatos adicionales sobre su servicio e incorporarlos al catálogo de servicios. Consulte [Definiciones de servicios][4] para obtener más detalles. Para que Datadog acepte la ingesta, cada campo en la asignación debe ser del tipo correcto para asignarse al esquema de definición de servicio del catálogo de servicios.
1. Haga clic en **Guardar**.

Espere que los datos del servicio aparezcan en Datadog unos minutos después de las ejecuciones programadas de sus consultas. Para ver los errores de ingesta, vaya al [Events Explorer][2] y busque eventos con `source:servicenow`.

## Etiquetado de dispositivos de red {#network-device-tagging}

Agregue etiquetas a sus dispositivos de red en Datadog con datos de su CMDB de ServiceNow.

Con el etiquetado de dispositivos, puede enriquecer dinámicamente los dispositivos de red monitoreados por [Network Device Monitoring][5] de Datadog con metadatos de dispositivo de su CMDB de ServiceNow. Esta función requiere Datadog Agent 7.71+.

**Notas**:
* El dispositivo debe existir tanto en la infraestructura de Datadog como en la topología de ServiceNow para que ocurra el enriquecimiento de etiquetas.
* Datadog recomienda configurar `use_device_id_as_hostname: true` en `init_config` dentro del archivo [`snmp.d/conf.yaml`][6] del Datadog Agent. Esto etiqueta las métricas y las comprobaciones de servicio de la comprobación SNMP con `host:device:<DEVICE_ID>`. Dashboards, monitores y consultas pueden asociar cada punto de datos con el dispositivo que lo produjo.

Para habilitar la ingesta de etiquetas de dispositivo:

1. Configure una consulta de [Query Builder][1] en su instancia de ServiceNow. Asegúrese de que devuelva la dirección IP del dispositivo. La IP se compara con todas las direcciones IP recopiladas para el dispositivo en Datadog, no solo con la IP principal. Programe la consulta para que se ejecute en el intervalo de actualización deseado (Datadog recomienda cada hora).
1. Si está utilizando un espacio de nombres de IP personalizado en Datadog, debe agregarlo a ServiceNow. Cree una columna en el CI de dispositivo de red llamada `u_dd_device_namespace`, que se complete con el espacio de nombres correspondiente a cada dispositivo. Si esta columna no está presente, ServiceNow utiliza el espacio de nombres predeterminado.
1. Después de guardar la consulta en ServiceNow, vaya al mosaico de integración de ServiceNow de Datadog. En la sección **Configure**, en la pestaña **CMDB Enrichment**, seleccione **Device Tagging**.
1. En **Query Configuration**, haga clic en **Add New Query**.
1. Seleccione la **ServiceNow Instance** y la **Query** en los menús desplegables.
1. Seleccione la columna **IP Address** que asigna el campo de dirección IP de su consulta al campo de dirección IP de Datadog.
1. Seleccione cualquier reasignación de nombre de campo opcional.
1. Haga clic en **Guardar**.

Puede esperar que las etiquetas de los dispositivos de red aparezcan en Datadog unos minutos después de las ejecuciones programadas de sus consultas. Cualquier error de ingesta se reporta a través de eventos visibles en su explorador de eventos.

Puede monitorear el proceso de ingesta en el [Events Explorer][2] de Datadog limitando su consulta de búsqueda a `source:servicenow`.

## Tablas de referencia {#reference-tables}

Antes de importar datos de ServiceNow a una Reference Table:

1. [Configure el mosaico de integración de ServiceNow][10] con la instancia cuyos datos desea ingerir.
2. Asigne al usuario de ServiceNow configurado el rol `cmdb_query_builder_read`. Utilice el mismo usuario para crear y ejecutar la consulta de Query Builder.
3. Cree y guarde una consulta del [Query Builder][8]. Prográmela para que se ejecute en el intervalo de actualización deseado.

Para seleccionar la consulta, agregar campos que no sean de CMDB con rutas de acceso dot-walked y crear la tabla en Datadog, consulte [Crear una Reference Table desde ServiceNow][11].

## Solución de problemas {#troubleshooting}

Para que el etiquetado funcione correctamente, asegúrese de que lo siguiente sea cierto en su sistema:

- El usuario que creó y ejecuta la consulta de Query Builder coincide con un nombre de usuario en su configuración de Datadog. El usuario en ServiceNow debe tener el rol `cmdb_query_builder_read`.
- El número de resultados devueltos por su consulta debe ser menor o igual al ajuste `glide.cmdb.query.max_results_limit` en ServiceNow. De forma predeterminada, el número máximo de resultados es 10000. Para cambiar el ajuste, vaya a **Configuration** > **CMDB Properties** > **Query Builder Properties**.
- Todos los CI configurados en su consulta de Query Builder deben tener una etiqueta `1`. Esto asegura que no haya creado ningún CI duplicado, lo cual el analizador no admite.

## Limitaciones {#limitations}

- La ingesta está limitada a 100 000 servidores por ejecución.
- Las actualizaciones de servidores y dispositivos están limitadas a unos pocos miles por hora. Tenga en cuenta este límite al elegir el intervalo de su horario.
- Los alias de servidor en Datadog distinguen entre mayúsculas y minúsculas. Los nombres de servidor de CMDB ingeridos deben coincidir exactamente con los nombres de servidor correspondientes en Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.servicenow.com/bundle/xanadu-servicenow-platform/page/product/configuration-management/concept/cmdb-query-builder-landing-page.html
[2]: https://app.datadoghq.com/event/explorer
[3]: https://docs.datadoghq.com/es/tracing/service_catalog/
[4]: https://docs.datadoghq.com/es/tracing/service_catalog/adding_metadata/
[5]: https://docs.datadoghq.com/es/network_monitoring/devices/
[6]: https://docs.datadoghq.com/es/network_monitoring/devices/snmp_metrics/
[8]: https://docs.servicenow.com/bundle/rome-servicenow-platform/page/product/configuration-management/task/use-cmdb-query-builder.html
[10]: /es/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[11]: /es/reference_tables/?tab=integrations#servicenow